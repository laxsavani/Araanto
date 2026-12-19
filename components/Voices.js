"use client";

import { useRef, useState } from "react";

export function Testimonials({ items }) {
  const [i, setI] = useState(0);
  if (!items?.length) return null;
  const t = items[Math.min(i, items.length - 1)];
  const go = (d) => setI((x) => (x + d + items.length) % items.length);
  return (
    <figure className="quote" aria-live="polite">
      <span className="qmark" aria-hidden="true">“</span>
      <blockquote>{t.text}</blockquote>
      <figcaption><b>{t.name}</b>{t.role ? <span>{t.role}</span> : null}</figcaption>
      {items.length > 1 ? (
        <div className="qnav">
          <button type="button" onClick={() => go(-1)} aria-label="Previous testimonial">←</button>
          <span>{i + 1} / {items.length}</span>
          <button type="button" onClick={() => go(1)} aria-label="Next testimonial">→</button>
        </div>
      ) : null}
    </figure>
  );
}

function CertCard({ c }) {
  const [bad, setBad] = useState(false);
  return (
    <figure className="cert">
      <div className="certimg">
        {c.image && !bad ? <img src={c.image} alt={c.title} loading="lazy" onError={() => setBad(true)} /> : <span className="ph">{c.title}</span>}
      </div>
      <figcaption>{c.title}</figcaption>
    </figure>
  );
}

export function Certificates({ items }) {
  const ref = useRef(null);
  if (!items?.length) return null;
  const scroll = (d) => ref.current?.scrollBy({ left: d * Math.min(640, ref.current.clientWidth * 0.8), behavior: "smooth" });
  return (
    <div className="certwrap">
      <div className="certs" ref={ref} tabIndex={0} aria-label="Certificates">
        {items.map((c, k) => <CertCard c={c} key={k} />)}
      </div>
      <div className="certnav">
        <button type="button" onClick={() => scroll(-1)} aria-label="Previous certificates">←</button>
        <button type="button" onClick={() => scroll(1)} aria-label="Next certificates">→</button>
      </div>
    </div>
  );
}
