import { useState } from 'react';
import { links } from '../data';

const nav = [
  ['#work', 'Work'],
  ['#lab', 'CPS Lab'],
  ['#background', 'Background'],
  ['#contact', 'Contact'],
];

export default function Header({ theme, toggleTheme }) {
  const [open, setOpen] = useState(false);
  const next = theme === 'light' ? 'dark' : 'light';

  return (
    <header className="header">
      <div className="wrap header-row">
        <a href="#top" className="header-name">Daffa</a>
        <button
          type="button"
          className="menu-button"
          aria-expanded={open}
          aria-controls="site-nav"
          onClick={() => setOpen(!open)}
        >
          {open ? 'Close' : 'Menu'}
        </button>
        <nav id="site-nav" className={open ? 'nav open' : 'nav'} aria-label="Main">
          {nav.map(([href, label]) => (
            <a key={href} href={href} onClick={() => setOpen(false)}>{label}</a>
          ))}
          <a href={links.cv} target="_blank" rel="noopener noreferrer">CV</a>
          <button type="button" onClick={toggleTheme} aria-label={`Switch to ${next} mode`}>
            {next === 'dark' ? 'Dark' : 'Light'}
          </button>
        </nav>
      </div>
    </header>
  );
}
