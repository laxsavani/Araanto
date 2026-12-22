"use client";

export default function LockPortal() {
  const openBoard = () => window.dispatchEvent(new Event("open-3d-studio"));
  const openLock = () => window.dispatchEvent(new Event("open-3d-lock"));

  return (
    <section id="lock-portal" aria-label="Discover Smart Lock">
      <div className="portal-glow g1" aria-hidden="true" />
      <div className="portal-glow g2" aria-hidden="true" />
      <div className="wrap portal-inner" data-rv>
        <p className="portal-kicker">CHAPTER 02 &nbsp;·&nbsp; SMART SECURITY</p>
        <h2 className="portal-title">
          <span>DISCOVER</span>
          <strong>SMART LOCK</strong>
        </h2>
        <p className="portal-sub">
          Biometric fingerprint, anti-peep touch PIN, RFID card access &amp; heavy-duty 3-bolt stainless steel security — inspect and unlock it live in 3D.
        </p>

        <div className="portal-specs">
          <span><b>0.3s</b> Biometric Scan</span>
          <span><b>PIN</b> Anti-Peep Keypad</span>
          <span><b>NFC</b> RFID Card Access</span>
          <span><b>3-Bolt</b> Steel Mortise</span>
        </div>

        <div className="portal-btns">
          <button type="button" className="portal-btn primary" onClick={openLock}>
            Inspect 3D Lock <span>→</span>
          </button>
          <button type="button" className="portal-btn ghost" onClick={openBoard}>
            Inspect 3D Board
          </button>
        </div>
      </div>
    </section>
  );
}
