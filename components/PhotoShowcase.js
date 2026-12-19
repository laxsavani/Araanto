"use client";

import { useEffect, useState } from "react";

const DEFAULT_SLIDES = [
  {
    title: "Aditya Birla Group & Araanto International",
    image: "/showcase/aditya-birla.jpg",
  },
  {
    title: "Educator & School Leadership Seminar",
    image: "/showcase/seminar-1.jpg",
  },
  {
    title: "Araanto Smart Classroom Branding",
    image: "/showcase/branding-1.jpg",
  },
  {
    title: "Hands-On Teacher Training Workshop",
    image: "/showcase/seminar-2.jpg",
  },
  {
    title: "Corporate & Enterprise Experience Zone",
    image: "/showcase/branding-2.jpg",
  },
];

export default function PhotoShowcase({ showcase, slides }) {
  const items =
    (showcase?.slides && showcase.slides.length > 0 ? showcase.slides : slides) ||
    DEFAULT_SLIDES;
  const eyebrow = showcase?.eyebrow || "Seminars & Branding";
  const title = showcase?.title || "Live Seminars, Workshops & Brand Installations.";
  const [idx, setIdx] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused || items.length <= 1) return;
    const timer = setInterval(() => {
      setIdx((cur) => (cur + 1) % items.length);
    }, 3600);
    return () => clearInterval(timer);
  }, [paused, items.length]);

  const prev = () => setIdx((cur) => (cur - 1 + items.length) % items.length);
  const next = () => setIdx((cur) => (cur + 1) % items.length);

  return (
    <section id="showcase" aria-label="Seminars and Branding">
      <div className="wrap">
        <div className="head" data-rv>
          <p className="eyebrow"><i></i>{eyebrow}</p>
          <h2>{title}</h2>
        </div>

        <div
          className="showcase-frame"
          data-rv
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
        >
          <div
            className="showcase-track"
            style={{ transform: `translate3d(-${idx * 100}%, 0, 0)` }}
          >
            {items.map((slide, i) => (
              <div className="showcase-slide" key={i}>
                <div className="showcase-media">
                  <img src={slide.image} alt={slide.title || "Araanto showcase"} />
                </div>
              </div>
            ))}
          </div>

          <button
            type="button"
            className="showcase-arrow prev"
            aria-label="Previous photo"
            onClick={prev}
          >
            &#9664;
          </button>
          <button
            type="button"
            className="showcase-arrow next"
            aria-label="Next photo"
            onClick={next}
          >
            &#9654;
          </button>

          <div className="showcase-dots" role="tablist" aria-label="Choose photo">
            {items.map((_, i) => (
              <button
                key={i}
                type="button"
                role="tab"
                aria-selected={idx === i}
                aria-label={`Slide ${i + 1}`}
                className={idx === i ? "active" : ""}
                onClick={() => setIdx(i)}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
