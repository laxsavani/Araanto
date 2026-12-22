"use client";

import { useEffect, useRef, useState } from "react";

export default function SiteHeader({ brand, services = [] }) {
  const [open, setOpen] = useState(false);
  const [mobOpen, setMobOpen] = useState(false);
  const dropRef = useRef(null);

  useEffect(() => {
    const onDocClick = (e) => {
      if (dropRef.current && !dropRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("click", onDocClick);
    return () => document.removeEventListener("click", onDocClick);
  }, []);

  const serviceList =
    services.length > 0
      ? services
      : [
          "Interactive Display Panels",
          "Interactive Kiosks",
          "Wi-Fi Solution Systems",
          "Auto Bell System",
          "Computer Lab Solutions",
          "Biometric System",
        ];

  const tickerItems = [
    {
      icon: (
        <span className="ticker-badge logo-badge">
          <img src={brand.logo} alt="" width="24" height="15" />
        </span>
      ),
      text: "15+ Years of Smart Tech Excellence",
    },
    {
      icon: (
        <svg className="ticker-svg" viewBox="0 0 20 20" aria-hidden="true">
          <rect x="1.5" y="3" width="17" height="11.5" rx="2.5" fill="#1e3a8a" stroke="#60a5fa" strokeWidth="1.4" />
          <path d="M5 10l3-2.5 2.5 2 3.5-3.5" fill="none" stroke="#93c5fd" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M7.5 17h5" stroke="#60a5fa" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      ),
      text: "TouchPanel Pro — Interactive Displays",
    },
    {
      icon: (
        <svg className="ticker-svg" viewBox="0 0 20 20" aria-hidden="true">
          <rect x="2" y="2" width="16" height="16" rx="4.5" fill="#4f46e5" />
          <rect x="5" y="5" width="4" height="4" rx="1" fill="#c7d2fe" />
          <rect x="11" y="5" width="4" height="4" rx="1" fill="#e0e7ff" />
          <rect x="5" y="11" width="4" height="4" rx="1" fill="#e0e7ff" />
          <rect x="11" y="11" width="4" height="4" rx="1" fill="#c7d2fe" />
        </svg>
      ),
      text: "120+ Smart Technology Products",
    },
    {
      icon: (
        <svg className="ticker-svg" viewBox="0 0 20 20" aria-hidden="true">
          <path d="M10 1.8l6.8 2.6v4.8c0 4.3-2.9 7.6-6.8 9-3.9-1.4-6.8-4.7-6.8-9V4.4L10 1.8z" fill="#10b981" />
          <path d="M7 10.2l2.1 2.1 4-4.2" fill="none" stroke="#06281e" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      ),
      text: "4.5L+ Happy Clients Across India",
    },
    {
      icon: (
        <svg className="ticker-svg" viewBox="0 0 20 20" aria-hidden="true">
          <circle cx="10" cy="10" r="9" fill="#2a1f2d" />
          <path d="M10 5.5L6 13h8L10 5.5z" fill="none" stroke="#fb923c" strokeWidth="1.4" strokeLinejoin="round" />
          <circle cx="10" cy="5.5" r="1.8" fill="#fbbf24" />
          <circle cx="6" cy="13" r="1.8" fill="#f97316" />
          <circle cx="14" cy="13" r="1.8" fill="#ef4444" />
        </svg>
      ),
      text: "90+ Global Tech Partners",
    },
    {
      icon: (
        <svg className="ticker-svg flag" viewBox="0 0 24 16" aria-hidden="true">
          <rect width="24" height="5.33" fill="#FF9933" />
          <rect y="5.33" width="24" height="5.34" fill="#FFFFFF" />
          <rect y="10.67" width="24" height="5.33" fill="#138808" />
          <circle cx="12" cy="8" r="2" fill="none" stroke="#000080" strokeWidth="0.9" />
          <circle cx="12" cy="8" r="0.5" fill="#000080" />
        </svg>
      ),
      text: "425+ Cities Delivered Across India",
    },
  ];

  return (
    <>
      <div className="top-ticker" aria-label="Highlights">
        <div className="ticker-track">
          {[...tickerItems, ...tickerItems].map((item, i) => (
            <span className="ticker-item" key={i}>
              {item.icon}
              <span>{item.text}</span>
              <b className="ticker-dot" aria-hidden="true">•</b>
            </span>
          ))}
        </div>
      </div>

      <header className="top">
      <div className="wrap">
        <a className="brand" href="#top" aria-label={brand.name + " home"}>
          <span className="logo">
            <img
              src={brand.logo}
              alt={brand.name + " " + brand.suffix}
              width="334"
              height="208"
            />
          </span>
        </a>

        <nav aria-label="Sections">
          <a href="#trust">Company</a>

          <div
            className={`nav-drop${open ? " open" : ""}`}
            ref={dropRef}
            onMouseEnter={() => setOpen(true)}
            onMouseLeave={() => setOpen(false)}
          >
            <button
              type="button"
              className="nav-drop-btn"
              aria-expanded={open}
              onClick={() => setOpen((v) => !v)}
            >
              Our Services
              <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
                <path
                  d="M4 6l4 4 4-4"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
            <div className="nav-drop-menu" role="menu">
              {serviceList.map((label, i) => (
                <a
                  key={i}
                  href="#solutions"
                  role="menuitem"
                  onClick={() => setOpen(false)}
                >
                  {label}
                </a>
              ))}
            </div>
          </div>

          <a className="nav-hl" href="/shop?category=Interactive+Panel">
            Interactive Panel
          </a>
          <a className="nav-hl alt" href="/shop?category=Smart+Lock">
            Smart Lock
          </a>
          <a href="/showroom">3D Showroom</a>
          <a href="#contact">Contact Us</a>
        </nav>

        <div className="top-right-btns">
          <a className="pill explore-btn" href="#solutions">
            Explore Solutions
          </a>
          <button
            type="button"
            className="mob-menu-btn"
            aria-label="Toggle menu"
            aria-expanded={mobOpen}
            onClick={() => setMobOpen((v) => !v)}
          >
            {mobOpen ? "✕" : "☰"}
          </button>
        </div>
      </div>

      {mobOpen && (
        <div className="mob-drawer" role="dialog" aria-label="Mobile navigation">
          <a href="#trust" onClick={() => setMobOpen(false)}>Company</a>
          <a href="#solutions" onClick={() => setMobOpen(false)}>Our Services</a>
          <a className="nav-hl" href="/shop?category=Interactive+Panel" onClick={() => setMobOpen(false)}>Interactive Panel</a>
          <a className="nav-hl alt" href="/shop?category=Smart+Lock" onClick={() => setMobOpen(false)}>Smart Lock</a>
          <a href="#contact" onClick={() => setMobOpen(false)}>Contact Us</a>
          <a href="/login" onClick={() => setMobOpen(false)}>Login / Register</a>
        </div>
      )}
    </header>
    </>
  );
}
