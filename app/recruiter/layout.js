'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import RecruiterSidebar from '../components/RecruiterSidebar';
import './recruiter-layout.css';

export default function RecruiterLayout({ children }) {
    const router = useRouter();
    const [authorized, setAuthorized] = useState(false);

    useEffect(() => {
        const token = localStorage.getItem('access_token');
        if (!token) {
            router.replace('/login');
            return;
        }

        // Role check — only recruiters/admins
        const raw = localStorage.getItem('user');
        if (raw) {
            try {
                const user = JSON.parse(raw);
                if (user.role !== 'recruiter' && user.role !== 'admin') {
                    router.replace('/dashboard');
                    return;
                }
            } catch {
                router.replace('/login');
                return;
            }
        }
        setAuthorized(true);
    }, [router]);

    if (!authorized) return null;

    return (
        <div className="dashboard-shell">
            <RecruiterSidebar />
            <main className="dashboard-main">
                {children}
            </main>
        </div>
    );
}
