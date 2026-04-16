import { useState } from 'react';
import axios from 'axios';
import './App.css'; // Reusing existing styles

interface LoginProps {
    onLogin: (token: string, user: any) => void;
}

function Login({ onLogin }: LoginProps) {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        try {
            const res = await axios.post('http://localhost:5000/api/auth/login', { email, password });
            onLogin(res.data.token, res.data.user);
        } catch (err: any) {
            setError(err.response?.data?.error || 'Login failed');
        }
    };

    return (
        <div className="card" style={{ maxWidth: '400px', margin: '2rem auto' }}>
            <h2>Welcome Back 👋</h2>
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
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
                <button type="submit" style={{ marginTop: '1rem' }}>Login</button>
            </form>
            {error && <p style={{ color: '#ef4444', marginTop: '1rem' }}>{error}</p>}
            <p style={{ marginTop: '1rem', color: '#94a3b8' }}>
                Need an account? <a href="/register" style={{ color: '#38bdf8' }}>Register</a>
            </p>
        </div>
    );
}

export default Login;
