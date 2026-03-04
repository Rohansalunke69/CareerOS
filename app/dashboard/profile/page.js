'use client';
import { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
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
            // Also update local storage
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
                <h2>Edit Profile</h2>
                <div className="edit-field">
                    <label>Full Name</label>
                    <input value={form.full_name} onChange={e => update('full_name', e.target.value)} />
                </div>
                <div className="edit-field">
                    <label>Headline</label>
                    <input value={form.headline} onChange={e => update('headline', e.target.value)} placeholder="e.g. Full Stack Developer at Google" />
                </div>
                <div className="edit-field">
                    <label>Location</label>
                    <input value={form.location} onChange={e => update('location', e.target.value)} placeholder="e.g. Mumbai, India" />
                </div>
                <div className="edit-field">
                    <label>Bio / About</label>
                    <textarea value={form.bio} onChange={e => update('bio', e.target.value)} placeholder="Tell others about yourself..." rows={4} />
                </div>
                <div className="edit-field">
                    <label>Skills (comma separated)</label>
                    <input value={form.skills} onChange={e => update('skills', e.target.value)} placeholder="e.g. React, Python, AWS, Node.js" />
                </div>
                <div className="edit-field">
                    <label>Years of Experience</label>
                    <input type="number" min={0} value={form.years_of_experience} onChange={e => update('years_of_experience', e.target.value)} />
                </div>
                <div className="edit-actions">
                    <button className="btn btn-secondary btn-sm" onClick={onClose}>Cancel</button>
                    <button className="btn btn-primary btn-sm" onClick={handleSave} disabled={saving}>
                        {saving ? 'Saving…' : 'Save Profile'}
                    </button>
                </div>
            </div>
        </div>
    );
}

// ── Post Card (simplified for profile) ────────────────────

function ProfilePostCard({ post }) {
    const color = getColor(post.author_id);
    return (
        <div className="post-card" style={{ background: 'white', border: '1px solid var(--neutral-100)', borderRadius: 'var(--radius-xl)', padding: 'var(--space-4)', marginBottom: 'var(--space-3)' }}>
            <div style={{ fontSize: 'var(--text-sm)', color: 'var(--neutral-700)', lineHeight: 1.7, whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
                {post.content?.length > 200 ? post.content.slice(0, 200) + '…' : post.content}
            </div>
            <div style={{ display: 'flex', gap: 'var(--space-4)', marginTop: 'var(--space-2)', fontSize: 'var(--text-xs)', color: 'var(--neutral-500)' }}>
                {post.like_count > 0 && <span>❤️ {post.like_count}</span>}
                {post.comment_count > 0 && <span>💬 {post.comment_count}</span>}
                <span>{timeAgo(post.created_at)}</span>
                {post.category && post.category !== 'general' && (
                    <span style={{ marginLeft: 'auto', textTransform: 'capitalize' }}>#{post.category}</span>
                )}
            </div>
        </div>
    );
}

// ── Profile Page ──────────────────────────────────────────

export default function ProfilePage() {
    const searchParams = useSearchParams();
    const userId = searchParams.get('id');
    const [profile, setProfile] = useState(null);
    const [stats, setStats] = useState(null);
    const [posts, setPosts] = useState([]);
    const [isFollowing, setIsFollowing] = useState(false);
    const [loading, setLoading] = useState(true);
    const [showEdit, setShowEdit] = useState(false);

    const currentUser = api.getUser();
    const isOwnProfile = !userId || (currentUser && parseInt(userId) === currentUser?.id);
    const targetId = userId ? parseInt(userId) : currentUser?.id;

    async function loadProfile() {
        if (!targetId) return;
        try {
            const data = await api.getProfile(targetId);
            setProfile(data.user);
            setStats(data.stats);
            setPosts(data.posts || []);
            setIsFollowing(data.is_following);
        } catch (err) {
            console.error('Failed to load profile:', err);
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

    if (loading) {
        return (
            <>
                <Header title="Profile" subtitle="" />
                <div className="profile-content"><div className="profile-empty">Loading profile…</div></div>
            </>
        );
    }

    if (!profile) {
        return (
            <>
                <Header title="Profile" subtitle="" />
                <div className="profile-content"><div className="profile-empty">Profile not found.</div></div>
            </>
        );
    }

    const color = getColor(profile.id);
    const initials = getInitials(profile.full_name);
    const skills = profile.skills || [];
    const experience = profile.experience || [];
    const education = profile.education || [];

    return (
        <>
            <Header title="Profile" subtitle={profile.full_name} />
            <div className="profile-content">
                {/* Header */}
                <div className="profile-header-card">
                    <div className="profile-banner" />
                    <div className="profile-header-body">
                        <div className="profile-avatar" style={{ background: `${color}22`, color }}>{initials}</div>
                        <div className="profile-actions">
                            {isOwnProfile ? (
                                <button className="btn btn-secondary btn-sm" onClick={() => setShowEdit(true)}>
                                    ✏️ Edit Profile
                                </button>
                            ) : (
                                <button className={`btn ${isFollowing ? 'btn-secondary' : 'btn-primary'} btn-sm`} onClick={handleFollow}>
                                    {isFollowing ? 'Following' : 'Follow'}
                                </button>
                            )}
                        </div>
                        <div className="profile-name">{profile.full_name}</div>
                        {profile.headline && <div className="profile-headline">{profile.headline}</div>}
                        <span className={`profile-role-badge ${profile.role}`}>{ROLE_LABELS[profile.role] || profile.role}</span>
                        {profile.location && (
                            <div className="profile-location">
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" /><circle cx="12" cy="10" r="3" /></svg>
                                {profile.location}
                            </div>
                        )}
                        <div className="profile-stats-row">
                            <div className="profile-stat">
                                <span className="profile-stat-count">{stats?.followers || 0}</span>
                                <span className="profile-stat-label">Followers</span>
                            </div>
                            <div className="profile-stat">
                                <span className="profile-stat-count">{stats?.following || 0}</span>
                                <span className="profile-stat-label">Following</span>
                            </div>
                            <div className="profile-stat">
                                <span className="profile-stat-count">{stats?.posts || 0}</span>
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
                </div>

                {/* About */}
                {profile.bio && (
                    <div className="profile-section">
                        <div className="profile-section-title">About</div>
                        <div className="profile-bio">{profile.bio}</div>
                    </div>
                )}

                {/* Skills */}
                {skills.length > 0 && (
                    <div className="profile-section">
                        <div className="profile-section-title">Skills</div>
                        <div className="profile-skills">
                            {skills.map((skill, i) => (
                                <span key={i} className="skill-chip">{skill}</span>
                            ))}
                        </div>
                    </div>
                )}

                {/* Experience */}
                {experience.length > 0 && (
                    <div className="profile-section">
                        <div className="profile-section-title">Experience</div>
                        {experience.map((exp, i) => (
                            <div key={i} className="profile-item">
                                <div className="profile-item-title">{exp.title}</div>
                                <div className="profile-item-subtitle">{exp.company} · {exp.start_year}{exp.end_year ? ` – ${exp.end_year}` : ' – Present'}</div>
                                {exp.description && <div className="profile-item-desc">{exp.description}</div>}
                            </div>
                        ))}
                    </div>
                )}

                {/* Education */}
                {education.length > 0 && (
                    <div className="profile-section">
                        <div className="profile-section-title">Education</div>
                        {education.map((edu, i) => (
                            <div key={i} className="profile-item">
                                <div className="profile-item-title">{edu.degree}</div>
                                <div className="profile-item-subtitle">{edu.institution} · {edu.year}</div>
                            </div>
                        ))}
                    </div>
                )}

                {/* Posts */}
                {posts.length > 0 && (
                    <div className="profile-section">
                        <div className="profile-section-title">Recent Posts</div>
                        {posts.map(post => (
                            <ProfilePostCard key={post.id} post={post} />
                        ))}
                    </div>
                )}

                {/* Empty state for new profiles */}
                {!profile.bio && skills.length === 0 && experience.length === 0 && isOwnProfile && (
                    <div className="profile-section">
                        <div className="profile-empty">
                            <p style={{ fontSize: 'var(--text-lg)', marginBottom: 'var(--space-2)' }}>👋</p>
                            <p>Your profile is looking a bit empty.</p>
                            <p style={{ marginTop: 'var(--space-2)' }}>
                                <button className="btn btn-primary btn-sm" onClick={() => setShowEdit(true)}>
                                    Complete Your Profile
                                </button>
                            </p>
                        </div>
                    </div>
                )}
            </div>

            {/* Edit Modal */}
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
