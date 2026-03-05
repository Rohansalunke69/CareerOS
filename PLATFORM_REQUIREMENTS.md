# CareerOS — Unified Career Ecosystem Platform Requirements

## CORE PLATFORM PRINCIPLE

The platform must follow a **Unified User System**.

There should be **ONLY ONE USER TYPE: User**

Users can activate multiple roles/features within the same account.

Example: A user can be job seeker + recruiter + mentor + content creator — all within the same account and interface.

Similar to: YouTube (viewer + creator), LinkedIn (user + recruiter), Upwork (client + freelancer)

---

## AUTHENTICATION SYSTEM

Single authentication. Users sign up once and create a base profile.

**Base profile contains:**
- name
- profile photo
- bio
- skills
- experience
- resume
- education
- social links

---

## MAIN PLATFORM INTERFACE

After login all users see the same main interface.

**Core navigation sections:**

1. Feed
2. Career Tools
3. Job Matches
4. Career Paths / Market Trends
5. Mentorship
6. Applications
7. Interviews
8. Messages
9. Notifications
10. Settings

---

## FEED (LinkedIn Style)

Users can post: text, images, videos, links

**Features:**
- like
- comment
- share
- follow users
- view profiles

Feed algorithm: simple chronological or engagement-based.

---

## CAREER TOOLS

### Resume ATS Score
- User uploads resume (PDF/DOCX)
- System analyzes: skills, formatting, keyword match, experience
- Output: ATS Score
- Also generate: resume improvements, skill gap suggestions

---

## JOB MATCHING SYSTEM

Based on: resume skills, user profile, experience

Display: Matched jobs with compatibility score.

Users can: Apply to jobs.

---

## RECRUITER FEATURES (ROLE ACTIVATION)

If a user wants to recruit, they activate **Recruiter Mode**.

**Recruiter features:**
- create job posts
- view applications
- accept/reject candidates
- schedule interviews

**Applications include:**
- candidate profile
- resume
- ATS score
- skill match %

---

## APPLICATIONS SECTION

Users can see:
- applied jobs
- application status
- interview invites
- rejected / accepted

---

## INTERVIEW SYSTEM

When recruiter accepts candidate, interview session can be scheduled.

**Interview room should support:**
- private video call
- chat
- resume view

Only recruiter and candidate can access that room.

---

## MENTORSHIP SYSTEM

Any user can activate **Mentor Mode**.

**Mentor profile includes:**
- expertise
- experience
- session price
- available slots
- rating
- reviews

**Users can:**
- book mentorship sessions
- schedule calls

**Mentor dashboard shows:**
- bookings
- earnings
- upcoming sessions

---

## MESSAGING SYSTEM

Any user can message any other user.

Supports: text, file, link

---

## CAREER PATH / MARKET TRENDS

Display live data:
- trending skills
- hiring demand
- salary ranges
- industry growth

Data should update dynamically via APIs.

---

## DATABASE DESIGN REQUIREMENT

Use unified tables:
- Users
- Profiles
- Posts
- Jobs
- Applications
- Messages
- MentorshipSessions
- Bookings
- Interviews

Avoid separate user tables. Use role flags instead: `is_recruiter`, `is_mentor`

---

## ARCHITECTURE REQUIREMENTS

- **Backend:** FastAPI
- **Database:** PostgreSQL
- **Frontend:** React / Next.js
- **File storage:** cloud storage (resume uploads)

---

## IMPORTANT DEVELOPMENT RULES

- Do NOT break existing ATS scoring logic
- Refactor authentication and role system
- Ensure: clean architecture, scalable APIs, modular services, production-ready code

---

## IMPLEMENTATION STEPS

1. Analyze current repo
2. Redesign user model
3. Implement unified role system
4. Build LinkedIn-style feed
5. Implement job system
6. Implement mentorship system
7. Implement messaging
8. Implement interview system
9. Implement career tools integration

---

## EXISTING FEATURES (DO NOT BREAK)

- Resume ATS scoring
- Job matching
- Job applications
- Recruiter job posting
- Basic user authentication
- Mentor features (basic)
- LinkedIn-style profile (premium redesign)
- Feed system (posts, likes, comments, follows)
