import { roles, links, tools } from '../data';
import { Logo } from '../icons';
import Accordion from './Accordion';

export default function About() {
  return (
    <section className="about wrap" id="about">
      <div className="about-intro">
        <div data-reveal="image">
          <img src={`${import.meta.env.BASE_URL}photos/daffa.webp`} width="522" height="702" loading="lazy" alt="Daffa at night on a road between tea fields" />
        </div>
        <div data-reveal="rise">
          <h2>About me</h2>
          <p className="lead">
            I&apos;m from Kuningan, at the foot of Mount Ciremai, and I study Telecommunication
            Engineering at Telkom University in Bandung.
          </p>
          <p>
            I like the part after a model works in the notebook: getting it onto a Raspberry Pi,
            behind an API, or into a web app. I&apos;m looking for a Kerja Praktik placement
            (university internship) in AI engineering or data science.
          </p>
          <p className="actions">
            <a className="button" href={links.cv} target="_blank" rel="noopener noreferrer">View my CV</a>
            <a href={links.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</a>
            <a href={links.github} target="_blank" rel="noopener noreferrer">GitHub</a>
          </p>
        </div>
      </div>

      <h3 data-reveal="title">Tools I work with</h3>
      <ul className="tools" data-reveal="cells">
        {tools.map((name, i) => (
          <li key={name} style={{ '--i': i }}><Logo name={name} size={38} color />{name}</li>
        ))}
      </ul>

      <h3 data-reveal="title">Experience and education</h3>
      <ul className="folds">
        {roles.map((group, i) => (
          <Accordion key={group.org} heading={group.org} startOpen={i === 0}>
            <ul className="entries">
              {group.items.map(([name, period]) => (
                <li key={name}><span>{name}</span><span className="stack">{period}</span></li>
              ))}
            </ul>
          </Accordion>
        ))}
      </ul>
    </section>
  );
}
