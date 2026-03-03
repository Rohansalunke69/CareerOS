'use client';
import Header from '../../components/Header';
import './applications.css';

const applications = [
    { id: 1, role: 'Senior Frontend Developer', company: 'TechNova', location: 'Mumbai', applied: 'Feb 28, 2026', status: 'Interview', match: 92, logo: 'T', color: '#4f5dd4' },
    { id: 2, role: 'Full Stack Developer', company: 'CloudNet Systems', location: 'Remote', applied: 'Feb 25, 2026', status: 'Applied', match: 85, logo: 'C', color: '#f5a623' },
    { id: 3, role: 'React Developer', company: 'Startup Hub', location: 'Hyderabad', applied: 'Feb 20, 2026', status: 'Rejected', match: 76, logo: 'S', color: '#ef4444' },
    { id: 4, role: 'Product Designer', company: 'InnovaSoft', location: 'Pune', applied: 'Feb 18, 2026', status: 'Offer', match: 88, logo: 'I', color: '#10b981' },
    { id: 5, role: 'Backend Engineer', company: 'DataSoft', location: 'Delhi NCR', applied: 'Feb 15, 2026', status: 'Screening', match: 72, logo: 'D', color: '#0ea5e9' },
];

const statusColors = { Applied: 'info', Screening: 'warning', Interview: 'primary', Offer: 'success', Rejected: 'danger' };
const statusSteps = ['Applied', 'Screening', 'Interview', 'Offer'];

export default function ApplicationsPage() {
    return (
        <>
            <Header title="Applications" subtitle="Track all your job applications" />
            <div className="apps-content">
                <div className="apps-summary">
                    <div className="card apps-stat"><span className="apps-stat-val">{applications.length}</span><span className="apps-stat-label">Total Applied</span></div>
                    <div className="card apps-stat"><span className="apps-stat-val">{applications.filter(a => a.status === 'Interview').length}</span><span className="apps-stat-label">Interviews</span></div>
                    <div className="card apps-stat"><span className="apps-stat-val">{applications.filter(a => a.status === 'Offer').length}</span><span className="apps-stat-label">Offers</span></div>
                    <div className="card apps-stat"><span className="apps-stat-val">{Math.round(applications.filter(a => a.status !== 'Rejected').length / applications.length * 100)}%</span><span className="apps-stat-label">Success Rate</span></div>
                </div>

                <div className="card card-elevated">
                    <table className="table" style={{ width: '100%' }}>
                        <thead>
                            <tr>
                                <th>Company</th>
                                <th>Role</th>
                                <th>Location</th>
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
                                        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
                                            <div className="app-logo" style={{ background: `${app.color}15`, color: app.color }}>{app.logo}</div>
                                            <span style={{ fontWeight: 'var(--weight-semibold)' }}>{app.company}</span>
                                        </div>
                                    </td>
                                    <td>{app.role}</td>
                                    <td><span style={{ color: 'var(--neutral-500)' }}>{app.location}</span></td>
                                    <td><span style={{ color: 'var(--neutral-500)', fontSize: 'var(--text-sm)' }}>{app.applied}</span></td>
                                    <td><span style={{ fontWeight: 'var(--weight-semibold)', color: app.match >= 80 ? 'var(--success-600)' : 'var(--neutral-600)' }}>{app.match}%</span></td>
                                    <td><span className={`badge badge-${statusColors[app.status]}`}>{app.status}</span></td>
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
            </div>
        </>
    );
}
