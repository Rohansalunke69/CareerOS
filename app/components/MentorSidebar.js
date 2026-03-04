'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState, useEffect } from 'react';
import './sidebar.css';

const navSections = [
    {
        label: 'OVERVIEW',
        items: [
            { icon: 'grid', label: 'Dashboard', href: '/mentor' },
        ],
    },
    {
        label: 'MANAGE',
        items: [
            { icon: 'calendar', label: 'Sessions', href: '/mentor/sessions' },
            { icon: 'message-circle', label: 'Messages', href: '/mentor/messages' },
        ],
    },
    {
        label: 'ACCOUNT',
        items: [
            { icon: 'settings', label: 'Settings', href: '/mentor/settings' },
        ],
    },
];

const iconPaths = {
    'grid': <><rect x="3" y="3" width="7" height="7" rx="1"></rect><rect x="14" y="3" width="7" height="7" rx="1"></rect><rect x="14" y="14" width="7" height="7" rx="1"></rect><rect x="3" y="14" width="7" height="7" rx="1"></rect></>,
    'calendar': <><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></>,
    'message-circle': <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"></path>,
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

export default function MentorSidebar() {
    const pathname = usePathname();
    const [user, setUser] = useState(null);

    useEffect(() => {
        const raw = localStorage.getItem('user');
        if (raw) {
            try { setUser(JSON.parse(raw)); } catch { }
        }
    }, []);

    const fullName = user?.full_name || 'Mentor';
    const initials = fullName.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);

    const handleLogout = () => {
        localStorage.removeItem('access_token');
        localStorage.removeItem('user');
        window.location.href = '/login';
    };

    return (
        <aside className="sidebar">
            {/* Brand */}
            <div className="sb-brand">
                <div className="sb-logo-wrap">
                    <div className="sb-logo-icon">
                        <svg width="24" height="24" viewBox="0 0 32 32" fill="none">
                            <defs>
                                <linearGradient id="mLogo" x1="0" y1="0" x2="32" y2="32">
                                    <stop offset="0%" stopColor="#818cf8" />
                                    <stop offset="100%" stopColor="#6366f1" />
                                </linearGradient>
                            </defs>
                            <rect width="32" height="32" rx="8" fill="url(#mLogo)" />
                            <path d="M10 22V14L16 10L22 14V22L16 18L10 22Z" fill="white" opacity="0.9" />
                            <path d="M16 10V18" stroke="white" strokeWidth="1.5" strokeLinecap="round" />
                        </svg>
                    </div>
                    <span className="sb-logo-text">CareerOS</span>
                    <span className="sb-version">MENTOR</span>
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
                            Mentor
                        </span>
                    </div>
                </div>
            </div>

            {/* Nav Sections */}
            <nav className="sb-nav">
                {navSections.map((section) => (
                    <div key={section.label} className="sb-section">
                        <span className="sb-section-label">{section.label}</span>
                        <div className="sb-section-items">
                            {section.items.map((item) => {
                                const isActive = item.href === '/mentor'
                                    ? pathname === '/mentor'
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
                <div className="sb-footer-nav">
                    <Link href="/mentor/settings" className={`sb-footer-item ${pathname === '/mentor/settings' ? 'active' : ''}`}>
                        <Icon name="settings" size={18} />
                        <span>Settings</span>
                    </Link>
                    <button onClick={handleLogout} className="sb-footer-item">
                        <Icon name="log-out" size={18} />
                        <span>Logout</span>
                    </button>
                </div>
            </div>
        </aside>
    );
}
