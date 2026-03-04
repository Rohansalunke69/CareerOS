'use client';
import { useState, useEffect, useRef } from 'react';
import api from '../../lib/api';
import Header from '../../components/Header';
import './resume.css';

// Fallback demo data used when no real analysis is available
const fallbackData = {
    atsScore: 82,
    sections: [
        { name: 'Contact Info', score: 100, status: 'complete' },
        { name: 'Professional Summary', score: 85, status: 'good' },
        { name: 'Work Experience', score: 90, status: 'good' },
        { name: 'Skills Section', score: 75, status: 'warning' },
        { name: 'Education', score: 95, status: 'good' },
        { name: 'Projects', score: 60, status: 'warning' },
    ],
    parsedSkills: [
        { name: 'React', proficiency: 90, category: 'Frontend' },
        { name: 'JavaScript', proficiency: 85, category: 'Frontend' },
        { name: 'TypeScript', proficiency: 78, category: 'Frontend' },
        { name: 'Node.js', proficiency: 72, category: 'Backend' },
        { name: 'Python', proficiency: 65, category: 'Backend' },
        { name: 'SQL', proficiency: 60, category: 'Database' },
        { name: 'Git', proficiency: 88, category: 'Tools' },
        { name: 'CSS/SASS', proficiency: 82, category: 'Frontend' },
    ],
    improvements: [
        { impact: 'High', suggestion: 'Add quantified achievements to your work experience (e.g., "Improved load time by 40%")', category: 'Content' },
        { impact: 'High', suggestion: 'Include a dedicated "Technical Skills" section with proficiency levels', category: 'Structure' },
        { impact: 'Medium', suggestion: 'Add more recent projects showcasing system design skills', category: 'Content' },
        { impact: 'Medium', suggestion: 'Optimize your professional summary with target role keywords', category: 'Keywords' },
        { impact: 'Low', suggestion: 'Use consistent date formatting across all sections', category: 'Formatting' },
    ],
    experience: [
        { company: 'TechNova Solutions', role: 'Frontend Developer', duration: 'Jan 2024 – Present', location: 'Mumbai' },
        { company: 'InnovaSoft', role: 'Junior Developer', duration: 'Jun 2022 – Dec 2023', location: 'Pune' },
    ],
    education: [
        { institution: 'Mumbai University', degree: 'B.Tech Computer Science', year: '2018 – 2022', gpa: '8.5/10' },
    ],
};

export default function ResumePage() {
    const fileInputRef = useRef(null);
    const [uploaded, setUploaded] = useState(false);
    const [activeTab, setActiveTab] = useState('overview');
    const [analysisData, setAnalysisData] = useState(null);
    const [versions, setVersions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [uploading, setUploading] = useState(false);
    const [error, setError] = useState('');

    // Load existing analysis on mount
    useEffect(() => {
        loadAnalysis();
    }, []);

    async function loadAnalysis() {
        setLoading(true);
        try {
            const data = await api.getResumeAnalysis();
            if (data && data.status === 'parsed') {
                setAnalysisData({
                    atsScore: data.ats_score || 0,
                    sections: data.section_scores || fallbackData.sections,
                    parsedSkills: data.parsed_skills || fallbackData.parsedSkills,
                    improvements: data.improvements || fallbackData.improvements,
                    experience: (data.parsed_experience || []).map(e => ({
                        company: e.company || '',
                        role: e.role || '',
                        duration: e.duration || '',
                        location: e.location || '',
                    })),
                    education: (data.parsed_education || []).map(e => ({
                        institution: e.institution || '',
                        degree: e.degree || '',
                        year: e.year || '',
                        gpa: e.gpa || '',
                    })),
                });
                setUploaded(true);
            } else if (data && (data.status === 'uploaded' || data.status === 'parsing')) {
                // Resume is still being processed
                setUploaded(true);
                setAnalysisData(null);
                setError('Your resume is still being analyzed. Please refresh in a moment.');
            } else {
                setUploaded(false);
            }
        } catch {
            // No resume yet — show upload view
            setUploaded(false);
        } finally {
            setLoading(false);
        }
    }

    async function handleFileUpload(e) {
        const file = e.target.files?.[0];
        if (!file) return;
        setUploading(true);
        setError('');
        try {
            await api.uploadResume(file);
            // Wait a moment for parsing to complete (sync fallback in dev mode)
            await new Promise(r => setTimeout(r, 1500));
            await loadAnalysis();
        } catch (err) {
            setError(err.message || 'Upload failed. Please try again.');
        } finally {
            setUploading(false);
        }
    }

    async function loadVersions() {
        try {
            const data = await api.getResumeVersions();
            setVersions(data || []);
        } catch {
            setVersions([]);
        }
    }

    // Load versions when history tab is selected
    useEffect(() => {
        if (activeTab === 'history') {
            loadVersions();
        }
    }, [activeTab]);

    // Use real data or fallback
    const display = analysisData || fallbackData;
    const isRealData = !!analysisData;

    if (loading) {
        return (
            <>
                <Header title="Resume AI" subtitle="AI-powered resume analysis and optimization" />
                <div className="resume-content">
                    <div style={{ textAlign: 'center', padding: 'var(--space-16)', color: 'var(--neutral-500)' }}>
                        Loading…
                    </div>
                </div>
            </>
        );
    }

    return (
        <>
            <Header title="Resume AI" subtitle="AI-powered resume analysis and optimization" />
            <div className="resume-content">
                {error && (
                    <div style={{ padding: 'var(--space-3) var(--space-4)', background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 'var(--radius-md)', color: '#dc2626', fontSize: 'var(--text-sm)', marginBottom: 'var(--space-4)' }}>
                        {error}
                    </div>
                )}
                {!uploaded ? (
                    <div className="upload-zone animate-scale-in">
                        <div className="upload-zone-inner">
                            <div className="upload-icon">📄</div>
                            <h3 className="upload-title">Upload Your Resume</h3>
                            <p className="upload-desc">Drop your PDF or DOCX file here, or click to browse</p>
                            <input
                                type="file"
                                ref={fileInputRef}
                                accept=".pdf,.docx"
                                style={{ display: 'none' }}
                                onChange={handleFileUpload}
                            />
                            <button className="btn btn-primary btn-lg" onClick={() => fileInputRef.current?.click()} disabled={uploading}>
                                {uploading ? 'Uploading…' : 'Choose File'}
                            </button>
                            <p className="upload-formats">Supported: PDF, DOCX • Max 10MB</p>
                        </div>
                    </div>
                ) : (
                    <div className="analysis-view animate-fade-in">
                        {!isRealData && (
                            <div style={{ padding: 'var(--space-2) var(--space-4)', background: '#fffbeb', border: '1px solid #fed7aa', borderRadius: 'var(--radius-md)', color: '#92400e', fontSize: 'var(--text-xs)', marginBottom: 'var(--space-4)', textAlign: 'center' }}>
                                Showing demo data — upload your resume to see real analysis
                            </div>
                        )}
                        {/* Tabs */}
                        <div className="analysis-tabs">
                            {['overview', 'skills', 'improvements', 'history'].map((tab) => (
                                <button
                                    key={tab}
                                    className={`analysis-tab ${activeTab === tab ? 'active' : ''}`}
                                    onClick={() => setActiveTab(tab)}
                                >
                                    {tab.charAt(0).toUpperCase() + tab.slice(1)}
                                </button>
                            ))}
                            {/* Re-upload button */}
                            <div style={{ marginLeft: 'auto' }}>
                                <input
                                    type="file"
                                    ref={fileInputRef}
                                    accept=".pdf,.docx"
                                    style={{ display: 'none' }}
                                    onChange={handleFileUpload}
                                />
                                <button className="btn btn-sm btn-secondary" onClick={() => fileInputRef.current?.click()} disabled={uploading}>
                                    {uploading ? 'Uploading…' : '↑ Upload New'}
                                </button>
                            </div>
                        </div>

                        {activeTab === 'overview' && (
                            <div className="analysis-grid">
                                {/* ATS Score Large */}
                                <div className="card card-elevated ats-main-card">
                                    <h3 className="panel-title">ATS Compatibility Score</h3>
                                    <div className="ats-score-large">
                                        <div className="circular-progress" style={{ width: 160, height: 160 }}>
                                            <svg width="160" height="160">
                                                <circle className="track" cx="80" cy="80" r="70" strokeWidth="10" />
                                                <circle
                                                    className="fill-ring"
                                                    cx="80" cy="80" r="70"
                                                    strokeWidth="10"
                                                    stroke="var(--success-500)"
                                                    strokeDasharray={2 * Math.PI * 70}
                                                    strokeDashoffset={2 * Math.PI * 70 * (1 - display.atsScore / 100)}
                                                />
                                            </svg>
                                            <div className="value">
                                                <span className="number">{display.atsScore}</span>
                                                <span className="unit">/100</span>
                                            </div>
                                        </div>
                                        <span className={`ats-grade ${display.atsScore >= 80 ? 'good' : display.atsScore >= 60 ? 'good' : 'warning'}`}>
                                            {display.atsScore >= 80 ? 'Good' : display.atsScore >= 60 ? 'Fair' : 'Needs Work'}
                                        </span>
                                        <p className="ats-summary">Your resume passes most ATS filters. Improve skill keywords and project descriptions to reach 90+.</p>
                                    </div>
                                </div>

                                {/* Section Breakdown */}
                                <div className="card card-elevated">
                                    <h3 className="panel-title" style={{ marginBottom: 'var(--space-5)' }}>Section Breakdown</h3>
                                    <div className="section-breakdown">
                                        {display.sections.map((section) => (
                                            <div key={section.name} className="section-row">
                                                <div className="section-info">
                                                    <span className={`status-dot status-dot-${section.status === 'complete' ? 'success' : section.status === 'good' ? 'success' : 'warning'}`}></span>
                                                    <span className="section-name">{section.name}</span>
                                                </div>
                                                <div className="progress-bar" style={{ width: '120px' }}>
                                                    <div className="progress-fill" style={{
                                                        width: `${section.score}%`,
                                                        background: section.score >= 80 ? 'var(--success-500)' : section.score >= 60 ? 'var(--warning-500)' : 'var(--danger-500)'
                                                    }}></div>
                                                </div>
                                                <span className="section-score">{section.score}%</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                {/* Parsed Experience */}
                                <div className="card card-elevated">
                                    <h3 className="panel-title" style={{ marginBottom: 'var(--space-5)' }}>Parsed Experience</h3>
                                    {display.experience.map((exp, idx) => (
                                        <div key={exp.company || idx} className="parsed-item">
                                            <div className="parsed-item-header">
                                                <span className="parsed-role">{exp.role}</span>
                                                <span className="badge badge-info">{exp.duration}</span>
                                            </div>
                                            <span className="parsed-company">{exp.company}{exp.location ? ` · ${exp.location}` : ''}</span>
                                        </div>
                                    ))}
                                    <div style={{ marginTop: 'var(--space-4)', paddingTop: 'var(--space-4)', borderTop: '1px solid var(--neutral-100)' }}>
                                        <h4 className="panel-title" style={{ fontSize: 'var(--text-sm)', marginBottom: 'var(--space-3)' }}>Education</h4>
                                        {display.education.map((edu, idx) => (
                                            <div key={edu.institution || idx} className="parsed-item">
                                                <div className="parsed-item-header">
                                                    <span className="parsed-role">{edu.degree}</span>
                                                    <span className="badge badge-neutral">{edu.year}</span>
                                                </div>
                                                <span className="parsed-company">{edu.institution}{edu.gpa ? ` · GPA: ${edu.gpa}` : ''}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        )}

                        {activeTab === 'skills' && (
                            <div className="skills-analysis">
                                <div className="card card-elevated">
                                    <h3 className="panel-title" style={{ marginBottom: 'var(--space-6)' }}>Extracted Skills</h3>
                                    <div className="skills-by-category">
                                        {['Frontend', 'Backend', 'Database', 'Tools', 'DevOps', 'Data/ML', 'Other'].map((cat) => {
                                            const catSkills = display.parsedSkills.filter(s => s.category === cat);
                                            if (catSkills.length === 0) return null;
                                            return (
                                                <div key={cat} className="skill-category-group">
                                                    <h4 className="skill-category-title">{cat}</h4>
                                                    <div className="skill-bars">
                                                        {catSkills.map((skill) => (
                                                            <div key={skill.name} className="skill-bar-row">
                                                                <span className="skill-name">{skill.name}</span>
                                                                <div className="progress-bar" style={{ flex: 1 }}>
                                                                    <div className="progress-fill" style={{
                                                                        width: `${skill.proficiency}%`,
                                                                        background: skill.proficiency >= 80 ? 'var(--success-500)' : skill.proficiency >= 60 ? 'var(--info-500)' : 'var(--warning-500)'
                                                                    }}></div>
                                                                </div>
                                                                <span className="skill-pct">{skill.proficiency}%</span>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            </div>
                        )}

                        {activeTab === 'improvements' && (
                            <div className="card card-elevated">
                                <h3 className="panel-title" style={{ marginBottom: 'var(--space-6)' }}>AI Recommendations</h3>
                                <div className="improvements-list">
                                    {display.improvements.map((imp, i) => (
                                        <div key={i} className="improvement-item">
                                            <span className={`badge badge-${imp.impact === 'High' ? 'danger' : imp.impact === 'Medium' ? 'warning' : 'info'}`}>
                                                {imp.impact} Impact
                                            </span>
                                            <span className="badge badge-neutral">{imp.category}</span>
                                            <p className="improvement-text">{imp.suggestion}</p>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {activeTab === 'history' && (
                            <div className="card card-elevated">
                                <h3 className="panel-title" style={{ marginBottom: 'var(--space-5)' }}>Resume Versions</h3>
                                <div className="version-list">
                                    {versions.length > 0 ? versions.map((v, i) => (
                                        <div key={v.id || i} className={`version-item ${v.is_active ? 'active-version' : ''}`}>
                                            <div className="version-info">
                                                <span className="version-name">{v.file_name}</span>
                                                <span className="version-date">Version {v.version}</span>
                                            </div>
                                            <span className={`badge ${v.is_active ? 'badge-success' : 'badge-neutral'}`}>
                                                {v.is_active ? 'Current' : 'Previous'}
                                            </span>
                                            <span className="version-score">ATS: {v.ats_score ?? '—'}</span>
                                        </div>
                                    )) : (
                                        <>
                                            <div className="version-item active-version">
                                                <div className="version-info">
                                                    <span className="version-name">resume_arjun_2026.pdf</span>
                                                    <span className="version-date">Uploaded 2 hours ago</span>
                                                </div>
                                                <span className="badge badge-success">Current</span>
                                                <span className="version-score">ATS: 82</span>
                                            </div>
                                            <div className="version-item">
                                                <div className="version-info">
                                                    <span className="version-name">resume_arjun_v2.pdf</span>
                                                    <span className="version-date">Feb 15, 2026</span>
                                                </div>
                                                <span className="badge badge-neutral">Previous</span>
                                                <span className="version-score">ATS: 68</span>
                                            </div>
                                        </>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </>
    );
}

