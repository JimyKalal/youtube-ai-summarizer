const express = require('express');
const { GoogleGenerativeAI } = require('@google/generative-ai');
const cors = require('cors');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const { sequelize, User, Note } = require('./db');
const authMiddleware = require('./middleware/auth');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json({ limit: '10mb' }));

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// Sync Database
sequelize.sync({ alter: true })
    .then(() => console.log('Database connected and synced'))
    .catch(err => console.error('Database connection failed:', err));

// --- Auth Routes ---
app.post('/api/auth/register', async (req, res) => {
    try {
        const { username, email, password } = req.body;

        // Check valid email
        // Check if user exists
        const existingUser = await User.findOne({ where: { email } });
        if (existingUser) return res.status(400).json({ error: 'User already exists' });

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const newUser = await User.create({ username, email, password: hashedPassword });

        // Generate Token
        const token = jwt.sign({ id: newUser.id, email: newUser.email }, process.env.JWT_SECRET || 'secret_key_123', { expiresIn: '7d' });

        res.status(201).json({ token, user: { id: newUser.id, username: newUser.username, email: newUser.email } });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Registration failed' });
    }
});

app.post('/api/auth/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await User.findOne({ where: { email } });
        if (!user) return res.status(400).json({ error: 'User not found' });

        const validPass = await bcrypt.compare(password, user.password);
        if (!validPass) return res.status(400).json({ error: 'Invalid password' });

        const token = jwt.sign({ id: user.id, email: user.email }, process.env.JWT_SECRET || 'secret_key_123', { expiresIn: '7d' });
        res.json({ token, user: { id: user.id, username: user.username, email: user.email } });
    } catch (err) {
        res.status(500).json({ error: 'Login failed' });
    }
});

// --- Note Routes ---
app.get('/api/notes', authMiddleware, async (req, res) => {
    try {
        // Fetch notes for logged in user
        const notes = await Note.findAll({ where: { userId: req.user.id }, order: [['createdAt', 'DESC']] });
        res.json(notes);
    } catch (err) {
        res.status(500).json({ error: 'Failed to fetch notes' });
    }
});

app.post('/api/notes', authMiddleware, async (req, res) => {
    try {
        const { videoUrl, summary, transcript, videoTitle, chatHistory } = req.body;
        const newNote = await Note.create({
            userId: req.user.id,
            videoUrl,
            summary,
            transcript,
            videoTitle: videoTitle || 'Untitled Video',
            chatHistory
        });
        res.status(201).json(newNote);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to save note' });
    }
});

app.delete('/api/notes/:id', authMiddleware, async (req, res) => {
    try {
        const result = await Note.destroy({ where: { id: req.params.id, userId: req.user.id } });
        if (result === 0) return res.status(404).json({ error: 'Note not found' });
        res.json({ message: 'Note deleted' });
    } catch (err) {
        res.status(500).json({ error: 'Failed to delete note' });
    }
});

app.get('/', (req, res) => {
    res.send('Backend is running with Gemini. API available at /api/summarize');
});

const { YoutubeTranscript } = require('youtube-transcript');
const YoutubeTranscriptPlus = require('youtube-transcript-plus');

app.post('/api/summarize', async (req, res) => {
    try {
        const { transcript, videoUrl, language } = req.body;
        let textToSummarize = transcript;

        // Validation: If user pasted a URL into the transcript box, reject it.
        if (textToSummarize && (textToSummarize.startsWith('http://') || textToSummarize.startsWith('https://'))) {
            return res.status(400).json({
                error: 'It looks like you pasted a URL into the transcript box. Please switch to "YouTube Link" mode or paste the actual text of the transcript.'
            });
        }

        if (!transcript && !videoUrl) {
            console.error('Validation Error: Missing transcript and videoUrl');
            return res.status(400).json({ error: 'Transcript or Video URL is required' });
        }

        if (videoUrl) {
            console.log(`Fetching transcript for URL: ${videoUrl}`);
            try {
                const transcriptItems = await YoutubeTranscript.fetchTranscript(videoUrl);

                if (!transcriptItems || transcriptItems.length === 0) {
                    console.warn(`⚠️ Method 1 returned empty transcript.`);
                    throw new Error("Transcript empty");
                }

                textToSummarize = transcriptItems.map(item => item.text).join(' ');
                console.log("✅ Fetched with youtube-transcript");
            } catch (error) {
                console.warn(`⚠️ Method 1 failed: ${error.message}`);
                try {
                    // Method 2: youtube-transcript-plus
                    const transcriptData = await YoutubeTranscriptPlus.fetchTranscript(videoUrl);
                    if (!transcriptData || transcriptData.length === 0) {
                        throw new Error("Transcript empty");
                    }
                    textToSummarize = transcriptData.map(item => item.text).join(' ');
                    console.log("✅ Fetched with youtube-transcript-plus");
                } catch (fallbackError) {
                    console.error(`❌ All methods failed. Last error: ${fallbackError.message}`);
                    return res.status(400).json({ error: 'Automated transcript fetching failed. Use "Paste Transcript" mode.' });
                }
            }
        }

        if (!textToSummarize || textToSummarize.trim().length === 0) {
            console.error('Validation Error: Text to summarize is empty');
            return res.status(400).json({ error: 'Could not extract text to summarize. Please try a different video or paste the transcript manually.' });
        }

        console.log(`Summarizing text of length: ${textToSummarize.length} in language: ${language || 'English'}`);

        // Switching to requested model: gemini-3-flash-preview
        console.log("⚡⚡⚡ USING REQUESTED MODEL: gemini-3-flash-preview ⚡⚡⚡");
        const model = genAI.getGenerativeModel({ model: "gemini-3-flash-preview" });

        const prompt = `Summarize the following transcript into the specified language: ${language || 'English'}.
        
        Use the following structured format using emojis:

📺 **YouTube Channel Name**: (Extract from transcript if possible, otherwise write "Not specified")
📝 **Subject of Video**: (Brief overview of the main topic)

📍 **Main Points**:
• (Key point 1)
• (Key point 2)
• (Key point 3 in bullet format)

⭐ **Ratings**: (Your overall rating based on content quality, e.g., 4.5/5)
📊 **Views on this video**: (Approximate popularity or "Informative" based on tone)

Ensure you use suitable spacing and emojis to make it very easy to read.

Transcript:
${textToSummarize}`;

        const result = await model.generateContent(prompt);
        const response = await result.response;
        const text = response.text();

        res.json({ summary: text, transcript: textToSummarize }); // Return transcript too for context

    } catch (error) {
        const statusCode = error.status || 500;
        console.error('Gemini API Error details:', {
            status: statusCode,
            message: error.message
        });
        res.status(statusCode).json({
            error: statusCode === 429 ? 'Rate limit exceeded (Free Tier)' : 'AI request failed',
            details: error.message,
            status: statusCode
        });
    }
});

app.post('/api/chat', async (req, res) => {
    try {
        const { message, context, language } = req.body;

        if (!message || !context) {
            return res.status(400).json({ error: 'Message and context are required' });
        }

        console.log('Processing follow-up question with gemini-3-flash-preview...');
        const model = genAI.getGenerativeModel({ model: "gemini-3-flash-preview" });

        const prompt = `You are a helpful AI assistant.
        
        Context (Video Transcript/Summary):
        ${context}
        
        User Question: ${message}
        
        Answer the user's question based on the context provided. Be concise and helpful.
        IMPORTANT: Answer in the same language as the User Question. If the user specifies a language like ${language || 'English'}, try to respect it.`;

        const result = await model.generateContent(prompt);
        const response = await result.response;
        const text = response.text();

        res.json({ answer: text });

    } catch (error) {
        console.error('Chat API Error:', error);
        res.status(500).json({ error: 'Failed to process question' });
    }
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
