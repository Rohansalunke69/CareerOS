'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import MentorSidebar from '../components/MentorSidebar';
import '../recruiter/recruiter-layout.css';

export default function MentorLayout({ children }) {
    const router = useRouter();
    const [authorized, setAuthorized] = useState(false);

    useEffect(() => {
        const token = localStorage.getItem('access_token');
        if (!token) {
            router.replace('/login');
            return;
        }

        const raw = localStorage.getItem('user');
        if (raw) {
            try {
                const user = JSON.parse(raw);
                if (user.role !== 'mentor' && user.role !== 'admin') {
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
            <MentorSidebar />
            <main className="dashboard-main">
                {children}
            </main>
        </div>
    );
}
