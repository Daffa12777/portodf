import { lazy, Suspense } from 'react';
import { projects, links } from '../data';
import { Stack, Logo } from '../icons';
import Accordion from './Accordion';
import HmacDemo from './HmacDemo';

const FederatedFilm = lazy(() => import('./FederatedFilm'));
const base = import.meta.env.BASE_URL;

const results = [
  { label: 'All footage in one place', value: 0.97 },
  { label: 'Footage stays on site', value: 0.922, highlight: true },
];

const Code = ({ repo }) => (
  <p><a className="with-icon" href={repo} target="_blank" rel="noopener noreferrer"><Logo name="GitHub" size={18} />Source code</a></p>
);

export default function Work() {
  return (
    <section className="work" id="work">
      <div className="wrap">
        <h2 data-reveal="title">Work</h2>

        <article className="feature" id="federated">
          <div className="feature-text" data-reveal="rise">
            <h3>Vehicle detection that keeps CCTV footage private</h3>
            <p>
              Two sites train one detector together. They share what the model learned and never
              share an image. After 10 rounds it lands 4.8 points behind a model that saw all
              the footage at once.
            </p>
            <div className="results" data-reveal="bars">
              <p>Detection accuracy, mAP@0.5</p>
              {results.map((r) => (
                <div className={r.highlight ? 'bar highlight' : 'bar'} key={r.label}>
                  <span>{r.label}</span>
                  <strong>{r.value.toFixed(3)}</strong>
                  <span className="bar-track"><span style={{ width: `${r.value * 100}%` }} /></span>
                </div>
              ))}
            </div>
            <Stack items={['Python', 'YOLO', 'Flower', 'FedAvg']} />
          </div>
          <figure className="film" data-reveal="image" role="img" aria-label="Animation of one training round: each site trains on its own footage, sends model weights to a server, and gets the averaged model back">
            <Suspense fallback={null}><FederatedFilm /></Suspense>
          </figure>
        </article>
      </div>

      <article className="deep" id="hmac">
        <div className="wrap split">
          <h3 data-reveal="title">Did anyone change this message on the way?</h3>
          <div data-reveal="rise">
            <p>
              A message check built by four of us for our Data Security and Blockchain course.
              Every message carries an HMAC-SHA256 tag, a timestamp and a one-time number.
            </p>
            <p>Try to break it. The tags are real, and each bar is one byte.</p>
          </div>
        </div>
        <HmacDemo />
      </article>

      <div className="wrap">
        <article className="feature flip" id="alumisight">
          <div data-reveal="image">
            <video controls preload="none" playsInline width="832" height="464" poster={`${base}video/alumisight-poster.webp`} aria-label="AlumiSight AI competition video, in Indonesian">
              <source src={`${base}video/alumisight.mp4`} type="video/mp4" />
            </video>
          </div>
          <div className="feature-text" data-reveal="rise">
            <h3>AlumiSight AI, top&nbsp;27 at COMPFEST&nbsp;18</h3>
            <p>
              Aluminium plants upload production data and get an energy forecast, cost per ton,
              unusual spikes and a suggested next step. Built by a team of four for the AI
              Innovation Challenge at Universitas Indonesia.
            </p>
            <Stack items={['Python', 'FastAPI', 'Next.js', 'XGBoost', 'Qwen2.5']} />
            <Code repo={`${links.github}/AIC`} />
          </div>
        </article>

        <article className="feature" id="manualmechanic">
          <div className="feature-text" data-reveal="rise">
            <h3>ManualMechanic, an AI agent for maintenance teams</h3>
            <p>
              It spots trouble in hydraulic units, checks the manual and drafts a work order for a
              supervisor to approve. I led our team of two and built the machine learning. We
              placed 11th at GTNIC 2026 with a prototype that runs on simulated readings.
            </p>
            <Stack items={['scikit-learn', 'FastAPI', 'Gemini', 'NestJS', 'three.js']} />
            <Code repo={`${links.github}/GTNIC-`} />
          </div>
          <div data-reveal="image">
            <img src={`${base}work/manualmechanic.webp`} width="1195" height="743" loading="lazy" alt="ManualMechanic dashboard: a 3D factory floor with six pumps, one critical and one with a warning" />
          </div>
        </article>

        <h3 className="more-title" data-reveal="title">More projects</h3>
        <ul className="folds">
          {projects.map((p) => (
            <Accordion
              key={p.title}
              heading={p.title}
              aside={(
                <span className="fold-aside">
                  {p.stack.map((s) => <Logo key={s} name={s} size={20} />)}
                </span>
              )}
            >
              <p className="stack">{p.about}</p>
              <p>{p.description}</p>
              <Stack items={p.stack} />
              {p.href && <Code repo={p.href} />}
            </Accordion>
          ))}
        </ul>
      </div>
    </section>
  );
}
