import { links } from '../data';

export default function Hero() {
  return (
    <section className="hero wrap" id="top">
      <h1>
        <span>Muhammad</span> <span>Daffa</span> <span>Fadlurrahman</span>
      </h1>
      <img
        className="hero-photo"
        src={`${import.meta.env.BASE_URL}photos/daffa.webp`}
        width="625"
        height="942"
        alt="Instant photo of Daffa at night on a road through a tea plantation"
        fetchPriority="high"
      />
      <div className="hero-text">
        <p className="lead">
          I build computer vision and machine learning systems, then get them running
          outside the notebook: on a Raspberry Pi, behind an API, or in a web app.
        </p>
        <p>
          I study Telecommunication Engineering at Telkom University and work as a machine
          learning research assistant at the CPS Laboratory. I&apos;m looking for a Kerja
          Praktik placement (university internship) in AI engineering or data science.
        </p>
        <div className="actions">
          <a className="button" href={links.cv} target="_blank" rel="noopener noreferrer">View my CV (PDF)</a>
          <a href={links.github} target="_blank" rel="noopener noreferrer">GitHub</a>
          <a href={links.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</a>
        </div>
      </div>
    </section>
  );
}
