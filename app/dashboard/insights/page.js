'use client';
import Header from '../../components/Header';
import './insights.css';

const weeklyData = [
    { week: 'W1', score: 62, applications: 3, interviews: 0 },
    { week: 'W2', score: 65, applications: 5, interviews: 1 },
    { week: 'W3', score: 70, applications: 4, interviews: 2 },
    { week: 'W4', score: 76, applications: 6, interviews: 3 },
];

const topInsights = [
    { icon: '📈', title: 'Career Score Up +14', desc: 'Your career score improved from 62 to 76 over the past month. Key driver: improved resume ATS score.', type: 'positive' },
    { icon: '🎯', title: 'Match Rate Increasing', desc: 'Your average job match rate went from 71% to 82%. Frontend roles are your strongest match category.', type: 'positive' },
    { icon: '⚠️', title: 'Backend Skills Declining', desc: 'Your backend skill utilization dropped 8% this month. Consider taking a Node.js or Python refresher.', type: 'warning' },
    { icon: '💡', title: 'Mentor Sessions Impact', desc: 'Users who do 2+ mentor sessions per month see 40% faster career growth. You did 1 this month.', type: 'tip' },
];

const marketTrends = [
    { skill: 'React', demand: 'High', growth: '+12%', avg_salary: '₹18 LPA' },
    { skill: 'TypeScript', demand: 'Very High', growth: '+28%', avg_salary: '₹20 LPA' },
    { skill: 'Next.js', demand: 'High', growth: '+35%', avg_salary: '₹22 LPA' },
    { skill: 'Python', demand: 'Very High', growth: '+15%', avg_salary: '₹16 LPA' },
    { skill: 'Docker', demand: 'High', growth: '+18%', avg_salary: '₹19 LPA' },
    { skill: 'AWS', demand: 'Very High', growth: '+22%', avg_salary: '₹24 LPA' },
];

export default function InsightsPage() {
    return (
        <>
            <Header title="Insights" subtitle="Your career analytics and market intelligence" />
            <div className="insights-content">
                {/* Weekly Stats */}
                <div className="card card-elevated">
                    <h3 className="panel-title" style={{ marginBottom: 'var(--space-5)' }}>Weekly Progress</h3>
                    <div className="weekly-chart">
                        {weeklyData.map((w) => (
                            <div key={w.week} className="weekly-col">
                                <div className="weekly-bar-container">
                                    <div className="weekly-bar" style={{ height: `${w.score}%` }}></div>
                                </div>
                                <span className="weekly-label">{w.week}</span>
                                <span className="weekly-value">{w.score}</span>
                            </div>
                        ))}
                    </div>
                    <div className="weekly-legend">
                        <span>📊 Career Score over 4 weeks</span>
                        <span style={{ color: 'var(--success-600)', fontWeight: 'var(--weight-semibold)' }}>+14 pts</span>
                    </div>
                </div>

                {/* AI Insights */}
                <h3 className="section-label" style={{ margin: 'var(--space-6) 0 var(--space-4)' }}>AI-Powered Insights</h3>
                <div className="insights-grid">
                    {topInsights.map((insight, i) => (
                        <div key={i} className={`card card-elevated insight-card insight-${insight.type}`}>
                            <span className="insight-icon">{insight.icon}</span>
                            <h4 className="insight-title">{insight.title}</h4>
                            <p className="insight-desc">{insight.desc}</p>
                        </div>
                    ))}
                </div>

                {/* Market Trends */}
                <h3 className="section-label" style={{ margin: 'var(--space-8) 0 var(--space-4)' }}>Market Demand Trends</h3>
                <div className="card card-elevated">
                    <table className="table" style={{ width: '100%' }}>
                        <thead>
                            <tr><th>Skill</th><th>Demand</th><th>Growth (YoY)</th><th>Avg Salary</th></tr>
                        </thead>
                        <tbody>
                            {marketTrends.map((t) => (
                                <tr key={t.skill}>
                                    <td><span style={{ fontWeight: 'var(--weight-semibold)' }}>{t.skill}</span></td>
                                    <td><span className={`badge badge-${t.demand === 'Very High' ? 'success' : 'info'}`}>{t.demand}</span></td>
                                    <td><span style={{ color: 'var(--success-600)', fontWeight: 'var(--weight-semibold)' }}>{t.growth}</span></td>
                                    <td>{t.avg_salary}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </>
    );
}
