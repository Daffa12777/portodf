import { labRoles } from '../data';

export default function Lab() {
  return (
    <section className="lab" id="lab">
      <div className="wrap">
        <h2>CPS Laboratory</h2>
        <p className="lead">
          At Telkom University&apos;s Cyber Physical System Laboratory I do research, mentor
          participants, and help run the lab&apos;s events.
        </p>

        <figure className="photo-group">
          <div className="photo-row">
            <img src={`${import.meta.env.BASE_URL}photos/open-lab-participants.webp`} width="1280" height="960" loading="lazy" style={{ '--ratio': 1280 / 960 }} alt="Open Lab participants and lab assistants gathered in a Telkom University meeting hall" />
            <img src={`${import.meta.env.BASE_URL}photos/open-lab-team.webp`} width="960" height="1280" loading="lazy" style={{ '--ratio': 960 / 1280 }} alt="Lab assistants around a table of project prototypes at Open Lab" />
          </div>
          <figcaption>
            <strong>Open Lab, Sep – Oct 2026.</strong> I was the event secretary, in charge of
            administration, documentation and correspondence.
          </figcaption>
        </figure>

        <div className="photo-row photo-pair">
          <figure style={{ '--ratio': 1560 / 1040 }}>
            <img src={`${import.meta.env.BASE_URL}photos/cps-assistants.webp`} width="1560" height="1040" loading="lazy" alt="Group portrait of the CPS Laboratory assistants in khaki, white and maroon lab jackets" />
            <figcaption>
              <strong>Lab assistants.</strong> I joined the lab as a research assistant in June 2026.
            </figcaption>
          </figure>
          <figure style={{ '--ratio': 1280 / 960 }}>
            <img src={`${import.meta.env.BASE_URL}photos/cyber-academy-mentor.webp`} width="1280" height="960" loading="lazy" alt="Cyber Academy AI class with mentors and participants after the week 2 session" />
            <figcaption>
              <strong>Mentoring AI at Cyber Academy, 2026.</strong> I wrote the AI curriculum, slides
              and MNIST notebooks, and guided participants through the sessions.
            </figcaption>
          </figure>
        </div>

        <ul className="rows">
          {labRoles.map((r) => (
            <li key={r.role}>
              <h3>{r.role}</h3>
              <p>{r.detail}</p>
              <span className="period">{r.period}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
