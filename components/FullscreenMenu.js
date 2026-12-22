"use client";

import { useState } from "react";

const MENU_GROUPS = [
  { label: "HOME", href: "/" },
  {
    label: "AI PANELS",
    subs: [
      { label: 'TouchPanel Pro 65"', href: "/shop?category=Interactive+Panel" },
      { label: 'TouchPanel Pro 75"', href: "/shop?category=Interactive+Panel" },
      { label: 'TouchPanel Pro 86"', href: "/shop?category=Interactive+Panel" },
      { label: "Inspect in 3D Studio", action: "open-3d-studio" },
    ],
  },
  {
    label: "SMART LOCKS",
    subs: [
      { label: "Biometric Pro Lock", href: "/shop?category=Smart+Lock" },
      { label: "Video Bell Lock", href: "/shop?category=Smart+Lock" },
      { label: "Live 3D Unlock Demo", action: "open-3d-lock" },
    ],
  },
  { label: "SHOP", href: "/shop" },
  { label: "CART", href: "/cart" },
  { label: "ADMIN CMS", href: "/admin" },
  { label: "CONTACT", href: "/#contact" },
];

export default function FullscreenMenu({ open, onClose }) {
  const [expanded, setExpanded] = useState(null);

  if (!open) return null;

  const handleAction = (sub) => {
    onClose();
    if (sub.action) {
      window.dispatchEvent(new Event(sub.action));
    }
  };

  return (
    <div className="skye-menu" role="dialog" aria-modal="true" aria-label="Full screen navigation">
      <div className="skye-top">
        <span className="skye-brand">ARAANTO</span>
        <button type="button" className="skye-close" onClick={onClose} aria-label="Close menu">
          ×
        </button>
      </div>

      <nav className="skye-nav">
        {MENU_GROUPS.map((item, idx) => {
          const isExp = expanded === idx;
          if (!item.subs) {
            return (
              <a key={item.label} href={item.href} className="skye-link" onClick={onClose}>
                {item.label}
              </a>
            );
          }
          return (
            <div key={item.label} className={`skye-group${isExp ? " open" : ""}`}>
              <button
                type="button"
                className="skye-link skye-toggle"
                onClick={() => setExpanded(isExp ? null : idx)}
                aria-expanded={isExp}
              >
                {item.label}
                <span>{isExp ? "−" : "+"}</span>
              </button>
              {isExp && (
                <div className="skye-subs">
                  {item.subs.map((s) =>
                    s.action ? (
                      <button
                        key={s.label}
                        type="button"
                        onClick={() => handleAction(s)}
                      >
                        {s.label}
                      </button>
                    ) : (
                      <a key={s.label} href={s.href} onClick={onClose}>
                        {s.label}
                      </a>
                    )
                  )}
                </div>
              )}
            </div>
          );
        })}
      </nav>
    </div>
  );
}
