"use client";

import { useState } from "react";

export default function FaqAccordion({ items }) {
  const [openIdx, setOpenIdx] = useState(0);

  return (
    <div className="faq-list">
      {items.map((item, idx) => {
        const isOpen = openIdx === idx;
        return (
          <div className={`faq-item${isOpen ? " open" : ""}`} key={idx} data-rv>
            <button
              type="button"
              className="faq-q"
              aria-expanded={isOpen}
              onClick={() => setOpenIdx(isOpen ? -1 : idx)}
            >
              <span>{item.question}</span>
              <i aria-hidden="true">{isOpen ? "−" : "+"}</i>
            </button>
            {isOpen && <div className="faq-a">{item.answer}</div>}
          </div>
        );
      })}
    </div>
  );
}
