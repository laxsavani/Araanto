"use client";

import { useEffect, useRef, useState } from "react";

const SOL_IMAGES = [
  "/solutions/sol-1.jpg",
  "/solutions/sol-2.jpg",
  "/solutions/sol-3.jpg",
  "/solutions/sol-4.jpg",
  "/solutions/sol-5.jpg",
  "/solutions/sol-6.jpg",
];

// Radial angles around the center hub (in degrees) matching the sketch spokes
const ANGLES = [-90, -30, 30, 90, 150, 210];

export default function SolutionsScroll({ solutions }) {
  const secRef = useRef(null);
  const [active, setActive] = useState(0);
  const prevRef = useRef(0);

  const items = solutions?.items || [];

  useEffect(() => {
    if (items.length === 0) return;
    let raf = 0;

    const update = () => {
      const el = secRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      const total = Math.max(1, el.offsetHeight - vh);
      const scrolled = Math.min(total, Math.max(0, -rect.top));
      const p = scrolled / total;
      const next = Math.min(items.length - 1, Math.floor(p * items.length));
      if (next !== prevRef.current) {
        prevRef.current = next;
        setActive(next);
      }
    };

    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [items.length]);

  const jumpTo = (i) => {
    const el = secRef.current;
    if (!el) return;
    const vh = window.innerHeight || 1;
    const total = Math.max(1, el.offsetHeight - vh);
    const targetY = el.offsetTop + ((i + 0.15) / Math.max(1, items.length)) * total;
    window.scrollTo({ top: targetY, behavior: "smooth" });
  };

  return (
    <section
      id="solutions"
      ref={secRef}
      aria-label="Solutions"
      style={{ height: `${Math.max(3, items.length) * 78}svh` }}
    >
      <div className="sol-stick">
        <div className="wrap sol-radial-shell">
          <div className="sol-top-center">
            <p className="eyebrow"><i></i>{solutions.eyebrow}</p>
          </div>

          <div className="sol-radial-wrap">
            {/* Left: Rounded Radial Hub */}
            <div className="sol-hub">
              <div className="sol-ring" />
              <div className="sol-center">
                <h2>{solutions.title}</h2>
              </div>

            {items.map((item, i) => {
              const deg = ANGLES[i % ANGLES.length];
              const rad = (deg * Math.PI) / 180;
              const r = 175;
              const x = Math.cos(rad) * r;
              const y = Math.sin(rad) * r;
              const isOn = active === i;
              return (
                <button
                  key={i}
                  type="button"
                  className={`sol-node${isOn ? " active" : ""}`}
                  style={{
                    transform: `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`,
                  }}
                  onClick={() => jumpTo(i)}
                  aria-label={item.title}
                >
                  <b>{String(i + 1).padStart(2, "0")}</b>
                  <span>{item.tag || item.title}</span>
                </button>
              );
            })}
          </div>

          {/* Right: Rounded Active Solution Card */}
          <div className="sol-stage-round">
            {items.map((item, i) => {
              const state =
                i === active
                  ? "is-active"
                  : i < active
                  ? "is-before"
                  : "is-after";
              const imgSrc = item.image || SOL_IMAGES[i % SOL_IMAGES.length];
              return (
                <article
                  key={i}
                  className={`sol-card-round ${state}`}
                  aria-hidden={active !== i}
                >
                  <div className="sol-media-round">
                    <img src={imgSrc} alt={item.title} />
                  </div>
                  <div className="sol-info-round">
                    <small>{item.tag || `0${i + 1}`}</small>
                    <h3>{item.title}</h3>
                    <p>{item.text}</p>
                  </div>
                </article>
              );
            })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
