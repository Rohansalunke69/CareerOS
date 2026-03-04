'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState, useEffect } from 'react';
import './sidebar.css';

const navSections = [
    {
        label: 'OVERVIEW',
        items: [
            { icon: 'grid', label: 'Dashboard', href: '/recruiter' },
        ],
    },
    {
        label: 'HIRING',
        items: [
            { icon: 'briefcase', label: 'My Jobs', href: '/recruiter/jobs' },
            { icon: 'users', label: 'Candidates', href: '/recruiter/candidates' },
        ],
    },
    {
        label: 'MANAGE',
        items: [
            { icon: 'settings', label: 'Settings', href: '/recruiter/settings' },
        ],
    },
];

const iconPaths = {
    'grid': <><rect x="3" y="3" width="7" height="7" rx="1"></rect><rect x="14" y="3" width="7" height="7" rx="1"></rect><rect x="14" y="14" width="7" height="7" rx="1"></rect><rect x="3" y="14" width="7" height="7" rx="1"></rect></>,
    'briefcase': <><rect x="2" y="7" width="20" height="14" rx="2" ry="2"></rect><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"></path></>,
    'users': <><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></>,
    'settings': <><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path></>,
    'help-circle': <><circle cx="12" cy="12" r="10"></circle><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"></path><line x1="12" y1="17" x2="12.01" y2="17"></line></>,
    'log-out': <><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path><polyline points="16 17 21 12 16 7"></polyline><line x1="21" y1="12" x2="9" y2="12"></line></>,
};

function Icon({ name, size = 20 }) {
    return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            {iconPaths[name]}
        </svg>
    );
}

export default function RecruiterSidebar() {
    const pathname = usePathname();
    const [user, setUser] = useState(null);

    useEffect(() => {
        const raw = localStorage.getItem('user');
        if (raw) {
            try { setUser(JSON.parse(raw)); } catch { }
        }
    }, []);

    const fullName = user?.full_name || 'Recruiter';
    const initials = fullName.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);

    return (
        <aside className="sidebar">
            {/* Brand */}
            <div className="sb-brand">
                <div className="sb-logo-wrap">
                    <div className="sb-logo-icon">
                        <svg width="24" height="24" viewBox="0 0 32 32" fill="none">
                            <defs>
                                <linearGradient id="rLogo" x1="0" y1="0" x2="32" y2="32">
                                    <stop offset="0%" stopColor="#818cf8" />
                                    <stop offset="100%" stopColor="#6366f1" />
                                </linearGradient>
                            </defs>
                            <rect width="32" height="32" rx="8" fill="url(#rLogo)" />
                            <path d="M10 22V14L16 10L22 14V22L16 18L10 22Z" fill="white" opacity="0.9" />
                            <path d="M16 10V18" stroke="white" strokeWidth="1.5" strokeLinecap="round" />
                        </svg>
                    </div>
                    <span className="sb-logo-text">CareerOS</span>
                    <span className="sb-version" style={{ background: 'linear-gradient(135deg, #f59e0b, #f97316)' }}>HIRE</span>
                </div>
            </div>

            {/* Profile Card */}
            <div className="sb-profile">
                <div className="sb-profile-inner">
                    <div className="sb-avatar" style={{ background: 'linear-gradient(135deg, #6366f1, #818cf8)' }}>
                        <span className="sb-avatar-text">{initials}</span>
                        <span className="sb-online-dot"></span>
                    </div>
                    <div className="sb-profile-info">
                        <span className="sb-name">{fullName}</span>
                        <span className="sb-plan">
                            <span className="sb-plan-dot" style={{ background: '#f59e0b', boxShadow: '0 0 6px rgba(245,158,11,0.5)' }}></span>
                            Recruiter
                        </span>
                    </div>
                    <button className="sb-profile-chevron" aria-label="Profile menu">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <polyline points="6 9 12 15 18 9" />
                        </svg>
                    </button>
                </div>
            </div>

            {/* Nav Sections */}
            <nav className="sb-nav">
                {navSections.map((section) => (
                    <div key={section.label} className="sb-section">
                        <span className="sb-section-label">{section.label}</span>
                        <div className="sb-section-items">
                            {section.items.map((item) => {
                                const isActive = item.href === '/recruiter'
                                    ? pathname === '/recruiter'
                                    : pathname?.startsWith(item.href);

                                return (
                                    <Link
                                        key={item.href}
                                        href={item.href}
                                        className={`sb-item ${isActive ? 'active' : ''}`}
                                    >
                                        <span className="sb-item-indicator"></span>
                                        <span className="sb-item-icon">
                                            <Icon name={item.icon} size={18} />
                                        </span>
                                        <span className="sb-item-label">{item.label}</span>
                                    </Link>
                                );
                            })}
                        </div>
                    </div>
                ))}
            </nav>

            {/* Bottom Section */}
            <div className="sb-footer">
                {/* Hiring Hub Progress Widget */}
                <div className="sb-progress-card" style={{
                    background: 'linear-gradient(135deg, rgba(245,158,11,0.15), rgba(249,115,22,0.08))',
                    borderColor: 'rgba(245,158,11,0.2)',
                }}>
                    <div className="sb-progress-top">
                        <div className="sb-progress-ring">
                            <svg width="40" height="40" viewBox="0 0 40 40">
                                <circle cx="20" cy="20" r="16" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="3" />
                                <circle cx="20" cy="20" r="16" fill="none"
                                    stroke="url(#hiringGrad)" strokeWidth="3"
                                    strokeDasharray={2 * Math.PI * 16}
                                    strokeDashoffset={2 * Math.PI * 16 * 0.35}
                                    strokeLinecap="round"
                                    transform="rotate(-90 20 20)"
                                />
                                <defs>
                                    <linearGradient id="hiringGrad" x1="0" y1="0" x2="40" y2="40">
                                        <stop offset="0%" stopColor="#f59e0b" />
                                        <stop offset="100%" stopColor="#10b981" />
                                    </linearGradient>
                                </defs>
                            </svg>
                            <span className="sb-progress-pct" style={{ color: '#fbbf24' }}>65%</span>
                        </div>
                        <div className="sb-progress-info">
                            <span className="sb-progress-title">Hiring Hub</span>
                            <span className="sb-progress-sub">2 roles to fill</span>
                        </div>
                    </div>
                    <div className="sb-progress-bar-wrap">
                        <div className="sb-progress-bar">
                            <div className="sb-progress-fill" style={{ width: '65%', background: 'linear-gradient(90deg, #f59e0b, #10b981)' }}></div>
                        </div>
                    </div>
                    <span className="sb-progress-cta" style={{ color: '#fbbf24' }}>View hiring pipeline →</span>
                </div>

                {/* Footer Nav */}
                <div className="sb-footer-nav">
                    <Link href="/recruiter/settings" className={`sb-footer-item ${pathname === '/recruiter/settings' ? 'active' : ''}`}>
                        <Icon name="settings" size={18} />
                        <span>Settings</span>
                    </Link>
                    <Link href="/recruiter/settings" className="sb-footer-item">
                        <Icon name="help-circle" size={18} />
                        <span>Help</span>
                    </Link>
                </div>
            </div>
        </aside>
    );
}
