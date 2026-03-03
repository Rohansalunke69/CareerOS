'use client';
import { useState } from 'react';
import Header from '../../components/Header';
import './resume.css';

const analysisData = {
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
    const [uploaded, setUploaded] = useState(true); // Show analysis view by default for demo
    const [activeTab, setActiveTab] = useState('overview');

    return (
        <>
            <Header title="Resume AI" subtitle="AI-powered resume analysis and optimization" />
            <div className="resume-content">
                {!uploaded ? (
                    <div className="upload-zone animate-scale-in">
                        <div className="upload-zone-inner">
                            <div className="upload-icon">📄</div>
                            <h3 className="upload-title">Upload Your Resume</h3>
                            <p className="upload-desc">Drop your PDF or DOCX file here, or click to browse</p>
                            <button className="btn btn-primary btn-lg" onClick={() => setUploaded(true)}>
                                Choose File
                            </button>
                            <p className="upload-formats">Supported: PDF, DOCX • Max 10MB</p>
                        </div>
                    </div>
                ) : (
                    <div className="analysis-view animate-fade-in">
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
                                                    strokeDashoffset={2 * Math.PI * 70 * (1 - analysisData.atsScore / 100)}
                                                />
                                            </svg>
                                            <div className="value">
                                                <span className="number">{analysisData.atsScore}</span>
                                                <span className="unit">/100</span>
                                            </div>
                                        </div>
                                        <span className="ats-grade good">Good</span>
                                        <p className="ats-summary">Your resume passes most ATS filters. Improve skill keywords and project descriptions to reach 90+.</p>
                                    </div>
                                </div>

                                {/* Section Breakdown */}
                                <div className="card card-elevated">
                                    <h3 className="panel-title" style={{ marginBottom: 'var(--space-5)' }}>Section Breakdown</h3>
                                    <div className="section-breakdown">
                                        {analysisData.sections.map((section) => (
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
                                    {analysisData.experience.map((exp) => (
                                        <div key={exp.company} className="parsed-item">
                                            <div className="parsed-item-header">
                                                <span className="parsed-role">{exp.role}</span>
                                                <span className="badge badge-info">{exp.duration}</span>
                                            </div>
                                            <span className="parsed-company">{exp.company} · {exp.location}</span>
                                        </div>
                                    ))}
                                    <div style={{ marginTop: 'var(--space-4)', paddingTop: 'var(--space-4)', borderTop: '1px solid var(--neutral-100)' }}>
                                        <h4 className="panel-title" style={{ fontSize: 'var(--text-sm)', marginBottom: 'var(--space-3)' }}>Education</h4>
                                        {analysisData.education.map((edu) => (
                                            <div key={edu.institution} className="parsed-item">
                                                <div className="parsed-item-header">
                                                    <span className="parsed-role">{edu.degree}</span>
                                                    <span className="badge badge-neutral">{edu.year}</span>
                                                </div>
                                                <span className="parsed-company">{edu.institution} · GPA: {edu.gpa}</span>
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
                                        {['Frontend', 'Backend', 'Database', 'Tools'].map((cat) => {
                                            const catSkills = analysisData.parsedSkills.filter(s => s.category === cat);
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
                                    {analysisData.improvements.map((imp, i) => (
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
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </>
    );
}
