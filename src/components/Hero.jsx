import { useEffect, useRef } from 'react';
import { links } from '../data';
import { useScene } from '../hooks/useScene';
import { togglePaused, usePaused } from '../motion';

const load = () => import('../three/cable').then((m) => m.createCable);
const base = import.meta.env.BASE_URL;

export default function Hero() {
  const { host, state } = useScene(load);
  const paused = usePaused();
  const film = useRef(null);

  useEffect(() => {
    if (paused) film.current?.pause();
    else film.current?.play().catch(() => {});
  }, [paused, state]);

  return (
    <section className={`hero ${state}`} id="top">
      <div className="hero-scene" ref={host} role="img" aria-label="A submarine fibre-optic cable rising from the seabed, cut open layer by layer, with light pulses in its glass fibres. Fish and a manta ray swim behind it.">
        {/* The same scene as a film, for devices that cannot draw it live. */}
        {state === 'fallback' && <video ref={film} src={`${base}video/cable.mp4`} autoPlay muted loop playsInline />}
      </div>
      <div className="wrap hero-text">
        <h1>Computer vision and machine learning that run on real systems.</h1>
        <p>
          I&apos;m Muhammad Daffa Fadlurrahman, a telecommunication engineering student and
          machine learning research assistant at Telkom University.
        </p>
        <p className="actions">
          <a className="button" href="#work">See my work</a>
          <a href={links.cv} target="_blank" rel="noopener noreferrer">View my CV</a>
        </p>
      </div>
      <div className="hero-note">
        <p className="wrap">
          <button type="button" onClick={togglePaused}>
            <svg viewBox="0 0 16 16" width="13" height="13" fill="currentColor" aria-hidden="true">
              <path d={paused ? 'M4 2l10 6-10 6z' : 'M3 2h3.500v12H3zM9.500 2H13v12H9.500z'} />
            </svg>
            {paused ? 'Play animation' : 'Pause animation'}
          </button>
          <span>A submarine fibre-optic cable, cut open.{state === 'ready' && <span className="drag"> Drag to turn it.</span>}</span>
        </p>
      </div>
    </section>
  );
}
