import { projects, links } from '../data';
import HmacDemo from './HmacDemo';

const base = import.meta.env.BASE_URL;
const slug = (title) => title.toLowerCase().replaceAll(' ', '-');

const results = [
  { label: 'All footage in one place', value: 0.97 },
  { label: 'Footage stays on site', value: 0.922, highlight: true },
];

export default function Work({ theme }) {
  return (
    <section className="work" id="work">
      <div className="wrap">
        <h2>Work</h2>

        <article className="feature" id="federated">
          <div className="feature-text">
            <h3>Vehicle detection that keeps CCTV footage private</h3>
            <p>
              Two sites train one YOLO26n detector together with federated learning. They share
              model weights and never share images. After 10 rounds it lands 4.8 points behind
              a model that saw everything at once.
            </p>
            <p className="stack">Flower, FedAvg, YOLO26n. IEEE-format paper in progress.</p>
          </div>
          <figure className="chart">
            <figcaption>Detection accuracy, mAP@0.5</figcaption>
            {results.map((r) => (
              <div className={r.highlight ? 'bar highlight' : 'bar'} key={r.label}>
                <span>{r.label}</span>
                <strong>{r.value.toFixed(3)}</strong>
                <span className="bar-track"><span style={{ width: `${r.value * 100}%` }} /></span>
              </div>
            ))}
            <p className="stack">Six vehicle classes, 6,591 images, 17,043 labelled vehicles. Full width is 1.</p>
          </figure>
        </article>

      </div>

      <article className="deep" id="hmac">
        <div className="wrap">
          <div className="split">
            <h3>Did anyone change this message on the way?</h3>
            <div>
              <p>
                For our Data Security and Blockchain course, four of us built a sender and a
                receiver on two Ubuntu machines. Each message carries an HMAC-SHA256 tag, a
                timestamp and a one-time number. Our seven test cases all behaved as expected.
              </p>
              <p>
                Try to break it. The tags are computed live in your browser, and each bar on the
                two machines is one byte of a tag.
              </p>
            </div>
          </div>
        </div>
        <HmacDemo theme={theme} />
        <div className="wrap">
          <p className="stack">
            Python, HMAC-SHA256, TCP sockets, tcpdump. Tagging a 100 KB message took 0.2 ms on
            our test machine. The message itself is not encrypted, only protected from changes.
          </p>
        </div>
      </article>

      <div className="wrap">
        <article className="feature flip" id="alumisight">
          <video controls preload="none" playsInline width="832" height="464" poster={`${base}video/alumisight-poster.webp`} aria-label="AlumiSight AI competition video, in Indonesian">
            <source src={`${base}video/alumisight.mp4`} type="video/mp4" />
          </video>
          <div className="feature-text">
            <h3>AlumiSight AI, top&nbsp;27 at COMPFEST&nbsp;18</h3>
            <p>
              A decision tool for aluminium plants. Upload production data and it forecasts
              energy use, estimates cost per ton, flags odd spikes and suggests what to do next.
            </p>
            <p>
              Our team of four entered it in the AI Innovation Challenge, held by Universitas
              Indonesia. This is our competition video.
            </p>
            <p className="stack">FastAPI, Next.js, XGBoost, LightGBM, fine-tuned Qwen2.5</p>
            <p><a href={`${links.github}/AIC`} target="_blank" rel="noopener noreferrer">Source code</a></p>
          </div>
        </article>

        <article className="feature" id="manualmechanic">
          <div className="feature-text">
            <h3>ManualMechanic, an AI agent for maintenance teams</h3>
            <p>
              It watches hydraulic power units, suggests what might be failing, looks it up in
              the manual and drafts a work order for a supervisor to approve.
            </p>
            <p>
              We placed 11th at GTNIC 2026 as a team of two. I led the team and built the machine
              learning. The prototype runs on simulated and stored readings.
            </p>
            <p className="stack">scikit-learn, FastAPI, Gemini, NestJS, React Three Fiber</p>
            <p><a href={`${links.github}/GTNIC-`} target="_blank" rel="noopener noreferrer">Source code</a></p>
          </div>
          <img src={`${base}work/manualmechanic.webp`} width="1195" height="743" loading="lazy" alt="ManualMechanic dashboard: a 3D factory floor with six pumps, one critical and one with a warning" />
        </article>

        <h3 className="more-title">More projects</h3>
        <ul className="projects">
          {projects.map((p) => (
            <li key={p.title} id={slug(p.title)}>
              <div>
                <h4>{p.title}</h4>
                <p className="stack">{p.about}</p>
              </div>
              <div>
                <p>{p.description}</p>
                <p className="stack">{p.stack}</p>
              </div>
              {p.href && <a href={p.href} target="_blank" rel="noopener noreferrer" aria-label={`Source code for ${p.title}`}>Source code</a>}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
