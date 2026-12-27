import { organizations, education, certificates, skills } from '../data';

function List({ title, items }) {
  return (
    <div className="block">
      <h3>{title}</h3>
      <ul className="entries">
        {items.map(({ name, detail, period }) => (
          <li key={name}>
            <span><strong>{name}</strong><br />{detail}</span>
            <span className="period">{period}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function Background() {
  return (
    <section className="section wrap" id="background">
      <h2>Background</h2>
      <div className="columns">
        <div>
          <List title="Education" items={education.map((e) => ({ name: e.school, ...e }))} />
          <List title="Certificates" items={certificates.map((c) => ({ ...c, detail: c.issuer }))} />
        </div>
        <List title="Organizations and committees" items={organizations.map((o) => ({ name: o.role, detail: o.org, period: o.period }))} />
      </div>
      <h3>Tools I use</h3>
      <dl className="skills">
        {skills.map((s) => (
          <div key={s.group}>
            <dt>{s.group}</dt>
            <dd>{s.items}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
