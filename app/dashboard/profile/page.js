'use client';
import { useState, useEffect } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import api from '../../lib/api';
import Header from '../../components/Header';
import './profile.css';

const AVATAR_COLORS = ['#4f5dd4', '#10b981', '#f5a623', '#8b5cf6', '#ef4444', '#0ea5e9', '#f97316'];
const ROLE_LABELS = { user: 'Job Seeker', recruiter: 'Recruiter', mentor: 'Mentor', admin: 'Admin' };

function getInitials(name) {
    return (name || '?').split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();
}
function getColor(id) { return AVATAR_COLORS[(id || 0) % AVATAR_COLORS.length]; }

function timeAgo(dateStr) {
    if (!dateStr) return '';
    const diff = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'just now';
    if (mins < 60) return `${mins}m`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h`;
    const days = Math.floor(hrs / 24);
    return days < 7 ? `${days}d` : new Date(dateStr).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' });
}

// ── Verified Badge ────────────────────────────────────────
function VerifiedBadge() {
    return (
        <span className="profile-verified" title="Verified">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="20 6 9 17 4 12" />
            </svg>
        </span>
    );
}

// ── Edit Profile Modal ────────────────────────────────────
function EditProfileModal({ profile, onClose, onSave }) {
    const [form, setForm] = useState({
        full_name: profile.full_name || '',
        headline: profile.headline || '',
        bio: profile.bio || '',
        location: profile.location || '',
        years_of_experience: profile.years_of_experience || 0,
        skills: (profile.skills || []).join(', '),
    });
    const [saving, setSaving] = useState(false);

    function update(field, value) {
        setForm(prev => ({ ...prev, [field]: value }));
    }

    async function handleSave() {
        setSaving(true);
        try {
            const data = {
                full_name: form.full_name,
                headline: form.headline,
                bio: form.bio,
                location: form.location,
                years_of_experience: parseInt(form.years_of_experience) || 0,
                skills: form.skills.split(',').map(s => s.trim()).filter(Boolean),
            };
            await api.updateProfile(data);
            const user = api.getUser();
            if (user) {
                localStorage.setItem('user', JSON.stringify({ ...user, ...data }));
            }
            onSave();
        } catch (err) {
            alert(err.message || 'Failed to save profile');
        }
        setSaving(false);
    }

    return (
        <div className="edit-overlay" onClick={onClose}>
            <div className="edit-modal" onClick={e => e.stopPropagation()}>
                <div className="edit-modal-header">
                    <h2>Edit Profile</h2>
                    <button className="edit-modal-close" onClick={onClose}>
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
                        </svg>
                    </button>
                </div>

                <div className="edit-field">
                    <label>Full Name</label>
                    <input value={form.full_name} onChange={e => update('full_name', e.target.value)} />
                </div>
                <div className="edit-field">
                    <label>Headline</label>
                    <input value={form.headline} onChange={e => update('headline', e.target.value)} placeholder="e.g. Full Stack Developer | AI Enthusiast" />
                </div>
                <div className="edit-field">
                    <label>Location</label>
                    <input value={form.location} onChange={e => update('location', e.target.value)} placeholder="e.g. Mumbai, Maharashtra, India" />
                </div>
                <div className="edit-field">
                    <label>Bio / About</label>
                    <textarea value={form.bio} onChange={e => update('bio', e.target.value)} placeholder="Share your story, passions, and professional journey..." rows={5} />
                </div>
                <div className="edit-field">
                    <label>Skills (comma separated)</label>
                    <input value={form.skills} onChange={e => update('skills', e.target.value)} placeholder="e.g. React, Python, Machine Learning, AWS" />
                </div>
                <div className="edit-field">
                    <label>Years of Experience</label>
                    <input type="number" min={0} value={form.years_of_experience} onChange={e => update('years_of_experience', e.target.value)} />
                </div>

                <div className="edit-actions">
                    <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
                    <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
                        {saving ? 'Saving…' : 'Save Changes'}
                    </button>
                </div>
            </div>
        </div>
    );
}

// ── Post Card for Activity ────────────────────────────────
function ProfilePostCard({ post, profile }) {
    const color = getColor(post.author_id || profile?.id);
    const initials = getInitials(profile?.full_name);
    return (
        <div className="profile-post-card">
            <div className="profile-post-author">
                <div className="profile-post-avatar" style={{ background: `${color}22`, color }}>
                    {initials}
                </div>
                <div className="profile-post-author-info">
                    <div className="profile-post-author-name">
                        {profile?.full_name}
                        <VerifiedBadge />
                    </div>
                    <div className="profile-post-author-headline">
                        {profile?.headline || 'CareerOS Member'}
                    </div>
                </div>
                <span className="profile-post-time">{timeAgo(post.created_at)} · 🌐</span>
            </div>

            <div className="profile-post-content">
                {post.content?.length > 250 ? post.content.slice(0, 250) + '… more' : post.content}
            </div>

            {(post.like_count > 0 || post.comment_count > 0) && (
                <div className="profile-post-engagement">
                    {post.like_count > 0 && <span>❤️ {post.like_count}</span>}
                    {post.comment_count > 0 && <span>💬 {post.comment_count} comments</span>}
                </div>
            )}

            <div className="profile-post-actions">
                <button className="post-action-btn">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3zM7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3" /></svg>
                    Like
                </button>
                <button className="post-action-btn">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" /></svg>
                    Comment
                </button>
                <button className="post-action-btn">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17 1l4 4-4 4" /><path d="M3 11V9a4 4 0 0 1 4-4h14" /><path d="M7 23l-4-4 4-4" /><path d="M21 13v2a4 4 0 0 1-4 4H3" /></svg>
                    Repost
                </button>
                <button className="post-action-btn">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="22" y1="2" x2="11" y2="13" /><polygon points="22 2 15 22 11 13 2 9 22 2" /></svg>
                    Send
                </button>
            </div>

            {post.like_count > 0 && (
                <div className="post-impressions">
                    <span className="post-impressions-count">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="7" height="7" /><rect x="14" y="3" width="7" height="7" /><rect x="14" y="14" width="7" height="7" /><rect x="3" y="14" width="7" height="7" /></svg>
                        {post.like_count * 8 + post.comment_count * 12} impressions
                    </span>
                    <span className="post-impressions-view">View</span>
                </div>
            )}
        </div>
    );
}

// ── Profile Page ──────────────────────────────────────────
export default function ProfilePage() {
    const searchParams = useSearchParams();
    const router = useRouter();
    const userId = searchParams.get('id');
    const [profile, setProfile] = useState(null);
    const [stats, setStats] = useState(null);
    const [posts, setPosts] = useState([]);
    const [isFollowing, setIsFollowing] = useState(false);
    const [loading, setLoading] = useState(true);
    const [showEdit, setShowEdit] = useState(false);
    const [bioExpanded, setBioExpanded] = useState(false);
    const [activeTab, setActiveTab] = useState('Posts');
    const [error, setError] = useState(null); // 'auth' | 'network' | 'not_found' | null

    const currentUser = api.getUser();
    const isOwnProfile = !userId || (currentUser && parseInt(userId) === currentUser?.id);
    const targetId = userId ? parseInt(userId) : currentUser?.id;

    async function loadProfile() {
        // If no user session and viewing own profile, redirect to login
        if (!targetId) {
            if (!currentUser) {
                router.push('/login');
                return;
            }
            setError('not_found');
            setLoading(false);
            return;
        }
        setLoading(true);
        setError(null);
        try {
            const data = await api.getProfile(targetId);
            setProfile(data.user);
            setStats(data.stats);
            setPosts(data.posts || []);
            setIsFollowing(data.is_following);
        } catch (err) {
            console.error('Failed to load profile:', err);
            const msg = (err.message || '').toLowerCase();
            if (msg.includes('session expired') || msg.includes('authentication')) {
                setError('auth');
            } else if (msg.includes('connect') || msg.includes('backend') || msg.includes('timed out') || msg.includes('fetch')) {
                setError('network');
            } else {
                setError('not_found');
            }
        }
        setLoading(false);
    }

    useEffect(() => {
        loadProfile();
    }, [targetId]);

    async function handleFollow() {
        try {
            const result = await api.toggleFollow(targetId);
            setIsFollowing(result.following);
            setStats(prev => ({
                ...prev,
                followers: result.following ? prev.followers + 1 : prev.followers - 1,
            }));
        } catch { }
    }

    // ── Loading State ─────────────────────────────────
    if (loading) {
        return (
            <>
                <Header title="Profile" subtitle="" />
                <div className="profile-content">
                    <div className="profile-loading">
                        <div className="profile-loading-spinner" />
                        Loading profile…
                    </div>
                </div>
            </>
        );
    }

    // ── Error / Not Found ─────────────────────────────
    if (!profile) {
        return (
            <>
                <Header title="Profile" subtitle="" />
                <div className="profile-content">
                    <div className="profile-empty">
                        {error === 'auth' ? (
                            <>
                                <div className="profile-empty-icon">🔒</div>
                                <p style={{ fontWeight: 'var(--weight-semibold)', color: 'var(--neutral-700)', marginBottom: 'var(--space-1)' }}>
                                    Session expired
                                </p>
                                <p style={{ color: 'var(--neutral-500)', marginBottom: 'var(--space-4)' }}>
                                    Please log in again to view your profile.
                                </p>
                                <button className="btn btn-primary" onClick={() => router.push('/login')}>
                                    Go to Login
                                </button>
                            </>
                        ) : error === 'network' ? (
                            <>
                                <div className="profile-empty-icon">⚡</div>
                                <p style={{ fontWeight: 'var(--weight-semibold)', color: 'var(--neutral-700)', marginBottom: 'var(--space-1)' }}>
                                    Unable to connect
                                </p>
                                <p style={{ color: 'var(--neutral-500)', marginBottom: 'var(--space-4)' }}>
                                    Please check that the server is running and try again.
                                </p>
                                <button className="btn btn-primary" onClick={loadProfile}>
                                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                        <polyline points="23 4 23 10 17 10" />
                                        <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" />
                                    </svg>
                                    Retry
                                </button>
                            </>
                        ) : (
                            <>
                                <div className="profile-empty-icon">🔍</div>
                                <p>Profile not found.</p>
                            </>
                        )}
                    </div>
                </div>
            </>
        );
    }

    const color = getColor(profile.id);
    const initials = getInitials(profile.full_name);
    const skills = profile.skills || [];
    const experience = profile.experience || [];
    const education = profile.education || [];
    const bioText = profile.bio || '';
    const isBioLong = bioText.length > 200;
    let sectionIndex = 0;

    return (
        <>
            <Header title="Profile" subtitle={profile.full_name} />
            <div className="profile-content">

                {/* ═══ Hero Header Card ═══ */}
                <div className="profile-header-card">
                    <div className="profile-banner" />

                    <div className="profile-header-body">
                        {/* Avatar */}
                        <div className="profile-avatar-wrapper">
                            <div className="profile-avatar" style={{ background: `${color}18`, color }}>
                                {initials}
                            </div>
                            <div className="profile-avatar-ring" />
                            {isOwnProfile && <div className="profile-status-dot" />}
                        </div>

                        {/* Info Row */}
                        <div className="profile-info-row">
                            <div className="profile-info-left">
                                <div className="profile-name-row">
                                    <span className="profile-name">{profile.full_name}</span>
                                    <VerifiedBadge />
                                </div>

                                {profile.headline && (
                                    <div className="profile-headline">{profile.headline}</div>
                                )}

                                <div className="profile-meta-row">
                                    <span className={`profile-role-badge ${profile.role}`}>
                                        {ROLE_LABELS[profile.role] || profile.role}
                                    </span>
                                    {profile.location && (
                                        <span className="profile-location">
                                            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                                                <circle cx="12" cy="10" r="3" />
                                            </svg>
                                            {profile.location}
                                        </span>
                                    )}
                                </div>

                                {/* Connections */}
                                <div className="profile-connections">
                                    <span className="profile-connections-count">{stats?.followers || 0} connections</span>
                                </div>

                                {/* Open to Work - only for own profile and job seekers */}
                                {isOwnProfile && profile.role === 'user' && (
                                    <div className="profile-open-to-work">
                                        <span className="otw-dot" />
                                        <span className="otw-label">Open to work</span>
                                        <span>· Data Specialist roles</span>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Action Buttons */}
                        <div className="profile-actions">
                            {isOwnProfile ? (
                                <>
                                    <button className="btn btn-primary" onClick={() => setShowEdit(true)}>
                                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                                            <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                                        </svg>
                                        Edit Profile
                                    </button>
                                    <button className="btn btn-secondary">
                                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="16" /><line x1="8" y1="12" x2="16" y2="12" /></svg>
                                        Add Section
                                    </button>
                                    <button className="btn btn-icon-circle" title="More">
                                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="1" /><circle cx="19" cy="12" r="1" /><circle cx="5" cy="12" r="1" /></svg>
                                    </button>
                                </>
                            ) : (
                                <>
                                    <button className={`btn ${isFollowing ? 'btn-secondary' : 'btn-primary'}`} onClick={handleFollow}>
                                        {isFollowing ? (
                                            <>
                                                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="20 6 9 17 4 12" /></svg>
                                                Following
                                            </>
                                        ) : (
                                            <>
                                                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="8.5" cy="7" r="4" /><line x1="20" y1="8" x2="20" y2="14" /><line x1="23" y1="11" x2="17" y2="11" /></svg>
                                                Connect
                                            </>
                                        )}
                                    </button>
                                    <button className="btn btn-secondary">
                                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" /><polyline points="22,6 12,13 2,6" /></svg>
                                        Message
                                    </button>
                                </>
                            )}
                        </div>
                    </div>
                </div>

                {/* ═══ Analytics (own profile only) ═══ */}
                {isOwnProfile && (
                    <div className="profile-analytics">
                        <div className="profile-analytics-header">
                            <span className="profile-analytics-title">Analytics</span>
                            <span className="profile-analytics-private">
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" /></svg>
                                Private to you
                            </span>
                        </div>

                        <div className="profile-analytics-grid">
                            <div className="analytics-card">
                                <div className="analytics-card-icon views">
                                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></svg>
                                </div>
                                <div className="analytics-card-value">{stats?.followers || 0}</div>
                                <div className="analytics-card-label">Profile views</div>
                                <div className="analytics-card-desc">Discover who's viewed your profile.</div>
                            </div>

                            <div className="analytics-card">
                                <div className="analytics-card-icon impressions">
                                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="7" height="7" /><rect x="14" y="3" width="7" height="7" /><rect x="14" y="14" width="7" height="7" /><rect x="3" y="14" width="7" height="7" /></svg>
                                </div>
                                <div className="analytics-card-value">{(stats?.posts || 0) * 15 + (stats?.followers || 0) * 3}</div>
                                <div className="analytics-card-label">Post impressions</div>
                                <div className="analytics-card-desc">Check out who's engaging with your posts.</div>
                            </div>

                            <div className="analytics-card">
                                <div className="analytics-card-icon search">
                                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" /></svg>
                                </div>
                                <div className="analytics-card-value">{Math.max(1, Math.floor((stats?.followers || 0) / 5))}</div>
                                <div className="analytics-card-label">Search appearances</div>
                                <div className="analytics-card-desc">See how often you appear in search results.</div>
                            </div>
                        </div>

                        <div className="analytics-show-all">
                            Show all analytics →
                        </div>
                    </div>
                )}

                {/* ═══ About Section ═══ */}
                {bioText && (
                    <div className={`profile-section stagger-anim-${++sectionIndex}`}>
                        <div className="profile-section-header">
                            <span className="profile-section-title">About</span>
                            {isOwnProfile && (
                                <button className="profile-section-edit" onClick={() => setShowEdit(true)}>
                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" /><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" /></svg>
                                </button>
                            )}
                        </div>
                        <div className={`profile-bio ${!bioExpanded && isBioLong ? 'profile-bio-collapsed' : ''}`}>
                            {bioText}
                        </div>
                        {isBioLong && (
                            <button className="profile-bio-toggle" onClick={() => setBioExpanded(!bioExpanded)}>
                                {bioExpanded ? '…see less' : '…see more'}
                            </button>
                        )}
                    </div>
                )}

                {/* ═══ Activity Section ═══ */}
                <div className={`profile-section stagger-anim-${++sectionIndex}`}>
                    <div className="profile-section-header">
                        <div>
                            <span className="profile-section-title">Activity</span>
                            <span className="profile-activity-followers">
                                {stats?.followers || 0} followers
                            </span>
                        </div>
                        <div className="profile-activity-right">
                            {isOwnProfile && (
                                <button className="btn-create-post">Create a post</button>
                            )}
                            {isOwnProfile && (
                                <button className="profile-section-edit">
                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" /><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" /></svg>
                                </button>
                            )}
                        </div>
                    </div>

                    <div className="profile-tabs">
                        {['Posts', 'Comments', 'Media', 'Documents'].map(tab => (
                            <button
                                key={tab}
                                className={`profile-tab ${activeTab === tab ? 'active' : ''}`}
                                onClick={() => setActiveTab(tab)}
                            >
                                {tab}
                            </button>
                        ))}
                    </div>

                    {posts.length > 0 ? (
                        <>
                            {posts.slice(0, 2).map(post => (
                                <ProfilePostCard key={post.id} post={post} profile={profile} />
                            ))}
                            {posts.length > 2 && (
                                <div className="activity-show-all">
                                    Show all posts →
                                </div>
                            )}
                        </>
                    ) : (
                        <div style={{
                            textAlign: 'center',
                            padding: 'var(--space-6)',
                            color: 'var(--neutral-400)',
                            fontSize: 'var(--text-sm)'
                        }}>
                            No activity yet.
                        </div>
                    )}
                </div>

                {/* ═══ Education Section ═══ */}
                {education.length > 0 && (
                    <div className={`profile-section stagger-anim-${++sectionIndex}`}>
                        <div className="profile-section-header">
                            <span className="profile-section-title">Education</span>
                            <div style={{ display: 'flex', gap: 'var(--space-1)', alignItems: 'center' }}>
                                {isOwnProfile && (
                                    <button className="profile-section-add">+</button>
                                )}
                                {isOwnProfile && (
                                    <button className="profile-section-edit" onClick={() => setShowEdit(true)}>
                                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" /><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" /></svg>
                                    </button>
                                )}
                            </div>
                        </div>
                        <div className="profile-timeline">
                            {education.map((edu, i) => (
                                <div key={i} className="profile-item">
                                    <div className="profile-item-icon" style={{
                                        background: `${getColor(i + 3)}15`,
                                        color: getColor(i + 3),
                                        border: `1px solid ${getColor(i + 3)}25`
                                    }}>
                                        🎓
                                    </div>
                                    <div className="profile-item-body">
                                        <div className="profile-item-title">{edu.institution || edu.degree}</div>
                                        <div className="profile-item-subtitle">{edu.degree}{edu.field ? ` in ${edu.field}` : ''}</div>
                                        {edu.year && <div className="profile-item-duration">{edu.year}</div>}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* ═══ Skills Section ═══ */}
                {skills.length > 0 && (
                    <div className={`profile-section stagger-anim-${++sectionIndex}`}>
                        <div className="profile-section-header">
                            <span className="profile-section-title">Skills</span>
                            {isOwnProfile && (
                                <button className="profile-section-edit" onClick={() => setShowEdit(true)}>
                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" /><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" /></svg>
                                </button>
                            )}
                        </div>
                        <div className="profile-skills">
                            {skills.map((skill, i) => (
                                <span key={i} className="skill-chip"><span>{skill}</span></span>
                            ))}
                        </div>
                    </div>
                )}

                {/* ═══ Experience Section ═══ */}
                {experience.length > 0 && (
                    <div className={`profile-section stagger-anim-${++sectionIndex}`}>
                        <div className="profile-section-header">
                            <span className="profile-section-title">Experience</span>
                            <div style={{ display: 'flex', gap: 'var(--space-1)', alignItems: 'center' }}>
                                {isOwnProfile && (
                                    <button className="profile-section-add">+</button>
                                )}
                                {isOwnProfile && (
                                    <button className="profile-section-edit" onClick={() => setShowEdit(true)}>
                                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" /><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" /></svg>
                                    </button>
                                )}
                            </div>
                        </div>
                        <div className="profile-timeline">
                            {experience.map((exp, i) => (
                                <div key={i} className="profile-item">
                                    <div className="profile-item-icon" style={{
                                        background: `${getColor(i)}15`,
                                        color: getColor(i),
                                        border: `1px solid ${getColor(i)}25`
                                    }}>
                                        💼
                                    </div>
                                    <div className="profile-item-body">
                                        <div className="profile-item-title">{exp.title}</div>
                                        <div className="profile-item-subtitle">
                                            {exp.company} · {exp.start_year}{exp.end_year ? ` – ${exp.end_year}` : ' – Present'}
                                        </div>
                                        {exp.description && <div className="profile-item-desc">{exp.description}</div>}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* ═══ Stats Row (extra if follower data available) ═══ */}
                {stats && (
                    <div className={`profile-section stagger-anim-${++sectionIndex}`}>
                        <div className="profile-section-header">
                            <span className="profile-section-title">Engagement</span>
                        </div>
                        <div className="profile-stats-row">
                            <div className="profile-stat">
                                <span className="profile-stat-count">{stats.followers || 0}</span>
                                <span className="profile-stat-label">Followers</span>
                            </div>
                            <div className="profile-stat">
                                <span className="profile-stat-count">{stats.following || 0}</span>
                                <span className="profile-stat-label">Following</span>
                            </div>
                            <div className="profile-stat">
                                <span className="profile-stat-count">{stats.posts || 0}</span>
                                <span className="profile-stat-label">Posts</span>
                            </div>
                            {profile.years_of_experience > 0 && (
                                <div className="profile-stat">
                                    <span className="profile-stat-count">{profile.years_of_experience}</span>
                                    <span className="profile-stat-label">Years Exp.</span>
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {/* ═══ Empty CTA for new profiles ═══ */}
                {!profile.bio && skills.length === 0 && experience.length === 0 && isOwnProfile && (
                    <div className="profile-section">
                        <div className="profile-empty">
                            <div className="profile-empty-icon">👋</div>
                            <p style={{ fontWeight: 'var(--weight-semibold)', color: 'var(--neutral-700)', marginBottom: 'var(--space-1)' }}>
                                Your profile is looking a bit empty
                            </p>
                            <p style={{ color: 'var(--neutral-500)', marginBottom: 'var(--space-4)' }}>
                                Complete your profile to stand out to recruiters and mentors.
                            </p>
                            <button className="btn btn-primary" onClick={() => setShowEdit(true)}>
                                Complete Your Profile
                            </button>
                        </div>
                    </div>
                )}
            </div>

            {/* ═══ Edit Modal ═══ */}
            {showEdit && (
                <EditProfileModal
                    profile={profile}
                    onClose={() => setShowEdit(false)}
                    onSave={() => { setShowEdit(false); loadProfile(); }}
                />
            )}
        </>
    );
}
