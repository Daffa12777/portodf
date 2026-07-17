import { useScrollReveal } from '../hooks/useScrollReveal';
import '../styles/projects.css';

export default function Projects() {
  const ref = useScrollReveal();

  const projects = [
    {
      title: 'BMKG Weather Prediction with Machine Learning',
      description: 'A weather classification model using Random Forest that distinguishes three weather classes (Sunny, Cloudy, Rainy) from BMKG API data. Combined with rule-based post-processing to improve accuracy. Achieved an F1 Score of 0.82 with Leave-One-Out Cross Validation.',
      stack: ['Python', 'Scikit-learn', 'Random Forest', 'BMKG API', 'Pandas'],
      category: 'Machine Learning',
      categoryClass: 'ml',
      type: 'Individual',
      gradient: 'gradient-1',
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3 3v18h18" /><path d="M18 17V9" /><path d="M13 17V5" /><path d="M8 17v-3" />
        </svg>
      ),
    },
    {
      title: 'Violence vs Non-Violence Video Classification',
      description: 'A deep learning CNN (ResNet18) + LSTM model for automatic violence detection in videos. Uses transfer learning and temporal analysis of 10 frames per video. Achieved 92% accuracy on 2000 videos from the Real Life Violence Footage dataset.',
      stack: ['Python', 'PyTorch', 'ResNet18', 'LSTM', 'OpenCV', 'KaggleHub'],
      category: 'Computer Vision',
      categoryClass: 'cv',
      type: 'Team Project',
      gradient: 'gradient-2',
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <polygon points="23 7 16 12 23 17 23 7" /><rect x="1" y="5" width="15" height="14" rx="2" ry="2" />
        </svg>
      ),
    },
    {
      title: 'Face Detection Login Web App',
      description: 'A multi-layered authentication system based on real-time facial recognition. Integrates ML (SVM + dlib), web app (Next.js + NestJS), database (Supabase), and IoT (ESP32) in a single pipeline. Faces are recognized via webcam and automatically control relay, LED, and buzzer.',
      stack: ['Python', 'FastAPI', 'SVM', 'Next.js', 'NestJS', 'ESP32', 'PostgreSQL'],
      category: 'Data Science',
      categoryClass: 'ds',
      type: 'Team Project',
      gradient: 'gradient-3',
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2z" /><path d="M8 14s1.5 2 4 2 4-2 4-2" /><line x1="9" y1="9" x2="9.01" y2="9" /><line x1="15" y1="9" x2="15.01" y2="9" />
        </svg>
      ),
    },
    {
      title: 'Indonesian Education Report Database System 2025',
      description: 'An end-to-end data pipeline for building a database system from the official 2025 Kemendikbud Education Report. Converts 1 XLSX file (40 sheets, 800+ columns) into 160+ relational tables in MySQL, with data chunking and purification via SQL. Remote access via VSCode SSH.',
      stack: ['Python', 'MySQL', 'openpyxl', 'Pandas', 'Ubuntu Server', 'VSCode SSH'],
      category: 'Data Science',
      categoryClass: 'ds',
      type: 'Team Project',
      gradient: 'gradient-4',
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <ellipse cx="12" cy="5" rx="9" ry="3" /><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3" /><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5" />
        </svg>
      ),
    },
  ];

  return (
    <section className="section projects" id="projects" aria-label="Projects section" ref={ref}>
      <div className="container">
        <div className="reveal">
          <p style={{ marginBottom: '8px', fontSize: '0.875rem', fontWeight: 600, color: 'var(--color-accent)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Portfolio</p>
          <h2 className="section-title">Featured Projects</h2>
        </div>

        <div className="projects-grid">
          {projects.map((project, i) => (
            <div key={project.title} className={`project-card glass-card reveal reveal-delay-${Math.min(i + 1, 4)}`}>
              <div className="project-thumbnail">
                <div className={`project-thumbnail-bg ${project.gradient}`}>
                  <span className={`project-category-badge ${project.categoryClass}`}>{project.category}</span>
                  <div className="project-thumbnail-icon">{project.icon}</div>
                </div>
              </div>
              <div className="project-content">
                <div className="project-meta">
                  <span className="project-type-badge">{project.type}</span>
                </div>
                <h3 className="project-title">{project.title}</h3>
                <p className="project-description">{project.description}</p>
                <div className="project-stack">
                  {project.stack.map(tech => (
                    <span key={tech} className="chip">{tech}</span>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="reveal" style={{ textAlign: 'center', marginTop: '2.5rem' }}>
          <p style={{ marginBottom: '8px', fontSize: '0.875rem', fontWeight: 600, color: 'var(--color-accent)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Machine Learning</p>
          <a
            href="https://drive.google.com/drive/folders/1fIWFppWu-aprgCApA4zf7RRVc24VuZy8"
            className="btn btn-dark"
            target="_blank"
            rel="noopener noreferrer"
            style={{ display: 'inline-flex' }}
          >
            Lihat Porto
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M12 5l7 7-7 7" /></svg>
          </a>
        </div>
      </div>
    </section>
  );
}
