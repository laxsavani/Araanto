const S = { fill: "none", stroke: "#144272", strokeWidth: 3, strokeLinecap: "round", strokeLinejoin: "round" };
const G = "#f8de7e";

const ICONS = {
  panel: (<><rect x="6" y="10" width="52" height="34" rx="5" {...S} /><rect x="12" y="16" width="40" height="22" rx="2" fill={G} stroke="none" /><path d="M22 54h20M32 44v10" {...S} /></>),
  kiosk: (<><rect x="18" y="6" width="28" height="40" rx="4" {...S} /><rect x="23" y="12" width="18" height="22" rx="2" fill={G} stroke="none" /><path d="M24 54h16M32 46v8M27 40h10" {...S} /></>),
  wifi: (<><path d="M8 26c13-12 35-12 48 0M16 35c9-8 23-8 32 0M24 44c4-3 12-3 16 0" {...S} /><circle cx="32" cy="52" r="4" fill={G} stroke="#144272" strokeWidth="3" /></>),
  bell: (<><path d="M16 44V28a16 16 0 0 1 32 0v16l4 6H12z" {...S} /><circle cx="32" cy="56" r="4" fill={G} stroke="#144272" strokeWidth="3" /><path d="M32 8v4" {...S} /></>),
  lab: (<><rect x="6" y="8" width="26" height="18" rx="3" {...S} /><rect x="34" y="8" width="24" height="18" rx="3" {...S} /><rect x="6" y="32" width="26" height="18" rx="3" {...S} /><rect x="34" y="32" width="24" height="18" rx="3" fill={G} stroke="#144272" strokeWidth="3" /><path d="M14 56h36" {...S} /></>),
  fingerprint: (<><path d="M20 22a14 14 0 0 1 24 0M14 30a20 20 0 0 1 36-4M22 54c-2-6-2-12 0-18a10 10 0 0 1 20 0c0 8 1 14 4 20M32 56c-3-6-3-14-2-20M38 54c-2-5-3-10-3-16" {...S} /><circle cx="32" cy="34" r="3" fill={G} stroke="none" /></>),
  camera: (<><rect x="6" y="18" width="40" height="26" rx="5" {...S} /><path d="M46 28l12-6v22l-12-6" {...S} /><circle cx="26" cy="31" r="7" fill={G} stroke="#144272" strokeWidth="3" /></>),
  network: (<><rect x="24" y="6" width="16" height="12" rx="2" {...S} /><rect x="6" y="44" width="16" height="12" rx="2" {...S} /><rect x="42" y="44" width="16" height="12" rx="2" fill={G} stroke="#144272" strokeWidth="3" /><path d="M32 18v14M14 44V32h36v12" {...S} /></>),
  sound: (<><path d="M8 24h10l14-12v40L18 40H8z" {...S} /><path d="M42 22a14 14 0 0 1 0 20M48 14a24 24 0 0 1 0 36" {...S} /></>),
  film: (<><rect x="10" y="8" width="44" height="48" rx="6" {...S} /><path d="M10 22h44M10 42h44" {...S} /><circle cx="32" cy="32" r="5" fill={G} stroke="none" /></>),
  shield: (<><path d="M32 6l20 8v16c0 14-9 22-20 28C21 52 12 44 12 30V14z" {...S} /><path d="M23 32l7 7 12-14" stroke="#144272" strokeWidth="3.5" fill="none" strokeLinecap="round" strokeLinejoin="round" /></>),
  headset: (<><path d="M12 36V30a20 20 0 0 1 40 0v6" {...S} /><rect x="8" y="34" width="9" height="16" rx="3" fill={G} stroke="#144272" strokeWidth="3" /><rect x="47" y="34" width="9" height="16" rx="3" fill={G} stroke="#144272" strokeWidth="3" /><path d="M52 50c0 6-6 8-14 8" {...S} /></>),
};

export default function Icon({ name }) {
  return (
    <svg viewBox="0 0 64 64" role="img" aria-hidden="true">
      {ICONS[name] || ICONS.panel}
    </svg>
  );
}
