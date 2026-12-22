"use client";

import { useEffect, useState } from "react";

const CHAPTERS = [
  { id: "hero", num: "01", label: "AI Board" },
  { id: "trust", num: "02", label: "Trust" },
  { id: "solutions", num: "03", label: "Solutions" },
  { id: "why", num: "04", label: "Why Us" },
  { id: "classroom", num: "05", label: "Classroom" },
  { id: "showcase", num: "06", label: "Gallery" },
  { id: "lock-portal", num: "07", label: "Smart Lock" },
  { id: "contact", num: "08", label: "Contact" },
];

export default function ChapterRail() {
  const [active, setActive] = useState("hero");

  useEffect(() => {
    const onScroll = () => {
      const mid = window.scrollY + window.innerHeight * 0.42;
      let cur = CHAPTERS[0].id;
      for (const ch of CHAPTERS) {
        const el = document.getElementById(ch.id);
        if (el && el.offsetTop <= mid) cur = ch.id;
      }
      setActive(cur);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const jump = (id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <aside className="chapter-rail" aria-label="Chapter progress">
      {CHAPTERS.map((ch) => {
        const isOn = active === ch.id;
        return (
          <button
            key={ch.id}
            type="button"
            className={`ch-dot${isOn ? " on" : ""}`}
            aria-label={`${ch.num} ${ch.label}`}
            aria-current={isOn ? "true" : undefined}
            onClick={() => jump(ch.id)}
          >
            <span className="ch-tip">
              <b>{ch.num}</b> {ch.label}
            </span>
            <i />
          </button>
        );
      })}
    </aside>
  );
}
