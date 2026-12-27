import { projects, links } from '../data';

const results = [
  { label: 'Centralized, all images in one place', value: 0.97 },
  { label: 'Federated, images stay with each client', value: 0.922, highlight: true },
];

export default function Work() {
  return (
    <section className="section wrap" id="work">
      <h2>Work</h2>

      <article className="feature">
        <div className="feature-text">
          <h3>Vehicle detection that keeps CCTV footage private</h3>
          <p>
            Traffic cameras are useful training data, but sending raw footage to a central
            server is a privacy problem. I trained YOLO26n with federated learning, so two
            clients share model weights and never share images.
          </p>
          <p>
            After 10 rounds it lands 4.8 points behind a model trained on everything at once.
            On a simulated 5G link, sending the 9.75 MB weights takes only about 1.5% of each
            round, so local computation is the real bottleneck.
          </p>
          <p className="stack">Flower, FedAvg, YOLO26n. IEEE-format paper in progress, 2026.</p>
        </div>
        <figure className="chart">
          <figcaption>Detection accuracy (mAP@0.5) on six vehicle classes</figcaption>
          {results.map((r) => (
            <div className={r.highlight ? 'bar highlight' : 'bar'} key={r.label}>
              <span className="bar-label">{r.label}</span>
              <span className="bar-track"><span style={{ width: `${r.value * 100}%` }} /></span>
              <span className="bar-value">{r.value.toFixed(3)}</span>
            </div>
          ))}
          <p className="note">Dataset: 6,591 CCTV images with 17,043 labelled vehicles. Bars start at 0; full width is 1.</p>
        </figure>
      </article>

      <article className="feature flip">
        <div className="feature-text">
          <h3>ManualMechanic, an AI agent for maintenance teams</h3>
          <p>
            Monitors hydraulic power units, suggests what might be failing, looks it up in the
            maintenance manual, and turns it into a work order once a supervisor approves.
          </p>
          <p>
            Built by a team of two for GTNIC 2026 in the AI Agent category, where we placed 11th.
            I led the team and handled the machine learning. The prototype runs on
            simulated and stored dataset readings, not live factory sensors.
          </p>
          <p className="stack">scikit-learn, FastAPI, Gemini, NestJS, React Three Fiber, 2026.</p>
          <p className="actions">
            <a href="https://manualmechanic-gtnic.vercel.app" target="_blank" rel="noopener noreferrer">Open the demo</a>
            <a href="https://github.com/Daffa12777/GTNIC-" target="_blank" rel="noopener noreferrer">Source code</a>
          </p>
        </div>
        <img
          src={`${import.meta.env.BASE_URL}work/manualmechanic.webp`}
          width="1195"
          height="743"
          loading="lazy"
          alt="ManualMechanic dashboard: a 3D factory floor with six pumps, one marked critical and one marked warning"
        />
      </article>

      <h3 className="list-title">More projects</h3>
      <ul className="projects">
        {projects.map((p) => (
          <li key={p.title}>
            <div>
              <h4>{p.title}</h4>
              <p className="meta">{p.context}{p.period && <><br />{p.period}</>}</p>
            </div>
            <div>
              <p>{p.description}</p>
              <p className="stack">{p.stack}</p>
            </div>
            {p.href && (
              <a href={p.href} target="_blank" rel="noopener noreferrer" aria-label={`Source code for ${p.title}`}>Source code</a>
            )}
          </li>
        ))}
      </ul>
      <p className="after-list">
        More project files are in <a href={links.drive} target="_blank" rel="noopener noreferrer">my project folder on Google Drive</a>.
      </p>
    </section>
  );
}
