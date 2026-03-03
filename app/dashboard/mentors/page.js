'use client';
import { useState } from 'react';
import Header from '../../components/Header';
import './mentors.css';

const mentors = [
    {
        id: 1, name: 'Ananya Desai', title: 'Staff Engineer at Google',
        expertise: ['System Design', 'DSA', 'Career Strategy'], rating: 4.9, reviews: 127,
        price: 2500, sessions: 340, avatar: 'AD', color: '#4f5dd4',
        bio: 'Ex-Amazon, 12+ years in tech. Helped 200+ engineers crack FAANG interviews.',
        available: true, languages: ['English', 'Hindi'],
    },
    {
        id: 2, name: 'Vikram Patel', title: 'CTO at FinTech Startup',
        expertise: ['Backend', 'Architecture', 'Startups'], rating: 4.8, reviews: 89,
        price: 3000, sessions: 210, avatar: 'VP', color: '#10b981',
        bio: 'Built systems handling 10M+ transactions. Passionate about mentoring the next gen.',
        available: true, languages: ['English', 'Gujarati'],
    },
    {
        id: 3, name: 'Shreya Iyer', title: 'Senior PM at Microsoft',
        expertise: ['Product Management', 'UX', 'Career Switch'], rating: 4.9, reviews: 156,
        price: 2000, sessions: 420, avatar: 'SI', color: '#f5a623',
        bio: 'Transitioned from engineering to PM. Now helping others make the same leap.',
        available: false, languages: ['English', 'Tamil'],
    },
    {
        id: 4, name: 'Rohit Agarwal', title: 'ML Lead at DeepMind',
        expertise: ['Machine Learning', 'Python', 'Research'], rating: 4.7, reviews: 64,
        price: 3500, sessions: 130, avatar: 'RA', color: '#8b5cf6',
        bio: 'PhD from IIT Delhi. Published 15+ papers. Making AI accessible to everyone.',
        available: true, languages: ['English', 'Hindi'],
    },
    {
        id: 5, name: 'Kavita Nair', title: 'Design Lead at Swiggy',
        expertise: ['UI/UX Design', 'Figma', 'Portfolio Review'], rating: 4.8, reviews: 98,
        price: 1800, sessions: 275, avatar: 'KN', color: '#ef4444',
        bio: '8+ years in design. Specializes in product design for Indian market.',
        available: true, languages: ['English', 'Malayalam'],
    },
    {
        id: 6, name: 'Arjun Reddy', title: 'DevOps Architect at AWS',
        expertise: ['DevOps', 'Cloud', 'Kubernetes'], rating: 4.6, reviews: 45,
        price: 2800, sessions: 95, avatar: 'AR', color: '#0ea5e9',
        bio: 'AWS certified expert. Helped 50+ startups build scalable infrastructure.',
        available: true, languages: ['English', 'Telugu'],
    },
];

const expertiseFilters = ['All', 'Frontend', 'Backend', 'System Design', 'ML/AI', 'DevOps', 'Product', 'Design'];

export default function MentorsPage() {
    const [activeFilter, setActiveFilter] = useState('All');
    const [selectedMentor, setSelectedMentor] = useState(null);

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

                {/* Mentor Grid */}
                <div className="mentors-grid">
                    {mentors.map((mentor, i) => (
                        <div key={mentor.id} className={`mentor-card card card-elevated animate-slide-up stagger-${i + 1}`}>
                            <div className="mentor-card-top">
                                <div className="mentor-avatar" style={{ background: `linear-gradient(135deg, ${mentor.color}30, ${mentor.color}10)`, color: mentor.color }}>
                                    {mentor.avatar}
                                </div>
                                <div className={`mentor-status ${mentor.available ? 'online' : 'offline'}`}>
                                    {mentor.available ? 'Available' : 'Busy'}
                                </div>
                            </div>

                            <h3 className="mentor-name">{mentor.name}</h3>
                            <p className="mentor-title">{mentor.title}</p>

                            <div className="mentor-tags">
                                {mentor.expertise.map((e) => (
                                    <span key={e} className="badge badge-primary">{e}</span>
                                ))}
                            </div>

                            <p className="mentor-bio">{mentor.bio}</p>

                            <div className="mentor-stats-row">
                                <div className="mentor-stat">
                                    <span className="mentor-stat-icon">⭐</span>
                                    <span className="mentor-stat-value">{mentor.rating}</span>
                                    <span className="mentor-stat-label">({mentor.reviews})</span>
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
                                    className={`btn ${mentor.available ? 'btn-primary' : 'btn-secondary'}`}
                                    disabled={!mentor.available}
                                    onClick={() => setSelectedMentor(mentor)}
                                >
                                    {mentor.available ? 'Book Session' : 'Unavailable'}
                                </button>
                            </div>
                        </div>
                    ))}
                </div>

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
                                <label className="input-label">Select Topic</label>
                                <select className="input" style={{ width: '100%', padding: 'var(--space-2-5) var(--space-4)', border: '1px solid var(--neutral-200)', borderRadius: 'var(--radius-md)' }}>
                                    <option>Career Strategy & Planning</option>
                                    <option>Technical Mock Interview</option>
                                    <option>Resume & Portfolio Review</option>
                                    <option>Skill Development Guidance</option>
                                    <option>Salary Negotiation Tips</option>
                                </select>
                            </div>

                            <div className="booking-section">
                                <label className="input-label">Select Date & Time</label>
                                <div className="booking-slots">
                                    {['Today 6PM', 'Tomorrow 10AM', 'Tomorrow 3PM', 'Mar 5 11AM', 'Mar 5 5PM'].map((slot) => (
                                        <button key={slot} className="slot-btn">{slot}</button>
                                    ))}
                                </div>
                            </div>

                            <div className="booking-section">
                                <label className="input-label">Additional Notes (Optional)</label>
                                <textarea className="input" rows="3" placeholder="Tell the mentor what you'd like to discuss..." style={{ width: '100%', padding: 'var(--space-3) var(--space-4)', border: '1px solid var(--neutral-200)', borderRadius: 'var(--radius-md)', resize: 'vertical' }}></textarea>
                            </div>

                            <div className="booking-total">
                                <span>Session Fee</span>
                                <span className="booking-price">₹{selectedMentor.price.toLocaleString()}</span>
                            </div>

                            <button className="btn btn-accent btn-lg" style={{ width: '100%' }}>
                                Confirm Booking — ₹{selectedMentor.price.toLocaleString()}
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </>
    );
}
