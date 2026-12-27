import { useEffect, useRef, useState } from 'react';
import { createKey, createPacket, verify } from '../hmac';
import { useScene } from '../hooks/useScene';

const load = () => import('../three/verify').then((m) => m.createVerify);

const ORIGINAL = 'Transfer Rp100000 ke Budi';
const TAMPERED = 'Transfer Rp900000 ke Budi';

const scenarios = [
  { id: 'original', label: 'Send it as is' },
  { id: 'changed', label: 'Change the amount' },
  { id: 'replay', label: 'Send it twice' },
  { id: 'late', label: 'Deliver it late' },
];

const checks = ['Tag matches', 'Under 30 seconds old', 'Not seen before'];
const reasons = [
  'Rejected. The message changed after it was signed, so the tags no longer match.',
  'Rejected. The tag is right, but the packet is 31 seconds old.',
  'Rejected. The first copy was accepted. This one repeats a nonce that was already used.',
];

export default function HmacDemo({ theme }) {
  const [active, setActive] = useState('original');
  const [packet, setPacket] = useState(null);
  const [marks, setMarks] = useState([null, null, null]);
  const [result, setResult] = useState(null);
  const key = useRef(null);
  const turn = useRef(0);

  const onStep = (step) => {
    if (step.type === 'start') { setMarks([null, null, null]); setResult(null); }
    if (step.type === 'passed') setMarks((m) => m.map((v, i) => (i === step.gate ? 'pass' : v)));
    if (step.type === 'rejected') {
      setMarks((m) => m.map((v, i) => (i === step.gate ? 'fail' : v)));
      setResult({ ok: false, text: reasons[step.gate] });
    }
    if (step.type === 'accepted') setResult({ ok: true, text: 'Accepted. The message is exactly what the sender wrote.' });
  };

  const { host, scene, state } = useScene(load, theme, { onStep });

  const send = async (id) => {
    const mine = ++turn.current;
    setActive(id);
    key.current ??= await createKey();
    const used = new Set();
    const sent = await createPacket(key.current, ORIGINAL, id === 'late' ? 31 : 0);
    const received = id === 'changed' ? { ...sent, message: TAMPERED } : sent;
    const first = await verify(key.current, received, used);
    const second = id === 'replay' ? await verify(key.current, received, used) : null;
    if (mine !== turn.current) return;

    setPacket({ message: received.message, sent: sent.tag, computed: first.expected });
    if (!scene.current) {
      // No 3D available: show the outcome directly.
      const { failedAt } = second ?? first;
      onStep({ type: 'start' });
      [0, 1, 2].slice(0, failedAt < 0 ? 3 : failedAt).forEach((gate) => onStep({ type: 'passed', gate }));
      onStep(failedAt < 0 ? { type: 'accepted' } : { type: 'rejected', gate: failedAt });
      return;
    }
    const job = { message: sent.message, received: received.message, sent: sent.tag, computed: first.expected };
    scene.current.play({
      ...job,
      failedAt: first.failedAt,
      tampered: id === 'changed',
      late: id === 'late',
      then: second && { ...job, failedAt: second.failedAt, repeat: true },
    });
  };

  const sendLatest = useRef(send);
  useEffect(() => { sendLatest.current = send; });
  useEffect(() => { if (state !== 'loading') sendLatest.current('original'); }, [state]);

  return (
    <div className="demo">
      <div className={`demo-scene ${state}`} ref={host} role="img" aria-label="A message packet travels through a glass conduit, past three scanners, from a sender to a receiver" />
      <div className="demo-panel wrap">
        <div className="choices" role="group" aria-label="What happens to the message on the way">
          {scenarios.map((s) => (
            <button key={s.id} type="button" aria-pressed={active === s.id} onClick={() => send(s.id)}>{s.label}</button>
          ))}
        </div>
        <ol className="checks">
          {checks.map((label, i) => (
            <li key={label} className={marks[i] ?? ''}>
              <span className="mark" aria-hidden="true">
                <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                  {marks[i] === 'pass' && <path d="M3 8.500l3.300 3.300L13 4.500" />}
                  {marks[i] === 'fail' && <path d="M4 4l8 8M12 4l-8 8" />}
                </svg>
              </span>
              {label}
            </li>
          ))}
        </ol>
        <dl className="readout">
          <div><dt>Message received</dt><dd>{packet?.message ?? ORIGINAL}</dd></div>
          <div><dt>Tag from the sender</dt><dd>{packet ? packet.sent.slice(0, 32) : ''}</dd></div>
          <div><dt>Tag the receiver computes</dt><dd className={packet && packet.sent !== packet.computed ? 'differs' : ''}>{packet ? packet.computed.slice(0, 32) : ''}</dd></div>
        </dl>
        <p className={`verdict ${result ? (result.ok ? 'ok' : 'bad') : ''}`} role="status">{result?.text ?? 'On its way…'}</p>
      </div>
    </div>
  );
}
