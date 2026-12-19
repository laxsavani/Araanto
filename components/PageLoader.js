"use client";

import { useEffect, useState } from "react";

export default function PageLoader({ logo = "/araanto-logo.png", name = "Araanto" }) {
  const [pct, setPct] = useState(0);
  const [phase, setPhase] = useState("loading"); // loading | leaving | done

  useEffect(() => {
    const reduce =
      typeof window !== "undefined" &&
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (reduce) {
      setPhase("done");
      return;
    }

    document.documentElement.classList.add("is-loading");

    let alive = true;
    let raf = 0;
    const start = performance.now();
    const duration = 1150;

    function tick(now) {
      if (!alive) return;
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setPct(Math.round(eased * 100));
      if (t < 1) {
        raf = requestAnimationFrame(tick);
      } else {
        setTimeout(() => {
          if (!alive) return;
          setPhase("leaving");
          document.documentElement.classList.remove("is-loading");
          document.documentElement.classList.add("is-loaded");
          setTimeout(() => {
            if (alive) {
              document.documentElement.classList.remove("is-loaded");
              setPhase("done");
            }
          }, 1250);
        }, 160);
      }
    }

    raf = requestAnimationFrame(tick);

    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      document.documentElement.classList.remove("is-loading");
      document.documentElement.classList.remove("is-loaded");
    };
  }, []);

  if (phase === "done") return null;

  return (
    <div
      className={`page-loader${phase === "leaving" ? " leaving" : ""}`}
      aria-hidden="true"
    >
      <div className="loader-wave tl" />
      <div className="loader-wave br" />

      <div className="loader-inner">
        <div className="loader-stage">
          <div className="loader-orbit" />
          <div className="loader-orbit inner" />

          {/* 4 floating 3D app tiles */}
          <div className="l-tile t1">
            <svg viewBox="0 0 24 24"><path d="M2 6.5A2.5 2.5 0 0 1 4.5 4H11v16H4.5A2.5 2.5 0 0 1 2 17.5v-11zm11-2.5h6.5A2.5 2.5 0 0 1 22 6.5v11a2.5 2.5 0 0 1-2.5 2.5H13V4z" fill="#fff"/></svg>
          </div>
          <div className="l-tile t2">
            <svg viewBox="0 0 24 24"><path d="M4 19h16v2H4v-2zm2-4h3v3H6v-3zm5-4h3v7h-3v-7zm5-5h3v12h-3V6zM5 12l5-4 3 2 5-5" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
          </div>
          <div className="l-tile t3">
            <svg viewBox="0 0 24 24"><path d="M12 3L2 8.5l10 5.5 10-5.5L12 3zm-6 8.2V16c0 2 2.7 3.5 6 3.5s6-1.5 6-3.5v-4.8l-6 3.3-6-3.3z" fill="#fff"/></svg>
          </div>
          <div className="l-tile t4">
            <svg viewBox="0 0 24 24"><path d="M16 11a3 3 0 1 0-3-3 3 3 0 0 0 3 3zm-8 0a3 3 0 1 0-3-3 3 3 0 0 0 3 3zm0 2c-2.7 0-6 1.3-6 4v2h12v-2c0-2.7-3.3-4-6-4zm8 0c-.8 0-1.6.1-2.3.4 1.4.9 2.3 2.1 2.3 3.6v2h6v-2c0-2.7-3.3-4-6-4z" fill="#fff"/></svg>
          </div>

          <span className="l-dot d1" />
          <span className="l-dot d2" />
          <span className="l-dot d3" />
          <span className="l-dot d4" />

          <div className="loader-board">
            <div className="loader-screen">
              <img src={logo} alt={name} width="334" height="208" />
            </div>
          </div>
          <div className="loader-shadow" />
        </div>

        <div className="loader-bar">
          <span style={{ width: `${pct}%` }} />
        </div>
        <div className="loader-pct">{pct}%</div>
        <div className="loader-tag-row">
          <i />
          <span>SMARTER DISPLAYS &bull; BRIGHTER EDUCATION</span>
          <i />
        </div>
      </div>
    </div>
  );
}
