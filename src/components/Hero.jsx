import { links } from '../data';
import { useScene } from '../hooks/useScene';

const load = () => import('../three/cable').then((m) => m.createCable);
const noCallbacks = {};

export default function Hero({ theme }) {
  const { host, state } = useScene(load, theme, noCallbacks);

  return (
    <section className={`hero ${state}`} id="top">
      <div className="hero-scene" ref={host} role="img" aria-label="A submarine fibre-optic cable cut open layer by layer, with light pulses running through its glass fibres" />
      <div className="wrap hero-text">
        <h1>Computer vision and machine learning that run on real systems.</h1>
        <p>
          I&apos;m Muhammad Daffa Fadlurrahman, a telecommunication engineering student and
          machine learning research assistant at the CPS Laboratory, Telkom University.
        </p>
        <p className="actions">
          <a className="button" href="#work">See my work</a>
          <a href={links.cv} target="_blank" rel="noopener noreferrer">View my CV</a>
        </p>
      </div>
      <p className="hero-note wrap">Submarine fibre-optic cable, cut open. <span>Drag to turn it.</span></p>
    </section>
  );
}
