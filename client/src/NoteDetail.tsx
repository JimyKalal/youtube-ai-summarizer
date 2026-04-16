import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { jsPDF } from 'jspdf';
import ReactMarkdown from 'react-markdown';
import './App.css';

interface Note {
    id: number;
    videoTitle: string;
    videoUrl: string;
    summary: string;
    createdAt: string;
    chatHistory?: { role: string, content: string }[];
}

function NoteDetail() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [note, setNote] = useState<Note | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        fetchNote();
    }, [id]);

    const fetchNote = async () => {
        try {
            const token = localStorage.getItem('token');
            const res = await axios.get(`http://localhost:5000/api/notes`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            // Filtering client-side for simplicity, ideally backend has /api/notes/:id
            const foundNote = res.data.find((n: Note) => n.id === Number(id));

            if (foundNote) {
                setNote(foundNote);
            } else {
                setError('Note not found');
            }
        } catch (err) {
            setError('Failed to load note');
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async () => {
        if (!confirm('Are you sure you want to delete this note?')) return;
        try {
            const token = localStorage.getItem('token');
            await axios.delete(`http://localhost:5000/api/notes/${id}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            navigate('/notes');
        } catch (err) {
            alert('Failed to delete note');
        }
    };

    const handleDownloadPDF = () => {
        if (!note) return;
        const doc = new jsPDF();

        // Title
        doc.setFontSize(16);
        doc.text(note.videoTitle || 'Note', 10, 10);

        // Date
        doc.setFontSize(10);
        doc.setTextColor(100);
        doc.text(`Created: ${new Date(note.createdAt).toLocaleDateString()}`, 10, 18);

        // Video Link
        doc.setTextColor(0, 0, 255);
        if (note.videoUrl) {
            doc.textWithLink('Watch Video on YouTube', 10, 26, { url: note.videoUrl });
        }
        doc.setTextColor(0, 0, 0);

        // Summary Content
        doc.setFontSize(12);
        const splitText = doc.splitTextToSize(note.summary, 180);
        doc.text(splitText, 10, 36);

        doc.save(`${note.videoTitle ? note.videoTitle.replace(/[^a-z0-9]/gi, '_').slice(0, 20) : 'note'}.pdf`);
    };

    if (loading) return <div className="card" style={{ color: 'var(--text-main)' }}>Loading...</div>;
    if (error || !note) return <div className="card" style={{ color: 'var(--error)' }}>{error || 'Note not found'}</div>;

    return (
        <div className="note-detail-container card">
            <button
                onClick={() => navigate('/notes')}
                className="secondary-btn"
                style={{ marginBottom: '2rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}
            >
                &larr; Back to Notes
            </button>

            <div className="note-meta" style={{ color: 'var(--primary)', fontWeight: 500 }}>
                {new Date(note.createdAt).toLocaleDateString()}
            </div>

            <h1 style={{ marginBottom: '1.5rem', fontSize: '2.5rem', lineHeight: '1.2' }}>{note.videoTitle}</h1>

            {/* Embedded Video Player */}
            {(() => {
                try {
                    if (!note.videoUrl) return null;
                    let videoId = null;
                    try {
                        const urlObj = new URL(note.videoUrl);
                        videoId = urlObj.searchParams.get('v');
                        if (!videoId && note.videoUrl.includes('youtu.be/')) {
                            videoId = note.videoUrl.split('youtu.be/')[1]?.split('?')[0];
                        }
                    } catch (e) {
                        // Fallback for non-standard URLs or partial strings
                        const match = note.videoUrl.match(/(?:youtu\.be\/|youtube\.com\/(?:.*v=|.*\/)([^&?]*))/);
                        if (match) videoId = match[1];
                    }

                    if (!videoId) return null;

                    return (
                        <div className="card" style={{ padding: '0', borderRadius: '1rem', overflow: 'hidden', marginBottom: '2rem', border: '1px solid var(--glass-highlight)' }}>
                            <iframe
                                width="100%"
                                height="450"
                                src={`https://www.youtube.com/embed/${videoId}`}
                                title="YouTube video player"
                                frameBorder="0"
                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                allowFullScreen
                                style={{ display: 'block' }}
                            ></iframe>
                        </div>
                    );
                } catch (err) {
                    console.error("Error rendering video player:", err);
                    return null;
                }
            })()}

            <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem', flexWrap: 'wrap' }}>
                <button
                    onClick={handleDownloadPDF}
                    className="secondary-btn"
                >
                    📄 Download PDF
                </button>

                <a
                    href={note.videoUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="primary-btn"
                    style={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}
                >
                    Watch on YouTube ↗
                </a>
            </div>

            <div style={{
                lineHeight: '1.8',
                color: 'var(--text-main)',
                fontSize: '1.1rem',
                padding: '2rem',
                borderRadius: '1rem',
                background: 'rgba(15, 23, 42, 0.4)',
                border: '1px solid var(--glass-border)'
            }}>
                <ReactMarkdown>{note.summary}</ReactMarkdown>
            </div>

            {note.chatHistory && note.chatHistory.length > 0 && (
                <div style={{ marginTop: '4rem', borderTop: '1px solid var(--glass-border)', paddingTop: '3rem' }}>
                    <h2 style={{ marginBottom: '2rem', color: 'var(--primary)' }}>💬 Deep Dive History</h2>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                        {note.chatHistory.map((msg, index) => (
                            <div
                                key={index}
                                style={{
                                    alignSelf: msg.role === 'user' ? 'flex-end' : 'flex-start',
                                    background: msg.role === 'user' ? 'var(--primary)' : 'rgba(255,255,255,0.05)',
                                    color: 'white',
                                    padding: '1.5rem',
                                    borderRadius: '1.5rem',
                                    borderTopRightRadius: msg.role === 'user' ? '4px' : '1.5rem',
                                    borderTopLeftRadius: msg.role === 'ai' ? '4px' : '1.5rem',
                                    maxWidth: '85%',
                                    border: msg.role === 'ai' ? '1px solid var(--glass-border)' : 'none',
                                    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                                }}
                            >
                                <strong style={{ display: 'block', marginBottom: '0.5rem', opacity: 0.8, fontSize: '0.9rem' }}>
                                    {msg.role === 'user' ? 'You' : 'AI Assistant'}
                                </strong>
                                <div style={{ lineHeight: '1.6' }}>
                                    <ReactMarkdown>{msg.content}</ReactMarkdown>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            <div style={{ marginTop: '4rem', paddingTop: '2rem', borderTop: '1px solid var(--glass-border)' }}>
                <button
                    onClick={handleDelete}
                    style={{
                        background: 'rgba(239, 68, 68, 0.1)',
                        color: '#ef4444',
                        border: '1px solid rgba(239, 68, 68, 0.3)',
                        padding: '0.8rem 1.5rem',
                        cursor: 'pointer',
                        borderRadius: '0.5rem',
                        fontSize: '0.9rem',
                        transition: 'all 0.2s'
                    }}
                    onMouseEnter={e => e.currentTarget.style.background = 'rgba(239, 68, 68, 0.2)'}
                    onMouseLeave={e => e.currentTarget.style.background = 'rgba(239, 68, 68, 0.1)'}
                >
                    🗑️ Delete Note
                </button>
            </div>
        </div>
    );
}

export default NoteDetail;
