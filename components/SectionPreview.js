"use client";

export default function SectionPreview({ tab, data }) {
  const sec = data?.[tab] || {};

  return (
    <aside className="adm-preview" aria-label="Live section preview">
      <div className="pv-bar">
        <span className="pv-dot" />
        <b>Live Preview</b>
        <small>{tab}</small>
      </div>

      <div className="pv-body">
        {tab === "brand" && (
          <div className="pv-card">
            {sec.logo && <img src={sec.logo} alt={sec.name} className="pv-logo" />}
            <h3>{sec.name} <small>{sec.suffix}</small></h3>
            <p>{sec.tagline}</p>
          </div>
        )}

        {tab === "nav" && (
          <div className="pv-nav">
            {(Array.isArray(sec) ? sec : []).map((n, i) => (
              <span key={i} className="pv-pill">{n.label || "Link"}</span>
            ))}
          </div>
        )}

        {tab === "hero" && (
          <div className="pv-card pv-sky">
            <span className="pv-eyebrow">{sec.eyebrow}</span>
            <h3>{sec.title}</h3>
            <p>{sec.text}</p>
            <div className="pv-btns">
              {sec.primaryLabel && <span className="pv-btn">{sec.primaryLabel}</span>}
              {sec.secondaryLabel && <span className="pv-btn ghost">{sec.secondaryLabel}</span>}
            </div>
            {sec.spec && <small className="pv-spec">{sec.spec}</small>}
          </div>
        )}

        {tab === "trust" && (
          <div className="pv-card pv-sky">
            <span className="pv-eyebrow">{sec.eyebrow}</span>
            <h3>{sec.title}</h3>
            <p>{sec.text}</p>
            <div className="pv-stats">
              {(sec.stats || []).map((s, i) => (
                <div key={i} className="pv-stat">
                  <b>{s.value}</b>
                  <span>{s.label}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === "solutions" && (
          <div className="pv-card">
            <span className="pv-eyebrow">{sec.eyebrow}</span>
            <h3>{sec.title}</h3>
            <div className="pv-list">
              {(sec.items || []).map((it, i) => (
                <div key={i} className="pv-sol">
                  {it.image && <img src={it.image} alt={it.title} />}
                  <div>
                    <small>{it.tag}</small>
                    <strong>{it.title}</strong>
                    <p>{it.text}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === "why" && (
          <div className="pv-card pv-sky">
            <span className="pv-eyebrow">{sec.eyebrow}</span>
            <h3>{sec.title}</h3>
            <p>{sec.text}</p>
            <div className="pv-stats">
              {(sec.points || []).map((p, i) => (
                <div key={i} className="pv-stat">
                  <b>{p.title}</b>
                  <span>{p.text}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === "classroom" && (
          <div className="pv-card pv-sky">
            <h3>{sec.title}</h3>
            <p>{sec.text}</p>
            <div className="pv-stats">
              {(sec.callouts || []).map((c, i) => (
                <div key={i} className="pv-stat">
                  <b>{c.value}</b>
                  <span>{c.text}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === "showcase" && (
          <div className="pv-card">
            <span className="pv-eyebrow">{sec.eyebrow}</span>
            <h3>{sec.title}</h3>
            <div className="pv-slides">
              {(sec.slides || []).map((s, i) => (
                <div key={i} className="pv-slide">
                  {s.image && <img src={s.image} alt={s.title} />}
                  <span>{s.title}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === "clients" && (
          <div className="pv-card">
            <h3>{sec.title}</h3>
            <p>{sec.text}</p>
            <div className="pv-nav">
              {(sec.clients || []).map((c, i) => <span key={i} className="pv-pill">{c}</span>)}
            </div>
            <h4 style={{ margin: "12px 0 6px" }}>{sec.partnersTitle}</h4>
            <div className="pv-nav">
              {(sec.partners || []).map((p, i) => <span key={i} className="pv-pill">{p}</span>)}
            </div>
            <h4 style={{ margin: "12px 0 6px" }}>{sec.groupTitle}</h4>
            <div className="pv-stats">
              {(sec.group || []).map((g, i) => (
                <div key={i} className="pv-stat">
                  <b>{g.name}</b>
                  <span>{g.text}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === "voices" && (
          <div className="pv-card pv-navy">
            <h3>{sec.testimonialsTitle}</h3>
            {(sec.testimonials || []).slice(0, 2).map((t, i) => (
              <blockquote key={i} className="pv-quote">
                &ldquo;{t.quote}&rdquo;
                <footer>— {t.name} ({t.role})</footer>
              </blockquote>
            ))}
            <h4 style={{ margin: "12px 0 6px", color: "#f8de7e" }}>{sec.certTitle}</h4>
            <div className="pv-slides">
              {(sec.certificates || []).slice(0, 4).map((c, i) => (
                <div key={i} className="pv-slide" style={{ background: "rgba(255,255,255,.1)", borderColor: "rgba(255,255,255,.2)" }}>
                  {c.image && <img src={c.image} alt={c.title} />}
                  <span style={{ color: "#fff" }}>{c.title}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === "contact" && (
          <div className="pv-card">
            <span className="pv-eyebrow">{sec.eyebrow}</span>
            <h3>{sec.title}</h3>
            <p>{sec.text}</p>
            <p><b>Email:</b> {sec.email}</p>
            <p><b>Phones:</b> {(sec.phones || []).join(" · ")}</p>
            <div className="pv-stats">
              {(sec.offices || []).map((o, i) => (
                <div key={i} className="pv-stat">
                  <b>{o.city}</b>
                  <span>{o.address}</span>
                </div>
              ))}
            </div>
            {sec.faqTitle && <h4 style={{ margin: "12px 0 6px" }}>{sec.faqTitle} ({(sec.faqs || []).length})</h4>}
            {(sec.faqs || []).slice(0, 3).map((f, i) => (
              <div key={i} className="pv-faq">
                <b>{f.q}</b>
                <span>{f.a}</span>
              </div>
            ))}
          </div>
        )}

        {tab === "footer" && (
          <div className="pv-card pv-navy">
            <h3>{data?.brand?.name} <small>{data?.brand?.suffix}</small></h3>
            <p>{sec.lead}</p>
            <div className="pv-nav" style={{ marginTop: 6 }}>
              {(sec.services || []).slice(0, 5).map((s, i) => (
                <span key={i} className="pv-pill" style={{ background: "rgba(255,255,255,.14)", color: "#fff" }}>{s}</span>
              ))}
            </div>
            <small style={{ marginTop: 8, opacity: .8 }}>{sec.copyright}</small>
            {sec.credit && <small style={{ opacity: .65 }}>{sec.credit}</small>}
          </div>
        )}
      </div>
    </aside>
  );
}
