'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import api from '../../lib/api';
import Header from '../../components/Header';
import './applications.css';

const statusColors = { Applied: 'info', Screening: 'warning', Interview: 'primary', Offer: 'success', Rejected: 'danger' };
const statusSteps = ['Applied', 'Screening', 'Interview', 'Offer'];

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

    const interviewCount = applications.filter(a => a.status === 'Interview').length;
    const offerCount = applications.filter(a => a.status === 'Offer').length;
    const successRate = applications.length > 0
        ? Math.round(applications.filter(a => a.status !== 'Rejected').length / applications.length * 100)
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
                                    <th>Job #</th>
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
                                            <span style={{ fontWeight: 'var(--weight-semibold)' }}>
                                                Job #{app.job_id}
                                            </span>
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
                                        <td><span className={`badge badge-${statusColors[app.status] || 'neutral'}`}>{app.status}</span></td>
                                        <td>
                                            <div className="app-progress-track">
                                                {statusSteps.map((step, i) => {
                                                    const currentIdx = statusSteps.indexOf(app.status);
                                                    const isRejected = app.status === 'Rejected';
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

