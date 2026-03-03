'use client';
import { useState } from 'react';
import Header from '../../components/Header';
import './jobs.css';

const allJobs = [
    { id: 1, title: 'Senior Frontend Developer', company: 'TechNova', location: 'Mumbai', type: 'Full-time', salary: '₹18-24 LPA', match: 92, skills: ['React', 'TypeScript', 'Next.js'], posted: '2 days ago', logo: 'T', color: '#4f5dd4' },
    { id: 2, title: 'Product Designer', company: 'InnovaSoft', location: 'Pune', type: 'Full-time', salary: '₹14-20 LPA', match: 88, skills: ['Figma', 'UI/UX', 'React'], posted: '3 days ago', logo: 'I', color: '#10b981' },
    { id: 3, title: 'Full Stack Developer', company: 'CloudNet Systems', location: 'Remote', type: 'Remote', salary: '₹20-28 LPA', match: 85, skills: ['React', 'Node.js', 'PostgreSQL'], posted: '1 day ago', logo: 'C', color: '#f5a623' },
    { id: 4, title: 'SDE Intern', company: 'GlobalLogic', location: 'Bengaluru', type: 'Internship', salary: '₹40K/month', match: 79, skills: ['JavaScript', 'Python', 'DSA'], posted: '5 days ago', logo: 'G', color: '#a78bfa' },
    { id: 5, title: 'React Developer', company: 'Startup Hub', location: 'Hyderabad', type: 'Full-time', salary: '₹12-16 LPA', match: 76, skills: ['React', 'Redux', 'CSS'], posted: '1 week ago', logo: 'S', color: '#ef4444' },
    { id: 6, title: 'Backend Engineer', company: 'DataSoft', location: 'Delhi NCR', type: 'Hybrid', salary: '₹16-22 LPA', match: 72, skills: ['Node.js', 'Python', 'AWS'], posted: '4 days ago', logo: 'D', color: '#0ea5e9' },
    { id: 7, title: 'DevOps Engineer', company: 'InfraCloud', location: 'Remote', type: 'Remote', salary: '₹22-30 LPA', match: 68, skills: ['Docker', 'K8s', 'AWS'], posted: '6 days ago', logo: 'I', color: '#f97316' },
    { id: 8, title: 'ML Engineer', company: 'AI Labs', location: 'Bengaluru', type: 'Full-time', salary: '₹25-35 LPA', match: 62, skills: ['Python', 'TensorFlow', 'MLOps'], posted: '3 days ago', logo: 'A', color: '#8b5cf6' },
];

const filters = {
    types: ['All', 'Full-time', 'Part-time', 'Remote', 'Hybrid', 'Internship'],
    experience: ['All', '0-2 years', '2-5 years', '5-8 years', '8+ years'],
};

export default function JobsPage() {
    const [activeType, setActiveType] = useState('All');
    const [selectedJob, setSelectedJob] = useState(allJobs[0]);

    const filteredJobs = activeType === 'All' ? allJobs : allJobs.filter(j => j.type === activeType);

    return (
        <>
            <Header title="Job Matches" subtitle={`${filteredJobs.length} jobs matched to your profile`} />
            <div className="jobs-content">
                {/* Filters */}
                <div className="jobs-filters">
                    <div className="filter-group">
                        {filters.types.map((type) => (
                            <button
                                key={type}
                                className={`filter-chip ${activeType === type ? 'active' : ''}`}
                                onClick={() => setActiveType(type)}
                            >
                                {type}
                            </button>
                        ))}
                    </div>
                    <div className="filter-search">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" /></svg>
                        <input type="text" placeholder="Search by role, company, or skill..." className="input" />
                    </div>
                </div>

                {/* Split view: Job list + Detail */}
                <div className="jobs-split">
                    <div className="jobs-list">
                        {filteredJobs.map((job) => (
                            <div
                                key={job.id}
                                className={`job-list-card card ${selectedJob?.id === job.id ? 'job-selected' : ''}`}
                                onClick={() => setSelectedJob(job)}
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
                                    {job.skills.map((s) => (
                                        <span key={s} className="badge badge-primary">{s}</span>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Detail Panel */}
                    {selectedJob && (
                        <div className="job-detail card card-elevated animate-slide-left">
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
                                                <div className="progress-fill" style={{ width: '85%', background: 'var(--success-500)' }}></div>
                                            </div>
                                        </div>
                                        <div className="match-factor">
                                            <span>Experience</span>
                                            <div className="progress-bar" style={{ width: 80 }}>
                                                <div className="progress-fill" style={{ width: '70%', background: 'var(--info-500)' }}></div>
                                            </div>
                                        </div>
                                        <div className="match-factor">
                                            <span>Location</span>
                                            <div className="progress-bar" style={{ width: 80 }}>
                                                <div className="progress-fill" style={{ width: '95%', background: 'var(--success-500)' }}></div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="job-detail-section">
                                <h4 className="detail-section-title">Required Skills</h4>
                                <div className="detail-skills">
                                    {selectedJob.skills.map((s) => (
                                        <span key={s} className="badge badge-primary">{s}</span>
                                    ))}
                                </div>
                            </div>

                            <div className="job-detail-section">
                                <h4 className="detail-section-title">Job Description</h4>
                                <p className="detail-desc">
                                    We are looking for a talented {selectedJob.title} to join our team at {selectedJob.company}.
                                    You will work on cutting-edge projects, collaborate with cross-functional teams, and help
                                    build products that impact millions of users. Strong expertise in {selectedJob.skills.join(', ')} is required.
                                </p>
                            </div>

                            <div className="job-detail-actions">
                                <button className="btn btn-primary btn-lg" style={{ flex: 1 }}>Apply Now</button>
                                <button className="btn btn-secondary btn-lg">Save</button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </>
    );
}
