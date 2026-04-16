import { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import './App.css';

interface Note {
    id: number;
    videoTitle: string;
    videoUrl: string;
    summary: string;
    createdAt: string;
}

function MyNotes() {
    const [notes, setNotes] = useState<Note[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [searchTerm, setSearchTerm] = useState('');
    const navigate = useNavigate();

    useEffect(() => {
        fetchNotes();
    }, []);

    const fetchNotes = async () => {
        try {
            const token = localStorage.getItem('token');
            const res = await axios.get('http://localhost:5000/api/notes', {
                headers: { Authorization: `Bearer ${token} ` }
            });
            setNotes(res.data);
        } catch (err) {
            setError('Failed to load notes');
        } finally {
            setLoading(false);
        }
    };



    const filteredNotes = notes.filter(note =>
        note.videoTitle?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (loading) return <div className="card" style={{ color: 'var(--text-main)' }}>Loading notes...</div>;
    if (error) return <div className="card" style={{ color: 'var(--error)' }}>{error}</div>;

    return (
        <div className="notes-container" style={{ maxWidth: '1200px', margin: '0 auto' }}>
            <h1 className="text-gradient">My Notes</h1>

            <div style={{ marginBottom: '3rem', position: 'relative' }}>
                <input
                    type="text"
                    placeholder="🔍 Search notes..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    style={{ maxWidth: '600px', margin: '0 auto', display: 'block' }}
                />
            </div>

            {filteredNotes.length === 0 ? (
                searchTerm ? (
                    <p>No notes found matching your search.</p>
                ) : (
                    <div className="card" style={{ textAlign: 'center', padding: '4rem' }}>
                        <h3 style={{ marginBottom: '1rem', color: 'var(--text-main)' }}>No notes yet 📝</h3>
                        <p style={{ marginBottom: '2rem' }}>Summarize a video to get started!</p>
                        <a href="/" className="primary-btn" style={{ textDecoration: 'none', display: 'inline-block' }}>Go to Summarizer</a>
                    </div>
                )
            ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '2rem' }}>
                    {filteredNotes.map(note => (
                        <div
                            key={note.id}
                            className="card"
                            onClick={() => navigate(`/notes/${note.id}`)}
                            style={{ cursor: 'pointer', display: 'flex', flexDirection: 'column', height: '100%' }}
                        >
                            <span style={{ fontSize: '0.85rem', color: 'var(--primary)', fontWeight: 500, marginBottom: '0.75rem', display: 'block' }}>
                                📅 {new Date(note.createdAt).toLocaleDateString()}
                            </span>
                            <h3 style={{ margin: '0 0 1rem 0', fontSize: '1.4rem', lineHeight: '1.3', flex: 1, color: 'var(--text-main)' }}>
                                {note.videoTitle || 'Untitled Note'}
                            </h3>
                            <div style={{ marginTop: 'auto', display: 'flex', justifyContent: 'flex-end' }}>
                                <span style={{ color: 'var(--accent)', fontSize: '0.9rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                    Read Note <span style={{ fontSize: '1.2rem' }}>&rarr;</span>
                                </span>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

export default MyNotes;
