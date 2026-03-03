'use client';
import Header from '../../components/Header';
import './interviews.css';

const interviews = [
    { id: 1, company: 'TechNova', role: 'Senior Frontend Developer', type: 'Technical Round 1', date: 'Mar 5, 2026', time: '2:00 PM', mode: 'Video Call', status: 'upcoming', logo: 'T', color: '#4f5dd4', interviewer: 'Rajesh Kumar' },
    { id: 2, company: 'CloudNet Systems', role: 'Full Stack Developer', type: 'HR Screening', date: 'Mar 7, 2026', time: '11:00 AM', mode: 'Phone', status: 'upcoming', logo: 'C', color: '#f5a623', interviewer: 'Meera Sharma' },
    { id: 3, company: 'InnovaSoft', role: 'Product Designer', type: 'Portfolio Review', date: 'Feb 28, 2026', time: '3:30 PM', mode: 'Video Call', status: 'completed', logo: 'I', color: '#10b981', interviewer: 'Amit Patel', feedback: 'Strong design thinking. Move to next round.' },
    { id: 4, company: 'GlobalLogic', role: 'SDE Intern', type: 'Coding Round', date: 'Feb 22, 2026', time: '10:00 AM', mode: 'Online', status: 'completed', logo: 'G', color: '#a78bfa', interviewer: 'System', feedback: 'Scored 4/5 problems. Time management needs work.' },
];

const mockInterviewTopics = [
    { topic: 'React & Hooks Deep Dive', difficulty: 'Medium', duration: '30 min', icon: '⚛️' },
    { topic: 'System Design: URL Shortener', difficulty: 'Hard', duration: '45 min', icon: '🏗️' },
    { topic: 'DSA: Trees & Graphs', difficulty: 'Medium', duration: '40 min', icon: '🌳' },
    { topic: 'Behavioral Questions', difficulty: 'Easy', duration: '25 min', icon: '💬' },
];

export default function InterviewsPage() {
    const upcoming = interviews.filter(i => i.status === 'upcoming');
    const past = interviews.filter(i => i.status === 'completed');

    return (
        <>
            <Header title="Interviews" subtitle="Manage upcoming interviews and practice with AI" />
            <div className="interviews-content">
                <div className="interviews-grid">
                    {/* Upcoming */}
                    <div>
                        <h3 className="section-label">Upcoming Interviews</h3>
                        {upcoming.length === 0 ? (
                            <div className="card" style={{ padding: 'var(--space-8)', textAlign: 'center', color: 'var(--neutral-400)' }}>No upcoming interviews</div>
                        ) : (
                            <div className="interview-list">
                                {upcoming.map((int) => (
                                    <div key={int.id} className="card card-elevated interview-card">
                                        <div className="interview-top">
                                            <div className="interview-logo" style={{ background: `${int.color}15`, color: int.color }}>{int.logo}</div>
                                            <div className="interview-info">
                                                <span className="interview-company">{int.company}</span>
                                                <span className="interview-role">{int.role}</span>
                                            </div>
                                            <span className="badge badge-info">{int.type}</span>
                                        </div>
                                        <div className="interview-details">
                                            <div className="interview-detail">📅 <span>{int.date}</span></div>
                                            <div className="interview-detail">🕐 <span>{int.time}</span></div>
                                            <div className="interview-detail">📹 <span>{int.mode}</span></div>
                                            <div className="interview-detail">👤 <span>{int.interviewer}</span></div>
                                        </div>
                                        <div className="interview-actions">
                                            <button className="btn btn-primary btn-sm">Join Meeting</button>
                                            <button className="btn btn-secondary btn-sm">Prep Notes</button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}

                        <h3 className="section-label" style={{ marginTop: 'var(--space-8)' }}>Past Interviews</h3>
                        <div className="interview-list">
                            {past.map((int) => (
                                <div key={int.id} className="card interview-card past">
                                    <div className="interview-top">
                                        <div className="interview-logo" style={{ background: `${int.color}15`, color: int.color }}>{int.logo}</div>
                                        <div className="interview-info">
                                            <span className="interview-company">{int.company}</span>
                                            <span className="interview-role">{int.role} — {int.type}</span>
                                        </div>
                                        <span className="badge badge-neutral">{int.date}</span>
                                    </div>
                                    {int.feedback && <div className="interview-feedback">💡 {int.feedback}</div>}
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* AI Mock Interviews */}
                    <div>
                        <h3 className="section-label">AI Mock Interviews</h3>
                        <div className="mock-list">
                            {mockInterviewTopics.map((mock, i) => (
                                <div key={i} className="card mock-card">
                                    <span className="mock-icon">{mock.icon}</span>
                                    <div className="mock-info">
                                        <span className="mock-topic">{mock.topic}</span>
                                        <span className="mock-meta">{mock.difficulty} · {mock.duration}</span>
                                    </div>
                                    <button className="btn btn-accent btn-sm">Practice</button>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}
