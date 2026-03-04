'use client';
import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import api from '../../lib/api';
import Header from '../../components/Header';
import './feed.css';

const AVATAR_COLORS = ['#4f5dd4', '#10b981', '#f5a623', '#8b5cf6', '#ef4444', '#0ea5e9', '#f97316'];
const CATEGORIES = ['general', 'hiring', 'project', 'advice', 'achievement', 'question'];
const ROLE_LABELS = { user: 'Job Seeker', recruiter: 'Recruiter', mentor: 'Mentor', admin: 'Admin' };

function timeAgo(dateStr) {
    if (!dateStr) return '';
    const diff = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'just now';
    if (mins < 60) return `${mins}m`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h`;
    const days = Math.floor(hrs / 24);
    if (days < 7) return `${days}d`;
    return new Date(dateStr).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' });
}

function getInitials(name) {
    return (name || '?').split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();
}

function getColor(id) {
    return AVATAR_COLORS[(id || 0) % AVATAR_COLORS.length];
}

// ── Post Card Component ──────────────────────────────────

function PostCard({ post, currentUserId, onLike, onSave, onDelete, onComment }) {
    const [showComments, setShowComments] = useState(false);
    const [comments, setComments] = useState([]);
    const [commentText, setCommentText] = useState('');
    const [loadingComments, setLoadingComments] = useState(false);
    const [sendingComment, setSendingComment] = useState(false);

    const color = getColor(post.author_id);
    const initials = getInitials(post.author_name);

    async function handleToggleComments() {
        if (!showComments) {
            setLoadingComments(true);
            try {
                const data = await api.getComments(post.id);
                setComments(Array.isArray(data) ? data : []);
            } catch { }
            setLoadingComments(false);
        }
        setShowComments(!showComments);
    }

    async function handleAddComment(e) {
        e.preventDefault();
        if (!commentText.trim() || sendingComment) return;
        setSendingComment(true);
        try {
            const newComment = await api.addComment(post.id, commentText.trim());
            setComments(prev => [...prev, newComment]);
            setCommentText('');
            if (onComment) onComment(post.id);
        } catch (err) {
            alert(err.message || 'Failed to add comment');
        }
        setSendingComment(false);
    }

    return (
        <div className="post-card">
            {/* Header */}
            <div className="post-header">
                <div className="post-avatar" style={{ background: `${color}18`, color, cursor: 'pointer' }} onClick={() => window.location.href = `/dashboard/profile?id=${post.author_id}`}>{initials}</div>
                <div className="post-author-info">
                    <span className="post-author-name" style={{ cursor: 'pointer' }} onClick={() => window.location.href = `/dashboard/profile?id=${post.author_id}`}>{post.author_name || 'User'}</span>
                    <span className="post-author-role">{ROLE_LABELS[post.author_role] || post.author_role}</span>
                </div>
                {post.category && post.category !== 'general' && (
                    <span className={`post-category-badge ${post.category}`}>{post.category}</span>
                )}
                <span className="post-time">{timeAgo(post.created_at)}</span>
                {post.author_id === currentUserId && (
                    <button className="post-delete-btn" onClick={() => onDelete(post.id)} title="Delete post">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <polyline points="3 6 5 6 21 6" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                        </svg>
                    </button>
                )}
            </div>

            {/* Content */}
            <div className="post-content">{post.content}</div>

            {/* Stats */}
            {(post.like_count > 0 || post.comment_count > 0) && (
                <div className="post-stats">
                    {post.like_count > 0 && <span>❤️ {post.like_count} {post.like_count === 1 ? 'like' : 'likes'}</span>}
                    {post.comment_count > 0 && (
                        <span style={{ cursor: 'pointer' }} onClick={handleToggleComments}>
                            💬 {post.comment_count} {post.comment_count === 1 ? 'comment' : 'comments'}
                        </span>
                    )}
                    {post.save_count > 0 && <span>🔖 {post.save_count} saved</span>}
                </div>
            )}

            {/* Actions */}
            <div className="post-actions">
                <button className={`post-action-btn ${post.is_liked ? 'liked' : ''}`} onClick={() => onLike(post.id)}>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill={post.is_liked ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2">
                        <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                    </svg>
                    Like
                </button>
                <button className="post-action-btn" onClick={handleToggleComments}>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
                    </svg>
                    Comment
                </button>
                <button className={`post-action-btn ${post.is_saved ? 'saved' : ''}`} onClick={() => onSave(post.id)}>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill={post.is_saved ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2">
                        <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
                    </svg>
                    Save
                </button>
            </div>

            {/* Comments Section */}
            {showComments && (
                <div className="comments-section">
                    {loadingComments ? (
                        <div style={{ textAlign: 'center', color: 'var(--neutral-400)', fontSize: 'var(--text-sm)', padding: 'var(--space-3)' }}>Loading comments…</div>
                    ) : (
                        <>
                            {comments.map(c => (
                                <div key={c.id} className="comment-item">
                                    <div className="comment-avatar" style={{ background: `${getColor(c.author_id)}18`, color: getColor(c.author_id) }}>
                                        {getInitials(c.author_name)}
                                    </div>
                                    <div className="comment-body">
                                        <span className="comment-author">{c.author_name}</span>
                                        <div className="comment-text">{c.content}</div>
                                        <div className="comment-time">{timeAgo(c.created_at)}</div>
                                    </div>
                                </div>
                            ))}
                            <form className="comment-input-row" onSubmit={handleAddComment}>
                                <input
                                    type="text"
                                    className="comment-input"
                                    placeholder="Write a comment…"
                                    value={commentText}
                                    onChange={e => setCommentText(e.target.value)}
                                    disabled={sendingComment}
                                />
                                <button type="submit" className="btn btn-primary btn-sm" disabled={sendingComment || !commentText.trim()}>
                                    {sendingComment ? '…' : 'Post'}
                                </button>
                            </form>
                        </>
                    )}
                </div>
            )}
        </div>
    );
}

// ── Feed Page ────────────────────────────────────────────

export default function FeedPage() {
    const [posts, setPosts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [postText, setPostText] = useState('');
    const [category, setCategory] = useState('general');
    const [creating, setCreating] = useState(false);
    const [loadingMore, setLoadingMore] = useState(false);
    const [hasMore, setHasMore] = useState(true);

    const currentUser = api.getUser();
    const initials = getInitials(currentUser?.full_name);
    const color = getColor(currentUser?.id);

    const loadFeed = useCallback(async (offset = 0, append = false) => {
        try {
            const data = await api.getFeed(20, offset);
            const arr = Array.isArray(data) ? data : [];
            if (append) {
                setPosts(prev => [...prev, ...arr]);
            } else {
                setPosts(arr);
            }
            setHasMore(arr.length === 20);
        } catch { }
    }, []);

    useEffect(() => {
        loadFeed().finally(() => setLoading(false));
    }, [loadFeed]);

    async function handleCreatePost(e) {
        e.preventDefault();
        if (!postText.trim() || creating) return;
        setCreating(true);
        try {
            const newPost = await api.createPost(postText.trim(), category);
            setPosts(prev => [newPost, ...prev]);
            setPostText('');
            setCategory('general');
        } catch (err) {
            alert(err.message || 'Failed to create post');
        }
        setCreating(false);
    }

    async function handleLike(postId) {
        try {
            const result = await api.toggleLike(postId);
            setPosts(prev => prev.map(p =>
                p.id === postId
                    ? { ...p, is_liked: result.liked, like_count: result.like_count }
                    : p
            ));
        } catch { }
    }

    async function handleSave(postId) {
        try {
            const result = await api.toggleSave(postId);
            setPosts(prev => prev.map(p =>
                p.id === postId
                    ? { ...p, is_saved: result.saved, save_count: result.save_count }
                    : p
            ));
        } catch { }
    }

    async function handleDelete(postId) {
        if (!confirm('Delete this post?')) return;
        try {
            await api.deletePost(postId);
            setPosts(prev => prev.filter(p => p.id !== postId));
        } catch (err) {
            alert(err.message || 'Failed to delete');
        }
    }

    function handleCommentAdded(postId) {
        setPosts(prev => prev.map(p =>
            p.id === postId ? { ...p, comment_count: (p.comment_count || 0) + 1 } : p
        ));
    }

    async function handleLoadMore() {
        setLoadingMore(true);
        await loadFeed(posts.length, true);
        setLoadingMore(false);
    }

    return (
        <>
            <Header title="Feed" subtitle="Share updates, connect with your network" />
            <div className="feed-content">
                {/* Compose */}
                <form className="compose-card" onSubmit={handleCreatePost}>
                    <div className="compose-top">
                        <div className="compose-avatar" style={{ background: `${color}18`, color }}>{initials}</div>
                        <textarea
                            className="compose-input"
                            placeholder="What's on your mind? Share a project, career insight, or ask a question…"
                            value={postText}
                            onChange={e => setPostText(e.target.value)}
                            rows={2}
                        />
                    </div>
                    <div className="compose-bottom">
                        <div className="compose-actions">
                            <select className="category-select" value={category} onChange={e => setCategory(e.target.value)}>
                                {CATEGORIES.map(c => (
                                    <option key={c} value={c}>{c === 'general' ? '📌 General' : c === 'hiring' ? '💼 Hiring' : c === 'project' ? '🚀 Project' : c === 'advice' ? '💡 Advice' : c === 'achievement' ? '🏆 Achievement' : '❓ Question'}</option>
                                ))}
                            </select>
                        </div>
                        <button type="submit" className="btn btn-primary btn-sm" disabled={creating || !postText.trim()}>
                            {creating ? 'Posting…' : 'Post'}
                        </button>
                    </div>
                </form>

                {/* Feed */}
                {loading ? (
                    <div className="feed-empty">Loading feed…</div>
                ) : posts.length === 0 ? (
                    <div className="feed-empty">
                        <p style={{ fontSize: 'var(--text-lg)', marginBottom: 'var(--space-2)' }}>🌟</p>
                        <p>No posts yet. Be the first to share something!</p>
                    </div>
                ) : (
                    <>
                        {posts.map(post => (
                            <PostCard
                                key={post.id}
                                post={post}
                                currentUserId={currentUser?.id}
                                onLike={handleLike}
                                onSave={handleSave}
                                onDelete={handleDelete}
                                onComment={handleCommentAdded}
                            />
                        ))}
                        {hasMore && (
                            <div style={{ textAlign: 'center', padding: 'var(--space-4)' }}>
                                <button className="btn btn-secondary btn-sm" onClick={handleLoadMore} disabled={loadingMore}>
                                    {loadingMore ? 'Loading…' : 'Load More'}
                                </button>
                            </div>
                        )}
                    </>
                )}
            </div>
        </>
    );
}
