import { useId, useState } from 'react';

export default function Accordion({ heading, aside, children, startOpen = false }) {
  const [open, setOpen] = useState(startOpen);
  const id = useId();
  return (
    <li className={open ? 'fold open' : 'fold'} data-reveal="row">
      <h4>
        <button type="button" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}>
          <span className="fold-title">{heading}</span>
          {aside}
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" aria-hidden="true">
            <path d="M5 12h14" /><path className="fold-bar" d="M12 5v14" />
          </svg>
        </button>
      </h4>
      <div className="fold-body" id={id} inert={!open}><div>{children}</div></div>
    </li>
  );
}
