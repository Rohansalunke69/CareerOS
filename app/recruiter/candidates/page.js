'use client';
import { useState, useEffect } from 'react';
import api from '../../lib/api';
import Header from '../../components/Header';
import './candidates.css';

const STATUS_OPTIONS = [
    { value: 'applied', label: 'Applied', color: '#6366f1' },
    { value: 'screening', label: 'Screening', color: '#f59e0b' },
    { value: 'interview', label: 'Interview', color: '#8b5cf6' },
    { value: 'offered', label: 'Offered', color: '#10b981' },
    { value: 'rejected', label: 'Rejected', color: '#ef4444' },
];

export default function CandidatesPage() {
    const [jobs, setJobs] = useState([]);
    const [selectedJob, setSelectedJob] = useState(null);
    const [applications, setApplications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [appsLoading, setAppsLoading] = useState(false);

    useEffect(() => {
        async function loadJobs() {
            try {
                const data = await api.getRecruiterJobs();
                setJobs(data || []);
                if (data && data.length > 0) {
                    const firstWithApps = data.find(j => j.applicant_count > 0) || data[0];
                    setSelectedJob(firstWithApps);
                }
            } catch { }
            setLoading(false);
        }
        loadJobs();
    }, []);

    useEffect(() => {
        if (!selectedJob) return;
        setAppsLoading(true);
        api.getJobApplications(selectedJob.id)
            .then(data => setApplications(data || []))
            .catch(() => setApplications([]))
            .finally(() => setAppsLoading(false));
    }, [selectedJob]);

    async function handleStatusChange(appId, newStatus) {
        try {
            await api.updateApplicationStatus(appId, newStatus);
            setApplications(prev =>
                prev.map(a => a.id === appId ? { ...a, status: newStatus } : a)
            );
        } catch { }
    }

    const statusColor = (status) => STATUS_OPTIONS.find(s => s.value === status)?.color || '#6366f1';

    return (
        <>
            <Header title="Candidate Pipeline" subtitle="Review and manage applications" />
            <div className="cp-page">
                {loading ? (
                    <div className="cp-loading">Loading jobs…</div>
                ) : jobs.length === 0 ? (
                    <div className="cp-empty">
                        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="var(--neutral-300)" strokeWidth="1.5"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /></svg>
                        <h3>No candidates yet</h3>
                        <p>Post a job to start receiving applications.</p>
                    </div>
                ) : (
                    <div className="cp-layout">
                        {/* Job Selector */}
                        <div className="cp-sidebar">
                            <h3 className="cp-sidebar-title">Select Job</h3>
                            <div className="cp-job-list">
                                {jobs.map(job => (
                                    <button
                                        key={job.id}
                                        className={`cp-job-btn ${selectedJob?.id === job.id ? 'active' : ''}`}
                                        onClick={() => setSelectedJob(job)}
                                    >
                                        <span className="cp-job-name">{job.title}</span>
                                        <span className="cp-job-count">{job.applicant_count || 0}</span>
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Applications */}
                        <div className="cp-main">
                            {selectedJob && (
                                <div className="cp-header-bar">
                                    <div>
                                        <h3 className="cp-job-heading">{selectedJob.title}</h3>
                                        <p className="cp-job-meta">{selectedJob.company} · {selectedJob.location || 'Remote'}</p>
                                    </div>
                                    <span className="cp-app-count">{applications.length} applicant{applications.length !== 1 ? 's' : ''}</span>
                                </div>
                            )}

                            {appsLoading ? (
                                <div className="cp-loading">Loading applications…</div>
                            ) : applications.length === 0 ? (
                                <div className="cp-empty-apps">
                                    <p>No applications for this position yet.</p>
                                </div>
                            ) : (
                                <div className="cp-apps-list">
                                    {applications.map(app => (
                                        <div key={app.id} className="cp-app-card">
                                            <div className="cp-app-left">
                                                <div className="cp-app-avatar" style={{ background: statusColor(app.status) + '20', color: statusColor(app.status) }}>
                                                    {(app.applicant_name || 'A')[0].toUpperCase()}
                                                </div>
                                                <div className="cp-app-info">
                                                    <span className="cp-app-name">{app.applicant_name || `Applicant #${app.id}`}</span>
                                                    <span className="cp-app-email">{app.applicant_email || 'No email'}</span>
                                                    {app.match_score && (
                                                        <span className="cp-match-score">Match: {Math.round(app.match_score)}%</span>
                                                    )}
                                                </div>
                                            </div>
                                            <div className="cp-app-right">
                                                <select
                                                    className="cp-status-select"
                                                    value={app.status}
                                                    onChange={e => handleStatusChange(app.id, e.target.value)}
                                                    style={{ borderColor: statusColor(app.status), color: statusColor(app.status) }}
                                                >
                                                    {STATUS_OPTIONS.map(opt => (
                                                        <option key={opt.value} value={opt.value}>{opt.label}</option>
                                                    ))}
                                                </select>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </>
    );
}
