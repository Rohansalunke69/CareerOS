'use client';
import { useState } from 'react';
import Header from '../../components/Header';
import './settings.css';

export default function SettingsPage() {
    const [activeSection, setActiveSection] = useState('profile');

    return (
        <>
            <Header title="Settings" subtitle="Manage your account and preferences" />
            <div className="settings-content">
                <div className="settings-layout">
                    {/* Sidebar */}
                    <div className="settings-nav">
                        {['profile', 'notifications', 'privacy', 'billing'].map((s) => (
                            <button key={s} className={`settings-nav-item ${activeSection === s ? 'active' : ''}`} onClick={() => setActiveSection(s)}>
                                {s.charAt(0).toUpperCase() + s.slice(1)}
                            </button>
                        ))}
                    </div>

                    {/* Content */}
                    <div className="settings-panel card card-elevated">
                        {activeSection === 'profile' && (
                            <>
                                <h3 className="panel-title" style={{ marginBottom: 'var(--space-6)' }}>Profile Information</h3>
                                <div className="settings-form">
                                    <div className="settings-avatar-section">
                                        <div className="avatar avatar-lg" style={{ background: 'linear-gradient(135deg, var(--accent-400), var(--accent-600))', fontSize: 'var(--text-2xl)' }}>AM</div>
                                        <button className="btn btn-secondary btn-sm">Change Photo</button>
                                    </div>
                                    <div className="settings-row">
                                        <div className="input-group"><label className="input-label">Full Name</label><input className="input settings-input" defaultValue="Arjun Mehta" /></div>
                                        <div className="input-group"><label className="input-label">Email</label><input className="input settings-input" defaultValue="arjun@example.com" /></div>
                                    </div>
                                    <div className="settings-row">
                                        <div className="input-group"><label className="input-label">Phone</label><input className="input settings-input" defaultValue="+91 98765 43210" /></div>
                                        <div className="input-group"><label className="input-label">Location</label><input className="input settings-input" defaultValue="Mumbai, India" /></div>
                                    </div>
                                    <div className="input-group" style={{ marginTop: 'var(--space-4)' }}>
                                        <label className="input-label">Bio</label>
                                        <textarea className="input settings-input" rows={3} defaultValue="Frontend developer passionate about building great user experiences. 2.5 years of experience with React, TypeScript, and Next.js." />
                                    </div>
                                    <button className="btn btn-primary" style={{ marginTop: 'var(--space-6)' }}>Save Changes</button>
                                </div>
                            </>
                        )}
                        {activeSection === 'notifications' && (
                            <>
                                <h3 className="panel-title" style={{ marginBottom: 'var(--space-6)' }}>Notification Preferences</h3>
                                {['New job matches', 'Interview reminders', 'Mentor messages', 'Weekly career report', 'Marketing emails'].map((n) => (
                                    <div key={n} className="settings-toggle-row">
                                        <span>{n}</span>
                                        <label className="toggle"><input type="checkbox" defaultChecked={n !== 'Marketing emails'} /><span className="toggle-slider"></span></label>
                                    </div>
                                ))}
                            </>
                        )}
                        {activeSection === 'privacy' && (
                            <>
                                <h3 className="panel-title" style={{ marginBottom: 'var(--space-6)' }}>Privacy & Security</h3>
                                {['Profile visible to recruiters', 'Show resume to mentors', 'Allow data analytics'].map((p) => (
                                    <div key={p} className="settings-toggle-row">
                                        <span>{p}</span>
                                        <label className="toggle"><input type="checkbox" defaultChecked /><span className="toggle-slider"></span></label>
                                    </div>
                                ))}
                                <button className="btn btn-secondary" style={{ marginTop: 'var(--space-6)' }}>Change Password</button>
                            </>
                        )}
                        {activeSection === 'billing' && (
                            <>
                                <h3 className="panel-title" style={{ marginBottom: 'var(--space-6)' }}>Billing & Plan</h3>
                                <div className="billing-plan-card">
                                    <div>
                                        <span className="billing-plan-name">Premium Plan</span>
                                        <span className="billing-plan-price">₹499/month</span>
                                    </div>
                                    <span className="badge badge-success">Active</span>
                                </div>
                                <p style={{ fontSize: 'var(--text-sm)', color: 'var(--neutral-500)', marginTop: 'var(--space-4)' }}>Next billing date: April 1, 2026</p>
                                <div style={{ display: 'flex', gap: 'var(--space-3)', marginTop: 'var(--space-5)' }}>
                                    <button className="btn btn-primary">Upgrade to Elite</button>
                                    <button className="btn btn-ghost" style={{ color: 'var(--danger-500)' }}>Cancel Plan</button>
                                </div>
                            </>
                        )}
                    </div>
                </div>
            </div>
        </>
    );
}
