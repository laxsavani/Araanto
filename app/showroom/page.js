import CartierShowroom from "../../components/CartierShowroom";

export const metadata = {
  title: "3D Showroom — Smart Spaces",
  description:
    "Explore Araanto AI Digital Boards and Biometric Smart Locks inside an interactive 3D studio showroom.",
  openGraph: {
    title: "Araanto 3D Showroom — Smart Spaces",
    description:
      "Explore Araanto AI Digital Boards and Biometric Smart Locks inside an interactive 3D studio showroom.",
    url: "https://araanto-khaki.vercel.app/showroom",
    images: [
      {
        url: "https://araanto-khaki.vercel.app/og-image.jpg",
        secureUrl: "https://araanto-khaki.vercel.app/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "Araanto International — AI Digital Boards & Smart Locks 3D Showroom",
        type: "image/jpeg",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Araanto 3D Showroom — Smart Spaces",
    description:
      "Explore Araanto AI Digital Boards and Biometric Smart Locks inside an interactive 3D studio showroom.",
    images: ["https://araanto-khaki.vercel.app/og-image.jpg"],
  },
};

export default function ShowroomPage() {
  return <CartierShowroom />;
}
