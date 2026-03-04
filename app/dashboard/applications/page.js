'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import api from '../../lib/api';
import Header from '../../components/Header';
import './applications.css';

const statusColors = { applied: 'info', screening: 'warning', interview: 'primary', offered: 'success', rejected: 'danger' };
const statusSteps = ['applied', 'screening', 'interview', 'offered'];

function formatDate(dateStr) {
    return new Date(dateStr).toLocaleDateString('en-IN', { month: 'short', day: 'numeric', year: 'numeric' });
}

export default function ApplicationsPage() {
    const [applications, setApplications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        api.getMyApplications()
            .then((data) => setApplications(Array.isArray(data) ? data : []))
            .catch((err) => setError(err.message))
            .finally(() => setLoading(false));
    }, []);

    const interviewCount = applications.filter(a => a.status === 'interview').length;
    const offerCount = applications.filter(a => a.status === 'offered').length;
    const successRate = applications.length > 0
        ? Math.round(applications.filter(a => a.status !== 'rejected').length / applications.length * 100)
        : 0;

    return (
        <>
            <Header title="Applications" subtitle="Track all your job applications" />
            <div className="apps-content">
                <div className="apps-summary">
                    <div className="card apps-stat"><span className="apps-stat-val">{loading ? '…' : applications.length}</span><span className="apps-stat-label">Total Applied</span></div>
                    <div className="card apps-stat"><span className="apps-stat-val">{loading ? '…' : interviewCount}</span><span className="apps-stat-label">Interviews</span></div>
                    <div className="card apps-stat"><span className="apps-stat-val">{loading ? '…' : offerCount}</span><span className="apps-stat-label">Offers</span></div>
                    <div className="card apps-stat"><span className="apps-stat-val">{loading ? '…' : `${successRate}%`}</span><span className="apps-stat-label">Success Rate</span></div>
                </div>

                {loading && (
                    <div style={{ textAlign: 'center', padding: 'var(--space-12)', color: 'var(--neutral-400)' }}>
                        Loading applications…
                    </div>
                )}

                {!loading && error && (
                    <div style={{ textAlign: 'center', padding: 'var(--space-12)', color: 'var(--danger-500)' }}>
                        {error}
                    </div>
                )}

                {!loading && !error && applications.length === 0 && (
                    <div className="card card-elevated" style={{ textAlign: 'center', padding: 'var(--space-12)', color: 'var(--neutral-400)' }}>
                        No applications yet. <Link href="/dashboard/jobs" style={{ color: 'var(--primary-500)' }}>Browse job matches</Link> and start applying!
                    </div>
                )}

                {!loading && !error && applications.length > 0 && (
                    <div className="card card-elevated">
                        <table className="table" style={{ width: '100%' }}>
                            <thead>
                                <tr>
                                    <th>Position</th>
                                    <th>Applied</th>
                                    <th>Match</th>
                                    <th>Status</th>
                                    <th>Progress</th>
                                </tr>
                            </thead>
                            <tbody>
                                {applications.map((app) => (
                                    <tr key={app.id}>
                                        <td>
                                            <div>
                                                <span style={{ fontWeight: 'var(--weight-semibold)', display: 'block' }}>
                                                    {app.job_title || `Job #${app.job_id}`}
                                                </span>
                                                {app.job_company && (
                                                    <span style={{ fontSize: 'var(--text-xs)', color: 'var(--neutral-500)' }}>
                                                        {app.job_company}
                                                    </span>
                                                )}
                                            </div>
                                        </td>
                                        <td><span style={{ color: 'var(--neutral-500)', fontSize: 'var(--text-sm)' }}>{formatDate(app.created_at)}</span></td>
                                        <td>
                                            {app.match_score != null ? (
                                                <span style={{ fontWeight: 'var(--weight-semibold)', color: app.match_score >= 80 ? 'var(--success-600)' : 'var(--neutral-600)' }}>
                                                    {Math.round(app.match_score)}%
                                                </span>
                                            ) : (
                                                <span style={{ color: 'var(--neutral-400)' }}>—</span>
                                            )}
                                        </td>
                                        <td><span className={`badge badge-${statusColors[app.status] || 'neutral'}`}>{app.status.charAt(0).toUpperCase() + app.status.slice(1)}</span></td>
                                        <td>
                                            <div className="app-progress-track">
                                                {statusSteps.map((step, i) => {
                                                    const currentIdx = statusSteps.indexOf(app.status);
                                                    const isRejected = app.status === 'rejected';
                                                    return (
                                                        <div key={step} className={`app-progress-dot ${i <= currentIdx && !isRejected ? 'filled' : ''} ${isRejected ? 'rejected' : ''}`} title={step}></div>
                                                    );
                                                })}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </>
    );
}

