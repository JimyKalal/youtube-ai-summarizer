import { useState } from 'react';
import axios from 'axios';
import './App.css';

interface RegisterProps {
    onLogin: (token: string, user: any) => void;
}

function Register({ onLogin }: RegisterProps) {
    const [username, setUsername] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        try {
            const res = await axios.post('http://localhost:5000/api/auth/register', { username, email, password });
            onLogin(res.data.token, res.data.user);
        } catch (err: any) {
            setError(err.response?.data?.error || 'Registration failed');
        }
    };

    return (
        <div className="card" style={{ maxWidth: '400px', margin: '2rem auto' }}>
            <h2>Create Account 🚀</h2>
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <input
                    type="text"
                    placeholder="Username"
                    value={username}
                    onChange={e => setUsername(e.target.value)}
                    required
                    style={{ padding: '1rem', borderRadius: '0.5rem', border: '1px solid #334155', background: '#1e293b', color: 'white' }}
                />
                <input
                    type="email"
                    placeholder="Email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    required
                    style={{ padding: '1rem', borderRadius: '0.5rem', border: '1px solid #334155', background: '#1e293b', color: 'white' }}
                />
                <input
                    type="password"
                    placeholder="Password"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    required
                    style={{ padding: '1rem', borderRadius: '0.5rem', border: '1px solid #334155', background: '#1e293b', color: 'white' }}
                />
                <button type="submit" style={{ marginTop: '1rem' }}>Sign Up</button>
            </form>
            {error && <p style={{ color: '#ef4444', marginTop: '1rem' }}>{error}</p>}
            <p style={{ marginTop: '1rem', color: '#94a3b8' }}>
                Already have an account? <a href="/login" style={{ color: '#38bdf8' }}>Login</a>
            </p>
        </div>
    );
}

export default Register;
