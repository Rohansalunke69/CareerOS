'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import './sidebar.css';

/* ── SVG Icon Paths ──────────────────────────────────── */
const iconPaths = {
    'grid': <><rect x="3" y="3" width="7" height="7" rx="1"></rect><rect x="14" y="3" width="7" height="7" rx="1"></rect><rect x="14" y="14" width="7" height="7" rx="1"></rect><rect x="3" y="14" width="7" height="7" rx="1"></rect></>,
    'activity': <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"></polyline>,
    'file-text': <><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></>,
    'briefcase': <><rect x="2" y="7" width="20" height="14" rx="2" ry="2"></rect><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"></path></>,
    'users': <><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></>,
    'map': <><polygon points="1 6 1 22 8 18 16 22 23 18 23 2 16 6 8 2 1 6"></polygon><line x1="8" y1="2" x2="8" y2="18"></line><line x1="16" y1="6" x2="16" y2="22"></line></>,
    'send': <><line x1="22" y1="2" x2="11" y2="13"></line><polygon points="22 2 15 22 11 13 2 9 22 2"></polygon></>,
    'calendar': <><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></>,
    'message-circle': <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"></path>,
    'settings': <><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path></>,
    'help-circle': <><circle cx="12" cy="12" r="10"></circle><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"></path><line x1="12" y1="17" x2="12.01" y2="17"></line></>,
    'log-out': <><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path><polyline points="16 17 21 12 16 7"></polyline><line x1="21" y1="12" x2="9" y2="12"></line></>,
    'bell': <><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path><path d="M13.73 21a2 2 0 0 1-3.46 0"></path></>,
    'video': <><polygon points="23 7 16 12 23 17 23 7"></polygon><rect x="1" y="5" width="15" height="14" rx="2" ry="2"></rect></>,
    'dollar-sign': <><line x1="12" y1="1" x2="12" y2="23"></line><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path></>,
    'user-check': <><path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="8.5" cy="7" r="4"></circle><polyline points="17 11 19 13 23 9"></polyline></>,
    'edit-3': <><path d="M12 20h9"></path><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path></>,
    'book-open': <><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"></path><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"></path></>,
    'trending-up': <><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"></polyline><polyline points="17 6 23 6 23 12"></polyline></>,
    'bar-chart-2': <><line x1="18" y1="20" x2="18" y2="10"></line><line x1="12" y1="20" x2="12" y2="4"></line><line x1="6" y1="20" x2="6" y2="14"></line></>,
};

function Icon({ name, size = 20 }) {
    return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            {iconPaths[name]}
        </svg>
    );
}

/* ── Build navigation sections based on user roles ─── */
function buildNavSections(user) {
    const sections = [
        {
            label: 'OVERVIEW',
            items: [
                { icon: 'grid', label: 'Dashboard', href: '/dashboard' },
                { icon: 'activity', label: 'Feed', href: '/dashboard/feed' },
            ],
        },
        {
            label: 'CAREER TOOLS',
            items: [
                { icon: 'file-text', label: 'Resume AI', href: '/dashboard/resume' },
                { icon: 'briefcase', label: 'Job Matches', href: '/dashboard/jobs' },
                { icon: 'trending-up', label: 'Career Path', href: '/dashboard/career-path' },
            ],
        },
        {
            label: 'MY ACTIVITY',
            items: [
                { icon: 'send', label: 'Applications', href: '/dashboard/applications' },
                { icon: 'video', label: 'Interviews', href: '/dashboard/interviews' },
                { icon: 'message-circle', label: 'Messages', href: '/dashboard/messages' },
            ],
        },
        {
            label: 'CONNECT',
            items: [
                { icon: 'users', label: 'Mentorship', href: '/dashboard/mentors' },
            ],
        },
    ];

    // Recruiter section — only shown if is_recruiter
    if (user?.is_recruiter) {
        sections.push({
            label: 'RECRUITER',
            items: [
                { icon: 'edit-3', label: 'Post Jobs', href: '/dashboard/recruiter/jobs' },
                { icon: 'user-check', label: 'Candidates', href: '/dashboard/recruiter/candidates' },
            ],
        });
    }

    // Mentor section — only shown if is_mentor
    if (user?.is_mentor) {
        sections.push({
            label: 'MENTOR',
            items: [
                { icon: 'book-open', label: 'Sessions', href: '/dashboard/mentor/sessions' },
                { icon: 'dollar-sign', label: 'Earnings', href: '/dashboard/mentor/earnings' },
            ],
        });
    }

    return sections;
}

export default function Sidebar() {
    const pathname = usePathname();
    const router = useRouter();
    const [user, setUser] = useState(null);

    useEffect(() => {
        const raw = localStorage.getItem('user');
        if (raw) {
            try { setUser(JSON.parse(raw)); } catch { }
        }
    }, []);

    const fullName = user?.full_name || 'User';
    const initials = fullName.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);

    // Build role badges
    const roleBadges = [];
    if (user?.is_admin) roleBadges.push('Admin');
    else {
        if (user?.is_recruiter) roleBadges.push('Recruiter');
        if (user?.is_mentor) roleBadges.push('Mentor');
    }
    const planLabel = roleBadges.length > 0 ? roleBadges.join(' · ') : 'Member';

    const navSections = buildNavSections(user);

    const handleLogout = () => {
        localStorage.removeItem('access_token');
        localStorage.removeItem('refresh_token');
        localStorage.removeItem('user');
        router.push('/login');
    };

    return (
        <aside className="sidebar">
            {/* Brand */}
            <div className="sb-brand">
                <div className="sb-logo-wrap">
                    <div className="sb-logo-icon">
                        <svg width="24" height="24" viewBox="0 0 32 32" fill="none">
                            <defs>
                                <linearGradient id="sLogo" x1="0" y1="0" x2="32" y2="32">
                                    <stop offset="0%" stopColor="#818cf8" />
                                    <stop offset="100%" stopColor="#6366f1" />
                                </linearGradient>
                            </defs>
                            <rect width="32" height="32" rx="8" fill="url(#sLogo)" />
                            <path d="M10 22V14L16 10L22 14V22L16 18L10 22Z" fill="white" opacity="0.9" />
                            <path d="M16 10V18" stroke="white" strokeWidth="1.5" strokeLinecap="round" />
                        </svg>
                    </div>
                    <span className="sb-logo-text">CareerOS</span>
                    <span className="sb-version">PRO</span>
                </div>
            </div>

            {/* Profile Card */}
            <div className="sb-profile">
                <div className="sb-profile-inner">
                    <div className="sb-avatar">
                        <span className="sb-avatar-text">{initials}</span>
                        <span className="sb-online-dot"></span>
                    </div>
                    <div className="sb-profile-info">
                        <span className="sb-name">{fullName}</span>
                        <span className="sb-plan">
                            <span className="sb-plan-dot"></span>
                            {planLabel}
                        </span>
                    </div>
                    <Link href="/dashboard/profile" className="sb-profile-chevron" aria-label="View profile">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <polyline points="6 9 12 15 18 9" />
                        </svg>
                    </Link>
                </div>
            </div>

            {/* Nav Sections */}
            <nav className="sb-nav">
                {navSections.map((section) => (
                    <div key={section.label} className="sb-section">
                        <span className="sb-section-label">{section.label}</span>
                        <div className="sb-section-items">
                            {section.items.map((item) => {
                                const isActive = item.href === '/dashboard'
                                    ? pathname === '/dashboard'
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
                                        {item.badge && (
                                            <span className={`sb-badge ${item.badge === 'New' ? 'sb-badge-accent' : ''}`}>
                                                {item.badge}
                                            </span>
                                        )}
                                    </Link>
                                );
                            })}
                        </div>
                    </div>
                ))}
            </nav>

            {/* Bottom Section */}
            <div className="sb-footer">
                {/* Progress Widget */}
                <div className="sb-progress-card">
                    <div className="sb-progress-top">
                        <div className="sb-progress-ring">
                            <svg width="40" height="40" viewBox="0 0 40 40">
                                <circle cx="20" cy="20" r="16" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="3" />
                                <circle cx="20" cy="20" r="16" fill="none"
                                    stroke="url(#progGrad)" strokeWidth="3"
                                    strokeDasharray={2 * Math.PI * 16}
                                    strokeDashoffset={2 * Math.PI * 16 * 0.35}
                                    strokeLinecap="round"
                                    transform="rotate(-90 20 20)"
                                />
                                <defs>
                                    <linearGradient id="progGrad" x1="0" y1="0" x2="40" y2="40">
                                        <stop offset="0%" stopColor="#818cf8" />
                                        <stop offset="100%" stopColor="#34d399" />
                                    </linearGradient>
                                </defs>
                            </svg>
                            <span className="sb-progress-pct">65%</span>
                        </div>
                        <div className="sb-progress-info">
                            <span className="sb-progress-title">Profile Strength</span>
                            <span className="sb-progress-sub">3 skills to go</span>
                        </div>
                    </div>
                    <div className="sb-progress-bar-wrap">
                        <div className="sb-progress-bar">
                            <div className="sb-progress-fill" style={{ width: '65%' }}></div>
                        </div>
                    </div>
                    <span className="sb-progress-cta">Unlock 90%+ matches →</span>
                </div>

                {/* Footer Nav */}
                <div className="sb-footer-nav">
                    <Link href="/dashboard/notifications" className={`sb-footer-item ${pathname === '/dashboard/notifications' ? 'active' : ''}`}>
                        <Icon name="bell" size={18} />
                        <span>Notifications</span>
                    </Link>
                    <Link href="/dashboard/settings" className={`sb-footer-item ${pathname === '/dashboard/settings' ? 'active' : ''}`}>
                        <Icon name="settings" size={18} />
                        <span>Settings</span>
                    </Link>
                    <button onClick={handleLogout} className="sb-footer-item sb-logout-btn">
                        <Icon name="log-out" size={18} />
                        <span>Logout</span>
                    </button>
                </div>
            </div>
        </aside>
    );
}
