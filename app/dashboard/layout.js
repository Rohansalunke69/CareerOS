import Sidebar from '../components/Sidebar';
import './dashboard-layout.css';

export default function DashboardLayout({ children }) {
    return (
        <div className="dashboard-shell">
            <Sidebar />
            <main className="dashboard-main">
                {children}
            </main>
        </div>
    );
}
