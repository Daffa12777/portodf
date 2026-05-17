import { useScrollReveal } from '../hooks/useScrollReveal';
import '../styles/skills.css';

/**
 * Skills — Technical skills displayed as clean tag groups
 */
export default function Skills() {
  const ref = useScrollReveal();

  const categories = [
    {
      title: 'Machine Learning',
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 2a4 4 0 014 4c0 1.95-1.4 3.57-3.25 3.93A2.5 2.5 0 0014.5 12h1a2.5 2.5 0 012.5 2.5c0 .82-.4 1.55-1.01 2.01A4 4 0 0112 22a4 4 0 01-4.99-5.49A2.5 2.5 0 016 14.5 2.5 2.5 0 018.5 12h1a2.5 2.5 0 001.75-2.07A4.002 4.002 0 018 6a4 4 0 014-4z" />
          <circle cx="12" cy="12" r="1" />
        </svg>
      ),
      skills: ['Deep Learning', 'Computer Vision', 'NLP', 'Supervised Learning', 'Unsupervised Learning'],
    },
    {
      title: 'Programming',
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="16 18 22 12 16 6" /><polyline points="8 6 2 12 8 18" />
        </svg>
      ),
      skills: ['Python', 'C'],
    },
    {
      title: 'Frameworks',
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" />
          <rect x="3" y="14" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" />
        </svg>
      ),
      skills: ['TensorFlow / Keras', 'PyTorch', 'Scikit-learn', 'Hugging Face'],
    },
    {
      title: 'Tools',
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M14.7 6.3a1 1 0 000 1.4l1.6 1.6a1 1 0 001.4 0l3.77-3.77a6 6 0 01-7.94 7.94l-6.91 6.91a2.12 2.12 0 01-3-3l6.91-6.91a6 6 0 017.94-7.94l-3.76 3.76z" />
        </svg>
      ),
      skills: ['Jupyter Notebook', 'Git & GitHub', 'Google Colab'],
    },
    {
      title: 'Telecommunications',
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M2 12h4l3-9 4 18 3-9h4" />
        </svg>
      ),
      skills: ['Signal Processing', 'SDR', 'IoT Systems'],
    },
  ];

  return (
    <section className="section skills" id="skills" aria-label="Skills section" ref={ref}>
      <div className="container">
        <div className="reveal">
          <p style={{ marginBottom: '8px', fontSize: '0.875rem', fontWeight: 600, color: 'var(--color-accent)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Expertise</p>
          <h2 className="section-title">Technical Arsenal</h2>
        </div>

        <div className="skills-grid">
          {categories.map((cat, i) => (
            <div key={cat.title} className={`skill-card glass-card reveal reveal-delay-${Math.min(i + 1, 4)}`}>
              <div className="skill-card-header">
                <div className="skill-card-icon">{cat.icon}</div>
                <h3>{cat.title}</h3>
              </div>
              <div className="skill-tags">
                {cat.skills.map(skill => (
                  <span key={skill} className="chip">{skill}</span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
