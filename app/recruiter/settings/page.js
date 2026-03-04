'use client';
import { useState, useEffect } from 'react';
import api from '../../lib/api';
import Header from '../../components/Header';

export default function RecruiterSettingsPage() {
    const [user, setUser] = useState(null);

    useEffect(() => {
        const raw = localStorage.getItem('user');
        if (raw) {
            try { setUser(JSON.parse(raw)); } catch { }
        }
    }, []);

    function handleLogout() {
        api.logout();
    }

    return (
        <>
            <Header title="Settings" subtitle="Manage your recruiter profile" />
            <div style={{ padding: 'var(--space-8)', maxWidth: 720 }}>
                <div style={{
                    background: 'white',
                    borderRadius: 'var(--radius-xl)',
                    border: '1px solid var(--neutral-100)',
                    padding: 'var(--space-6)',
                    boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
                }}>
                    <h3 style={{ fontSize: 'var(--text-base)', fontWeight: 700, marginBottom: 'var(--space-5)', color: 'var(--neutral-800)' }}>
                        Account
                    </h3>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: 'var(--space-3) 0', borderBottom: '1px solid var(--neutral-50)' }}>
                            <span style={{ fontSize: 'var(--text-sm)', color: 'var(--neutral-500)' }}>Name</span>
                            <span style={{ fontSize: 'var(--text-sm)', fontWeight: 600, color: 'var(--neutral-800)' }}>{user?.full_name || '—'}</span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: 'var(--space-3) 0', borderBottom: '1px solid var(--neutral-50)' }}>
                            <span style={{ fontSize: 'var(--text-sm)', color: 'var(--neutral-500)' }}>Email</span>
                            <span style={{ fontSize: 'var(--text-sm)', fontWeight: 600, color: 'var(--neutral-800)' }}>{user?.email || '—'}</span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: 'var(--space-3) 0', borderBottom: '1px solid var(--neutral-50)' }}>
                            <span style={{ fontSize: 'var(--text-sm)', color: 'var(--neutral-500)' }}>Role</span>
                            <span style={{
                                fontSize: 'var(--text-xs)',
                                fontWeight: 600,
                                padding: '2px 10px',
                                borderRadius: 'var(--radius-full)',
                                background: '#f5f3ff',
                                color: '#7c3aed',
                                textTransform: 'capitalize',
                            }}>{user?.role || '—'}</span>
                        </div>
                    </div>

                    <div style={{ marginTop: 'var(--space-8)', paddingTop: 'var(--space-5)', borderTop: '1px solid var(--neutral-100)' }}>
                        <button
                            className="btn btn-secondary"
                            onClick={handleLogout}
                            style={{ color: '#ef4444' }}
                        >
                            Log Out
                        </button>
                    </div>
                </div>
            </div>
        </>
    );
}
