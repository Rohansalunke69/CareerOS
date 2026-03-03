'use client';
import Link from 'next/link';
import './landing.css';

const features = [
  {
    icon: '🧠',
    title: 'AI Resume Intelligence',
    desc: 'Upload your resume and get instant ATS scoring, skill extraction, and improvement recommendations powered by advanced AI.',
    color: 'var(--primary-500)',
  },
  {
    icon: '🎯',
    title: 'Smart Job Matching',
    desc: 'Get matched with jobs based on your exact skill profile, experience level, and location — not just keyword matching.',
    color: 'var(--success-500)',
  },
  {
    icon: '👨‍🏫',
    title: 'Expert Mentorship',
    desc: 'Connect with industry mentors who understand your skill gaps. Get personalized career guidance and mock interviews.',
    color: 'var(--accent-500)',
  },
  {
    icon: '📈',
    title: 'Career Intelligence',
    desc: 'Track your career growth over time. See how your skills, match scores, and market value evolve with every action.',
    color: 'var(--info-500)',
  },
];

const steps = [
  { num: '01', title: 'Upload Resume', desc: 'Drop your PDF or DOCX and let our AI parse every detail', icon: '📄' },
  { num: '02', title: 'Get Analyzed', desc: 'Instant ATS score, skill extraction, and gap identification', icon: '🔍' },
  { num: '03', title: 'Match & Apply', desc: 'AI matches you with the best-fit jobs in your area', icon: '🎯' },
  { num: '04', title: 'Grow & Succeed', desc: 'Learn, connect with mentors, and land your dream job', icon: '🚀' },
];

const stats = [
  { value: '15K+', label: 'Active Users' },
  { value: '500+', label: 'Companies' },
  { value: '200+', label: 'Mentors' },
  { value: '94%', label: 'Success Rate' },
];

const testimonials = [
  {
    quote: 'CareerOS showed me exactly which skills I needed to learn. Within 3 months, my match score went from 62% to 91% and I landed my dream job.',
    name: 'Priya Sharma',
    role: 'Frontend Developer at Razorpay',
    avatar: 'PS',
  },
  {
    quote: 'The mentor matching is incredible. My mentor had exactly the experience I needed and helped me negotiate a 40% salary increase.',
    name: 'Rahul Verma',
    role: 'SDE-2 at Google',
    avatar: 'RV',
  },
  {
    quote: 'As a recruiter, CareerOS saves me hours of resume screening. The AI-ranked candidates are consistently high quality.',
    name: 'Sneha Patel',
    role: 'HR Lead at Flipkart',
    avatar: 'SP',
  },
];

const pricingPlans = [
  {
    name: 'Free',
    price: '₹0',
    period: 'forever',
    desc: 'Get started with basic career intelligence',
    features: ['1 Resume Upload', 'Top 5 Job Matches/day', 'Basic ATS Score', 'Career Score', 'Community Access'],
    cta: 'Start Free',
    popular: false,
  },
  {
    name: 'Pro',
    price: '₹499',
    period: '/month',
    desc: 'Everything you need to accelerate your career',
    features: ['Unlimited Resumes', 'Unlimited Job Matches', 'Detailed ATS Audit', 'Skill Gap Analysis', '1 Free Mentor Session/mo', 'AI Mock Interviews', 'Priority Support'],
    cta: 'Start Pro Trial',
    popular: true,
  },
  {
    name: 'Elite',
    price: '₹1,499',
    period: '/month',
    desc: 'For serious career growth and premium access',
    features: ['Everything in Pro', 'Priority Job Matching', '3 Free Mentor Sessions/mo', 'Career Path Simulation', 'Salary Negotiation Data', 'Dedicated Career Coach', 'API Access'],
    cta: 'Go Elite',
    popular: false,
  },
];

export default function LandingPage() {
  return (
    <div className="landing">
      {/* Nav */}
      <nav className="landing-nav">
        <div className="landing-nav-inner">
          <div className="landing-logo">
            <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
              <defs>
                <linearGradient id="landingLogoGrad" x1="0" y1="0" x2="32" y2="32">
                  <stop offset="0%" stopColor="#6b7cef" />
                  <stop offset="100%" stopColor="#4f5dd4" />
                </linearGradient>
              </defs>
              <rect width="32" height="32" rx="8" fill="url(#landingLogoGrad)" />
              <path d="M10 22V14L16 10L22 14V22L16 18L10 22Z" fill="white" opacity="0.9" />
              <path d="M16 10V18" stroke="white" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
            <span>CareerOS</span>
          </div>
          <div className="landing-nav-links">
            <a href="#features">Features</a>
            <a href="#how-it-works">How It Works</a>
            <a href="#pricing">Pricing</a>
            <a href="#testimonials">Testimonials</a>
          </div>
          <div className="landing-nav-actions">
            <Link href="/login" className="btn btn-ghost">Log In</Link>
            <Link href="/signup" className="btn btn-primary">Get Started — Free</Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="hero">
        <div className="hero-bg">
          <div className="hero-gradient-1"></div>
          <div className="hero-gradient-2"></div>
          <div className="hero-grid-overlay"></div>
        </div>
        <div className="hero-content">
          <div className="hero-badge">
            <span className="hero-badge-dot"></span>
            AI-Powered Career Intelligence
          </div>
          <h1 className="hero-title">
            Stop Guessing.<br />
            <span className="hero-gradient-text">Start Knowing.</span>
          </h1>
          <p className="hero-desc">
            Upload your resume. See exactly where you stand. Get matched with the right jobs.
            Connect with expert mentors. Track every step of your career growth.
          </p>
          <div className="hero-ctas">
            <Link href="/signup" className="btn btn-accent btn-lg">
              Upload Resume — It&apos;s Free
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="5" y1="12" x2="19" y2="12" /><polyline points="12 5 19 12 12 19" /></svg>
            </Link>
            <Link href="#how-it-works" className="btn btn-secondary btn-lg">
              See How It Works
            </Link>
          </div>
          <div className="hero-stats">
            {stats.map((stat) => (
              <div key={stat.label} className="hero-stat">
                <span className="hero-stat-value">{stat.value}</span>
                <span className="hero-stat-label">{stat.label}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="hero-visual">
          <div className="hero-dashboard-preview">
            <div className="preview-topbar">
              <div className="preview-dots">
                <span></span><span></span><span></span>
              </div>
            </div>
            <div className="preview-content">
              <div className="preview-score-ring">
                <svg width="80" height="80" viewBox="0 0 80 80">
                  <circle cx="40" cy="40" r="34" fill="none" stroke="#e2e8f0" strokeWidth="6" />
                  <circle cx="40" cy="40" r="34" fill="none" stroke="#4f5dd4" strokeWidth="6" strokeDasharray="213.6" strokeDashoffset="51.3" strokeLinecap="round" transform="rotate(-90 40 40)" />
                </svg>
                <span className="preview-score-num">76</span>
              </div>
              <div className="preview-bars">
                <div className="preview-bar"><div style={{ width: '90%', background: 'var(--info-400)' }}></div></div>
                <div className="preview-bar"><div style={{ width: '78%', background: 'var(--accent-400)' }}></div></div>
                <div className="preview-bar"><div style={{ width: '65%', background: 'var(--success-400)' }}></div></div>
              </div>
              <div className="preview-matches">
                <div className="preview-match"><span>92%</span></div>
                <div className="preview-match"><span>88%</span></div>
                <div className="preview-match"><span>85%</span></div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="features" id="features">
        <div className="section-container">
          <div className="section-header">
            <span className="section-badge">Features</span>
            <h2 className="section-title">Everything You Need to<br /><span className="gradient-text">Accelerate Your Career</span></h2>
            <p className="section-desc">One platform that combines AI resume analysis, job matching, mentorship, and career tracking into a seamless experience.</p>
          </div>
          <div className="features-grid">
            {features.map((feature) => (
              <div key={feature.title} className="feature-card card">
                <div className="feature-icon" style={{ background: `${feature.color}15`, color: feature.color }}>
                  {feature.icon}
                </div>
                <h3 className="feature-title">{feature.title}</h3>
                <p className="feature-desc">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="how-it-works" id="how-it-works">
        <div className="section-container">
          <div className="section-header">
            <span className="section-badge">How It Works</span>
            <h2 className="section-title">From Resume to Dream Job<br /><span className="gradient-text">In 4 Simple Steps</span></h2>
          </div>
          <div className="steps-grid">
            {steps.map((step, i) => (
              <div key={step.num} className="step-card">
                <div className="step-num">{step.num}</div>
                <div className="step-icon">{step.icon}</div>
                <h3 className="step-title">{step.title}</h3>
                <p className="step-desc">{step.desc}</p>
                {i < steps.length - 1 && <div className="step-connector"></div>}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="testimonials" id="testimonials">
        <div className="section-container">
          <div className="section-header">
            <span className="section-badge">Testimonials</span>
            <h2 className="section-title">Loved by <span className="gradient-text">Career Builders</span></h2>
          </div>
          <div className="testimonials-grid">
            {testimonials.map((t) => (
              <div key={t.name} className="testimonial-card card card-elevated">
                <div className="testimonial-stars">★★★★★</div>
                <p className="testimonial-quote">&ldquo;{t.quote}&rdquo;</p>
                <div className="testimonial-author">
                  <div className="avatar avatar-md" style={{ background: 'linear-gradient(135deg, var(--primary-400), var(--primary-600))' }}>
                    {t.avatar}
                  </div>
                  <div>
                    <span className="testimonial-name">{t.name}</span>
                    <span className="testimonial-role">{t.role}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section className="pricing" id="pricing">
        <div className="section-container">
          <div className="section-header">
            <span className="section-badge">Pricing</span>
            <h2 className="section-title">Simple, Transparent<br /><span className="gradient-text">Pricing</span></h2>
            <p className="section-desc">Start free. Upgrade when you&apos;re ready. Cancel anytime.</p>
          </div>
          <div className="pricing-grid">
            {pricingPlans.map((plan) => (
              <div key={plan.name} className={`pricing-card card ${plan.popular ? 'pricing-popular' : ''}`}>
                {plan.popular && <div className="pricing-badge">Most Popular</div>}
                <h3 className="pricing-name">{plan.name}</h3>
                <div className="pricing-price">
                  <span className="pricing-amount">{plan.price}</span>
                  <span className="pricing-period">{plan.period}</span>
                </div>
                <p className="pricing-desc">{plan.desc}</p>
                <ul className="pricing-features">
                  {plan.features.map((f) => (
                    <li key={f}>
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--success-500)" strokeWidth="2.5" strokeLinecap="round"><polyline points="20 6 9 17 4 12" /></svg>
                      {f}
                    </li>
                  ))}
                </ul>
                <button className={`btn ${plan.popular ? 'btn-primary' : 'btn-secondary'} btn-lg`} style={{ width: '100%' }}>
                  {plan.cta}
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="final-cta">
        <div className="section-container">
          <div className="cta-card">
            <h2 className="cta-title">Ready to Take Control of Your Career?</h2>
            <p className="cta-desc">Join 15,000+ professionals who use CareerOS to make smarter career decisions.</p>
            <Link href="/signup" className="btn btn-accent btn-lg">
              Get Started — It&apos;s Free →
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="landing-footer">
        <div className="section-container">
          <div className="footer-grid">
            <div className="footer-brand">
              <div className="landing-logo">
                <svg width="28" height="28" viewBox="0 0 32 32" fill="none">
                  <rect width="32" height="32" rx="8" fill="var(--primary-600)" />
                  <path d="M10 22V14L16 10L22 14V22L16 18L10 22Z" fill="white" opacity="0.9" />
                </svg>
                <span>CareerOS</span>
              </div>
              <p className="footer-tagline">The career intelligence engine that replaces guesswork with data.</p>
            </div>
            <div className="footer-links">
              <h4>Product</h4>
              <a href="#">Features</a>
              <a href="#">Pricing</a>
              <a href="#">For Recruiters</a>
              <a href="#">For Mentors</a>
            </div>
            <div className="footer-links">
              <h4>Company</h4>
              <a href="#">About Us</a>
              <a href="#">Blog</a>
              <a href="#">Careers</a>
              <a href="#">Contact</a>
            </div>
            <div className="footer-links">
              <h4>Legal</h4>
              <a href="#">Privacy Policy</a>
              <a href="#">Terms of Service</a>
              <a href="#">DPDP Compliance</a>
            </div>
          </div>
          <div className="footer-bottom">
            <span>© 2026 CareerOS. All rights reserved.</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
