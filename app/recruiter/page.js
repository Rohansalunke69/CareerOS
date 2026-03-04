'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import api from '../lib/api';
import Header from '../components/Header';
import './recruiter-dashboard.css';

function StatCard({ icon, label, value, change, color, loading }) {
    return (
        <div className="rc-stat-card">
            <div className="rc-stat-icon" style={{ background: `${color}15`, color }}>
                {icon}
            </div>
            <div className="rc-stat-info">
                <span className="rc-stat-label">{label}</span>
                <span className="rc-stat-value">{loading ? '…' : value}</span>
            </div>
            {change && (
                <span className={`rc-stat-change ${change > 0 ? 'positive' : ''}`}>
                    {change > 0 ? '↑' : '↓'} {Math.abs(change)}%
                </span>
            )}
        </div>
    );
}

export default function RecruiterDashboard() {
    const [stats, setStats] = useState(null);
    const [jobs, setJobs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [userName, setUserName] = useState('');

    useEffect(() => {
        const user = api.getUser();
        if (user?.full_name) {
            setUserName(user.full_name.split(' ')[0]);
        }

        Promise.allSettled([
            api.getRecruiterStats(),
            api.getRecruiterJobs(),
        ]).then(([statsRes, jobsRes]) => {
            if (statsRes.status === 'fulfilled') setStats(statsRes.value);
            if (jobsRes.status === 'fulfilled') setJobs(jobsRes.value || []);
        }).finally(() => setLoading(false));
    }, []);

    const hour = new Date().getHours();
    const greeting = hour < 12 ? 'Good Morning' : hour < 17 ? 'Good Afternoon' : 'Good Evening';

    // Recent applications from jobs
    const recentApps = jobs
        .filter(j => j.applicant_count > 0)
        .sort((a, b) => (b.applicant_count || 0) - (a.applicant_count || 0))
        .slice(0, 5);

    return (
        <>
            <Header title={`${greeting}, ${userName || 'Recruiter'}`} subtitle="Recruitment Command Center" />
            <div className="rc-dash">
                {/* Stats Grid */}
                <div className="rc-stats-grid">
                    <StatCard
                        icon={<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="2" y="7" width="20" height="14" rx="2" /><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" /></svg>}
                        label="Total Jobs"
                        value={stats?.total_jobs ?? 0}
                        change={12}
                        color="#6366f1"
                        loading={loading}
                    />
                    <StatCard
                        icon={<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></svg>}
                        label="Active Postings"
                        value={stats?.active_jobs ?? 0}
                        change={8}
                        color="#10b981"
                        loading={loading}
                    />
                    <StatCard
                        icon={<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></svg>}
                        label="Total Applicants"
                        value={stats?.total_applicants ?? 0}
                        change={24}
                        color="#f59e0b"
                        loading={loading}
                    />
                    <StatCard
                        icon={<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="4" width="18" height="18" rx="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" /></svg>}
                        label="Interviews"
                        value={stats?.interviews ?? 0}
                        change={0}
                        color="#8b5cf6"
                        loading={loading}
                    />
                </div>

                <div className="rc-grid">
                    {/* Recent Job Performance */}
                    <div className="rc-card rc-performance">
                        <div className="rc-card-header">
                            <h3 className="rc-card-title">Job Performance</h3>
                            <Link href="/recruiter/jobs" className="rc-link">View All →</Link>
                        </div>
                        <div className="rc-table-wrap">
                            {loading ? (
                                <div className="rc-empty">Loading job data…</div>
                            ) : jobs.length > 0 ? (
                                <table className="rc-table">
                                    <thead>
                                        <tr>
                                            <th>Position</th>
                                            <th>Applicants</th>
                                            <th>Status</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {jobs.slice(0, 6).map(job => (
                                            <tr key={job.id}>
                                                <td>
                                                    <div className="rc-job-cell">
                                                        <span className="rc-job-title">{job.title}</span>
                                                        <span className="rc-job-loc">{job.location || 'Remote'}</span>
                                                    </div>
                                                </td>
                                                <td>
                                                    <span className="rc-applicant-count">{job.applicant_count || 0}</span>
                                                </td>
                                                <td>
                                                    <span className={`rc-status-badge ${job.is_active ? 'active' : 'closed'}`}>
                                                        {job.is_active ? 'Active' : 'Closed'}
                                                    </span>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            ) : (
                                <div className="rc-empty">
                                    <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="var(--neutral-300)" strokeWidth="1.5" strokeLinecap="round"><rect x="2" y="7" width="20" height="14" rx="2" /><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" /></svg>
                                    <p>No job postings yet.</p>
                                    <Link href="/recruiter/jobs" className="btn btn-primary btn-sm">Post Your First Job</Link>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Quick Actions */}
                    <div className="rc-card rc-actions">
                        <h3 className="rc-card-title">Quick Actions</h3>
                        <div className="rc-actions-list">
                            <Link href="/recruiter/jobs" className="rc-action-item">
                                <div className="rc-action-icon" style={{ background: '#6366f115', color: '#6366f1' }}>
                                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" /></svg>
                                </div>
                                <div className="rc-action-info">
                                    <span className="rc-action-label">Post New Job</span>
                                    <span className="rc-action-desc">Create a new job listing</span>
                                </div>
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="9 18 15 12 9 6" /></svg>
                            </Link>
                            <Link href="/recruiter/candidates" className="rc-action-item">
                                <div className="rc-action-icon" style={{ background: '#f59e0b15', color: '#f59e0b' }}>
                                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /></svg>
                                </div>
                                <div className="rc-action-info">
                                    <span className="rc-action-label">Review Candidates</span>
                                    <span className="rc-action-desc">Screen applications per job</span>
                                </div>
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="9 18 15 12 9 6" /></svg>
                            </Link>
                            <Link href="/recruiter/settings" className="rc-action-item">
                                <div className="rc-action-icon" style={{ background: '#10b98115', color: '#10b981' }}>
                                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9" /></svg>
                                </div>
                                <div className="rc-action-info">
                                    <span className="rc-action-label">Company Settings</span>
                                    <span className="rc-action-desc">Update company profile</span>
                                </div>
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="9 18 15 12 9 6" /></svg>
                            </Link>
                        </div>

                        {/* Top Jobs with Applicants */}
                        {recentApps.length > 0 && (
                            <div className="rc-top-applicants">
                                <h4 className="rc-sub-title">Top Roles by Applicants</h4>
                                {recentApps.map(job => (
                                    <div key={job.id} className="rc-top-row">
                                        <span className="rc-top-name">{job.title}</span>
                                        <div className="rc-top-bar-wrap">
                                            <div className="rc-top-bar" style={{ width: `${Math.min((job.applicant_count / Math.max(...recentApps.map(j => j.applicant_count))) * 100, 100)}%` }}></div>
                                        </div>
                                        <span className="rc-top-count">{job.applicant_count}</span>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </>
    );
}
