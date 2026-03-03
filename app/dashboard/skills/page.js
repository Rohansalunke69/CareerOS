'use client';
import { useState } from 'react';
import Header from '../../components/Header';
import './skills.css';

const skillCategories = [
    {
        name: 'Frontend',
        skills: [
            { name: 'React', current: 90, required: 90, status: 'strong' },
            { name: 'TypeScript', current: 78, required: 85, status: 'gap' },
            { name: 'Next.js', current: 65, required: 80, status: 'gap' },
            { name: 'CSS/Tailwind', current: 82, required: 75, status: 'strong' },
            { name: 'Testing (Jest)', current: 45, required: 70, status: 'critical' },
        ],
    },
    {
        name: 'Backend',
        skills: [
            { name: 'Node.js', current: 72, required: 80, status: 'gap' },
            { name: 'Python', current: 65, required: 70, status: 'gap' },
            { name: 'REST APIs', current: 85, required: 80, status: 'strong' },
            { name: 'GraphQL', current: 30, required: 60, status: 'critical' },
        ],
    },
    {
        name: 'DevOps & Tools',
        skills: [
            { name: 'Git', current: 88, required: 80, status: 'strong' },
            { name: 'Docker', current: 35, required: 65, status: 'critical' },
            { name: 'AWS', current: 40, required: 70, status: 'critical' },
            { name: 'CI/CD', current: 50, required: 65, status: 'gap' },
        ],
    },
    {
        name: 'Soft Skills',
        skills: [
            { name: 'System Design', current: 55, required: 75, status: 'gap' },
            { name: 'Communication', current: 80, required: 75, status: 'strong' },
            { name: 'Leadership', current: 60, required: 70, status: 'gap' },
        ],
    },
];

const learningPaths = [
    { skill: 'Docker', course: 'Docker & Kubernetes Masterclass', platform: 'Udemy', duration: '12 hours', priority: 'High', icon: '🐳' },
    { skill: 'AWS', course: 'AWS Solutions Architect Associate', platform: 'A Cloud Guru', duration: '40 hours', priority: 'High', icon: '☁️' },
    { skill: 'Testing', course: 'Testing React with Jest & RTL', platform: 'Frontend Masters', duration: '6 hours', priority: 'High', icon: '🧪' },
    { skill: 'TypeScript', course: 'Advanced TypeScript Patterns', platform: 'Egghead.io', duration: '4 hours', priority: 'Medium', icon: '📘' },
    { skill: 'GraphQL', course: 'Full-Stack GraphQL with Apollo', platform: 'Udemy', duration: '8 hours', priority: 'Medium', icon: '◆' },
    { skill: 'System Design', course: 'Grokking System Design Interview', platform: 'Educative', duration: '20 hours', priority: 'Medium', icon: '🏗️' },
];

export default function SkillGapPage() {
    const [activeTab, setActiveTab] = useState('analysis');

    const totalSkills = skillCategories.flatMap(c => c.skills);
    const strongCount = totalSkills.filter(s => s.status === 'strong').length;
    const gapCount = totalSkills.filter(s => s.status === 'gap').length;
    const criticalCount = totalSkills.filter(s => s.status === 'critical').length;

    return (
        <>
            <Header title="Skill Gap Analysis" subtitle="Identify gaps and get a personalized learning path" />
            <div className="skills-content">
                {/* Summary Cards */}
                <div className="skills-summary">
                    <div className="card skill-summary-card">
                        <span className="skill-summary-icon" style={{ background: 'var(--success-50)', color: 'var(--success-600)' }}>💪</span>
                        <span className="skill-summary-value">{strongCount}</span>
                        <span className="skill-summary-label">Strong Skills</span>
                    </div>
                    <div className="card skill-summary-card">
                        <span className="skill-summary-icon" style={{ background: 'var(--warning-50)', color: 'var(--warning-600)' }}>⚡</span>
                        <span className="skill-summary-value">{gapCount}</span>
                        <span className="skill-summary-label">Skill Gaps</span>
                    </div>
                    <div className="card skill-summary-card">
                        <span className="skill-summary-icon" style={{ background: 'var(--danger-50)', color: 'var(--danger-600)' }}>🔴</span>
                        <span className="skill-summary-value">{criticalCount}</span>
                        <span className="skill-summary-label">Critical Gaps</span>
                    </div>
                    <div className="card skill-summary-card">
                        <span className="skill-summary-icon" style={{ background: 'var(--primary-50)', color: 'var(--primary-600)' }}>📊</span>
                        <span className="skill-summary-value">{Math.round((strongCount / totalSkills.length) * 100)}%</span>
                        <span className="skill-summary-label">Readiness Score</span>
                    </div>
                </div>

                {/* Tabs */}
                <div className="analysis-tabs" style={{ marginBottom: 'var(--space-6)' }}>
                    {['analysis', 'learning'].map((tab) => (
                        <button key={tab} className={`analysis-tab ${activeTab === tab ? 'active' : ''}`} onClick={() => setActiveTab(tab)}>
                            {tab === 'analysis' ? 'Gap Analysis' : 'Learning Paths'}
                        </button>
                    ))}
                </div>

                {activeTab === 'analysis' && (
                    <div className="skill-categories">
                        {skillCategories.map((cat) => (
                            <div key={cat.name} className="card card-elevated skill-cat-card">
                                <h3 className="panel-title">{cat.name}</h3>
                                <div className="skill-gap-list">
                                    {cat.skills.map((skill) => (
                                        <div key={skill.name} className="skill-gap-row">
                                            <div className="skill-gap-info">
                                                <span className="skill-gap-name">{skill.name}</span>
                                                <span className={`badge badge-${skill.status === 'strong' ? 'success' : skill.status === 'gap' ? 'warning' : 'danger'}`}>
                                                    {skill.status === 'strong' ? '✓ Strong' : skill.status === 'gap' ? '↑ Gap' : '⚠ Critical'}
                                                </span>
                                            </div>
                                            <div className="skill-gap-bars">
                                                <div className="skill-gap-bar-group">
                                                    <span className="skill-gap-bar-label">You: {skill.current}%</span>
                                                    <div className="progress-bar">
                                                        <div className="progress-fill" style={{
                                                            width: `${skill.current}%`,
                                                            background: skill.status === 'strong' ? 'var(--success-500)' : skill.status === 'gap' ? 'var(--warning-500)' : 'var(--danger-500)'
                                                        }}></div>
                                                    </div>
                                                </div>
                                                <div className="skill-gap-bar-group">
                                                    <span className="skill-gap-bar-label">Required: {skill.required}%</span>
                                                    <div className="progress-bar">
                                                        <div className="progress-fill" style={{ width: `${skill.required}%`, background: 'var(--neutral-300)' }}></div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {activeTab === 'learning' && (
                    <div className="card card-elevated">
                        <h3 className="panel-title" style={{ marginBottom: 'var(--space-6)' }}>Recommended Learning Paths</h3>
                        <div className="learning-list">
                            {learningPaths.map((path, i) => (
                                <div key={i} className="learning-item">
                                    <span className="learning-icon">{path.icon}</span>
                                    <div className="learning-info">
                                        <span className="learning-course">{path.course}</span>
                                        <span className="learning-meta">{path.platform} · {path.duration} · For: {path.skill}</span>
                                    </div>
                                    <span className={`badge badge-${path.priority === 'High' ? 'danger' : 'warning'}`}>{path.priority}</span>
                                    <button className="btn btn-primary btn-sm">Start</button>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </>
    );
}
