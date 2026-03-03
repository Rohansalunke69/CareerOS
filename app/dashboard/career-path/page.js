'use client';
import Header from '../../components/Header';
import './career-path.css';

const currentRole = { title: 'Frontend Developer', level: 'Mid-Level', salary: '₹12 LPA', experience: '2.5 years' };

const pathOptions = [
    {
        title: 'Senior Frontend Developer',
        timeline: '1-2 years',
        salary: '₹20-28 LPA',
        probability: 85,
        skills: ['System Design', 'TypeScript', 'Testing', 'Performance'],
        steps: ['Master TypeScript & advanced React patterns', 'Build 2 large-scale projects', 'Learn testing & performance optimization', 'Contribute to open source'],
    },
    {
        title: 'Full Stack Engineer',
        timeline: '1.5-2.5 years',
        salary: '₹18-25 LPA',
        probability: 72,
        skills: ['Node.js', 'PostgreSQL', 'Docker', 'AWS'],
        steps: ['Learn Node.js & Express deeply', 'Master SQL & database design', 'Build full-stack projects with deployment', 'Get AWS certification'],
    },
    {
        title: 'Engineering Manager',
        timeline: '3-4 years',
        salary: '₹30-45 LPA',
        probability: 55,
        skills: ['Leadership', 'Communication', 'Project Management', 'System Design'],
        steps: ['Lead a team of 3-5 developers', 'Complete leadership training', 'Manage at least 2 product releases', 'Develop mentoring skills'],
    },
];

export default function CareerPathPage() {
    return (
        <>
            <Header title="Career Path" subtitle="AI-simulated career trajectories based on your profile" />
            <div className="career-content">
                {/* Current Position */}
                <div className="card card-elevated current-role-card">
                    <div className="current-role-badge">📍 You Are Here</div>
                    <h2 className="current-role-title">{currentRole.title}</h2>
                    <div className="current-role-meta">
                        <span className="badge badge-primary">{currentRole.level}</span>
                        <span className="badge badge-success">{currentRole.salary}</span>
                        <span className="badge badge-neutral">{currentRole.experience}</span>
                    </div>
                </div>

                {/* Path connector */}
                <div className="path-connector">
                    <div className="path-line"></div>
                    <span className="path-label">Possible Career Paths</span>
                    <div className="path-line"></div>
                </div>

                {/* Career Options */}
                <div className="paths-grid">
                    {pathOptions.map((path, i) => (
                        <div key={i} className="card card-elevated path-card">
                            <div className="path-header">
                                <h3 className="path-title">{path.title}</h3>
                                <div className="path-prob">
                                    <div className="circular-progress" style={{ width: 56, height: 56 }}>
                                        <svg width="56" height="56">
                                            <circle className="track" cx="28" cy="28" r="22" strokeWidth="5" />
                                            <circle className="fill-ring" cx="28" cy="28" r="22" strokeWidth="5"
                                                stroke={path.probability >= 75 ? 'var(--success-500)' : path.probability >= 60 ? 'var(--warning-500)' : 'var(--neutral-400)'}
                                                strokeDasharray={2 * Math.PI * 22}
                                                strokeDashoffset={2 * Math.PI * 22 * (1 - path.probability / 100)}
                                            />
                                        </svg>
                                        <div className="value"><span className="number" style={{ fontSize: 'var(--text-sm)' }}>{path.probability}%</span></div>
                                    </div>
                                </div>
                            </div>

                            <div className="path-meta">
                                <span>⏱️ {path.timeline}</span>
                                <span>💰 {path.salary}</span>
                            </div>

                            <div className="path-section">
                                <h4 className="path-section-title">Skills to Acquire</h4>
                                <div className="path-skills">
                                    {path.skills.map((s) => <span key={s} className="badge badge-primary">{s}</span>)}
                                </div>
                            </div>

                            <div className="path-section">
                                <h4 className="path-section-title">Action Steps</h4>
                                <ul className="path-steps">
                                    {path.steps.map((step, j) => (
                                        <li key={j}><span className="step-dot"></span>{step}</li>
                                    ))}
                                </ul>
                            </div>

                            <button className="btn btn-secondary" style={{ width: '100%', marginTop: 'var(--space-4)' }}>Explore This Path</button>
                        </div>
                    ))}
                </div>
            </div>
        </>
    );
}
