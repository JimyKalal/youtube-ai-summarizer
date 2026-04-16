import { useState, useEffect } from 'react'
import axios from 'axios'
import { jsPDF } from 'jspdf';
import './App.css'
import { BrowserRouter as Router, Routes, Route, Link, Navigate } from 'react-router-dom';
import Login from './Login';
import Register from './Register';
import MyNotes from './MyNotes';
import NoteDetail from './NoteDetail';
import Modal from './Modal';
import { ThemeProvider, useTheme } from './ThemeContext';

interface ChatMessage {
  role: 'user' | 'ai';
  content: string;
}

// --- Home Component (Original Summarizer) ---
function Home({ user }: { user: any }) {
  const [inputMode, setInputMode] = useState<'url' | 'transcript'>('url')
  const [videoUrl, setVideoUrl] = useState('')
  const [transcript, setTranscript] = useState('')
  const [summary, setSummary] = useState('')
  const [videoTitle, setVideoTitle] = useState('') // Capture title if possible
  const [transcriptContext, setTranscriptContext] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  // Chat state
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([])
  const [question, setQuestion] = useState('')
  const [chatLoading, setChatLoading] = useState(false)

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [noteTitle, setNoteTitle] = useState('');

  // Language State
  const [language, setLanguage] = useState('English');

  const handleSummarize = async () => {
    if (inputMode === 'url' && !videoUrl) {
      setError('Please enter a YouTube URL')
      return
    }
    if (inputMode === 'transcript' && !transcript) {
      setError('Please paste a transcript')
      return
    }

    setLoading(true)
    setError('')
    setSummary('')
    setTranscriptContext('')
    setChatHistory([])
    setVideoTitle('Untitled Video')

    try {
      const payload = inputMode === 'url' ? { videoUrl, language } : { transcript, language }
      const response = await axios.post('http://localhost:5000/api/summarize', payload)
      setSummary(response.data.summary)
      // If URL mode, backend returns transcript. If text mode, use local state.
      const txn = response.data.transcript || transcript;
      setTranscriptContext(txn)

      // Try to extract title from transcript metadata if available (advanced) or just use URL as title
      if (inputMode === 'url') setVideoTitle(videoUrl);

    } catch (err: any) {
      const msg = err.response?.data?.error || 'Something went wrong. Is the backend running?';
      setError(msg);
    } finally {
      setLoading(false)
    }
  }

  const handleChat = async (customQuestion?: string) => {
    const q = customQuestion || question;
    if (!q) return;

    if (!customQuestion) setQuestion('');

    const newHistory: ChatMessage[] = [...chatHistory, { role: 'user', content: q }];
    setChatHistory(newHistory);
    setChatLoading(true);

    try {
      const response = await axios.post('http://localhost:5000/api/chat', { message: q, context: transcriptContext });
      setChatHistory([...newHistory, { role: 'ai', content: response.data.answer }]);
    } catch (err: any) {
      const errorMsg = err.response?.data?.error || "Error answering. Please try again.";
      setChatHistory([...newHistory, { role: 'ai', content: `⚠️ ${errorMsg}` }]);
    } finally {
      setChatLoading(false);
    }
  }

  const handleDownloadPDF = () => {
    if (!summary) return;
    const doc = new jsPDF();

    // Title
    doc.setFontSize(16);
    doc.text(videoTitle || 'Video Summary', 10, 10);

    // Video Link
    doc.setFontSize(10);
    doc.setTextColor(0, 0, 255);
    if (videoUrl) {
      doc.textWithLink('Watch Video on YouTube', 10, 20, { url: videoUrl });
    }
    doc.setTextColor(0, 0, 0);

    // Summary Content
    doc.setFontSize(12);
    const splitText = doc.splitTextToSize(summary, 180);
    doc.text(splitText, 10, 30);

    doc.save(`${videoTitle ? videoTitle.replace(/[^a-z0-9]/gi, '_').slice(0, 20) : 'summary'}.pdf`);
  };

  const openSaveModal = () => {
    if (!user) {
      alert('Please login to save notes!');
      return;
    }
    setNoteTitle(videoTitle || 'My Note');
    setIsModalOpen(true);
  };

  const handleSaveNote = async () => {
    try {
      const token = localStorage.getItem('token');
      await axios.post('http://localhost:5000/api/notes', {
        videoUrl: inputMode === 'url' ? videoUrl : 'Manual Transcript',
        summary,
        transcript: transcriptContext,
        videoTitle: noteTitle,
        chatHistory
      }, { headers: { Authorization: `Bearer ${token}` } });
      setIsModalOpen(false);
      alert('Note saved successfully! 🎉');
    } catch (err) {
      alert('Failed to save note');
    }
  };

  return (
    <div className="card">
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Name Your Note">
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <input
            type="text"
            value={noteTitle}
            onChange={e => setNoteTitle(e.target.value)}
            placeholder="Enter a title for your note..."
          />
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '1rem' }}>
            <button onClick={() => setIsModalOpen(false)} className="secondary-btn">Cancel</button>
            <button onClick={handleSaveNote} className="primary-btn">Save Note 💾</button>
          </div>
        </div>
      </Modal>

      <h1>AI Summarizer 2.0</h1>

      {/* Toggle Mode */}
      <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', marginBottom: '2rem' }}>
        <button
          onClick={() => setInputMode('url')}
          className={inputMode === 'url' ? 'primary-btn' : 'secondary-btn'}
        >
          YouTube Link
        </button>
        <button
          onClick={() => setInputMode('transcript')}
          className={inputMode === 'transcript' ? 'primary-btn' : 'secondary-btn'}
        >
          Paste Transcript
        </button>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', alignItems: 'center' }}>

        {inputMode === 'url' ? (
          <input
            type="text"
            placeholder="Paste YouTube Link here (e.g. https://youtu.be/...)"
            value={videoUrl}
            onChange={(e) => setVideoUrl(e.target.value)}
            style={{ maxWidth: '600px' }}
          />
        ) : (
          <textarea
            placeholder="Paste Transcript here..."
            value={transcript}
            onChange={(e) => setTranscript(e.target.value)}
            style={{
              maxWidth: '600px',
              height: '150px',
              resize: 'vertical'
            }}
          />
        )}

        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <label style={{ color: 'var(--text-muted)' }}>Summary Language:</label>
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            style={{ width: 'auto' }}
          >
            <option value="English">English</option>
            <option value="Hindi">Hindi</option>
            <option value="Spanish">Spanish</option>
            <option value="French">French</option>
            <option value="German">German</option>
            <option value="Hinglish">Hinglish</option>
          </select>
        </div>

        <button onClick={handleSummarize} disabled={loading} className="primary-btn" style={{ padding: '1rem 3rem', fontSize: '1.2rem' }}>
          {loading ? 'Analyzing...' : '✨ Summarize'}
        </button>
      </div>

      {error && (
        <p style={{ color: 'var(--error)', marginTop: '1.5rem' }}>{error}</p>
      )}

      {summary && (
        <div className="summary-section" style={{ marginTop: '3rem', borderTop: '1px solid var(--glass-border)', paddingTop: '2rem' }}>

          <div className="summary-container" style={{ maxWidth: '800px', margin: '0 auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h2 className="summary-title" style={{ margin: 0 }}>📝 Summary</h2>
              <div style={{ display: 'flex', gap: '1rem' }}>
                {user && (
                  <button onClick={openSaveModal} className="primary-btn" style={{ fontSize: '0.9rem', padding: '0.6rem 1.2rem' }}>
                    💾 Save
                  </button>
                )}
                <button
                  onClick={handleDownloadPDF}
                  className="secondary-btn"
                  style={{ fontSize: '0.9rem', padding: '0.6rem 1.2rem' }}
                >
                  📄 PDF
                </button>
              </div>
            </div>
            <p style={{ whiteSpace: 'pre-wrap', textAlign: 'left' }}>{summary}</p>
          </div>

          {/* Follow-Up Section */}
          <div style={{ marginTop: '3rem', maxWidth: '800px', margin: '3rem auto 0' }}>
            <h3 style={{ textAlign: 'left', color: 'var(--primary)' }}>💬 Deep Dive</h3>

            {/* Quick Actions */}
            <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
              <button
                onClick={() => handleChat("Turn this summary into a highly engaging LinkedIn post.")}
                disabled={chatLoading}
                className="secondary-btn"
                style={{ fontSize: '0.9rem', color: '#0a66c2', borderColor: '#0a66c2' }}
              >
                in Create LinkedIn Post
              </button>
              <button
                onClick={() => handleChat("Give me a list of key actionable insights from this video.")}
                disabled={chatLoading}
                className="secondary-btn"
                style={{ fontSize: '0.9rem' }}
              >
                🚀 Key Actionable Insights
              </button>
            </div>

            {/* Chat History */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '1.5rem' }}>
              {chatHistory.map((msg, idx) => (
                <div key={idx} style={{
                  alignSelf: msg.role === 'user' ? 'flex-end' : 'flex-start',
                  background: msg.role === 'user' ? 'var(--primary)' : 'rgba(255,255,255,0.05)',
                  color: 'white',
                  padding: '1rem',
                  borderRadius: '1rem',
                  maxWidth: '80%',
                  textAlign: 'left',
                  border: msg.role === 'ai' ? '1px solid var(--glass-border)' : 'none'
                }}>
                  <strong>{msg.role === 'ai' ? '🤖 AI' : '👤 You'}:</strong>
                  <p style={{ margin: '0.5rem 0 0 0', whiteSpace: 'pre-wrap', color: 'white' }}>{msg.content}</p>
                </div>
              ))}
              {chatLoading && <p className="loader-pulse" style={{ textAlign: 'left' }}>Thinking...</p>}
            </div>

            {/* Custom Input */}
            <div style={{ display: 'flex', gap: '1rem' }}>
              <input
                type="text"
                placeholder="Ask a follow-up question..."
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleChat()}
                style={{ flex: 1 }}
              />
              <button
                onClick={() => handleChat()}
                disabled={chatLoading || !question}
                className="primary-btn"
              >
                Send
              </button>
            </div>

          </div>
        </div>
      )}
    </div>
  )
}

function Navbar({ user, onLogout }: { user: any, onLogout: () => void }) {
  const { theme, toggleTheme } = useTheme();

  return (
    <nav style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1.5rem 0', marginBottom: '2rem' }}>
      <div style={{ fontWeight: '700', fontSize: '1.8rem' }} className="text-gradient">
        <Link to="/" style={{ color: 'inherit', textDecoration: 'none' }}>ai.sum</Link>
      </div>
      <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
        <Link to="/" style={{ color: 'var(--text-main)', textDecoration: 'none', fontWeight: 500 }}>Summarizer</Link>

        {/* Theme Toggle */}
        <button onClick={toggleTheme} style={{ background: 'transparent', border: 'none', cursor: 'pointer', fontSize: '1.2rem', padding: '0.5rem' }} title="Toggle Theme">
          {theme === 'dark' ? '☀️' : '🌙'}
        </button>

        {user ? (
          <>
            <Link to="/notes" style={{ color: 'var(--text-main)', textDecoration: 'none', fontWeight: 500 }}>My Notes</Link>
            <div style={{
              background: 'rgba(255,255,255,0.1)',
              color: 'var(--text-main)',
              padding: '0.5rem 1rem',
              borderRadius: '20px',
              fontSize: '0.9rem',
              fontWeight: 500,
              border: '1px solid var(--glass-border)'
            }}>
              Hi, {user.username}
            </div>
            <button onClick={onLogout} className="secondary-btn" style={{ padding: '0.5rem 1rem', fontSize: '0.9rem' }}>Logout</button>
          </>
        ) : (
          <>
            <Link to="/login" style={{ color: 'var(--text-main)', textDecoration: 'none' }}>Login</Link>
            <Link to="/register" className="primary-btn" style={{ padding: '0.5rem 1.5rem', textDecoration: 'none', display: 'inline-block' }}>Register</Link>
          </>
        )}
      </div>
    </nav>
  );
}

// --- Main App Component ---
function App() {
  const [user, setUser] = useState<any>(null);
  const [isAuthChecking, setIsAuthChecking] = useState(true);

  useEffect(() => {
    // Check for existing session
    const token = localStorage.getItem('token');
    const storedUser = localStorage.getItem('user');
    if (token && storedUser) {
      setUser(JSON.parse(storedUser));
    }
    setIsAuthChecking(false);
  }, []);

  const handleLogin = (token: string, user: any) => {
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(user));
    setUser(user);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  };

  if (isAuthChecking) {
    return <div style={{ color: 'var(--text-color)', display: 'flex', justifyContent: 'center', marginTop: '5rem' }}>Loading...</div>;
  }

  return (
    <ThemeProvider>
      <Router>
        <div className="app-container">
          <Navbar user={user} onLogout={handleLogout} />

          <Routes>
            <Route path="/" element={user ? <Home user={user} /> : <Navigate to="/register" />} />
            <Route path="/login" element={user ? <Navigate to="/" /> : <Login onLogin={handleLogin} />} />
            <Route path="/register" element={user ? <Navigate to="/" /> : <Register onLogin={handleLogin} />} />
            <Route path="/notes" element={user ? <MyNotes /> : <Navigate to="/register" />} />
            <Route path="/notes/:id" element={user ? <NoteDetail /> : <Navigate to="/register" />} />
          </Routes>
        </div>
      </Router>
    </ThemeProvider>
  );
}

export default App
