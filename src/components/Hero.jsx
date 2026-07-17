import { useState, useEffect } from 'react';
import '../styles/hero.css';

/**
 * Hero — Apple-style split layout with photo and floating card
 */
export default function Hero() {
  const [typedText, setTypedText] = useState('');
  const fullText = 'Intelligence.';

  // Typewriter effect for "Intelligence." only
  useEffect(() => {
    let i = 0;
    const delay = setTimeout(() => {
      const interval = setInterval(() => {
        if (i <= fullText.length) {
          setTypedText(fullText.slice(0, i));
          i++;
        } else {
          clearInterval(interval);
        }
      }, 80);
      return () => clearInterval(interval);
    }, 2400);
    return () => clearTimeout(delay);
  }, []);

  const stats = [
    {
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3 3v18h18" /><path d="M18 17V9" /><path d="M13 17V5" /><path d="M8 17v-3" />
        </svg>
      ),
      value: '3+',
      label: 'Projects Completed',
    },
    {
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 2a4 4 0 014 4c0 1.95-1.4 3.57-3.25 3.93A2.5 2.5 0 0014.5 12h1a2.5 2.5 0 012.5 2.5c0 .82-.4 1.55-1.01 2.01A4 4 0 0112 22a4 4 0 01-4.99-5.49A2.5 2.5 0 016 14.5 2.5 2.5 0 018.5 12h1a2.5 2.5 0 001.75-2.07A4.002 4.002 0 018 6a4 4 0 014-4z" />
          <circle cx="12" cy="12" r="1" />
        </svg>
      ),
      value: 'ML / AI',
      label: 'Focus Area',
    },
    {
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" /><polyline points="14 2 14 8 20 8" />
        </svg>
      ),
      value: 'Research',
      label: 'Driven Mindset',
    },
    {
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="16 18 22 12 16 6" /><polyline points="8 6 2 12 8 18" />
        </svg>
      ),
      value: 'Python',
      label: 'Primary Language',
    },
  ];

  return (
    <>
      <section className="hero" id="hero" aria-label="Hero section">
        <div className="hero-inner">
          {/* Left: Text */}
          <div className="hero-content">
            <div className="hero-badge">Machine Learning Engineer &amp; Researcher</div>
            <h1 className="hero-headline">
              Turning Data Into<br />
              <span className="accent">{typedText}</span>
              <span className="typewriter-cursor" />
            </h1>
            <p className="hero-description">
              Passionate about bridging telecommunications and
              artificial intelligence. Building intelligent systems that
              transform raw data into actionable insights.
            </p>
            <div className="hero-cta">
              <a href="#projects" className="btn btn-dark">
                View Projects
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M12 5l7 7-7 7" /></svg>
              </a>
              <a href="https://drive.google.com/drive/folders/1-_7MXlE9Dmh9f6IqN4l3o2DFoMOgVazo" className="btn btn-outline" target="_blank" rel="noopener noreferrer">
                Download CV
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 10l5 5 5-5M12 15V3" /></svg>
              </a>
            </div>
            <div className="hero-socials">
              <span className="hero-socials-label">Connect with me</span>
              <div className="hero-socials-links">
                <a href="https://github.com/Daffa12777" className="hero-social-icon" aria-label="GitHub" target="_blank" rel="noopener noreferrer">
                  <svg viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
                  </svg>
                </a>
                <a href="https://www.linkedin.com/in/muhammad-daffa-fadlurrahman-893692321?utm_source=share_via&utm_content=profile&utm_medium=member_ios" className="hero-social-icon" aria-label="LinkedIn" target="_blank" rel="noopener noreferrer">
                  <svg viewBox="0 0 24 24" fill="currentColor">
                    <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
                  </svg>
                </a>
                <a href="https://www.instagram.com/fadlurz_?igsh=MTZibHhkMG1pb2s5eg%3D%3D&utm_source=qr" className="hero-social-icon" aria-label="Instagram" target="_blank" rel="noopener noreferrer">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="2" y="2" width="20" height="20" rx="5" /><path d="M16 11.37A4 4 0 1112.63 8 4 4 0 0116 11.37z" /><line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
                  </svg>
                </a>
                <a href="mailto:daffa@example.com" className="hero-social-icon" aria-label="Email">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" /><polyline points="22,6 12,13 2,6" />
                  </svg>
                </a>
              </div>
            </div>
          </div>

          {/* Right: Photo with floating card */}
          <div className="hero-photo-wrapper">
            <div className="hero-photo">
              <img src="/profile-photo.png" alt="Muhammad Daffa Fadlurrahman" />
            </div>
            <div className="hero-floating-card">
              <div className="floating-card-badge">
                <span className="floating-dot" />
                Available for work
              </div>
              <p className="floating-card-text">Let&apos;s build something impactful together.</p>
              <a href="#contact" className="floating-card-link">
                Get in touch
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M12 5l7 7-7 7" /></svg>
              </a>
            </div>
          </div>
        </div>

        <div className="hero-scroll-indicator" aria-hidden="true">
          <div className="scroll-mouse" />
        </div>
      </section>

      {/* Stats Bar */}
      <section className="stats-section" aria-label="Key stats">
        <div className="container">
          <div className="stats-grid">
            {stats.map((stat, i) => (
              <div key={i} className="stat-item">
                <div className="stat-icon">{stat.icon}</div>
                <div className="stat-content">
                  <span className="stat-value">{stat.value}</span>
                  <span className="stat-label">{stat.label}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
