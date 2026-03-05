/**
 * CareerOS — API Client
 * Centralized HTTP client for backend communication.
 * Handles JWT tokens, auto-refresh, and error normalization.
 */

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api/v1';

class ApiClient {
    constructor() {
        this.baseUrl = API_BASE;
    }

    // ── Token Management ────────────────────────────────
    getAccessToken() {
        if (typeof window === 'undefined') return null;
        return localStorage.getItem('access_token');
    }

    getRefreshToken() {
        if (typeof window === 'undefined') return null;
        return localStorage.getItem('refresh_token');
    }

    setTokens(accessToken, refreshToken) {
        localStorage.setItem('access_token', accessToken);
        localStorage.setItem('refresh_token', refreshToken);
    }

    clearTokens() {
        localStorage.removeItem('access_token');
        localStorage.removeItem('refresh_token');
        localStorage.removeItem('user');
    }

    setUser(user) {
        localStorage.setItem('user', JSON.stringify(user));
    }

    getUser() {
        if (typeof window === 'undefined') return null;
        const raw = localStorage.getItem('user');
        return raw ? JSON.parse(raw) : null;
    }

    // ── Core Request Method ─────────────────────────────
    async request(endpoint, options = {}) {
        const url = `${this.baseUrl}${endpoint}`;
        const headers = {
            ...(options.headers || {}),
        };

        // Add auth header if we have a token
        const token = this.getAccessToken();
        if (token) {
            headers['Authorization'] = `Bearer ${token}`;
        }

        // Add JSON content-type for non-FormData bodies
        if (options.body && !(options.body instanceof FormData)) {
            headers['Content-Type'] = 'application/json';
            options.body = JSON.stringify(options.body);
        }

        try {
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 10000);
            let response = await fetch(url, { ...options, headers, signal: controller.signal });
            clearTimeout(timeoutId);

            // Auto-refresh on 401
            if (response.status === 401 && this.getRefreshToken()) {
                const refreshed = await this.refreshTokens();
                if (refreshed) {
                    headers['Authorization'] = `Bearer ${this.getAccessToken()}`;
                    const controller2 = new AbortController();
                    const timeoutId2 = setTimeout(() => controller2.abort(), 10000);
                    response = await fetch(url, { ...options, headers, signal: controller2.signal });
                    clearTimeout(timeoutId2);
                } else {
                    this.clearTokens();
                    if (typeof window !== 'undefined') {
                        window.location.href = '/login';
                    }
                    throw new Error('Session expired');
                }
            }

            if (!response.ok) {
                const error = await response.json().catch(() => ({ detail: 'Request failed' }));
                throw new Error(error.detail || `HTTP ${response.status}`);
            }

            return response.status === 204 ? null : await response.json();
        } catch (err) {
            if (err.name === 'AbortError') {
                throw new Error('Request timed out. Is the backend running?');
            }
            if (err.name === 'TypeError' && err.message.includes('fetch')) {
                throw new Error('Unable to connect to server. Is the backend running?');
            }
            throw err;
        }
    }

    async refreshTokens() {
        try {
            const response = await fetch(`${this.baseUrl}/auth/refresh`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ refresh_token: this.getRefreshToken() }),
            });
            if (response.ok) {
                const data = await response.json();
                this.setTokens(data.access_token, data.refresh_token);
                return true;
            }
            return false;
        } catch {
            return false;
        }
    }

    // ── Convenience Methods ─────────────────────────────
    get(endpoint) {
        return this.request(endpoint, { method: 'GET' });
    }

    post(endpoint, body) {
        return this.request(endpoint, { method: 'POST', body });
    }

    patch(endpoint, body) {
        return this.request(endpoint, { method: 'PATCH', body });
    }

    delete(endpoint) {
        return this.request(endpoint, { method: 'DELETE' });
    }

    // ── Auth ────────────────────────────────────────────
    async login(email, password) {
        const data = await this.post('/auth/login', { email, password });
        this.setTokens(data.access_token, data.refresh_token);
        this.setUser(data.user);
        return data;
    }

    async register(email, password, fullName) {
        const data = await this.post('/auth/register', {
            email,
            password,
            full_name: fullName,
        });
        this.setTokens(data.access_token, data.refresh_token);
        this.setUser(data.user);
        return data;
    }

    logout() {
        this.clearTokens();
        if (typeof window !== 'undefined') {
            window.location.href = '/login';
        }
    }

    // ── Resume ──────────────────────────────────────────
    async uploadResume(file) {
        const formData = new FormData();
        formData.append('file', file);
        return this.request('/resumes/upload', { method: 'POST', body: formData });
    }

    getResumeAnalysis(resumeId) {
        const params = resumeId ? `?resume_id=${resumeId}` : '';
        return this.get(`/resumes/analysis${params}`);
    }

    getResumeVersions() {
        return this.get('/resumes/versions');
    }

    // ── Jobs ────────────────────────────────────────────
    getJobs(filters = {}) {
        const params = new URLSearchParams();
        Object.entries(filters).forEach(([k, v]) => {
            if (v) params.append(k, v);
        });
        const qs = params.toString();
        return this.get(`/jobs${qs ? '?' + qs : ''}`);
    }

    getJob(jobId) {
        return this.get(`/jobs/${jobId}`);
    }

    getMyMatches() {
        return this.get('/jobs/match/me');
    }

    // ── Applications ────────────────────────────────────
    applyToJob(jobId, resumeId, coverLetter) {
        return this.post('/applications', {
            job_id: jobId,
            resume_id: resumeId,
            cover_letter: coverLetter,
        });
    }

    getMyApplications() {
        return this.get('/applications/me');
    }

    // ── Mentors ─────────────────────────────────────────
    getMentors() {
        return this.get('/mentors');
    }

    bookMentor(mentorId, scheduledAt, durationMinutes = 30, notes = '') {
        return this.post('/mentors/book', {
            mentor_id: mentorId,
            scheduled_at: scheduledAt,
            duration_minutes: durationMinutes,
            notes,
        });
    }

    getMyBookings() {
        return this.get('/mentors/bookings/me');
    }

    // ── Recruiter ──────────────────────────────────────
    getRecruiterJobs() {
        return this.get('/jobs/recruiter/me');
    }

    getRecruiterStats() {
        return this.get('/jobs/recruiter/stats');
    }

    createJob(data) {
        return this.post('/jobs', data);
    }

    updateJob(jobId, data) {
        return this.patch(`/jobs/${jobId}`, data);
    }

    toggleJobActive(jobId, isActive) {
        return this.patch(`/jobs/${jobId}`, { is_active: isActive });
    }

    getJobApplications(jobId) {
        return this.get(`/applications/job/${jobId}`);
    }

    updateApplicationStatus(applicationId, status, recruiterNotes = '') {
        return this.patch(`/applications/${applicationId}/status`, {
            status,
            recruiter_notes: recruiterNotes,
        });
    }

    // ── Analytics ───────────────────────────────────────
    getDashboard() {
        return this.get('/analytics/dashboard');
    }

    // ── Messages ───────────────────────────────────────
    getConversations() {
        return this.get('/messages/conversations');
    }

    getMessages(conversationId) {
        return this.get(`/messages/conversations/${conversationId}`);
    }

    sendMessage(conversationId, content) {
        return this.post(`/messages/conversations/${conversationId}`, { content });
    }

    startConversation(participantId, message) {
        return this.post('/messages/conversations', { participant_id: participantId, message });
    }

    markConversationRead(conversationId) {
        return this.patch(`/messages/conversations/${conversationId}/read`);
    }

    // ── Feed ───────────────────────────────────────────
    getFeed(limit = 20, offset = 0) {
        return this.get(`/feed?limit=${limit}&offset=${offset}`);
    }

    createPost(content, category = 'general', postType = 'text', media = null) {
        return this.post('/feed/posts', { content, category, post_type: postType, media });
    }

    deletePost(postId) {
        return this.delete(`/feed/posts/${postId}`);
    }

    toggleLike(postId) {
        return this.post(`/feed/posts/${postId}/like`);
    }

    toggleSave(postId) {
        return this.post(`/feed/posts/${postId}/save`);
    }

    getComments(postId) {
        return this.get(`/feed/posts/${postId}/comments`);
    }

    addComment(postId, content) {
        return this.post(`/feed/posts/${postId}/comments`, { content });
    }

    toggleFollow(userId) {
        return this.post(`/feed/follow/${userId}`);
    }

    // ── Profile ────────────────────────────────────────
    getProfile(userId) {
        return this.get(`/profile/${userId}`);
    }

    updateProfile(data) {
        return this.patch('/auth/me', data);
    }

    // ── Roles ──────────────────────────────────────────
    getMyRoles() {
        return this.get('/roles/my-roles');
    }

    activateRecruiter() {
        return this.post('/roles/activate-recruiter');
    }

    deactivateRecruiter() {
        return this.post('/roles/deactivate-recruiter');
    }

    activateMentor() {
        return this.post('/roles/activate-mentor');
    }

    deactivateMentor() {
        return this.post('/roles/deactivate-mentor');
    }

    // ── Notifications ──────────────────────────────────
    getNotifications(limit = 20) {
        return this.get(`/notifications?limit=${limit}`);
    }

    markNotificationRead(notificationId) {
        return this.patch(`/notifications/${notificationId}/read`);
    }

    markAllNotificationsRead() {
        return this.post('/notifications/read-all');
    }

    getUnreadNotificationCount() {
        return this.get('/notifications/unread-count');
    }

    // ── Mentor Dashboard ──────────────────────────────
    getMentorDashboard() {
        return this.get('/mentors/dashboard');
    }

    getMentorBookings() {
        return this.get('/mentors/bookings/mentor');
    }
}

// Singleton instance
const api = new ApiClient();
export default api;
