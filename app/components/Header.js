'use client';
import './header.css';

export default function Header({ title, subtitle }) {
    return (
        <header className="app-header">
            <div className="header-left">
                <div className="header-titles">
                    <h1 className="header-title">{title || 'Dashboard'}</h1>
                    {subtitle && <p className="header-subtitle">{subtitle}</p>}
                </div>
            </div>

            <div className="header-right">
                <div className="header-search">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <circle cx="11" cy="11" r="8"></circle>
                        <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                    </svg>
                    <input type="text" placeholder="Search jobs, skills, mentors..." className="header-search-input" />
                </div>

                <div className="header-actions">
                    <button className="header-icon-btn" aria-label="Notifications">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path>
                            <path d="M13.73 21a2 2 0 0 1-3.46 0"></path>
                        </svg>
                        <span className="header-notif-dot"></span>
                    </button>

                    <button className="header-icon-btn" aria-label="Messages">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path>
                            <polyline points="22,6 12,13 2,6"></polyline>
                        </svg>
                    </button>

                    <div className="header-divider"></div>

                    <div className="header-profile">
                        <div className="avatar avatar-sm" style={{ background: 'linear-gradient(135deg, var(--primary-400), var(--primary-600))' }}>
                            AM
                        </div>
                    </div>
                </div>
            </div>
        </header>
    );
}
