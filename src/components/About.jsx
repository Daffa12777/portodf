import { roles, links } from '../data';

export default function About() {
  return (
    <section className="about wrap" id="about">
      <div className="about-intro">
        <img
          src={`${import.meta.env.BASE_URL}photos/daffa.webp`}
          width="625"
          height="942"
          loading="lazy"
          alt="Instant photo of Daffa at night on a road between tea fields"
        />
        <div>
          <h2>About me</h2>
          <p className="lead">
            I&apos;m Muhammad Daffa Fadlurrahman, from Kuningan, a town at the foot of Mount
            Ciremai. I study Telecommunication Engineering at Telkom University in Bandung.
          </p>
          <p>
            I like the part after a model works in the notebook: getting it onto a Raspberry Pi,
            behind an API, or into a web app someone else can use. Most days that means Python,
            PyTorch, scikit-learn, OpenCV, YOLO, FastAPI and Linux.
          </p>
          <p>
            I&apos;m looking for a Kerja Praktik placement (university internship) in AI
            engineering or data science.
          </p>
          <p className="actions">
            <a className="button" href={links.cv} target="_blank" rel="noopener noreferrer">View my CV</a>
            <a href={links.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</a>
            <a href={links.github} target="_blank" rel="noopener noreferrer">GitHub</a>
          </p>
        </div>
      </div>

      <div className="roles">
        {roles.map((group) => (
          <div key={group.org}>
            <h3>{group.org}</h3>
            <ul>
              {group.items.map(([name, period]) => (
                <li key={name}><span>{name}</span><span className="stack">{period}</span></li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
