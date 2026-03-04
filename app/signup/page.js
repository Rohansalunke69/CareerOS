'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import api from '../lib/api';
import '../login/auth.css';
import './signup.css';

export default function SignupPage() {
    const router = useRouter();
    const [role, setRole] = useState('seeker');
    const [fullName, setFullName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    // Map frontend role keys to backend role values
    const roleMap = { seeker: 'user', recruiter: 'recruiter', mentor: 'mentor' };

    const handleSignup = async (e) => {
        e.preventDefault();
        setError('');
        if (!fullName || !email || !password) {
            setError('Please fill in all fields.');
            return;
        }
        if (password.length < 8) {
            setError('Password must be at least 8 characters.');
            return;
        }
        setLoading(true);
        try {
            await api.register(email, password, fullName, roleMap[role] || 'user');
            // Role-based redirect
            if (role === 'recruiter') {
                router.push('/recruiter');
            } else if (role === 'mentor') {
                router.push('/mentor');
            } else {
                router.push('/dashboard');
            }
        } catch (err) {
            setError(err.message || 'Registration failed. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-page">
            <div className="auth-left">
                <div className="auth-left-content">
                    <div className="landing-logo" style={{ marginBottom: 'var(--space-12)' }}>
                        <svg width="36" height="36" viewBox="0 0 32 32" fill="none">
                            <defs>
                                <linearGradient id="signupLogoGrad" x1="0" y1="0" x2="32" y2="32">
                                    <stop offset="0%" stopColor="#8d9aff" />
                                    <stop offset="100%" stopColor="#6b7cef" />
                                </linearGradient>
                            </defs>
                            <rect width="32" height="32" rx="8" fill="url(#signupLogoGrad)" />
                            <path d="M10 22V14L16 10L22 14V22L16 18L10 22Z" fill="white" opacity="0.9" />
                        </svg>
                        <span style={{ color: 'white', fontSize: 'var(--text-2xl)' }}>CareerOS</span>
                    </div>
                    <h1 className="auth-hero-title">Start Your<br />Career Journey</h1>
                    <p className="auth-hero-desc">Join 15,000+ professionals already using CareerOS to accelerate their careers.</p>
                </div>
            </div>

            <div className="auth-right">
                <div className="auth-form-wrapper">
                    <h2 className="auth-title">Create your account</h2>
                    <p className="auth-subtitle">Choose your role to get started</p>

                    {/* Role Selection */}
                    <div className="role-selector">
                        {[
                            { key: 'seeker', icon: '👤', label: 'Job Seeker', desc: 'Find jobs & grow career' },
                            { key: 'recruiter', icon: '🏢', label: 'Recruiter', desc: 'Hire top talent' },
                            { key: 'mentor', icon: '👨‍🏫', label: 'Mentor', desc: 'Guide & earn' },
                        ].map((r) => (
                            <button
                                key={r.key}
                                className={`role-card ${role === r.key ? 'active' : ''}`}
                                onClick={() => setRole(r.key)}
                            >
                                <span className="role-icon">{r.icon}</span>
                                <span className="role-label">{r.label}</span>
                                <span className="role-desc">{r.desc}</span>
                            </button>
                        ))}
                    </div>

                    <button className="btn btn-secondary btn-lg auth-google-btn" style={{ marginTop: 'var(--space-6)' }}>
                        <svg width="20" height="20" viewBox="0 0 24 24">
                            <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 01-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4" />
                            <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                            <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
                            <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
                        </svg>
                        Sign up with Google
                    </button>

                    <div className="auth-divider"><span>or</span></div>

                    <form className="auth-form" onSubmit={handleSignup}>
                        {error && (
                            <div style={{ padding: 'var(--space-3) var(--space-4)', background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 'var(--radius-md)', color: '#dc2626', fontSize: 'var(--text-sm)', marginBottom: 'var(--space-2)' }}>
                                {error}
                            </div>
                        )}
                        <div className="input-group">
                            <label className="input-label">Full Name</label>
                            <input type="text" className="input" placeholder="Arjun Mehta" value={fullName} onChange={(e) => setFullName(e.target.value)} style={{ padding: 'var(--space-2-5) var(--space-4)', border: '1px solid var(--neutral-200)', borderRadius: 'var(--radius-md)' }} />
                        </div>
                        <div className="input-group">
                            <label className="input-label">Email</label>
                            <input type="email" className="input" placeholder="arjun@example.com" value={email} onChange={(e) => setEmail(e.target.value)} style={{ padding: 'var(--space-2-5) var(--space-4)', border: '1px solid var(--neutral-200)', borderRadius: 'var(--radius-md)' }} />
                        </div>
                        <div className="input-group">
                            <label className="input-label">Password</label>
                            <input type="password" className="input" placeholder="Create a strong password" value={password} onChange={(e) => setPassword(e.target.value)} style={{ padding: 'var(--space-2-5) var(--space-4)', border: '1px solid var(--neutral-200)', borderRadius: 'var(--radius-md)' }} />
                        </div>
                        <button type="submit" className="btn btn-primary btn-lg" style={{ width: '100%', textAlign: 'center' }} disabled={loading}>
                            {loading ? 'Creating Account…' : 'Create Account'}
                        </button>
                    </form>

                    <p className="auth-switch">
                        Already have an account?{' '}
                        <Link href="/login" className="auth-switch-link">Log in</Link>
                    </p>
                </div>
            </div>
        </div>
    );
}
