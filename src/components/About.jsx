import { roles, links } from '../data';
import Accordion from './Accordion';
import Eras from './Eras';

export default function About() {
  return (
    <section className="about wrap" id="about">
      <div className="about-intro">
        <h2 data-reveal="title">About me</h2>
        <div data-reveal="rise">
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

      <Eras />

      <h3 className="roles-title" data-reveal="title">Experience and education</h3>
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
