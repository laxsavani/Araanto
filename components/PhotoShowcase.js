"use client";

import { useRef, useState } from "react";

const DEFAULT_SLIDES = [
  { title: "Aditya Birla Group & Araanto International", image: "/showcase/aditya-birla.jpg" },
  { title: "Educator & School Leadership Seminar", image: "/showcase/seminar-1.jpg" },
  { title: "Araanto Smart Classroom Branding", image: "/showcase/branding-1.jpg" },
  { title: "Hands-On Teacher Training Workshop", image: "/showcase/seminar-2.jpg" },
  { title: "Corporate & Enterprise Experience Zone", image: "/showcase/branding-2.jpg" },
];

const MACRO_TILES = [
  { title: "AI Digital Board — Live Demo", image: "/solutions/sol-1.jpg", label: "Display" },
  { title: "Interactive Smart Kiosk", image: "/solutions/sol-2.jpg", label: "Self-Service" },
  { title: "Smart Classroom Installation", image: "/showcase/branding-1.jpg", label: "Classroom" },
  { title: "Biometric Security Sensor", image: "/solutions/sol-6.jpg", label: "Smart Lock" },
];

export default function PhotoShowcase({ showcase, slides }) {
  const items =
    (showcase?.slides && showcase.slides.length > 0 ? showcase.slides : slides) ||
    DEFAULT_SLIDES;
  const eyebrow = showcase?.eyebrow || "Seminars & Branding";
  const title = showcase?.title || "Live Seminars, Workshops & Brand Installations.";

  const trackRef = useRef(null);
  const [active, setActive] = useState(0);
  const [lightbox, setLightbox] = useState(null);
  const dragState = useRef({ down: false, startX: 0, scrollLeft: 0, moved: false });

  const scrollByCard = (dir) => {
    const el = trackRef.current;
    if (!el) return;
    const step = Math.min(480, el.clientWidth * 0.72);
    el.scrollBy({ left: dir * step, behavior: "smooth" });
    setActive((cur) => (cur + dir + items.length) % items.length);
  };

  const onPointerDown = (e) => {
    const el = trackRef.current;
    if (!el) return;
    dragState.current = {
      down: true,
      startX: e.clientX,
      scrollLeft: el.scrollLeft,
      moved: false,
    };
  };

  const onPointerMove = (e) => {
    const el = trackRef.current;
    if (!el || !dragState.current.down) return;
    const dx = e.clientX - dragState.current.startX;
    if (Math.abs(dx) > 6) dragState.current.moved = true;
    el.scrollLeft = dragState.current.scrollLeft - dx * 1.25;
  };

  const onPointerUp = () => {
    dragState.current.down = false;
  };

  const openLightbox = (img) => {
    if (dragState.current.moved) return;
    setLightbox(img);
  };

  return (
    <section id="showcase" aria-label="Seminars and Branding">
      <div className="wrap">
        <div className="head" data-rv>
          <p className="eyebrow"><i></i>{eyebrow}</p>
          <h2>{title}</h2>
        </div>
      </div>

      {/* Cartier-style Staggered Horizontal Drag Gallery */}
      <div
        className="stag-gallery"
        ref={trackRef}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerLeave={onPointerUp}
      >
        {items.map((slide, i) => (
          <figure
            key={i}
            className={`stag-card v${i % 3}`}
            onClick={() => openLightbox(slide)}
          >
            <img src={slide.image} alt={slide.title || "Araanto showcase"} draggable="false" />
            <span className="stag-enlarge">ENLARGE</span>
          </figure>
        ))}
      </div>

      <div className="stag-controls">
        <button type="button" aria-label="Previous" onClick={() => scrollByCard(-1)}>&#9664;</button>
        <span className="stag-drag-hint">
          <i /> DRAG <i />
        </span>
        <button type="button" aria-label="Next" onClick={() => scrollByCard(1)}>&#9654;</button>
      </div>

      {/* 2x2 Macro Detail Grid */}
      <div className="wrap macro-wrap">
        <div className="macro-head" data-rv>
          <p className="eyebrow"><i></i>Close-Up Details</p>
        </div>
        <div className="macro-grid">
          {MACRO_TILES.map((m, i) => (
            <figure
              key={i}
              className="macro-tile"
              data-rv
              onClick={() => setLightbox(m)}
            >
              <img src={m.image} alt={m.title} />
              <figcaption>
                <span>{m.label}</span>
                <b>ENLARGE +</b>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>

      {/* Fullscreen White Lightbox */}
      {lightbox && (
        <div
          className="lb-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={lightbox.title}
          onClick={() => setLightbox(null)}
        >
          <button
            type="button"
            className="studio-close lb-close"
            onClick={() => setLightbox(null)}
          >
            CLOSE <span>×</span>
          </button>
          <figure className="lb-frame" onClick={(e) => e.stopPropagation()}>
            <img src={lightbox.image} alt={lightbox.title} />
            <figcaption>{lightbox.title}</figcaption>
          </figure>
        </div>
      )}
    </section>
  );
}
