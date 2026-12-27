import { useState } from 'react';
import { links } from '../data';

const empty = { name: '', email: '', message: '' };

export default function Contact() {
  const [form, setForm] = useState(empty);
  const [status, setStatus] = useState('idle'); // idle | sending | sent | error

  const onChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    if (status !== 'sending') setStatus('idle');
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setStatus('sending');
    try {
      const response = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          access_key: '693cfbda-9a84-463e-af5b-394bd2e0ad4d',
          from_name: form.name,
          email: form.email,
          message: form.message,
          subject: `Portfolio Contact - ${form.name}`,
        }),
      });
      const data = await response.json();
      if (!data.success) throw new Error('Not accepted');
      setForm(empty);
      setStatus('sent');
    } catch {
      setStatus('error');
    }
  };

  return (
    <footer className="contact" id="contact">
      <div className="wrap contact-grid">
        <div>
          <h2 data-reveal="title">Contact</h2>
          <p className="lead">Have an internship, a research idea, or a project that needs a model? Write to me.</p>
          <ul className="contact-links">
            <li><a href={`mailto:${links.email}`}>{links.email}</a></li>
            <li><a href={links.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</a></li>
            <li><a href={links.github} target="_blank" rel="noopener noreferrer">GitHub</a></li>
            <li><a href={links.instagram} target="_blank" rel="noopener noreferrer">Instagram</a></li>
          </ul>
        </div>
        <form onSubmit={onSubmit} data-reveal="rise">
          <label>Name<input name="name" autoComplete="name" value={form.name} onChange={onChange} required /></label>
          <label>Email<input type="email" name="email" autoComplete="email" value={form.email} onChange={onChange} required /></label>
          <label>Message<textarea name="message" rows="5" value={form.message} onChange={onChange} required /></label>
          <button type="submit" className="button" disabled={status === 'sending'}>
            {status === 'sending' ? 'Sending…' : 'Send message'}
          </button>
          <p role="status">
            {status === 'sent' && 'Message sent. I will reply by email.'}
            {status === 'error' && `The message was not sent. Try again, or email ${links.email}.`}
          </p>
        </form>
      </div>
      <p className="wrap legal">© 2026 Muhammad Daffa Fadlurrahman, Bandung, Indonesia</p>
    </footer>
  );
}
