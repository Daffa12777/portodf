import { useScrollReveal } from '../hooks/useScrollReveal';
import '../styles/research.css';

/**
 * Experience — Education timeline and committee experience
 */
export default function Research() {
  const ref = useScrollReveal();

  const education = [
    { year: '2023 — Present', school: 'Telkom University', desc: 'Bachelor of Telecommunication Engineering' },
    { year: '2020 — 2023', school: 'SMAN 2 Kuningan', desc: 'Senior High School' },
    { year: '2017 — 2020', school: 'SMPIT Al Multazam', desc: 'Junior High School' },
    { year: '2011 — 2017', school: 'SDN Unggulan Kuningan', desc: 'Elementary School' },
  ];

  const committees = [
    { event: 'Roadshow', role: 'Logistics Division', year: '2024' },
    { event: 'Dadakan Cup', role: 'Logistics Division', year: '2025' },
    { event: 'Roadshow', role: 'Secretary 1', year: '2025' },
    { event: 'Gathrak', role: 'Vice Coordinator of Fundraising', year: '2025' },
  ];

  return (
    <section className="section research" id="experience" aria-label="Experience section" ref={ref}>
      <div className="container">
        <div className="reveal">
          <p style={{ marginBottom: '8px', fontSize: '0.875rem', fontWeight: 600, color: 'var(--color-accent)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Background</p>
          <h2 className="section-title">Education & Experience</h2>
        </div>

        <div className="research-grid">
          {/* Education Timeline */}
          <div className="research-card glass-card reveal reveal-delay-1">
            <div className="research-card-header">
              <h3>Education</h3>
            </div>
            <div className="timeline">
              {education.map((item, i) => (
                <div key={i} className="timeline-item">
                  <div className="timeline-dot" />
                  <div className="timeline-date">{item.year}</div>
                  <div className="timeline-title">{item.school}</div>
                  <div className="timeline-desc">{item.desc}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Committee Experience */}
          <div className="research-card glass-card reveal reveal-delay-2">
            <div className="research-card-header">
              <h3>Committee Experience</h3>
            </div>
            <div className="committee-list">
              {committees.map((item, i) => (
                <div key={i} className="committee-item">
                  <div className="committee-info">
                    <span className="committee-event">{item.event}</span>
                    <span className="committee-role">{item.role}</span>
                  </div>
                  <span className="committee-year">{item.year}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
