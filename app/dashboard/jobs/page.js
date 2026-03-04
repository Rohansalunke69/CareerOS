'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import api from '../../lib/api';
import Header from '../../components/Header';
import './jobs.css';

const BRAND_COLORS = ['#4f5dd4', '#10b981', '#f5a623', '#a78bfa', '#ef4444', '#0ea5e9', '#f97316', '#8b5cf6'];

const typeFilters = ['All', 'Full-time', 'Part-time', 'Remote', 'Hybrid', 'Internship'];

function timeAgo(dateStr) {
    const diff = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    const days = Math.floor(hrs / 24);
    if (days < 7) return `${days}d ago`;
    const weeks = Math.floor(days / 7);
    return `${weeks}w ago`;
}

export default function JobsPage() {
    const [matches, setMatches] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [activeType, setActiveType] = useState('All');
    const [search, setSearch] = useState('');
    const [selectedIdx, setSelectedIdx] = useState(0);
    const [appliedJobs, setAppliedJobs] = useState(new Set());
    const [applyingJob, setApplyingJob] = useState(null);

    useEffect(() => {
        api.getMyMatches()
            .then((data) => {
                const mapped = (Array.isArray(data) ? data : []).map((m, i) => ({
                    id: m.job.id,
                    title: m.job.title,
                    company: m.job.company,
                    location: m.job.location,
                    type: m.job.job_type,
                    salary: m.job.salary_display || '—',
                    match: Math.round(m.overall_score),
                    skillScore: Math.round(m.skill_score),
                    expScore: Math.round(m.experience_score),
                    locScore: Math.round(m.location_score),
                    skills: m.job.required_skills || [],
                    matchedSkills: m.matched_skills || [],
                    missingSkills: m.missing_skills || [],
                    posted: m.job.created_at ? timeAgo(m.job.created_at) : '',
                    logo: m.job.logo_char || m.job.company?.charAt(0) || '?',
                    color: m.job.brand_color || BRAND_COLORS[i % BRAND_COLORS.length],
                    description: m.job.description || '',
                }));
                setMatches(mapped);
            })
            .catch((err) => setError(err.message))
            .finally(() => setLoading(false));

        // Load already-applied jobs
        api.getMyApplications()
            .then((apps) => {
                if (Array.isArray(apps)) {
                    setAppliedJobs(new Set(apps.map(a => a.job_id)));
                }
            })
            .catch(() => { });
    }, []);

    async function handleApply(jobId) {
        if (appliedJobs.has(jobId) || applyingJob === jobId) return;
        setApplyingJob(jobId);
        try {
            await api.applyToJob(jobId, null, null);
            setAppliedJobs(prev => new Set([...prev, jobId]));
        } catch (err) {
            alert(err.message || 'Failed to apply. Please try again.');
        }
        setApplyingJob(null);
    }

    // Client-side filtering
    const filtered = matches.filter((j) => {
        if (activeType !== 'All' && j.type !== activeType) return false;
        if (search) {
            const q = search.toLowerCase();
            return j.title.toLowerCase().includes(q)
                || j.company.toLowerCase().includes(q)
                || j.skills.some(s => s.toLowerCase().includes(q));
        }
        return true;
    });

    const selectedJob = filtered[selectedIdx] || filtered[0] || null;

    return (
        <>
            <Header title="Job Matches" subtitle={loading ? 'Finding matches…' : `${filtered.length} jobs matched to your profile`} />
            <div className="jobs-content">
                {/* Filters */}
                <div className="jobs-filters">
                    <div className="filter-group">
                        {typeFilters.map((type) => (
                            <button
                                key={type}
                                className={`filter-chip ${activeType === type ? 'active' : ''}`}
                                onClick={() => { setActiveType(type); setSelectedIdx(0); }}
                            >
                                {type}
                            </button>
                        ))}
                    </div>
                    <div className="filter-search">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" /></svg>
                        <input type="text" placeholder="Search by role, company, or skill..." className="input" value={search} onChange={(e) => { setSearch(e.target.value); setSelectedIdx(0); }} />
                    </div>
                </div>

                {/* Loading */}
                {loading && (
                    <div style={{ textAlign: 'center', padding: 'var(--space-12)', color: 'var(--neutral-400)' }}>
                        Loading job matches…
                    </div>
                )}

                {/* Error */}
                {!loading && error && (
                    <div style={{ textAlign: 'center', padding: 'var(--space-12)', color: 'var(--danger-500)' }}>
                        {error}
                    </div>
                )}

                {/* Empty state */}
                {!loading && !error && filtered.length === 0 && (
                    <div style={{ textAlign: 'center', padding: 'var(--space-12)', color: 'var(--neutral-400)' }}>
                        {matches.length === 0
                            ? <span>No matches yet. <Link href="/dashboard/resume" style={{ color: 'var(--primary-500)' }}>Upload your resume</Link> to get matched with jobs.</span>
                            : 'No jobs match the current filters.'}
                    </div>
                )}

                {/* Split view: Job list + Detail */}
                {!loading && !error && filtered.length > 0 && (
                    <div className="jobs-split">
                        <div className="jobs-list">
                            {filtered.map((job, idx) => (
                                <div
                                    key={job.id}
                                    className={`job-list-card card ${selectedJob?.id === job.id ? 'job-selected' : ''}`}
                                    onClick={() => setSelectedIdx(idx)}
                                >
                                    <div className="job-list-top">
                                        <div className="job-list-avatar" style={{ background: `${job.color}15`, color: job.color }}>
                                            {job.logo}
                                        </div>
                                        <div className="job-list-info">
                                            <h4 className="job-list-title">{job.title}</h4>
                                            <p className="job-list-company">{job.company} · {job.location}</p>
                                        </div>
                                        <div className="job-list-match">
                                            <span className="match-pct" style={{ color: job.match >= 80 ? 'var(--success-600)' : job.match >= 65 ? 'var(--warning-600)' : 'var(--neutral-500)' }}>
                                                {job.match}%
                                            </span>
                                            <span className="match-label">Match</span>
                                        </div>
                                    </div>
                                    <div className="job-list-meta">
                                        <span className="badge badge-neutral">{job.type}</span>
                                        <span className="job-salary">{job.salary}</span>
                                        <span className="job-posted">{job.posted}</span>
                                    </div>
                                    <div className="job-list-skills">
                                        {job.skills.slice(0, 4).map((s) => (
                                            <span key={s} className="badge badge-primary">{s}</span>
                                        ))}
                                        {job.skills.length > 4 && <span className="badge badge-neutral">+{job.skills.length - 4}</span>}
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Detail Panel */}
                        {selectedJob && (
                            <div className="job-detail card card-elevated animate-slide-left" key={selectedJob.id}>
                                <div className="job-detail-header">
                                    <div className="job-detail-avatar" style={{ background: `${selectedJob.color}15`, color: selectedJob.color }}>
                                        {selectedJob.logo}
                                    </div>
                                    <div>
                                        <h2 className="job-detail-title">{selectedJob.title}</h2>
                                        <p className="job-detail-company">{selectedJob.company} · {selectedJob.location}</p>
                                    </div>
                                </div>

                                <div className="job-detail-badges">
                                    <span className="badge badge-primary">{selectedJob.type}</span>
                                    <span className="badge badge-success">{selectedJob.salary}</span>
                                    <span className="badge badge-neutral">{selectedJob.posted}</span>
                                </div>

                                <div className="job-match-breakdown">
                                    <h4 className="detail-section-title">Your Match Analysis</h4>
                                    <div className="match-overall">
                                        <div className="circular-progress" style={{ width: 100, height: 100 }}>
                                            <svg width="100" height="100">
                                                <circle className="track" cx="50" cy="50" r="42" strokeWidth="7" />
                                                <circle className="fill-ring" cx="50" cy="50" r="42" strokeWidth="7"
                                                    stroke={selectedJob.match >= 80 ? 'var(--success-500)' : 'var(--warning-500)'}
                                                    strokeDasharray={2 * Math.PI * 42}
                                                    strokeDashoffset={2 * Math.PI * 42 * (1 - selectedJob.match / 100)}
                                                />
                                            </svg>
                                            <div className="value">
                                                <span className="number" style={{ fontSize: 'var(--text-2xl)' }}>{selectedJob.match}</span>
                                                <span className="unit">%</span>
                                            </div>
                                        </div>
                                        <div className="match-factors">
                                            <div className="match-factor">
                                                <span>Skills</span>
                                                <div className="progress-bar" style={{ width: 80 }}>
                                                    <div className="progress-fill" style={{ width: `${selectedJob.skillScore}%`, background: 'var(--success-500)' }}></div>
                                                </div>
                                            </div>
                                            <div className="match-factor">
                                                <span>Experience</span>
                                                <div className="progress-bar" style={{ width: 80 }}>
                                                    <div className="progress-fill" style={{ width: `${selectedJob.expScore}%`, background: 'var(--info-500)' }}></div>
                                                </div>
                                            </div>
                                            <div className="match-factor">
                                                <span>Location</span>
                                                <div className="progress-bar" style={{ width: 80 }}>
                                                    <div className="progress-fill" style={{ width: `${selectedJob.locScore}%`, background: 'var(--success-500)' }}></div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="job-detail-section">
                                    <h4 className="detail-section-title">Required Skills</h4>
                                    <div className="detail-skills">
                                        {selectedJob.skills.map((s) => (
                                            <span key={s} className={`badge ${selectedJob.matchedSkills.includes(s) ? 'badge-success' : 'badge-neutral'}`}>{s}</span>
                                        ))}
                                    </div>
                                    {selectedJob.missingSkills.length > 0 && (
                                        <div style={{ marginTop: 'var(--space-2)' }}>
                                            <span style={{ fontSize: 'var(--text-xs)', color: 'var(--neutral-400)' }}>Missing: </span>
                                            {selectedJob.missingSkills.map((s) => (
                                                <span key={s} className="badge badge-danger" style={{ fontSize: 'var(--text-xs)' }}>{s}</span>
                                            ))}
                                        </div>
                                    )}
                                </div>

                                {selectedJob.description && (
                                    <div className="job-detail-section">
                                        <h4 className="detail-section-title">Job Description</h4>
                                        <p className="detail-desc">{selectedJob.description}</p>
                                    </div>
                                )}

                                <div className="job-detail-actions">
                                    {appliedJobs.has(selectedJob.id) ? (
                                        <button className="btn btn-lg" style={{ flex: 1, background: 'var(--success-500)', color: '#fff', cursor: 'default' }} disabled>
                                            ✓ Applied
                                        </button>
                                    ) : (
                                        <button
                                            className="btn btn-primary btn-lg"
                                            style={{ flex: 1 }}
                                            onClick={() => handleApply(selectedJob.id)}
                                            disabled={applyingJob === selectedJob.id}
                                        >
                                            {applyingJob === selectedJob.id ? 'Applying…' : 'Apply Now'}
                                        </button>
                                    )}
                                    <button className="btn btn-secondary btn-lg">Save</button>
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </>
    );
}
const [matches, setMatches] = useState([]);
const [loading, setLoading] = useState(true);
const [error, setError] = useState(null);
const [activeType, setActiveType] = useState('All');
const [search, setSearch] = useState('');
const [selectedIdx, setSelectedIdx] = useState(0);

useEffect(() => {
    api.getMyMatches()
        .then((data) => {
            const mapped = (Array.isArray(data) ? data : []).map((m, i) => ({
                id: m.job.id,
                title: m.job.title,
                company: m.job.company,
                location: m.job.location,
                type: m.job.job_type,
                salary: m.job.salary_display || '—',
                match: Math.round(m.overall_score),
                skillScore: Math.round(m.skill_score),
                expScore: Math.round(m.experience_score),
                locScore: Math.round(m.location_score),
                skills: m.job.required_skills || [],
                matchedSkills: m.matched_skills || [],
                missingSkills: m.missing_skills || [],
                posted: m.job.created_at ? timeAgo(m.job.created_at) : '',
                logo: m.job.logo_char || m.job.company?.charAt(0) || '?',
                color: m.job.brand_color || BRAND_COLORS[i % BRAND_COLORS.length],
                description: m.job.description || '',
            }));
            setMatches(mapped);
        })
        .catch((err) => setError(err.message))
        .finally(() => setLoading(false));
}, []);

// Client-side filtering
const filtered = matches.filter((j) => {
    if (activeType !== 'All' && j.type !== activeType) return false;
    if (search) {
        const q = search.toLowerCase();
        return j.title.toLowerCase().includes(q)
            || j.company.toLowerCase().includes(q)
            || j.skills.some(s => s.toLowerCase().includes(q));
    }
    return true;
});

const selectedJob = filtered[selectedIdx] || filtered[0] || null;

return (
    <>
        <Header title="Job Matches" subtitle={loading ? 'Finding matches…' : `${filtered.length} jobs matched to your profile`} />
        <div className="jobs-content">
            {/* Filters */}
            <div className="jobs-filters">
                <div className="filter-group">
                    {typeFilters.map((type) => (
                        <button
                            key={type}
                            className={`filter-chip ${activeType === type ? 'active' : ''}`}
                            onClick={() => { setActiveType(type); setSelectedIdx(0); }}
                        >
                            {type}
                        </button>
                    ))}
                </div>
                <div className="filter-search">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" /></svg>
                    <input type="text" placeholder="Search by role, company, or skill..." className="input" value={search} onChange={(e) => { setSearch(e.target.value); setSelectedIdx(0); }} />
                </div>
            </div>

            {/* Loading */}
            {loading && (
                <div style={{ textAlign: 'center', padding: 'var(--space-12)', color: 'var(--neutral-400)' }}>
                    Loading job matches…
                </div>
            )}

            {/* Error */}
            {!loading && error && (
                <div style={{ textAlign: 'center', padding: 'var(--space-12)', color: 'var(--danger-500)' }}>
                    {error}
                </div>
            )}

            {/* Empty state */}
            {!loading && !error && filtered.length === 0 && (
                <div style={{ textAlign: 'center', padding: 'var(--space-12)', color: 'var(--neutral-400)' }}>
                    {matches.length === 0
                        ? <span>No matches yet. <Link href="/dashboard/resume" style={{ color: 'var(--primary-500)' }}>Upload your resume</Link> to get matched with jobs.</span>
                        : 'No jobs match the current filters.'}
                </div>
            )}

            {/* Split view: Job list + Detail */}
            {!loading && !error && filtered.length > 0 && (
                <div className="jobs-split">
                    <div className="jobs-list">
                        {filtered.map((job, idx) => (
                            <div
                                key={job.id}
                                className={`job-list-card card ${selectedJob?.id === job.id ? 'job-selected' : ''}`}
                                onClick={() => setSelectedIdx(idx)}
                            >
                                <div className="job-list-top">
                                    <div className="job-list-avatar" style={{ background: `${job.color}15`, color: job.color }}>
                                        {job.logo}
                                    </div>
                                    <div className="job-list-info">
                                        <h4 className="job-list-title">{job.title}</h4>
                                        <p className="job-list-company">{job.company} · {job.location}</p>
                                    </div>
                                    <div className="job-list-match">
                                        <span className="match-pct" style={{ color: job.match >= 80 ? 'var(--success-600)' : job.match >= 65 ? 'var(--warning-600)' : 'var(--neutral-500)' }}>
                                            {job.match}%
                                        </span>
                                        <span className="match-label">Match</span>
                                    </div>
                                </div>
                                <div className="job-list-meta">
                                    <span className="badge badge-neutral">{job.type}</span>
                                    <span className="job-salary">{job.salary}</span>
                                    <span className="job-posted">{job.posted}</span>
                                </div>
                                <div className="job-list-skills">
                                    {job.skills.slice(0, 4).map((s) => (
                                        <span key={s} className="badge badge-primary">{s}</span>
                                    ))}
                                    {job.skills.length > 4 && <span className="badge badge-neutral">+{job.skills.length - 4}</span>}
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Detail Panel */}
                    {selectedJob && (
                        <div className="job-detail card card-elevated animate-slide-left" key={selectedJob.id}>
                            <div className="job-detail-header">
                                <div className="job-detail-avatar" style={{ background: `${selectedJob.color}15`, color: selectedJob.color }}>
                                    {selectedJob.logo}
                                </div>
                                <div>
                                    <h2 className="job-detail-title">{selectedJob.title}</h2>
                                    <p className="job-detail-company">{selectedJob.company} · {selectedJob.location}</p>
                                </div>
                            </div>

                            <div className="job-detail-badges">
                                <span className="badge badge-primary">{selectedJob.type}</span>
                                <span className="badge badge-success">{selectedJob.salary}</span>
                                <span className="badge badge-neutral">{selectedJob.posted}</span>
                            </div>

                            <div className="job-match-breakdown">
                                <h4 className="detail-section-title">Your Match Analysis</h4>
                                <div className="match-overall">
                                    <div className="circular-progress" style={{ width: 100, height: 100 }}>
                                        <svg width="100" height="100">
                                            <circle className="track" cx="50" cy="50" r="42" strokeWidth="7" />
                                            <circle className="fill-ring" cx="50" cy="50" r="42" strokeWidth="7"
                                                stroke={selectedJob.match >= 80 ? 'var(--success-500)' : 'var(--warning-500)'}
                                                strokeDasharray={2 * Math.PI * 42}
                                                strokeDashoffset={2 * Math.PI * 42 * (1 - selectedJob.match / 100)}
                                            />
                                        </svg>
                                        <div className="value">
                                            <span className="number" style={{ fontSize: 'var(--text-2xl)' }}>{selectedJob.match}</span>
                                            <span className="unit">%</span>
                                        </div>
                                    </div>
                                    <div className="match-factors">
                                        <div className="match-factor">
                                            <span>Skills</span>
                                            <div className="progress-bar" style={{ width: 80 }}>
                                                <div className="progress-fill" style={{ width: `${selectedJob.skillScore}%`, background: 'var(--success-500)' }}></div>
                                            </div>
                                        </div>
                                        <div className="match-factor">
                                            <span>Experience</span>
                                            <div className="progress-bar" style={{ width: 80 }}>
                                                <div className="progress-fill" style={{ width: `${selectedJob.expScore}%`, background: 'var(--info-500)' }}></div>
                                            </div>
                                        </div>
                                        <div className="match-factor">
                                            <span>Location</span>
                                            <div className="progress-bar" style={{ width: 80 }}>
                                                <div className="progress-fill" style={{ width: `${selectedJob.locScore}%`, background: 'var(--success-500)' }}></div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="job-detail-section">
                                <h4 className="detail-section-title">Required Skills</h4>
                                <div className="detail-skills">
                                    {selectedJob.skills.map((s) => (
                                        <span key={s} className={`badge ${selectedJob.matchedSkills.includes(s) ? 'badge-success' : 'badge-neutral'}`}>{s}</span>
                                    ))}
                                </div>
                                {selectedJob.missingSkills.length > 0 && (
                                    <div style={{ marginTop: 'var(--space-2)' }}>
                                        <span style={{ fontSize: 'var(--text-xs)', color: 'var(--neutral-400)' }}>Missing: </span>
                                        {selectedJob.missingSkills.map((s) => (
                                            <span key={s} className="badge badge-danger" style={{ fontSize: 'var(--text-xs)' }}>{s}</span>
                                        ))}
                                    </div>
                                )}
                            </div>

                            {selectedJob.description && (
                                <div className="job-detail-section">
                                    <h4 className="detail-section-title">Job Description</h4>
                                    <p className="detail-desc">{selectedJob.description}</p>
                                </div>
                            )}

                            <div className="job-detail-actions">
                                <button className="btn btn-primary btn-lg" style={{ flex: 1 }}>Apply Now</button>
                                <button className="btn btn-secondary btn-lg">Save</button>
                            </div>
                        </div>
                    )}
                </div>
            )}
        </div>
    </>
);
}
