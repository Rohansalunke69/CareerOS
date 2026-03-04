'use client';
import { useState, useEffect } from 'react';
import api from '../../lib/api';
import Header from '../../components/Header';
import './recruiter-jobs.css';

export default function RecruiterJobsPage() {
    const [jobs, setJobs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showCreate, setShowCreate] = useState(false);
    const [creating, setCreating] = useState(false);
    const [createError, setCreateError] = useState(null);
    const [newJob, setNewJob] = useState({
        title: '', company: '', location: '', job_type: 'Full-time',
        experience_level: '3-5', description: '', salary_min: '', salary_max: '',
        required_skills: '',
    });

    useEffect(() => {
        loadJobs();
    }, []);

    async function loadJobs() {
        setLoading(true);
        try {
            const data = await api.getRecruiterJobs();
            setJobs(data || []);
        } catch { }
        setLoading(false);
    }

    async function handleToggle(jobId, isActive) {
        try {
            await api.toggleJobActive(jobId, !isActive);
            setJobs(prev => prev.map(j => j.id === jobId ? { ...j, is_active: !isActive } : j));
        } catch { }
    }

    async function handleCreate(e) {
        e.preventDefault();
        setCreating(true);
        setCreateError(null);
        try {
            const payload = {
                title: newJob.title,
                company: newJob.company,
                location: newJob.location,
                job_type: newJob.job_type,
                experience_level: newJob.experience_level,
                description: newJob.description,
                salary_min: newJob.salary_min ? Number(newJob.salary_min) : null,
                salary_max: newJob.salary_max ? Number(newJob.salary_max) : null,
                required_skills: newJob.required_skills
                    ? newJob.required_skills.split(',').map(s => s.trim()).filter(Boolean)
                    : [],
            };
            await api.createJob(payload);
            setShowCreate(false);
            setNewJob({ title: '', company: '', location: '', job_type: 'Full-time', experience_level: '3-5', description: '', salary_min: '', salary_max: '', required_skills: '' });
            loadJobs();
        } catch (err) {
            setCreateError(err.message || 'Failed to create job. Please try again.');
        }
        setCreating(false);
    }

    return (
        <>
            <Header title="My Job Postings" subtitle="Manage your open positions" />
            <div className="rj-page">
                <div className="rj-toolbar">
                    <span className="rj-count">{jobs.length} job{jobs.length !== 1 ? 's' : ''}</span>
                    <button className="btn btn-primary btn-sm" onClick={() => setShowCreate(!showCreate)}>
                        {showCreate ? 'Cancel' : '+ Post New Job'}
                    </button>
                </div>

                {/* Create Job Form */}
                {showCreate && (
                    <form className="rj-create-form" onSubmit={handleCreate}>
                        <div className="rj-form-grid">
                            <div className="input-group">
                                <label className="input-label">Job Title *</label>
                                <input className="rj-input" placeholder="e.g. Senior Frontend Engineer" value={newJob.title} onChange={e => setNewJob({ ...newJob, title: e.target.value })} required />
                            </div>
                            <div className="input-group">
                                <label className="input-label">Company *</label>
                                <input className="rj-input" placeholder="e.g. TechNova" value={newJob.company} onChange={e => setNewJob({ ...newJob, company: e.target.value })} required />
                            </div>
                            <div className="input-group">
                                <label className="input-label">Location</label>
                                <input className="rj-input" placeholder="e.g. Mumbai, Remote" value={newJob.location} onChange={e => setNewJob({ ...newJob, location: e.target.value })} />
                            </div>
                            <div className="input-group">
                                <label className="input-label">Job Type</label>
                                <select className="rj-input" value={newJob.job_type} onChange={e => setNewJob({ ...newJob, job_type: e.target.value })}>
                                    <option value="Full-time">Full Time</option>
                                    <option value="Part-time">Part Time</option>
                                    <option value="Contract">Contract</option>
                                    <option value="Internship">Internship</option>
                                    <option value="Remote">Remote</option>
                                    <option value="Hybrid">Hybrid</option>
                                </select>
                            </div>
                            <div className="input-group">
                                <label className="input-label">Experience Level</label>
                                <select className="rj-input" value={newJob.experience_level} onChange={e => setNewJob({ ...newJob, experience_level: e.target.value })}>
                                    <option value="0-1">Intern (0-1 yrs)</option>
                                    <option value="1-3">Junior (1-3 yrs)</option>
                                    <option value="3-5">Mid (3-5 yrs)</option>
                                    <option value="5-8">Senior (5-8 yrs)</option>
                                    <option value="8+">Lead / Principal (8+ yrs)</option>
                                </select>
                            </div>
                            <div className="input-group">
                                <label className="input-label">Required Skills</label>
                                <input className="rj-input" placeholder="React, TypeScript, Node.js" value={newJob.required_skills} onChange={e => setNewJob({ ...newJob, required_skills: e.target.value })} />
                            </div>
                            <div className="input-group">
                                <label className="input-label">Min Salary (₹)</label>
                                <input className="rj-input" type="number" placeholder="800000" value={newJob.salary_min} onChange={e => setNewJob({ ...newJob, salary_min: e.target.value })} />
                            </div>
                            <div className="input-group">
                                <label className="input-label">Max Salary (₹)</label>
                                <input className="rj-input" type="number" placeholder="1800000" value={newJob.salary_max} onChange={e => setNewJob({ ...newJob, salary_max: e.target.value })} />
                            </div>
                        </div>
                        <div className="input-group" style={{ marginTop: 'var(--space-4)' }}>
                            <label className="input-label">Job Description</label>
                            <textarea className="rj-textarea" rows={4} placeholder="Describe the role, responsibilities, and requirements…" value={newJob.description} onChange={e => setNewJob({ ...newJob, description: e.target.value })} />
                        </div>
                        {createError && (
                            <div style={{ color: 'var(--danger-500)', marginTop: 'var(--space-2)', fontSize: 'var(--text-sm)' }}>{createError}</div>
                        )}
                        <button type="submit" className="btn btn-primary" style={{ marginTop: 'var(--space-4)' }} disabled={creating}>
                            {creating ? 'Creating…' : 'Create Job Posting'}
                        </button>
                    </form>
                )}

                {/* Jobs List */}
                {loading ? (
                    <div className="rj-loading">Loading jobs…</div>
                ) : jobs.length === 0 ? (
                    <div className="rj-empty">
                        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="var(--neutral-300)" strokeWidth="1.5"><rect x="2" y="7" width="20" height="14" rx="2" /><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" /></svg>
                        <h3>No jobs posted yet</h3>
                        <p>Click &quot;Post New Job&quot; to create your first listing.</p>
                    </div>
                ) : (
                    <div className="rj-grid">
                        {jobs.map(job => (
                            <div key={job.id} className={`rj-card ${!job.is_active ? 'rj-inactive' : ''}`}>
                                <div className="rj-card-top">
                                    <div>
                                        <h3 className="rj-card-title">{job.title}</h3>
                                        <p className="rj-card-company">{job.company} · {job.location || 'Remote'}</p>
                                    </div>
                                    <span className={`rc-status-badge ${job.is_active ? 'active' : 'closed'}`}>
                                        {job.is_active ? 'Active' : 'Closed'}
                                    </span>
                                </div>
                                <div className="rj-card-stats">
                                    <div className="rj-stat">
                                        <span className="rj-stat-num">{job.applicant_count || 0}</span>
                                        <span className="rj-stat-label">Applicants</span>
                                    </div>
                                    <div className="rj-stat">
                                        <span className="rj-stat-num">{job.job_type?.replace('_', ' ') || 'Full Time'}</span>
                                        <span className="rj-stat-label">Type</span>
                                    </div>
                                    <div className="rj-stat">
                                        <span className="rj-stat-num">{job.experience_level || 'Mid'}</span>
                                        <span className="rj-stat-label">Level</span>
                                    </div>
                                </div>
                                {job.required_skills && job.required_skills.length > 0 && (
                                    <div className="rj-skills">
                                        {job.required_skills.slice(0, 4).map(s => (
                                            <span key={s} className="rj-skill-chip">{s}</span>
                                        ))}
                                        {job.required_skills.length > 4 && (
                                            <span className="rj-skill-chip rj-more">+{job.required_skills.length - 4}</span>
                                        )}
                                    </div>
                                )}
                                <div className="rj-card-actions">
                                    <button
                                        className={`btn btn-sm ${job.is_active ? 'btn-secondary' : 'btn-primary'}`}
                                        onClick={() => handleToggle(job.id, job.is_active)}
                                    >
                                        {job.is_active ? 'Close Posting' : 'Reactivate'}
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </>
    );
}
