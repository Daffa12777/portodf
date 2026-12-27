import { photos } from '../data';

export default function People() {
  return (
    <section className="people" id="people">
      <div className="wrap">
        <h2>People and events</h2>
        {photos.map((pair) => (
          <div className="pair" key={pair[0].file}>
            {pair.map((p) => (
              <figure key={p.file} style={{ '--ratio': p.width / p.height }}>
                <img src={`${import.meta.env.BASE_URL}photos/${p.file}`} width={p.width} height={p.height} loading="lazy" alt={p.alt} />
                <figcaption><strong>{p.title}</strong> {p.text}</figcaption>
              </figure>
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}
