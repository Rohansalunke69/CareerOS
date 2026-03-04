'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import api from '../lib/api';
import Header from '../components/Header';
import './dashboard.css';

/* SVG Icon Components */
function Icon({ d, size = 16, stroke = 'currentColor', fill = 'none' }) {
    return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill={fill} stroke={stroke}
            strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            {typeof d === 'string' ? <path d={d} /> : d}
        </svg>
    );
}

const icons = {
    trending: <><polyline points="23 6 13.5 15.5 8.5 10.5 1 18" /><polyline points="17 6 23 6 23 12" /></>,
    target: <><circle cx="12" cy="12" r="10" /><circle cx="12" cy="12" r="6" /><circle cx="12" cy="12" r="2" /></>,
    briefcase: <><rect x="2" y="7" width="20" height="14" rx="2" /><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" /></>,
    fileText: <><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /><line x1="16" y1="13" x2="8" y2="13" /><line x1="16" y1="17" x2="8" y2="17" /></>,
    zap: <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />,
    users: <><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></>,
    mic: <><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" /><path d="M19 10v2a7 7 0 0 1-14 0v-2" /><line x1="12" y1="19" x2="12" y2="23" /><line x1="8" y1="23" x2="16" y2="23" /></>,
    book: <><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" /><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" /></>,
    arrowUp: <><line x1="12" y1="19" x2="12" y2="5" /><polyline points="5 12 12 5 19 12" /></>,
    activity: <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />,
    clock: <><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></>,
    check: <polyline points="20 6 9 17 4 12" />,
    send: <><line x1="22" y1="2" x2="11" y2="13" /><polygon points="22 2 15 22 11 13 2 9 22 2" /></>,
    calendar: <><rect x="3" y="4" width="18" height="18" rx="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" /></>,
};

const skillData = [
    { name: 'React', level: 90, color: '#4f5dd4' },
    { name: 'JavaScript', level: 85, color: '#f5a623' },
    { name: 'Node.js', level: 72, color: '#10b981' },
    { name: 'System Design', level: 65, color: '#8b5cf6' },
    { name: 'TypeScript', level: 78, color: '#0ea5e9' },
];

const topJobs = [
    { id: 1, title: 'Senior Frontend Developer', company: 'TechNova', location: 'Mumbai', match: 92, salary: '₹18-24L', color: '#4f5dd4' },
    { id: 2, title: 'Product Designer', company: 'InnovaSoft', location: 'Pune', match: 88, salary: '₹14-20L', color: '#10b981' },
    { id: 3, title: 'Full Stack Engineer', company: 'CloudNet', location: 'Remote', match: 85, salary: '₹20-28L', color: '#f5a623' },
    { id: 4, title: 'SDE Intern', company: 'GlobalLogic', location: 'Bengaluru', match: 79, salary: '₹40K/mo', color: '#8b5cf6' },
];

const activityLog = [
    { action: 'Applied', detail: 'Senior Frontend Dev at TechNova', time: '2h ago', type: 'send' },
    { action: 'Score +8', detail: 'Career score improved to 76', time: '5h ago', type: 'trending' },
    { action: 'Matched', detail: 'Product Designer at InnovaSoft — 88%', time: '1d ago', type: 'target' },
    { action: 'Booked', detail: 'Mentor session with Ananya Desai', time: '1d ago', type: 'calendar' },
    { action: 'Completed', detail: 'React Advanced Patterns course', time: '2d ago', type: 'check' },
];

/* Mini sparkline chart component */
function Sparkline({ data, width = 120, height = 32, color = 'var(--primary-500)' }) {
    const max = Math.max(...data);
    const min = Math.min(...data);
    const range = max - min || 1;
    const points = data.map((v, i) => {
        const x = (i / (data.length - 1)) * width;
        const y = height - ((v - min) / range) * (height - 4) - 2;
        return `${x},${y}`;
    }).join(' ');
    const areaPoints = `0,${height} ${points} ${width},${height}`;

    return (
        <svg width={width} height={height} className="sparkline">
            <defs>
                <linearGradient id="sparkGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={color} stopOpacity="0.15" />
                    <stop offset="100%" stopColor={color} stopOpacity="0.01" />
                </linearGradient>
            </defs>
            <polygon points={areaPoints} fill="url(#sparkGrad)" />
            <polyline points={points} fill="none" stroke={color} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
        </svg>
    );
}

/* Ring progress */
function Ring({ value, max = 100, size = 40, strokeWidth = 3.5, color = 'var(--primary-500)' }) {
    const r = (size - strokeWidth) / 2;
    const c = 2 * Math.PI * r;
    const offset = c * (1 - value / max);
    return (
        <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
            <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--neutral-100)" strokeWidth={strokeWidth} />
            <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={strokeWidth}
                strokeDasharray={c} strokeDashoffset={offset} strokeLinecap="round" />
        </svg>
    );
}

export default function DashboardPage() {
    const hour = new Date().getHours();
    const greeting = hour < 12 ? 'Good Morning' : hour < 17 ? 'Good Afternoon' : 'Good Evening';

    const [userName, setUserName] = useState('');
    useEffect(() => {
        const user = api.getUser();
        if (user && user.full_name) {
            setUserName(user.full_name.split(' ')[0]);
        }
    }, []);

    return (
        <>
            <Header title={`${greeting}, ${userName || 'there'}`} subtitle="Your Career Intelligence Dashboard" />
            <div className="dash">
                <div className="bento animate-slide-up">

                    {/* Career Score — Large card */}
                    <div className="b-card b-career-score">
                        <div className="b-head">
                            <div className="b-head-left">
                                <span className="b-label">Career Score</span>
                                <div className="b-value-row">
                                    <span className="b-big-number">76</span>
                                    <span className="b-trend up">
                                        <Icon d={icons.arrowUp} size={12} />
                                        +8%
                                    </span>
                                </div>
                            </div>
                            <span className="b-period">Last 6 months</span>
                        </div>
                        <div className="b-chart-area">
                            <Sparkline data={[42, 48, 51, 55, 58, 54, 60, 63, 68, 72, 70, 76]} width={440} height={100} />
                        </div>
                        <div className="b-score-footer">
                            <div className="b-score-stat">
                                <span className="b-stat-val">Top 25%</span>
                                <span className="b-stat-lbl">Percentile</span>
                            </div>
                            <div className="b-score-stat">
                                <span className="b-stat-val">82</span>
                                <span className="b-stat-lbl">ATS Score</span>
                            </div>
                            <div className="b-score-stat">
                                <span className="b-stat-val">12</span>
                                <span className="b-stat-lbl">Matches</span>
                            </div>
                            <div className="b-score-stat">
                                <span className="b-stat-val">₹12.8L</span>
                                <span className="b-stat-lbl">Est. Salary</span>
                            </div>
                        </div>
                    </div>

                    {/* Skills Breakdown */}
                    <div className="b-card b-skills">
                        <div className="b-head">
                            <span className="b-label">Skill Proficiency</span>
                            <Link href="/dashboard/skills" className="b-link">View All</Link>
                        </div>
                        <div className="skill-rows">
                            {skillData.map(s => (
                                <div key={s.name} className="skill-row">
                                    <span className="skill-name">{s.name}</span>
                                    <div className="skill-bar-track">
                                        <div className="skill-bar-fill" style={{ width: `${s.level}%`, background: s.color }}></div>
                                    </div>
                                    <span className="skill-pct" style={{ color: s.color }}>{s.level}%</span>
                                </div>
                            ))}
                        </div>
                        <div className="skill-missing">
                            <span className="skill-missing-label">Missing for 90%+ matches</span>
                            <div className="skill-chips">
                                {['Docker', 'AWS', 'GraphQL', 'MongoDB'].map(s => (
                                    <span key={s} className="skill-chip">{s}</span>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Market + Salary — Compact */}
                    <div className="b-card b-market">
                        <span className="b-label">Market Demand</span>
                        <div className="market-main">
                            <span className="market-status">High</span>
                            <span className="market-loc">Mumbai & Remote</span>
                        </div>
                        <div className="market-bars">
                            {[60, 80, 50, 90, 70, 85, 95, 75, 88, 92].map((h, i) => (
                                <div key={i} className="m-bar" style={{ height: `${h}%`, animationDelay: `${i * 60}ms` }}></div>
                            ))}
                        </div>
                    </div>

                    <div className="b-card b-salary">
                        <span className="b-label">Estimated Salary</span>
                        <div className="salary-main">
                            <span className="salary-num">₹12.8<span className="salary-unit">LPA</span></span>
                            <span className="b-trend up"><Icon d={icons.arrowUp} size={12} /> +18%</span>
                        </div>
                        <div className="salary-range-vis">
                            <div className="salary-track">
                                <div className="salary-fill"></div>
                                <div className="salary-marker"></div>
                            </div>
                            <div className="salary-labels">
                                <span>₹8L</span><span>₹18L</span>
                            </div>
                        </div>
                    </div>

                    {/* Job Matches */}
                    <div className="b-card b-jobs">
                        <div className="b-head">
                            <span className="b-label">Top Matches</span>
                            <Link href="/dashboard/jobs" className="b-link">All Jobs</Link>
                        </div>
                        <div className="job-list">
                            {topJobs.map(job => (
                                <div key={job.id} className="job-row">
                                    <div className="job-logo" style={{ color: job.color, background: `${job.color}12` }}>
                                        {job.company[0]}
                                    </div>
                                    <div className="job-info">
                                        <span className="job-title">{job.title}</span>
                                        <span className="job-meta">{job.company} · {job.location} · {job.salary}</span>
                                    </div>
                                    <div className="job-match-ring">
                                        <Ring value={job.match} size={38} strokeWidth={3} color={job.match >= 90 ? '#10b981' : job.match >= 80 ? '#4f5dd4' : '#f5a623'} />
                                        <span className="job-match-num">{job.match}%</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Activity Log */}
                    <div className="b-card b-activity">
                        <div className="b-head">
                            <span className="b-label">Activity Log</span>
                        </div>
                        <div className="act-log">
                            {activityLog.map((a, i) => (
                                <div key={i} className="act-row">
                                    <div className="act-icon-wrap">
                                        <Icon d={icons[a.type]} size={14} />
                                    </div>
                                    <div className="act-content">
                                        <span className="act-action">{a.action}</span>
                                        <span className="act-detail">{a.detail}</span>
                                    </div>
                                    <span className="act-time">{a.time}</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Quick Actions */}
                    <div className="b-card b-actions">
                        <span className="b-label">Quick Actions</span>
                        <div className="qa-list">
                            {[
                                { icon: 'fileText', label: 'Upload Resume', href: '/dashboard/resume' },
                                { icon: 'users', label: 'Book Mentor', href: '/dashboard/mentors' },
                                { icon: 'mic', label: 'Mock Interview', href: '/dashboard/interviews' },
                                { icon: 'book', label: 'Skill Courses', href: '/dashboard/skills' },
                            ].map(a => (
                                <Link key={a.label} href={a.href} className="qa-item">
                                    <div className="qa-icon"><Icon d={icons[a.icon]} size={16} /></div>
                                    <span className="qa-text">{a.label}</span>
                                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="9 18 15 12 9 6" /></svg>
                                </Link>
                            ))}
                        </div>
                    </div>

                    {/* Upcoming */}
                    <div className="b-card b-upcoming">
                        <div className="b-head">
                            <span className="b-label">Upcoming</span>
                            <Link href="/dashboard/interviews" className="b-link">View All</Link>
                        </div>
                        <div className="upcoming-list">
                            {[
                                { title: 'Mentor Session', sub: 'Ananya Desai', time: 'Today, 7:00 PM', urgent: true },
                                { title: 'Mock Interview', sub: 'System Design', time: 'Tomorrow, 10 AM', urgent: false },
                                { title: 'TechNova Interview', sub: 'Technical R1', time: 'Mar 7, 3 PM', urgent: false },
                            ].map((e, i) => (
                                <div key={i} className={`up-row ${e.urgent ? 'up-urgent' : ''}`}>
                                    <div className="up-icon"><Icon d={icons.clock} size={14} /></div>
                                    <div className="up-info">
                                        <span className="up-title">{e.title}</span>
                                        <span className="up-sub">{e.sub}</span>
                                    </div>
                                    <div className="up-right">
                                        <span className="up-time">{e.time}</span>
                                        <button className="btn btn-sm btn-secondary">{e.urgent ? 'Join' : 'Prep'}</button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Streak */}
                    <div className="b-card b-streak">
                        <span className="b-label">Career Streak</span>
                        <div className="streak-grid">
                            {Array.from({ length: 28 }, (_, i) => {
                                const intensity = i < 5 ? 1 : i < 10 ? 2 : i < 14 ? 3 : i < 18 ? 4 : 0;
                                return <div key={i} className={`streak-cell si-${intensity}`}></div>;
                            })}
                        </div>
                        <div className="streak-stats">
                            <span className="streak-num">18<span className="streak-lbl"> day streak</span></span>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}
