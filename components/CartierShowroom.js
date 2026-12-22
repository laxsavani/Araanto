"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import StudioInspector from "./StudioInspector";
import FullscreenMenu from "./FullscreenMenu";
import InteractiveBuyStage from "./InteractiveBuyStage";
import LuxuryCursor from "./LuxuryCursor";
import { addToCart, getCart } from "../lib/cart";

const BOARD_SIZES = [
  { id: "ip-65", label: '65"', sub: "4K · Classroom", price: 89999, compare: 109999 },
  { id: "ip-75", label: '75"', sub: "4K · Hall", price: 124999, compare: 149999 },
  { id: "ip-86", label: '86"', sub: "4K · Auditorium", price: 169999, compare: 199999 },
];

const LOCK_MODELS = [
  { id: "sl-bio", label: "Biometric Pro", sub: "Fingerprint · PIN", price: 14999, compare: 18999 },
  { id: "sl-bell", label: "Video Bell Lock", sub: "HD Cam · Intercom", price: 11499, compare: 14500 },
];

const BOARD_HOTSPOTS = [
  {
    id: 0,
    x: "50%",
    y: "45%",
    tag: "01",
    title: "4K Anti-Glare Optical Glass",
    desc: "4mm toughened matte glass with zero-parallax 20-point IR touch and palm-erase — razor sharp in sunlit Indian classrooms.",
  },
  {
    id: 1,
    x: "31%",
    y: "82.8%",
    tag: "02",
    title: "Dual 15W Acoustic Array",
    desc: "Front-firing micro-perforated speakers built directly into the anodized navy aluminum lower bezel.",
  },
  {
    id: 2,
    x: "53.5%",
    y: "82.6%",
    tag: "03",
    title: "Dual Magnetic Stylus Tray",
    desc: "Weighted precision pens with instant dual-color ink recognition (Araanto red & cobalt blue tips).",
  },
];

const MACRO_SPECS = [
  {
    id: 0,
    x: "24.5%",
    y: "56%",
    label: "Acoustic Grille",
    value: "Micro-Perforated Stereo 30W",
    note: "CNC-drilled directly through the chamfered navy aluminum frame for undistorted room-filling voice.",
  },
  {
    id: 1,
    x: "37%",
    y: "62%",
    label: "USB-C One-Cable",
    value: "65W PD · Touch · 4K Video",
    note: "Connect any laptop with a single cable for display mirroring, charging, and reverse touch control.",
  },
  {
    id: 2,
    x: "46.8%",
    y: "65.5%",
    label: "Front HDMI 2.0",
    value: "4K @ 60Hz Low-Latency",
    note: "Effortless plug-and-play switching for guest presenters, document cameras, and studio rigs.",
  },
  {
    id: 3,
    x: "54.4%",
    y: "68.5%",
    label: "Machined Chassis",
    value: "Anodized Navy & Brushed Silver",
    note: "Diamond-cut 45° chamfered corner edge with ambient blue telemetry LED and 3-year warranty.",
  },
];

const SHOWROOM_FAQS = [
  {
    q: "What sizes are available for Araanto AI Digital Boards?",
    a: 'We offer 65", 75", and 86" 4K UHD anti-glare interactive panels running Android 15 with 8GB RAM, 128GB storage, built-in Ask AI tools, and a precision-machined metallic body.',
  },
  {
    q: "How does the Araanto Biometric Smart Lock secure a door?",
    a: "It unlocks in 0.3 seconds via semiconductor fingerprint, anti-peep touch PIN, RFID/NFC card, or mechanical emergency key — secured by a heavy-duty 3-bolt stainless steel mortise.",
  },
  {
    q: "Do you provide installation & training across India?",
    a: "Yes — we deliver, mount, and commission across 425+ cities with hands-on teacher/staff training and responsive 3-year on-site warranty support.",
  },
  {
    q: "Can schools & offices inspect the hardware before ordering?",
    a: "Yes! Switch the configurator above to Live 360° 3D, open the fullscreen Studio Inspector, test the Smart Lock unlock demo live, or email sales@araanto.com for an on-site visit.",
  },
];

const SCENE_NAV = [
  { id: "cin-hero", num: "00", label: "Gallery" },
  { id: "cin-board", num: "01", label: "AI Board" },
  { id: "cin-macro", num: "02", label: "Craft" },
  { id: "cin-space", num: "03", label: "Spaces" },
  { id: "cin-portal", num: "04", label: "Smart Lock" },
  { id: "cin-buy", num: "05", label: "Configure" },
  { id: "cin-faq", num: "06", label: "FAQ" },
];

export default function CartierShowroom() {
  const pageRef = useRef(null);
  const heroRef = useRef(null);
  const boardRef = useRef(null);
  const spaceRef = useRef(null);
  const portalRef = useRef(null);
  const lockTimerRef = useRef(null);

  const [menuOpen, setMenuOpen] = useState(false);
  const [cartCount, setCartCount] = useState(0);
  const [activeScene, setActiveScene] = useState("cin-hero");
  const [isDarkHeader, setIsDarkHeader] = useState(false);

  const [boardPin, setBoardPin] = useState(0);
  const [macroPin, setMacroPin] = useState(0);

  const [buyMode, setBuyMode] = useState("board"); // board | lock
  const [stageView, setStageView] = useState("render"); // render | 3d
  const [sizeIdx, setSizeIdx] = useState(1);
  const [lockModelIdx, setLockModelIdx] = useState(0);
  const [lockState, setLockState] = useState("idle");
  const [pinInput, setPinInput] = useState("");
  const [addedMsg, setAddedMsg] = useState("");
  const [faqOpen, setFaqOpen] = useState(0);

  const [istTime, setIstTime] = useState("12:00:00 PM");
  const [istDate, setIstDate] = useState("India Standard Time");

  const [tiltBoard, setTiltBoard] = useState({ rx: 0, ry: 0 });
  const [tiltBuy, setTiltBuy] = useState({ rx: 0, ry: 0 });

  useEffect(() => {
    const syncCart = () => setCartCount(getCart().reduce((s, i) => s + i.quantity, 0));
    syncCart();
    window.addEventListener("araanto-cart", syncCart);
    return () => {
      window.removeEventListener("araanto-cart", syncCart);
      clearTimeout(lockTimerRef.current);
    };
  }, []);

  // Live ticking Asia/Kolkata clock (konk.mkv style)
  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      setIstTime(
        new Intl.DateTimeFormat("en-IN", {
          timeZone: "Asia/Kolkata",
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: true,
        })
          .format(now)
          .toUpperCase()
      );
      setIstDate(
        new Intl.DateTimeFormat("en-IN", {
          timeZone: "Asia/Kolkata",
          weekday: "long",
          day: "2-digit",
          month: "long",
          year: "numeric",
        }).format(now)
      );
    };
    updateClock();
    const id = setInterval(updateClock, 1000);
    return () => clearInterval(id);
  }, []);

  // Scroll-reveal observer for editorial typography & cards
  useEffect(() => {
    const root = pageRef.current;
    if (!root) return;
    const targets = root.querySelectorAll("[data-sr]");
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) entry.target.classList.add("is-in");
        });
      },
      { threshold: 0.14, rootMargin: "0px 0px -6% 0px" }
    );
    targets.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  // Continuous GPU-composited parallax variables driven by scroll
  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let raf = 0;
    const updateParallax = () => {
      const vh = window.innerHeight || 1;
      const updateNode = (el) => {
        if (!el) return 0;
        const r = el.getBoundingClientRect();
        const prog = Math.max(-1, Math.min(1, (r.top + r.height * 0.5 - vh * 0.5) / (vh * 0.9)));
        if (!prefersReduced) {
          el.style.setProperty("--p", prog.toFixed(4));
          el.style.setProperty("--pa", Math.abs(prog).toFixed(4));
        }
        return r;
      };

      const rHero = updateNode(heroRef.current);
      updateNode(boardRef.current);
      const rSpace = updateNode(spaceRef.current);
      const rPortal = updateNode(portalRef.current);

      const mid = vh * 0.45;
      const darkVisible =
        (rSpace && rSpace.top < 64 && rSpace.bottom > 64) ||
        (rPortal && rPortal.top < 64 && rPortal.bottom > 64);
      setIsDarkHeader(Boolean(darkVisible));

      // Active right-rail section
      for (let i = SCENE_NAV.length - 1; i >= 0; i--) {
        const el = document.getElementById(SCENE_NAV[i].id);
        if (el && el.getBoundingClientRect().top <= mid) {
          setActiveScene((prev) => (prev === SCENE_NAV[i].id ? prev : SCENE_NAV[i].id));
          break;
        }
      }
      if (rHero && rHero.bottom > mid) {
        setActiveScene((prev) => (prev === "cin-hero" ? prev : "cin-hero"));
      }
    };

    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        updateParallax();
      });
    };

    updateParallax();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  const makeTiltHandler = useCallback((setter, maxDeg = 5.5) => ({
    onPointerMove: (e) => {
      const r = e.currentTarget.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      setter({ rx: -py * maxDeg * 2, ry: px * maxDeg * 2 });
    },
    onPointerLeave: () => setter({ rx: 0, ry: 0 }),
  }), []);

  const boardTiltHandlers = makeTiltHandler(setTiltBoard, 4.5);
  const buyTiltHandlers = makeTiltHandler(setTiltBuy, 5.5);

  const scrollToScene = (id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const activeList = buyMode === "board" ? BOARD_SIZES : LOCK_MODELS;
  const activeIdx = buyMode === "board" ? sizeIdx : lockModelIdx;
  const activeProduct = activeList[activeIdx] || activeList[0];

  const handleAdd = () => {
    addToCart(
      {
        _id: activeProduct.id,
        slug: activeProduct.id,
        title:
          buyMode === "board"
            ? `Araanto AI Digital Board ${activeProduct.label} 4K`
            : `Araanto ${activeProduct.label}`,
        category: buyMode === "board" ? "Interactive Panel" : "Smart Lock",
        price: activeProduct.price,
        images: [buyMode === "board" ? "/cinema/board-hero.jpg" : "/cinema/lock-hero.jpg"],
      },
      1
    );
    setAddedMsg(`Added ${activeProduct.label} to Cart ✓`);
    setTimeout(() => setAddedMsg(""), 2200);
  };

  const triggerUnlock = () => {
    clearTimeout(lockTimerRef.current);
    setLockState("unlocked");
    lockTimerRef.current = setTimeout(() => setLockState("idle"), 3400);
  };

  const handleScan = () => {
    clearTimeout(lockTimerRef.current);
    setLockState("scanning");
    lockTimerRef.current = setTimeout(triggerUnlock, 850);
  };

  const handlePin = (e) => {
    e.preventDefault();
    clearTimeout(lockTimerRef.current);
    if (pinInput.trim() === "1234") {
      setPinInput("");
      triggerUnlock();
    } else {
      setLockState("error");
      lockTimerRef.current = setTimeout(() => setLockState("idle"), 1500);
    }
  };

  const activeBoardSpot = BOARD_HOTSPOTS[boardPin] || BOARD_HOTSPOTS[0];
  const activeMacroSpot = MACRO_SPECS[macroPin] || MACRO_SPECS[0];

  return (
    <div className="cin-page" ref={pageRef}>
      <LuxuryCursor />
      <div className="cin-grain" aria-hidden="true" />

      {/* Minimal Luxury Header */}
      <header className={`cin-top${isDarkHeader ? " on-dark" : ""}`}>
        <button
          type="button"
          className="cin-pill"
          data-cursor="MENU"
          onClick={() => setMenuOpen(true)}
        >
          MENU ≡
        </button>
        <a href="/" className="cin-logo" data-cursor="HOME" aria-label="Araanto Home">
          <img src="/araanto-logo.png" alt="Araanto International" height="32" />
        </a>
        <a href="/cart" className="cin-pill" data-cursor="CART">
          CART ({cartCount})
        </a>
      </header>

      {/* Right-Edge Minimal Chapter Rail */}
      <nav className="cin-rail" aria-label="Showroom chapters">
        {SCENE_NAV.map((s) => (
          <button
            key={s.id}
            type="button"
            className={activeScene === s.id ? "on" : ""}
            onClick={() => scrollToScene(s.id)}
            data-cursor={s.label.toUpperCase()}
            aria-label={`Jump to ${s.label}`}
          >
            <span>{s.num}</span>
            <i />
          </button>
        ))}
      </nav>

      <FullscreenMenu open={menuOpen} onClose={() => setMenuOpen(false)} />

      {/* =================================================================
          SCENE 0 — sound.mkv Sunlit Arched Architectural Gallery Hero
          ================================================================= */}
      <section id="cin-hero" ref={heroRef} className="cin-hero" data-cursor="SCROLL">
        <div className="cin-hero-media">
          <img src="/cinema/showroom.jpg" alt="Araanto sunlit curved porcelain architectural gallery" />
          <div className="cin-hero-vignette" />
        </div>

        {/* Subtle arched preview labels aligned inside left & right alcoves */}
        <button
          type="button"
          className="cin-arch-chip left"
          data-cursor="VIEW"
          onClick={() => scrollToScene("cin-board")}
        >
          <small>CH 01</small>
          <span>AI Digital Board</span>
        </button>
        <button
          type="button"
          className="cin-arch-chip right"
          data-cursor="VIEW"
          onClick={() => scrollToScene("cin-portal")}
        >
          <small>CH 02</small>
          <span>Smart Lock</span>
        </button>

        <div className="cin-hero-copy">
          <p className="cin-kicker">ARAANTO INTERNATIONAL · FLAGSHIP GALLERY</p>
          <h1>
            <span className="cin-serif-lg">ARAANTO</span>
            <em className="cin-serif-italic">Smart Spaces</em>
          </h1>
          <div className="cin-hero-actions">
            <button type="button" className="cin-cta-navy" data-cursor="ENTER" onClick={() => scrollToScene("cin-board")}>
              Enter Exhibition ↓
            </button>
            <button type="button" className="cin-cta-ghost" data-cursor="3D" onClick={() => window.dispatchEvent(new Event("open-3d-studio"))}>
              Inspect 360° Studio
            </button>
          </div>
        </div>

        <button type="button" className="cin-scroll-cue" onClick={() => scrollToScene("cin-board")}>
          <span />
          SCROLL TO ENTER
        </button>
      </section>

      {/* =================================================================
          SCENE 1 — Chapter 01 · AI Digital Board (sound.mkv + konk.mkv)
          ================================================================= */}
      <section id="cin-board" ref={boardRef} className="cin-board-sec">
        <div className="cin-bg-word" aria-hidden="true">
          AI BOARD
        </div>

        <div className="cin-container">
          <div className="cin-sec-head sr-reveal" data-sr>
            <p className="cin-kicker red">CHAPTER 01 · INTERACTIVE FLAT PANEL</p>
            <h2 className="cin-serif-md">
              Clarity that <em>commands</em> the room.
            </h2>
          </div>

          {/* 3D Pointer-Reactive Photorealistic Board Stage */}
          <div
            className="cin-board-stage sr-reveal"
            data-sr
            data-cursor="INSPECT"
            {...boardTiltHandlers}
          >
            <div
              className="cin-tilt-frame"
              style={{
                transform: `perspective(1400px) rotateX(${tiltBoard.rx}deg) rotateY(${tiltBoard.ry}deg)`,
              }}
            >
              <img src="/cinema/board-hero.jpg" alt="Araanto 75 inch AI Digital Board photorealistic studio render" />

              {BOARD_HOTSPOTS.map((spot) => (
                <button
                  key={spot.id}
                  type="button"
                  className={`cin-hotspot${boardPin === spot.id ? " on" : ""}`}
                  style={{ left: spot.x, top: spot.y }}
                  onClick={() => setBoardPin(spot.id)}
                  data-cursor={spot.tag}
                  aria-label={spot.title}
                >
                  <span>{spot.tag}</span>
                  <i />
                </button>
              ))}
            </div>
          </div>

          {/* Active Hotspot Editorial Caption + Floating Glass Spec Pills */}
          <div className="cin-board-meta sr-reveal" data-sr>
            <div className="cin-spot-card">
              <small>{activeBoardSpot.tag} / DETAIL</small>
              <h3>{activeBoardSpot.title}</h3>
              <p>{activeBoardSpot.desc}</p>
            </div>

            <div className="cin-spec-pills">
              <span>Android 15 OS</span>
              <span>8GB / 128GB</span>
              <span>4K Anti-Glare</span>
              <span>20-Pt Touch</span>
              <span>Metallic Body</span>
              <span>3-Yr Warranty</span>
            </div>

            <button
              type="button"
              className="cin-cta-navy"
              data-cursor="360° 3D"
              onClick={() => window.dispatchEvent(new Event("open-3d-studio"))}
            >
              Inspect 360° in Live 3D ↗
            </button>
          </div>
        </div>
      </section>

      {/* =================================================================
          SCENE 2 — Hardware Corner Macro (Pure White Precision Study)
          ================================================================= */}
      <section id="cin-macro" className="cin-macro-sec">
        <div className="cin-container cin-macro-grid">
          <div className="cin-macro-copy sr-left" data-sr>
            <p className="cin-kicker">PRECISION HARDWARE · 02</p>
            <h2 className="cin-serif-md">
              Engineered to the <em>millimeter.</em>
            </h2>
            <p className="cin-body-copy">
              Every corner is machined from anodized navy aluminum, chamfered at 45°, and fitted with studio-grade acoustic ports and single-cable USB-C connectivity.
            </p>

            <div className="cin-ruled-list">
              {MACRO_SPECS.map((sp) => (
                <button
                  key={sp.id}
                  type="button"
                  className={macroPin === sp.id ? "on" : ""}
                  onClick={() => setMacroPin(sp.id)}
                  data-cursor="FOCUS"
                >
                  <div className="cin-ruled-top">
                    <span>{sp.label}</span>
                    <b>{sp.value}</b>
                  </div>
                  {macroPin === sp.id && <p>{sp.note}</p>}
                </button>
              ))}
            </div>
          </div>

          <div className="cin-macro-media sr-right" data-sr data-cursor="ZOOM">
            <div className="cin-macro-frame">
              <img src="/cinema/board-macro.jpg" alt="Macro detail of Araanto anodized navy bezel, speaker grille, USB-C and HDMI ports" />
              {MACRO_SPECS.map((sp) => (
                <button
                  key={sp.id}
                  type="button"
                  className={`cin-hotspot light${macroPin === sp.id ? " on" : ""}`}
                  style={{ left: sp.x, top: sp.y }}
                  onClick={() => setMacroPin(sp.id)}
                  aria-label={sp.label}
                >
                  <span>0{sp.id + 1}</span>
                  <i />
                </button>
              ))}
            </div>
            <div className="cin-macro-caption">
              <span>{activeMacroSpot.label}</span>
              <small>{activeMacroSpot.value}</small>
            </div>
          </div>
        </div>
      </section>

      {/* =================================================================
          SCENE 3 — skye.mkv Atmospheric Editorial Classroom Pavilion
          ================================================================= */}
      <section id="cin-space" ref={spaceRef} className="cin-space-sec">
        <div className="cin-space-media">
          <img src="/cinema/classroom.jpg" alt="Sunlit walnut Indian smart classroom featuring Araanto AI Digital Board" />
          <div className="cin-space-scrim" />
        </div>

        <div className="cin-container cin-space-inner">
          <div className="cin-space-card sr-left" data-sr>
            <small className="cin-num-gold">03 / HERITAGE &amp; SCALE</small>
            <h2 className="cin-serif-md light">
              Crafted for <em>Modern India.</em>
            </h2>
            <p>
              From flagship campuses in Surat, Ahmedabad, Rajkot, and Vadodara to corporate boardrooms across 425+ cities — Araanto transforms rooms into luminous, distraction-free learning ecosystems built for decades of daily use.
            </p>
            <div className="cin-stat-row">
              <div>
                <strong>19+</strong>
                <span>Years Legacy</span>
              </div>
              <div>
                <strong>4.5L+</strong>
                <span>Happy Clients</span>
              </div>
              <div>
                <strong>425+</strong>
                <span>Cities Served</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =================================================================
          SCENE 4 — sound.mkv Dark Chiaroscuro Portal (Smart Lock Reveal)
          ================================================================= */}
      <section id="cin-portal" ref={portalRef} className="cin-portal-sec" data-cursor="UNLOCK">
        <div className="cin-portal-media">
          <img src="/cinema/lock-dark.jpg" alt="Araanto monolithic biometric smart lock revealed in dramatic dark chiaroscuro light" />
          <div className="cin-portal-mist" aria-hidden="true" />
        </div>

        <div className="cin-portal-grid">
          <div className="cin-portal-left sr-left" data-sr>
            <p className="cin-kicker gold">CHAPTER 02 · ACCESS ARCHITECTURE</p>
            <h2 className="cin-condensed-lg">
              SMART
              <br />
              <em className="cin-serif-italic gold">Monolith</em>
            </h2>
          </div>

          <div className="cin-portal-right sr-right" data-sr>
            <p className="cin-portal-desc">
              Forged obsidian-navy aluminum edged in champagne gold. Semiconductor fingerprint recognition wakes in <strong>0.3 seconds</strong>, paired with an anti-peep touch keypad and 3-bolt stainless steel mortise.
            </p>
            <div className="cin-portal-specs">
              <span>0.3s Fingerprint</span>
              <span>Anti-Peep PIN</span>
              <span>RFID / NFC</span>
              <span>3-Bolt Steel</span>
            </div>
            <div className="cin-portal-btns">
              <button
                type="button"
                className="cin-cta-gold"
                data-cursor="TEST LOCK"
                onClick={() => window.dispatchEvent(new Event("open-3d-lock"))}
              >
                Test &amp; Unlock in 3D ↗
              </button>
              <button
                type="button"
                className="cin-cta-ghost light"
                onClick={() => {
                  setBuyMode("lock");
                  scrollToScene("cin-buy");
                }}
              >
                Configure &amp; Buy ↓
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* =================================================================
          SCENE 5 — konk.mkv Giant Live IST Digital Clock Band
          ================================================================= */}
      <section className="cin-clock-sec">
        <div className="sr-reveal" data-sr>
          <p className="cin-kicker gold">LIVE CAMPUS TIME · ASIA / KOLKATA</p>
          <h2 className="cin-clock-num">{istTime}</h2>
          <span className="cin-clock-date">
            {istDate} · Surat · Ahmedabad · Rajkot · Vadodara
          </span>
        </div>
      </section>

      {/* =================================================================
          SCENE 6 — konk.mkv Split Photorealistic + Live 3D Buy Configurator
          ================================================================= */}
      <section id="cin-buy" className="cin-buy-sec">
        <div className="cin-container">
          <div className="cin-sec-head center sr-reveal" data-sr>
            <p className="cin-kicker red">CONFIGURE &amp; ORDER</p>
            <h2 className="cin-serif-md">
              Built for <em>your</em> space.
            </h2>
          </div>

          <div className="cin-buy-grid">
            {/* Left Stage: Toggle Studio Photorealistic Render vs Live 360° WebGL */}
            <div className="cin-buy-stage sr-left" data-sr>
              <div className="cin-buy-toolbar">
                <div className="cin-seg">
                  <button
                    type="button"
                    className={buyMode === "board" ? "on" : ""}
                    onClick={() => setBuyMode("board")}
                  >
                    01 · AI Board
                  </button>
                  <button
                    type="button"
                    className={buyMode === "lock" ? "on" : ""}
                    onClick={() => setBuyMode("lock")}
                  >
                    02 · Smart Lock
                  </button>
                </div>

                <div className="cin-seg subtle">
                  <button
                    type="button"
                    className={stageView === "render" ? "on" : ""}
                    onClick={() => setStageView("render")}
                  >
                    Studio Render
                  </button>
                  <button
                    type="button"
                    className={stageView === "3d" ? "on" : ""}
                    onClick={() => setStageView("3d")}
                  >
                    Live 360° 3D
                  </button>
                </div>
              </div>

              {stageView === "render" ? (
                <div
                  className="cin-render-box"
                  data-cursor={buyMode === "lock" ? "BIOMETRIC" : "STUDIO"}
                  {...buyTiltHandlers}
                >
                  <div
                    className={`cin-tilt-frame ${buyMode}`}
                    style={{
                      transform: `perspective(1200px) rotateX(${tiltBuy.rx}deg) rotateY(${tiltBuy.ry}deg)`,
                    }}
                  >
                    <img
                      src={buyMode === "board" ? "/cinema/board-hero.jpg" : "/cinema/lock-hero.jpg"}
                      alt={
                        buyMode === "board"
                          ? "Araanto AI Digital Board studio render"
                          : "Araanto Smart Lock studio render with 3-bolt stainless steel mortise"
                      }
                    />
                    {buyMode === "lock" && (
                      <button
                        type="button"
                        className={`cin-fp-pulse ${lockState}`}
                        onClick={handleScan}
                        aria-label="Test fingerprint unlock sensor"
                        title="Click to test 0.3s fingerprint unlock"
                      >
                        <span />
                      </button>
                    )}
                    {buyMode === "lock" && lockState !== "idle" && (
                      <div className={`cin-lock-toast ${lockState}`}>
                        {lockState === "scanning" && "SCANNING BIOMETRIC…"}
                        {lockState === "unlocked" && "ACCESS GRANTED · UNLOCKED ✓"}
                        {lockState === "error" && "INVALID PIN · TRY 1234"}
                      </div>
                    )}
                  </div>
                  <p className="cin-stage-hint">
                    {buyMode === "lock"
                      ? "Click the handle fingerprint ring to test unlock · Switch to Live 360° 3D to watch the 3 bolts retract"
                      : "Move cursor for studio tilt · Switch to Live 360° 3D to drag & inspect the rear chassis"}
                  </p>
                </div>
              ) : (
                <div className="cin-webgl-wrap" data-cursor="DRAG 360°">
                  <InteractiveBuyStage
                    mode={buyMode}
                    lockState={lockState}
                    modelId={LOCK_MODELS[lockModelIdx].id}
                  />
                </div>
              )}
            </div>

            {/* Right Minimal Bordered Buy Card (konk.mkv) */}
            <div className="cin-buy-card sr-right" data-sr>
              <div className="konk-tags">
                <span>{buyMode === "board" ? "★ Android 15 AI" : "★ 0.3s Biometric"}</span>
                <span>✦ {buyMode === "board" ? "3-Year Warranty" : "3-Bolt Steel Mortise"}</span>
              </div>

              <h3 className="cin-serif-card">
                {buyMode === "board" ? "Araanto TouchPanel Pro" : "Araanto Smart Lock"}
              </h3>
              <p>
                {buyMode === "board"
                  ? "4K UHD anti-glare interactive flat panel with 20-point touch, chamfered brushed-aluminum body, stereo speakers, and magnetic dual-pen tray."
                  : "Monolithic obsidian-navy & champagne-gold smart lock with dot-matrix keypad, handle fingerprint sensor, mechanical key override, and 3-bolt steel mortise."}
              </p>

              <div className={`konk-bundles${buyMode === "lock" ? " two" : ""}`}>
                {activeList.map((item, i) => (
                  <button
                    key={item.id}
                    type="button"
                    className={activeIdx === i ? "on" : ""}
                    onClick={() => (buyMode === "board" ? setSizeIdx(i) : setLockModelIdx(i))}
                  >
                    <b>{item.label}</b>
                    <span>{item.sub}</span>
                  </button>
                ))}
              </div>

              {buyMode === "lock" && (
                <div className="buy-lock-test">
                  <button type="button" className="lock-scan-btn" onClick={handleScan}>
                    {lockState === "scanning"
                      ? "Scanning…"
                      : lockState === "unlocked"
                      ? "Unlocked ✓"
                      : "Scan Fingerprint"}
                  </button>
                  <form className="lock-pin-form" onSubmit={handlePin}>
                    <input
                      type="text"
                      inputMode="numeric"
                      maxLength={4}
                      placeholder="PIN: 1234"
                      value={pinInput}
                      onChange={(e) => setPinInput(e.target.value)}
                    />
                    <button type="submit">Test</button>
                  </form>
                </div>
              )}

              <div className="konk-price">
                <strong>₹{activeProduct.price.toLocaleString("en-IN")}</strong>
                <s>₹{activeProduct.compare.toLocaleString("en-IN")}</s>
              </div>

              <button type="button" className="konk-add-btn" data-cursor="BUY" onClick={handleAdd}>
                {addedMsg || "ADD TO CART"}
              </button>

              <div className="cin-buy-links">
                <button
                  type="button"
                  className="konk-lock-link"
                  onClick={() =>
                    window.dispatchEvent(
                      new Event(buyMode === "board" ? "open-3d-studio" : "open-3d-lock")
                    )
                  }
                >
                  Open Fullscreen 360° Inspector →
                </button>
                <a href="/shop" className="konk-lock-link">
                  Browse Full Catalog
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =================================================================
          SCENE 7 — konk.mkv Ultra-Clean Ruled FAQ Accordion
          ================================================================= */}
      <section id="cin-faq" className="cin-faq-sec">
        <div className="cin-container sr-reveal" data-sr style={{ maxWidth: 880 }}>
          <p className="cin-kicker" style={{ textAlign: "center" }}>QUESTIONS &amp; SUPPORT</p>
          <h2 className="cin-serif-md" style={{ textAlign: "center", marginBottom: 12 }}>
            Frequently Asked <em>Questions</em>
          </h2>
          <p className="konk-faq-sub" style={{ textAlign: "center" }}>
            Quick answers on Araanto AI Digital Boards, Smart Locks, warranty &amp; pan-India installation.
          </p>
          <div className="konk-faq-list">
            {SHOWROOM_FAQS.map((f, i) => (
              <div key={i} className={`konk-faq-item${faqOpen === i ? " open" : ""}`}>
                <button type="button" onClick={() => setFaqOpen(faqOpen === i ? -1 : i)}>
                  <span>{f.q}</span>
                  <i>{faqOpen === i ? "−" : "+"}</i>
                </button>
                {faqOpen === i && <p>{f.a}</p>}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =================================================================
          SCENE 8 — konk.mkv Dramatic Dark Closing CTA
          ================================================================= */}
      <section className="cin-end-sec">
        <div className="cin-end-bg" aria-hidden="true">
          <img src="/cinema/lock-dark.jpg" alt="" />
        </div>
        <div className="cin-end-inner sr-reveal" data-sr>
          <p className="cin-kicker gold">ARAANTO INTERNATIONAL</p>
          <h2 className="cin-condensed-xl">
            TIME TO
            <br />
            <em>UPGRADE</em>
          </h2>
          <div className="konk-end-btns">
            <a href="/shop" className="cin-cta-gold" data-cursor="SHOP">
              Explore Store →
            </a>
            <a href="/#contact" className="cin-cta-ghost light" data-cursor="DEMO">
              Book a Demo
            </a>
          </div>
          <div className="cin-end-foot">
            <a href="/">Home</a>
            <span>·</span>
            <a href="/shop?category=Interactive+Panel">Interactive Panels</a>
            <span>·</span>
            <a href="/shop?category=Smart+Lock">Smart Locks</a>
            <span>·</span>
            <a href="/admin">Admin CMS</a>
          </div>
        </div>
      </section>

      <StudioInspector />
    </div>
  );
}
