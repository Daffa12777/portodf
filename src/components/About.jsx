import { useScrollReveal } from '../hooks/useScrollReveal';
import '../styles/about.css';

/**
 * About — Apple-style bio section with photo, fact cards, and tags
 */
export default function About() {
  const ref = useScrollReveal();

  const facts = [
    {
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M22 10v6M2 10l10-5 10 5-10 5z" /><path d="M6 12v5c0 1.1 2.7 3 6 3s6-1.9 6-3v-5" />
        </svg>
      ),
      title: 'University',
      desc: 'Telecommunication Engineering',
    },
    {
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M16 21v-2a4 4 0 00-4-4H6a4 4 0 00-4-4v2" /><circle cx="9" cy="7" r="4" /><path d="M22 21v-2a4 4 0 00-3-3.87" /><path d="M16 3.13a4 4 0 010 7.75" />
        </svg>
      ),
      title: 'Secretary — IMTEKKU',
      desc: 'Telecommunication Engineering Student Association',
    },
    {
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
        </svg>
      ),
      title: 'Research Assistant',
      desc: 'CPS Laboratory',
    },
  ];

  const tags = ['Python', 'TensorFlow', 'PyTorch', 'Signal Processing', 'Deep Learning', 'NLP', 'Computer Vision'];

  return (
    <section className="section about" id="about" aria-label="About section" ref={ref}>
      <div className="container">
        <div className="reveal">
          <p className="about-label">About Me</p>
          <h2 className="about-name">Muhammad Daffa Fadlurrahman</h2>
        </div>

        <div className="about-grid">
          {/* Photo */}
          <div className="about-photo-wrapper reveal reveal-delay-1">
            <div className="about-photo-glow" />
            <div className="about-photo">
              <img src="/profile-photo.png" alt="Muhammad Daffa Fadlurrahman" />
            </div>
          </div>

          {/* Content */}
          <div className="about-content">
            <p className="about-bio reveal reveal-delay-2">
              Starting my journey in Telecommunication Engineering, I discovered a deep passion at the intersection of signals and artificial intelligence. Today, I focus on developing machine learning models that transform complex data into real-world solutions — from signal processing to deep learning. As a Research Assistant at the CPS Laboratory and Secretary of IMTEKKU, I believe that collaboration is the key to innovation.
            </p>
          </div>
        </div>

        {/* Fact Cards */}
        <div className="about-facts reveal reveal-delay-3">
          {facts.map((fact, i) => (
            <div key={i} className="fact-card">
              <div className="fact-card-icon">{fact.icon}</div>
              <h3>{fact.title}</h3>
              <p>{fact.desc}</p>
            </div>
          ))}
        </div>

        {/* Tags */}
        <div className="about-tags reveal reveal-delay-4">
          {tags.map(tag => (
            <span key={tag} className="about-tag">{tag}</span>
          ))}
        </div>
      </div>
    </section>
  );
}
