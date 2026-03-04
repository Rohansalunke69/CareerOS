'use client';
import { useState, useEffect, useRef, useCallback } from 'react';
import api from '../../lib/api';
import Header from '../../components/Header';
import '../../dashboard/messages/messages.css';

const AVATAR_COLORS = ['#4f5dd4', '#10b981', '#f5a623', '#8b5cf6', '#ef4444', '#0ea5e9'];

function timeAgo(dateStr) {
    if (!dateStr) return '';
    const diff = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'now';
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    const days = Math.floor(hrs / 24);
    if (days < 7) return `${days}d ago`;
    return new Date(dateStr).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' });
}

function formatTime(dateStr) {
    return new Date(dateStr).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true });
}

export default function MentorMessagesPage() {
    const [conversations, setConversations] = useState([]);
    const [selectedConv, setSelectedConv] = useState(null);
    const [messages, setMessages] = useState([]);
    const [loading, setLoading] = useState(true);
    const [msgsLoading, setMsgsLoading] = useState(false);
    const [input, setInput] = useState('');
    const [sending, setSending] = useState(false);
    const [search, setSearch] = useState('');
    const chatEndRef = useRef(null);
    const currentUser = api.getUser();

    const loadConversations = useCallback(async () => {
        try {
            const data = await api.getConversations();
            setConversations(Array.isArray(data) ? data : []);
        } catch { }
    }, []);

    useEffect(() => { loadConversations().finally(() => setLoading(false)); }, [loadConversations]);
    useEffect(() => { const i = setInterval(loadConversations, 5000); return () => clearInterval(i); }, [loadConversations]);

    useEffect(() => {
        if (!selectedConv) return;
        setMsgsLoading(true);
        api.getMessages(selectedConv.id).then(d => setMessages(Array.isArray(d) ? d : [])).catch(() => setMessages([])).finally(() => setMsgsLoading(false));
        api.markConversationRead(selectedConv.id).catch(() => { });
        setConversations(prev => prev.map(c => c.id === selectedConv.id ? { ...c, unread_count: 0 } : c));
    }, [selectedConv]);

    useEffect(() => {
        if (!selectedConv) return;
        const i = setInterval(async () => { try { const d = await api.getMessages(selectedConv.id); if (Array.isArray(d)) setMessages(d); } catch { } }, 5000);
        return () => clearInterval(i);
    }, [selectedConv]);

    useEffect(() => { chatEndRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

    async function handleSend(e) {
        e.preventDefault();
        if (!input.trim() || !selectedConv || sending) return;
        setSending(true);
        try { const msg = await api.sendMessage(selectedConv.id, input.trim()); setMessages(prev => [...prev, msg]); setInput(''); loadConversations(); }
        catch (err) { alert(err.message || 'Failed to send'); }
        setSending(false);
    }

    const filtered = conversations.filter(c => !search || c.other_user_name?.toLowerCase().includes(search.toLowerCase()));

    return (
        <>
            <Header title="Messages" subtitle="Chat with your mentees" />
            <div className="messages-content">
                <div className="messages-layout card card-elevated">
                    <div className="conv-list">
                        <div className="conv-search">
                            <input type="text" className="input" placeholder="Search..." value={search} onChange={e => setSearch(e.target.value)}
                                style={{ padding: 'var(--space-2) var(--space-4)', border: '1px solid var(--neutral-200)', borderRadius: 'var(--radius-md)', width: '100%' }} />
                        </div>
                        {loading ? <div style={{ textAlign: 'center', padding: 'var(--space-8)', color: 'var(--neutral-400)', fontSize: 'var(--text-sm)' }}>Loading…</div>
                            : filtered.length === 0 ? <div style={{ textAlign: 'center', padding: 'var(--space-8)', color: 'var(--neutral-400)', fontSize: 'var(--text-sm)' }}>{search ? 'No matches' : 'No conversations yet'}</div>
                                : filtered.map(conv => {
                                    const initials = (conv.other_user_name || '?').split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();
                                    const color = AVATAR_COLORS[conv.other_user_id % AVATAR_COLORS.length];
                                    return (
                                        <div key={conv.id} className={`conv-item ${selectedConv?.id === conv.id ? 'active' : ''}`} onClick={() => setSelectedConv(conv)}>
                                            <div className="conv-avatar" style={{ background: `${color}20`, color }}>{initials}</div>
                                            <div className="conv-info">
                                                <div className="conv-top-row">
                                                    <span className="conv-name">{conv.other_user_name}</span>
                                                    <span className="conv-time">{timeAgo(conv.last_message_at)}</span>
                                                </div>
                                                <span className="conv-preview">{conv.last_message || 'No messages yet'}</span>
                                            </div>
                                            {conv.unread_count > 0 && <span className="conv-unread">{conv.unread_count}</span>}
                                        </div>
                                    );
                                })}
                    </div>
                    <div className="chat-area">
                        {selectedConv ? (
                            <>
                                <div className="chat-header">
                                    <div className="conv-avatar" style={{ background: `${AVATAR_COLORS[selectedConv.other_user_id % AVATAR_COLORS.length]}20`, color: AVATAR_COLORS[selectedConv.other_user_id % AVATAR_COLORS.length], width: 36, height: 36, fontSize: '13px' }}>
                                        {(selectedConv.other_user_name || '?').split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase()}
                                    </div>
                                    <div>
                                        <span className="chat-header-name">{selectedConv.other_user_name}</span>
                                        <span className="chat-header-role">{selectedConv.other_user_role === 'user' ? 'Job Seeker' : selectedConv.other_user_role}</span>
                                    </div>
                                </div>
                                <div className="chat-messages">
                                    {msgsLoading ? <div style={{ textAlign: 'center', padding: 'var(--space-8)', color: 'var(--neutral-400)' }}>Loading…</div>
                                        : messages.length === 0 ? <div style={{ textAlign: 'center', padding: 'var(--space-8)', color: 'var(--neutral-400)', fontSize: 'var(--text-sm)' }}>No messages yet. Say hello! 👋</div>
                                            : messages.map(msg => (
                                                <div key={msg.id} className={`chat-bubble ${msg.sender_id === currentUser?.id ? 'mine' : 'theirs'}`}>
                                                    <p>{msg.content}</p>
                                                    <span className="chat-time">{formatTime(msg.created_at)}</span>
                                                </div>
                                            ))}
                                    <div ref={chatEndRef} />
                                </div>
                                <form className="chat-input-area" onSubmit={handleSend}>
                                    <input type="text" className="input chat-input" placeholder="Type a message..." value={input} onChange={e => setInput(e.target.value)} disabled={sending}
                                        style={{ padding: 'var(--space-2-5) var(--space-4)', border: '1px solid var(--neutral-200)', borderRadius: 'var(--radius-lg)', flex: 1 }} />
                                    <button type="submit" className="btn btn-primary" disabled={sending || !input.trim()}>{sending ? '...' : 'Send'}</button>
                                </form>
                            </>
                        ) : (
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'var(--neutral-400)', fontSize: 'var(--text-sm)' }}>
                                Select a conversation to start chatting
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </>
    );
}
