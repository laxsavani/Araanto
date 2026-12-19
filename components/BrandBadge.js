export default function BrandBadge({ name }) {
  const key = (name || "").toLowerCase();

  if (key.includes("hp")) {
    return (
      <svg className="brand-ico" viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="12" r="11" fill="#0096D6" />
        <text x="12" y="16" textAnchor="middle" fill="#fff" fontSize="10.5" fontWeight="800" fontFamily="Arial,sans-serif">hp</text>
      </svg>
    );
  }
  if (key.includes("lg")) {
    return (
      <svg className="brand-ico" viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="12" r="11" fill="#A50034" />
        <text x="12" y="15.5" textAnchor="middle" fill="#fff" fontSize="9.5" fontWeight="800" fontFamily="Arial,sans-serif">LG</text>
      </svg>
    );
  }
  if (key.includes("samsung")) {
    return (
      <svg className="brand-ico" viewBox="0 0 24 24" aria-hidden="true">
        <ellipse cx="12" cy="12" rx="11" ry="7.5" fill="#1428A0" />
        <text x="12" y="14.5" textAnchor="middle" fill="#fff" fontSize="6" fontWeight="800" fontFamily="Arial,sans-serif">SAMSUNG</text>
      </svg>
    );
  }
  if (key.includes("cisco")) {
    return (
      <svg className="brand-ico" viewBox="0 0 24 24" aria-hidden="true">
        <rect x="1" y="1" width="22" height="22" rx="6" fill="#049FD9" />
        <path d="M5 13v-2m3.5 3v-4m3.5 5V7m3.5 7v-4m3.5 3v-2" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    );
  }
  if (key.includes("dell")) {
    return (
      <svg className="brand-ico" viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="12" r="11" fill="#007DB8" />
        <text x="12" y="15" textAnchor="middle" fill="#fff" fontSize="7.5" fontWeight="800" fontFamily="Arial,sans-serif">DELL</text>
      </svg>
    );
  }
  if (key.includes("hikvision")) {
    return (
      <svg className="brand-ico" viewBox="0 0 24 24" aria-hidden="true">
        <rect x="1" y="1" width="22" height="22" rx="6" fill="#D71920" />
        <text x="12" y="15" textAnchor="middle" fill="#fff" fontSize="8" fontWeight="800" fontFamily="Arial,sans-serif">HIK</text>
      </svg>
    );
  }
  if (key.includes("dahua")) {
    return (
      <svg className="brand-ico" viewBox="0 0 24 24" aria-hidden="true">
        <rect x="1" y="1" width="22" height="22" rx="6" fill="#E60012" />
        <text x="12" y="15" textAnchor="middle" fill="#fff" fontSize="7.5" fontWeight="800" fontFamily="Arial,sans-serif">DH</text>
      </svg>
    );
  }
  if (key.includes("honeywell")) {
    return (
      <svg className="brand-ico" viewBox="0 0 24 24" aria-hidden="true">
        <rect x="1" y="1" width="22" height="22" rx="6" fill="#EE3124" />
        <text x="12" y="15.5" textAnchor="middle" fill="#fff" fontSize="10" fontWeight="800" fontFamily="Arial,sans-serif">H</text>
      </svg>
    );
  }
  if (key.includes("adani")) {
    return (
      <svg className="brand-ico" viewBox="0 0 24 24" aria-hidden="true">
        <rect x="1" y="1" width="22" height="22" rx="6" fill="#0B5394" />
        <path d="M5 17L12 6l7 11h-3.5L12 11.5 8.5 17H5z" fill="#fff" />
      </svg>
    );
  }
  if (key.includes("birla")) {
    return (
      <svg className="brand-ico" viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="12" r="11" fill="#C8102E" />
        <circle cx="12" cy="12" r="4.5" fill="#F8DE7E" />
      </svg>
    );
  }
  if (key.includes("police")) {
    return (
      <svg className="brand-ico" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 2l8 3.5v6c0 5-3.4 9-8 10.5-4.6-1.5-8-5.5-8-10.5v-6L12 2z" fill="#144272" />
        <path d="M12 6l1.4 3h3.2l-2.6 2 1 3-3-2-3 2 1-3-2.6-2h3.2L12 6z" fill="#F8DE7E" />
      </svg>
    );
  }

  const initials = (name || "A")
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();

  return (
    <svg className="brand-ico" viewBox="0 0 24 24" aria-hidden="true">
      <rect x="1" y="1" width="22" height="22" rx="6" fill="#144272" />
      <text x="12" y="15.5" textAnchor="middle" fill="#F8DE7E" fontSize="9" fontWeight="800" fontFamily="Arial,sans-serif">
        {initials}
      </text>
    </svg>
  );
}
