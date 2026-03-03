'use client';
import { useState } from 'react';
import Header from '../../components/Header';
import './messages.css';

const conversations = [
    { id: 1, name: 'Ananya Desai', role: 'Staff Engineer, Google', avatar: 'AD', color: '#4f5dd4', online: true, lastMsg: 'Great progress on the system design prep! Let me send you some resources.', time: '2m ago', unread: 2 },
    { id: 2, name: 'Vikram Patel', role: 'CTO, FinTech Startup', avatar: 'VP', color: '#10b981', online: false, lastMsg: 'Your backend architecture looks solid. One suggestion...', time: '1h ago', unread: 0 },
    { id: 3, name: 'TechNova HR', role: 'Recruitment Team', avatar: 'TN', color: '#f5a623', online: true, lastMsg: 'We would like to schedule your technical interview for next week.', time: '3h ago', unread: 1 },
    { id: 4, name: 'Shreya Iyer', role: 'Senior PM, Microsoft', avatar: 'SI', color: '#8b5cf6', online: false, lastMsg: 'Here are the PM transition resources I mentioned.', time: 'Yesterday', unread: 0 },
    { id: 5, name: 'CareerOS Bot', role: 'AI Assistant', avatar: '🤖', color: '#0ea5e9', online: true, lastMsg: 'Your weekly career report is ready! Your score improved by 3%.', time: 'Yesterday', unread: 1 },
];

const messages = [
    { sender: 'them', text: 'Hi Arjun! How is the system design prep going?', time: '10:30 AM' },
    { sender: 'me', text: 'Hi Ananya! Going well. I finished the URL shortener and rate limiter designs. Working on notification systems now.', time: '10:32 AM' },
    { sender: 'them', text: 'That\'s excellent progress! The notification system is a great topic — it comes up frequently in L5+ interviews.', time: '10:33 AM' },
    { sender: 'them', text: 'Great progress on the system design prep! Let me send you some resources for the notification system design.', time: '10:35 AM' },
    { sender: 'me', text: 'That would be amazing, thank you! 🙏', time: '10:36 AM' },
];

export default function MessagesPage() {
    const [selected, setSelected] = useState(conversations[0]);

    return (
        <>
            <Header title="Messages" subtitle="Chat with mentors, recruiters, and AI assistant" />
            <div className="messages-content">
                <div className="messages-layout card card-elevated">
                    {/* Conversation List */}
                    <div className="conv-list">
                        <div className="conv-search">
                            <input type="text" className="input" placeholder="Search messages..." style={{ padding: 'var(--space-2) var(--space-4)', border: '1px solid var(--neutral-200)', borderRadius: 'var(--radius-md)', width: '100%' }} />
                        </div>
                        {conversations.map((conv) => (
                            <div key={conv.id} className={`conv-item ${selected?.id === conv.id ? 'active' : ''}`} onClick={() => setSelected(conv)}>
                                <div className="conv-avatar" style={{ background: `${conv.color}20`, color: conv.color }}>
                                    {conv.avatar}
                                    {conv.online && <span className="conv-online-dot"></span>}
                                </div>
                                <div className="conv-info">
                                    <div className="conv-top-row">
                                        <span className="conv-name">{conv.name}</span>
                                        <span className="conv-time">{conv.time}</span>
                                    </div>
                                    <span className="conv-preview">{conv.lastMsg}</span>
                                </div>
                                {conv.unread > 0 && <span className="conv-unread">{conv.unread}</span>}
                            </div>
                        ))}
                    </div>

                    {/* Chat Area */}
                    <div className="chat-area">
                        {selected && (
                            <>
                                <div className="chat-header">
                                    <div className="conv-avatar" style={{ background: `${selected.color}20`, color: selected.color, width: 36, height: 36, fontSize: '13px' }}>
                                        {selected.avatar}
                                    </div>
                                    <div>
                                        <span className="chat-header-name">{selected.name}</span>
                                        <span className="chat-header-role">{selected.role}</span>
                                    </div>
                                </div>
                                <div className="chat-messages">
                                    {messages.map((msg, i) => (
                                        <div key={i} className={`chat-bubble ${msg.sender === 'me' ? 'mine' : 'theirs'}`}>
                                            <p>{msg.text}</p>
                                            <span className="chat-time">{msg.time}</span>
                                        </div>
                                    ))}
                                </div>
                                <div className="chat-input-area">
                                    <input type="text" className="input chat-input" placeholder="Type a message..." style={{ padding: 'var(--space-2-5) var(--space-4)', border: '1px solid var(--neutral-200)', borderRadius: 'var(--radius-lg)', flex: 1 }} />
                                    <button className="btn btn-primary">Send</button>
                                </div>
                            </>
                        )}
                    </div>
                </div>
            </div>
        </>
    );
}
