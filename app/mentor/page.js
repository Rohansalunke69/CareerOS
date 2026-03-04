'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import api from '../lib/api';
import Header from '../components/Header';
import './mentor-dashboard.css';

function StatCard({ icon, label, value, color, loading }) {
    return (
        <div className="mt-stat-card">
            <div className="mt-stat-icon" style={{ background: `${color}15`, color }}>
                {icon}
            </div>
            <div className="mt-stat-info">
                <span className="mt-stat-label">{label}</span>
                <span className="mt-stat-value">{loading ? '…' : value}</span>
            </div>
        </div>
    );
}

export default function MentorDashboard() {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [userName, setUserName] = useState('');

    useEffect(() => {
        const user = api.getUser();
        if (user?.full_name) setUserName(user.full_name.split(' ')[0]);

        api.get('/mentors/dashboard')
            .then(d => setData(d))
            .catch(() => { })
            .finally(() => setLoading(false));
    }, []);

    const stats = data?.stats || {};
    const bookings = data?.recent_bookings || [];

    const hour = new Date().getHours();
    const greeting = hour < 12 ? 'Good Morning' : hour < 17 ? 'Good Afternoon' : 'Good Evening';

    return (
        <>
            <Header title={`${greeting}, ${userName || 'Mentor'}`} subtitle="Mentor Command Center" />
            <div className="mt-dash">
                {/* Stats Grid */}
                <div className="mt-stats-grid">
                    <StatCard
                        icon={<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="4" width="18" height="18" rx="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" /></svg>}
                        label="Total Sessions"
                        value={stats.total_sessions ?? 0}
                        color="#6366f1"
                        loading={loading}
                    />
                    <StatCard
                        icon={<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 1v22M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" /></svg>}
                        label="Earnings"
                        value={`₹${(stats.total_earnings ?? 0).toLocaleString('en-IN')}`}
                        color="#10b981"
                        loading={loading}
                    />
                    <StatCard
                        icon={<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" /></svg>}
                        label="Rating"
                        value={stats.rating ? `${stats.rating.toFixed(1)} ★` : 'N/A'}
                        color="#f59e0b"
                        loading={loading}
                    />
                    <StatCard
                        icon={<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></svg>}
                        label="Pending"
                        value={stats.pending_sessions ?? 0}
                        color="#8b5cf6"
                        loading={loading}
                    />
                </div>

                <div className="mt-grid">
                    {/* Recent Sessions */}
                    <div className="mt-card">
                        <div className="mt-card-header">
                            <h3 className="mt-card-title">Recent Sessions</h3>
                            <Link href="/mentor/sessions" className="mt-link">View All →</Link>
                        </div>
                        {loading ? (
                            <div className="mt-empty">Loading sessions…</div>
                        ) : bookings.length > 0 ? (
                            <table className="mt-table">
                                <thead>
                                    <tr>
                                        <th>Date</th>
                                        <th>Duration</th>
                                        <th>Amount</th>
                                        <th>Status</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {bookings.slice(0, 6).map(b => (
                                        <tr key={b.id}>
                                            <td>{new Date(b.scheduled_at).toLocaleDateString('en-IN', { month: 'short', day: 'numeric', year: 'numeric' })}</td>
                                            <td>{b.duration_minutes} min</td>
                                            <td>₹{b.amount.toLocaleString('en-IN')}</td>
                                            <td><span className={`mt-status-badge ${b.status}`}>{b.status}</span></td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        ) : (
                            <div className="mt-empty">
                                <p>No sessions yet. Mentees will show up here once they book!</p>
                            </div>
                        )}
                    </div>

                    {/* Quick Actions */}
                    <div className="mt-card">
                        <h3 className="mt-card-title" style={{ marginBottom: 'var(--space-4)' }}>Quick Actions</h3>
                        <div className="mt-actions-list">
                            <Link href="/mentor/sessions" className="mt-action-item">
                                <div className="mt-action-icon" style={{ background: '#6366f115', color: '#6366f1' }}>
                                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="4" width="18" height="18" rx="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" /></svg>
                                </div>
                                <div className="mt-action-info">
                                    <span className="mt-action-label">View Sessions</span>
                                    <span className="mt-action-desc">Manage your mentoring sessions</span>
                                </div>
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="9 18 15 12 9 6" /></svg>
                            </Link>
                            <Link href="/mentor/messages" className="mt-action-item">
                                <div className="mt-action-icon" style={{ background: '#10b98115', color: '#10b981' }}>
                                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" /></svg>
                                </div>
                                <div className="mt-action-info">
                                    <span className="mt-action-label">Messages</span>
                                    <span className="mt-action-desc">Chat with your mentees</span>
                                </div>
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="9 18 15 12 9 6" /></svg>
                            </Link>
                            <Link href="/mentor/settings" className="mt-action-item">
                                <div className="mt-action-icon" style={{ background: '#f59e0b15', color: '#f59e0b' }}>
                                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33" /></svg>
                                </div>
                                <div className="mt-action-info">
                                    <span className="mt-action-label">Profile Settings</span>
                                    <span className="mt-action-desc">Update your mentor profile</span>
                                </div>
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="9 18 15 12 9 6" /></svg>
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}
