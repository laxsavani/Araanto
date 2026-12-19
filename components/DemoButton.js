"use client";

import { useState } from "react";

export default function DemoButton() {
  const [note, setNote] = useState("");
  return (
    <>
      <button
        className="pill"
        id="demoBtn"
        type="button"
        onClick={() => setNote("This is a concept page, so booking is not connected yet.")}
      >
        Book a demo
      </button>
      <div className="note" id="demoNote" role="status">{note}</div>
    </>
  );
}
