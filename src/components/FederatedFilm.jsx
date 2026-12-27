import { useEffect, useRef } from 'react';
import { Player } from '@remotion/player';
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { usePaused } from '../motion';

// One round of federated learning, as a looping Remotion composition.
const SERVER = { x: 480, y: 92 };
const SITES = [{ x: 232, y: 452, name: 'Site 1' }, { x: 728, y: 452, name: 'Site 2' }];
const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' };
const glide = { ...clamp, easing: Easing.bezier(0.65, 0, 0.35, 1) };

const SHADES = [
  [0.9, 0.35, 0.6, 0.2, 0.45, 0.8, 0.25, 0.7, 0.3],
  [0.3, 0.75, 0.2, 0.7, 0.95, 0.3, 0.65, 0.3, 0.85],
];
const MERGED = SHADES[0].map((v, i) => (v + SHADES[1][i]) / 2);

function Weights({ x, y, shades, opacity = 1, size = 23 }) {
  return (
    <g opacity={opacity} transform={`translate(${x - size * 1.65} ${y - size * 1.65})`}>
      <rect x={-size * 0.45} y={-size * 0.45} width={size * 4.2} height={size * 4.2} rx="9" fill="var(--bg)" stroke="var(--accent)" strokeWidth="2" />
      {shades.map((v, i) => (
        <rect key={i} x={(i % 3) * size * 1.15} y={Math.floor(i / 3) * size * 1.15} width={size} height={size} rx="3" fill="var(--accent)" opacity={v} />
      ))}
    </g>
  );
}

// A small camera view: vehicles pass, the detector boxes them.
function Feed({ x, y, seed }) {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const learn = interpolate(frame, [0.4 * fps, 3 * fps], [0, 1], clamp);
  return (
    <g transform={`translate(${x - 210} ${y - 129}) scale(1.4)`}>
      <clipPath id={`feed-${seed}`}><rect width="300" height="184" rx="10" /></clipPath>
      <g clipPath={`url(#feed-${seed})`}>
        <rect width="300" height="184" fill="#0b2f3b" />
        <path d="M0 40h300v104H0z" fill="#1d4a58" />
        <path d="M0 92h300" stroke="#cfe6ea" strokeWidth="3" strokeDasharray="22 20" opacity="0.55" />
        {[0, 1, 2, 3].map((i) => {
          const lane = i % 2;
          const w = [46, 74, 50, 96][(i + seed) % 4];
          const turns = lane ? -1 : 1;
          const start = i * 104 + seed * 40;
          const px = ((((start + (frame / durationInFrames) * 416 * turns) % 416) + 416) % 416) - 100;
          const py = lane ? 104 : 54;
          return (
            <g key={i} transform={`translate(${px} ${py})`}>
              <rect width={w} height="26" rx="7" fill={['#e8f4f6', '#f0a06c', '#7fd8df', '#b9cdd2'][(i + seed) % 4]} />
              <rect x={w * 0.24} y="4" width={w * 0.44} height="18" rx="4" fill="#0b2f3b" opacity="0.72" />
              <rect x="-6" y="-6" width={w + 12} height="38" rx="3" fill="none" stroke="#ffd84d" strokeWidth="2.500" opacity={0.25 + 0.75 * learn} />
            </g>
          );
        })}
      </g>
    </g>
  );
}

function Site({ site, index }) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <>
      <Feed x={site.x} y={site.y} seed={index} />
      <text x={site.x - 210} y={site.y + 172} fontSize="32" fontWeight="600" fill="var(--ink)">{site.name}</text>
      <text x={site.x + 210} y={site.y + 172} fontSize="28" textAnchor="end" fill="var(--muted)">Images stay here</text>
      <rect x={site.x - 210} y={site.y + 192} width="420" height="6" rx="3" fill="var(--line)" />
      <rect x={site.x - 210} y={site.y + 192} width={interpolate(frame, [0.4 * fps, 3 * fps], [0, 420], clamp)} height="6" rx="3" fill="var(--accent)" opacity={interpolate(frame, [9.2 * fps, 9.8 * fps], [1, 0], clamp)} />
    </>
  );
}

function Travel({ site, index }) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const up = interpolate(frame, [3.2 * fps, 5 * fps], [0, 1], glide);
  const down = interpolate(frame, [6.5 * fps, 8.3 * fps], [0, 1], glide);
  const from = { x: site.x, y: site.y - 129 };
  const bend = { x: site.x, y: SERVER.y + 40 };
  const at = (t) => ({
    x: (1 - t) ** 2 * from.x + 2 * (1 - t) * t * bend.x + t * t * SERVER.x,
    y: (1 - t) ** 2 * from.y + 2 * (1 - t) * t * bend.y + t * t * SERVER.y,
  });
  const a = at(up);
  const b = at(1 - down);
  return (
    <>
      <path d={`M${from.x} ${from.y}Q${bend.x} ${bend.y} ${SERVER.x} ${SERVER.y}`} fill="none" stroke="var(--accent)" strokeWidth="2.500" strokeDasharray="3 11" strokeLinecap="round" strokeDashoffset={interpolate(frame, [0, 10 * fps], [0, 140])} opacity="0.6" />
      <Weights {...a} shades={SHADES[index]} opacity={interpolate(frame, [2.9 * fps, 3.2 * fps, 4.8 * fps, 5.1 * fps], [0, 1, 1, 0], clamp)} />
      <Weights {...b} shades={MERGED} opacity={interpolate(frame, [6.4 * fps, 6.6 * fps, 8.3 * fps, 8.9 * fps], [0, 1, 1, 0], clamp)} />
    </>
  );
}

function Caption() {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const steps = [[0, 3, 'Each site trains on its own footage'], [3.1, 5, 'Only the model weights travel'], [5.1, 6.4, 'The server averages them'], [6.5, 9.9, 'Both sites get the better model']];
  return steps.map(([a, b, text]) => (
    <text key={text} x="480" y="722" fontSize="36" fontWeight="600" textAnchor="middle" fill="var(--ink)" opacity={interpolate(frame, [a * fps, (a + 0.3) * fps, (b - 0.3) * fps, b * fps], [0, 1, 1, 0], clamp)}>{text}</text>
  ));
}

export function FederatedRound() {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill>
      <svg viewBox="0 0 960 750" width="100%" height="100%" fontFamily="inherit">
        {SITES.map((site, i) => <Travel key={site.name} site={site} index={i} />)}
        {SITES.map((site, i) => <Site key={site.name} site={site} index={i} />)}
        <circle cx={SERVER.x} cy={SERVER.y} r={interpolate(frame, [5 * fps, 6.2 * fps], [62, 104], clamp)} fill="none" stroke="var(--accent)" strokeWidth="2" opacity={interpolate(frame, [5 * fps, 5.2 * fps, 6.2 * fps], [0, 0.7, 0], clamp)} />
        <circle cx={SERVER.x} cy={SERVER.y} r="70" fill="var(--bg)" stroke="var(--accent)" strokeWidth="2.500" />
        <Weights {...SERVER} shades={MERGED} size={22} opacity={interpolate(frame, [4.9 * fps, 5.5 * fps, 9.2 * fps, 9.8 * fps], [0.14, 1, 1, 0.14], clamp)} />
        <text x={SERVER.x} y={SERVER.y + 108} fontSize="32" fontWeight="600" textAnchor="middle" fill="var(--ink)">Server</text>
        <Caption />
      </svg>
    </AbsoluteFill>
  );
}

export default function FederatedFilm() {
  const player = useRef(null);
  const box = useRef(null);
  const paused = usePaused();

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !paused) player.current?.play();
      else player.current?.pause();
    }, { threshold: 0.2 });
    observer.observe(box.current);
    return () => observer.disconnect();
  }, [paused]);

  return (
    <div ref={box}>
      <Player
        ref={player}
        component={FederatedRound}
        durationInFrames={300}
        fps={30}
        compositionWidth={960}
        compositionHeight={750}
        loop
        initiallyMuted
        clickToPlay={false}
        spaceKeyToPlayOrPause={false}
        acknowledgeRemotionLicense
        style={{ width: '100%', height: 'auto', aspectRatio: '960 / 750' }}
      />
    </div>
  );
}
