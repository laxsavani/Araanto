import ThreeScene from "../components/ThreeScene";
import PageLoader from "../components/PageLoader";
import SiteHeader from "../components/SiteHeader";
import BackToTop from "../components/BackToTop";
import StudioInspector from "../components/StudioInspector";
import ChapterRail from "../components/ChapterRail";
import LockPortal from "../components/LockPortal";
import BrandBadge from "../components/BrandBadge";
import PhotoShowcase from "../components/PhotoShowcase";
import SolutionsScroll from "../components/SolutionsScroll";
import Icon from "../components/Icons";
import { Testimonials, Certificates } from "../components/Voices";
import ContactForm from "../components/ContactForm";
import { getContent } from "../lib/store";

export const revalidate = 3600; // also refreshed instantly when the admin saves

const href = (h) => h || "#";

export default async function Home() {
  const c = await getContent();
  const { brand, nav, hero, trust, solutions, why, classroom, showcase, clients, voices, contact, footer } = c;
  const brochure = hero.secondaryHref;
  const marquee = (list) => [...list, ...list, ...list, ...list];

  return (
    <>
      <PageLoader logo={brand.logo} name={brand.name} />
      <ThreeScene brand={brand.name} callouts={classroom.callouts} />

      <SiteHeader
        brand={brand}
        services={solutions.items.map((s) => s.title)}
      />

      <main id="top">
        {/* 1. Hero */}
        <section className="story" id="hero" aria-label="Introduction">
          <div className="stick"><div className="wrap">
            <div className="copy" data-in="0" data-out=".55" data-out-end=".82">
              <p className="eyebrow"><i></i>{hero.eyebrow}</p>
              <h1>{hero.title}</h1>
              <p>{hero.text}</p>
              <div className="btns">
                <a className="pill" href={href(hero.primaryHref)}>{hero.primaryLabel}</a>
                {hero.secondaryLabel ? (
                  <a className="pill ghost" href={brochure || "#contact"} {...(brochure ? { target: "_blank", rel: "noreferrer" } : {})}>{hero.secondaryLabel}</a>
                ) : null}
              </div>
              {hero.spec ? <div className="spec">{hero.spec}</div> : null}
            </div>
          </div></div>
        </section>

        {/* 2. Trust */}
        <section className="story" id="trust" aria-label="Trust">
          <div className="stick"><div className="wrap r">
            <div className="copy" data-in-start=".06" data-in=".20" data-out=".74" data-out-end=".92">
              <p className="eyebrow"><i></i>{trust.eyebrow}</p>
              <h2>{trust.title}</h2>
              <p>{trust.text}</p>
              <dl className="stats">
                {trust.stats.map((s, i) => (
                  <div className="stat" key={i}><dt>{s.label}</dt><dd>{s.value}</dd></div>
                ))}
              </dl>
            </div>
          </div></div>
        </section>

        {/* 3. Solutions (1-by-1 scroll-stepped showcase) */}
        <SolutionsScroll solutions={solutions} />

        {/* 4. Why */}
        <section className="story" id="why" aria-label="Why Araanto">
          <div className="stick"><div className="wrap">
            <div className="copy" data-in-start=".06" data-in=".20" data-out=".74" data-out-end=".92">
              <p className="eyebrow"><i></i>{why.eyebrow}</p>
              <h2>{why.title}</h2>
              <p>{why.text}</p>
              <ul className="points">
                {why.points.map((p, i) => (
                  <li key={i}>
                    <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="#f8de7e" /><path d="M7 12.5l3.2 3.2L17 9" fill="none" stroke="#144272" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
                    <div><b>{p.title}</b><span>{p.text}</span></div>
                  </li>
                ))}
              </ul>
            </div>
          </div></div>
        </section>

        {/* 5. Interactive panel in the room */}
        <section className="story" id="classroom" aria-label="Interactive panel">
          <div className="stick">
            <div className="cl-head" data-in-start=".06" data-in=".20" data-out=".34" data-out-end=".48">
              <h2>{classroom.title}</h2>
              <p>{classroom.text}</p>
            </div>
            {classroom.callouts.slice(0, 2).map((k, i) => (
              <div className={"cl-call " + (i === 0 ? "l" : "r")} data-in-start={i === 0 ? ".54" : ".62"} data-in={i === 0 ? ".70" : ".78"} key={i}>
                <b>{k.value}</b><span>{k.text}</span>
              </div>
            ))}
          </div>
        </section>

        {/* 5b. Seminars & Branding automatic photo showcase */}
        <PhotoShowcase showcase={showcase} />

        {/* 5c. Cartier-style Dark Navy Portal to Chapter 2 (Smart Lock) */}
        <LockPortal />

        {/* 6. Clients, partners, group */}
        <section id="clients" aria-label="Clients and partners">
          <div className="wrap">
            <div className="head" data-rv>
              <h2>{clients.title}</h2>
              <p>{clients.text}</p>
            </div>
          </div>
          <div className="marq" aria-label="Clients">
            <div className="track">
              {marquee(clients.clients).map((n, i) => (
                <span className="logo-chip big" key={i}>
                  <BrandBadge name={n} />
                  <span>{n}</span>
                </span>
              ))}
            </div>
          </div>
          <div className="wrap"><h3 className="sub" data-rv>{clients.partnersTitle}</h3></div>
          <div className="marq rev" aria-label="Partners">
            <div className="track">
              {marquee(clients.partners).map((n, i) => (
                <span className="logo-chip" key={i}>
                  <BrandBadge name={n} />
                  <span>{n}</span>
                </span>
              ))}
            </div>
          </div>
          <div className="wrap">
            <h3 className="sub" data-rv>{clients.groupTitle}</h3>
            <div className="group">
              {clients.group.map((g, i) => (
                <article className="gcard" data-rv key={i}><b>{g.name}</b><span>{g.text}</span></article>
              ))}
            </div>
          </div>
        </section>

        {/* 7. Testimonials and certificates */}
        <section id="voices" aria-label="Testimonials and certificates">
          <div className="wrap">
            <h2 data-rv>{voices.testimonialsTitle}</h2>
            <Testimonials items={voices.testimonials} />
            <h2 className="certh" data-rv>{voices.certTitle}</h2>
          </div>
          <Certificates items={voices.certificates} />
        </section>

        {/* 8. FAQ and contact */}
        <section id="contact" aria-label="FAQ and contact">
          <div className="wrap">
            <div className="head" data-rv>
              <p className="eyebrow"><i></i>{contact.eyebrow}</p>
              <h2>{contact.title}</h2>
              <p>{contact.text}</p>
            </div>
            <div className="cgrid">
              <div className="faq" data-rv>
                <h3>{contact.faqTitle}</h3>
                {contact.faqs.map((f, i) => (
                  <details key={i}><summary>{f.q}</summary><p>{f.a}</p></details>
                ))}
              </div>
              <div className="reach" data-rv>
                <ContactForm />
                <div className="direct">
                  {contact.phones.map((p, i) => <a key={i} href={"tel:" + p}>{p}</a>)}
                  {contact.email ? <a href={"mailto:" + contact.email}>{contact.email}</a> : null}
                </div>
              </div>
            </div>
            <div className="offices">
              {contact.offices.map((o, i) => (
                <article key={i} data-rv>
                  <h4>{o.city}{o.tag ? <em>{o.tag}</em> : null}</h4>
                  <p>{o.address}</p>
                </article>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer>
        <div className="wrap">
          <div className="foot-logo">
            <img src={brand.logo} alt={brand.name + " " + brand.suffix} width="334" height="208" />
          </div>
          <p className="tag">{footer.lead}</p>
          <div className="fcols">
            <div><h5>Services</h5><ul>{footer.services.map((s, i) => <li key={i}>{s}</li>)}</ul></div>
            <div><h5>Platform</h5><ul>{footer.platform.map((l, i) => <li key={i}><a href={href(l.href)}>{l.label}</a></li>)}</ul></div>
            <div><h5>Social media</h5><ul>{footer.social.map((l, i) => <li key={i}><a href={href(l.href)} target="_blank" rel="noreferrer">{l.label}</a></li>)}</ul></div>
          </div>
          <small>{footer.copyright}</small>
          <small>{footer.credit}</small>
        </div>
      </footer>
      <BackToTop />
      <ChapterRail />
      <StudioInspector />
    </>
  );
}
