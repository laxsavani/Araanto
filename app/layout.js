import "./globals.css";
import SmoothScroll from "../components/SmoothScroll";

const SITE_URL = "https://araanto-khaki.vercel.app";
const SITE_TITLE = "Araanto International — AI Digital Boards, Smart Locks & Smart Campus Solutions";
const SITE_DESC =
  "India's trusted partner for AI Digital Boards, Biometric Smart Locks, Interactive Kiosks, CCTV Surveillance & Turnkey Smart Campus Solutions. 19+ Years · 4.5L+ Clients · 425+ Cities.";

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: SITE_TITLE,
    template: "%s | Araanto International",
  },
  description: SITE_DESC,
  applicationName: "Araanto International",
  keywords: [
    "Araanto International",
    "AI Digital Board India",
    "Interactive Flat Panel",
    "Biometric Smart Lock",
    "Smart Classroom Solutions",
    "Interactive Kiosks",
    "CCTV Surveillance",
    "Surat",
    "Ahmedabad",
  ],
  authors: [{ name: "Araanto International", url: SITE_URL }],
  alternates: {
    canonical: "/",
  },
  icons: {
    icon: [
      { url: "/araanto-logo.png", type: "image/png" },
    ],
    shortcut: "/araanto-logo.png",
    apple: "/araanto-logo.png",
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: SITE_URL,
    siteName: "Araanto International",
    title: SITE_TITLE,
    description: SITE_DESC,
    images: [
      {
        url: `${SITE_URL}/og-image.jpg`,
        secureUrl: `${SITE_URL}/og-image.jpg`,
        width: 1200,
        height: 630,
        alt: "Araanto International — AI Digital Boards, Biometric Smart Locks & Smart Campus Solutions",
        type: "image/jpeg",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE,
    description: SITE_DESC,
    images: [`${SITE_URL}/og-image.jpg`],
  },
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#144272",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          href="https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Caveat:wght@700&family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;0,600;1,300&family=Roboto:wght@300;400;500;700;900&display=swap"
          rel="stylesheet"
        />
      </head>
      <body><SmoothScroll />{children}</body>
    </html>
  );
}
