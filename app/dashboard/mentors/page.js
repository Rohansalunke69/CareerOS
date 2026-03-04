'use client';
import { useState, useEffect } from 'react';
import api from '../../lib/api';
import Header from '../../components/Header';
import './mentors.css';

const BRAND_COLORS = ['#4f5dd4', '#10b981', '#f5a623', '#8b5cf6', '#ef4444', '#0ea5e9', '#f97316'];

const expertiseFilters = ['All', 'Frontend', 'Backend', 'System Design', 'ML/AI', 'DevOps', 'Product', 'Design'];

export default function MentorsPage() {
    const [mentors, setMentors] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [activeFilter, setActiveFilter] = useState('All');
    const [selectedMentor, setSelectedMentor] = useState(null);
    const [bookingNotes, setBookingNotes] = useState('');
    const [bookingDate, setBookingDate] = useState('');
    const [booking, setBooking] = useState(false);
    const [bookingMsg, setBookingMsg] = useState(null);

    useEffect(() => {
        api.getMentors()
            .then((data) => {
                const mapped = (Array.isArray(data) ? data : []).map((m, i) => ({
                    id: m.id,
                    name: m.user_name || `Mentor #${m.id}`,
                    title: m.headline || '',
                    expertise: m.expertise || [],
                    rating: m.rating ?? 0,
                    sessions: m.total_sessions ?? 0,
                    price: m.hourly_rate ?? 0,
                    currency: m.currency || 'INR',
                    avatar: (m.user_name || '??').split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase(),
                    color: BRAND_COLORS[i % BRAND_COLORS.length],
                    available: true, // API doesn't return availability, assume available if listed
                    verified: m.is_verified,
                }));
                setMentors(mapped);
            })
            .catch((err) => setError(err.message))
            .finally(() => setLoading(false));
    }, []);

    // Client-side filter
    const filtered = activeFilter === 'All'
        ? mentors
        : mentors.filter(m => m.expertise.some(e => e.toLowerCase().includes(activeFilter.toLowerCase())));

    async function handleBook() {
        if (!selectedMentor || !bookingDate) return;
        setBooking(true);
        setBookingMsg(null);
        try {
            await api.bookMentor(selectedMentor.id, bookingDate, 30, bookingNotes);
            setBookingMsg('✅ Booking confirmed!');
            setTimeout(() => {
                setSelectedMentor(null);
                setBookingMsg(null);
                setBookingNotes('');
                setBookingDate('');
            }, 1500);
        } catch (err) {
            setBookingMsg(`❌ ${err.message}`);
        } finally {
            setBooking(false);
        }
    }

    return (
        <>
            <Header title="Mentors" subtitle="Connect with industry experts for personalized guidance" />
            <div className="mentors-content">
                {/* Filters */}
                <div className="mentors-filters">
                    <div className="filter-group">
                        {expertiseFilters.map((f) => (
                            <button
                                key={f}
                                className={`filter-chip ${activeFilter === f ? 'active' : ''}`}
                                onClick={() => setActiveFilter(f)}
                            >
                                {f}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Loading */}
                {loading && (
                    <div style={{ textAlign: 'center', padding: 'var(--space-12)', color: 'var(--neutral-400)' }}>
                        Loading mentors…
                    </div>
                )}

                {/* Error */}
                {!loading && error && (
                    <div style={{ textAlign: 'center', padding: 'var(--space-12)', color: 'var(--danger-500)' }}>
                        {error}
                    </div>
                )}

                {/* Empty */}
                {!loading && !error && filtered.length === 0 && (
                    <div style={{ textAlign: 'center', padding: 'var(--space-12)', color: 'var(--neutral-400)' }}>
                        {mentors.length === 0 ? 'No mentors available yet. Check back later!' : 'No mentors match the selected filter.'}
                    </div>
                )}

                {/* Mentor Grid */}
                {!loading && !error && filtered.length > 0 && (
                    <div className="mentors-grid">
                        {filtered.map((mentor, i) => (
                            <div key={mentor.id} className={`mentor-card card card-elevated animate-slide-up stagger-${i + 1}`}>
                                <div className="mentor-card-top">
                                    <div className="mentor-avatar" style={{ background: `linear-gradient(135deg, ${mentor.color}30, ${mentor.color}10)`, color: mentor.color }}>
                                        {mentor.avatar}
                                    </div>
                                    {mentor.verified && (
                                        <div className="mentor-status online">Verified</div>
                                    )}
                                </div>

                                <h3 className="mentor-name">{mentor.name}</h3>
                                <p className="mentor-title">{mentor.title}</p>

                                <div className="mentor-tags">
                                    {mentor.expertise.slice(0, 3).map((e) => (
                                        <span key={e} className="badge badge-primary">{e}</span>
                                    ))}
                                    {mentor.expertise.length > 3 && <span className="badge badge-neutral">+{mentor.expertise.length - 3}</span>}
                                </div>

                                <div className="mentor-stats-row">
                                    <div className="mentor-stat">
                                        <span className="mentor-stat-icon">⭐</span>
                                        <span className="mentor-stat-value">{mentor.rating.toFixed(1)}</span>
                                    </div>
                                    <div className="mentor-stat">
                                        <span className="mentor-stat-value">{mentor.sessions}</span>
                                        <span className="mentor-stat-label">sessions</span>
                                    </div>
                                </div>

                                <div className="mentor-card-footer">
                                    <div className="mentor-price">
                                        <span className="price-value">₹{mentor.price.toLocaleString()}</span>
                                        <span className="price-unit">/hour</span>
                                    </div>
                                    <button
                                        className="btn btn-primary"
                                        onClick={() => { setSelectedMentor(mentor); setBookingMsg(null); setBookingNotes(''); setBookingDate(''); }}
                                    >
                                        Book Session
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {/* Booking Modal */}
                {selectedMentor && (
                    <div className="modal-overlay" onClick={() => setSelectedMentor(null)}>
                        <div className="modal-content card animate-scale-in" onClick={(e) => e.stopPropagation()}>
                            <div className="modal-header">
                                <h2>Book Session with {selectedMentor.name}</h2>
                                <button className="btn btn-ghost btn-icon" onClick={() => setSelectedMentor(null)}>✕</button>
                            </div>

                            <div className="booking-mentor-info">
                                <div className="mentor-avatar" style={{ background: `linear-gradient(135deg, ${selectedMentor.color}30, ${selectedMentor.color}10)`, color: selectedMentor.color, width: 56, height: 56, fontSize: '20px' }}>
                                    {selectedMentor.avatar}
                                </div>
                                <div>
                                    <h3 style={{ fontSize: 'var(--text-lg)' }}>{selectedMentor.name}</h3>
                                    <p style={{ fontSize: 'var(--text-sm)', color: 'var(--neutral-500)' }}>{selectedMentor.title}</p>
                                </div>
                            </div>

                            <div className="booking-section">
                                <label className="input-label">Select Date & Time</label>
                                <input
                                    type="datetime-local"
                                    className="input"
                                    style={{ width: '100%', padding: 'var(--space-2-5) var(--space-4)', border: '1px solid var(--neutral-200)', borderRadius: 'var(--radius-md)' }}
                                    value={bookingDate}
                                    onChange={(e) => setBookingDate(e.target.value)}
                                />
                            </div>

                            <div className="booking-section">
                                <label className="input-label">Additional Notes (Optional)</label>
                                <textarea
                                    className="input" rows="3"
                                    placeholder="Tell the mentor what you'd like to discuss..."
                                    style={{ width: '100%', padding: 'var(--space-3) var(--space-4)', border: '1px solid var(--neutral-200)', borderRadius: 'var(--radius-md)', resize: 'vertical' }}
                                    value={bookingNotes}
                                    onChange={(e) => setBookingNotes(e.target.value)}
                                ></textarea>
                            </div>

                            <div className="booking-total">
                                <span>Session Fee (30 min)</span>
                                <span className="booking-price">₹{Math.round(selectedMentor.price / 2).toLocaleString()}</span>
                            </div>

                            {bookingMsg && (
                                <div style={{ textAlign: 'center', padding: 'var(--space-2)', fontSize: 'var(--text-sm)' }}>
                                    {bookingMsg}
                                </div>
                            )}

                            <button
                                className="btn btn-accent btn-lg"
                                style={{ width: '100%' }}
                                disabled={!bookingDate || booking}
                                onClick={handleBook}
                            >
                                {booking ? 'Booking…' : `Confirm Booking — ₹${Math.round(selectedMentor.price / 2).toLocaleString()}`}
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </>
    );
}

