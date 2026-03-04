'use client';
import { useState, useEffect } from 'react';
import api from '../../lib/api';
import Header from '../../components/Header';
import '../mentor-dashboard.css';

export default function MentorSessionsPage() {
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all');

    useEffect(() => {
        api.get('/mentors/bookings/mentor')
            .then(data => setBookings(Array.isArray(data) ? data : []))
            .catch(() => setBookings([]))
            .finally(() => setLoading(false));
    }, []);

    const filtered = filter === 'all'
        ? bookings
        : bookings.filter(b => b.status === filter);

    return (
        <>
            <Header title="Sessions" subtitle="Manage your mentoring sessions" />
            <div className="mt-sessions-content">
                {/* Filter tabs */}
                <div style={{ display: 'flex', gap: 'var(--space-2)', marginBottom: 'var(--space-5)' }}>
                    {['all', 'pending', 'confirmed', 'completed', 'cancelled'].map(tab => (
                        <button
                            key={tab}
                            onClick={() => setFilter(tab)}
                            className="btn btn-sm"
                            style={{
                                background: filter === tab ? 'var(--primary-600)' : 'white',
                                color: filter === tab ? 'white' : 'var(--neutral-600)',
                                border: `1px solid ${filter === tab ? 'var(--primary-600)' : 'var(--neutral-200)'}`,
                                borderRadius: 'var(--radius-lg)',
                                padding: 'var(--space-1-5) var(--space-4)',
                                fontSize: 'var(--text-sm)',
                                cursor: 'pointer',
                                textTransform: 'capitalize',
                            }}
                        >
                            {tab} {tab !== 'all' ? `(${bookings.filter(b => b.status === tab).length})` : `(${bookings.length})`}
                        </button>
                    ))}
                </div>

                <div className="mt-sessions-card">
                    {loading ? (
                        <div className="mt-empty">Loading sessions…</div>
                    ) : filtered.length > 0 ? (
                        <table className="mt-table">
                            <thead>
                                <tr>
                                    <th>Date & Time</th>
                                    <th>Duration</th>
                                    <th>Amount</th>
                                    <th>Notes</th>
                                    <th>Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filtered.map(b => (
                                    <tr key={b.id}>
                                        <td>
                                            <div style={{ display: 'flex', flexDirection: 'column' }}>
                                                <span style={{ fontWeight: 'var(--weight-semibold)' }}>
                                                    {new Date(b.scheduled_at).toLocaleDateString('en-IN', { month: 'short', day: 'numeric', year: 'numeric' })}
                                                </span>
                                                <span style={{ fontSize: 'var(--text-xs)', color: 'var(--neutral-400)' }}>
                                                    {new Date(b.scheduled_at).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true })}
                                                </span>
                                            </div>
                                        </td>
                                        <td>{b.duration_minutes} min</td>
                                        <td style={{ fontWeight: 'var(--weight-semibold)' }}>₹{b.amount.toLocaleString('en-IN')}</td>
                                        <td style={{ maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                            {b.notes || '—'}
                                        </td>
                                        <td><span className={`mt-status-badge ${b.status}`}>{b.status}</span></td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    ) : (
                        <div className="mt-empty">
                            {filter === 'all'
                                ? 'No sessions yet. When mentees book with you, they will appear here.'
                                : `No ${filter} sessions.`
                            }
                        </div>
                    )}
                </div>
            </div>
        </>
    );
}
