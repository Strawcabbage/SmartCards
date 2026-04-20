import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SmartCards",
  description: "Generate flashcards from any text using OpenAI, Claude, or Gemini",
  icons: { icon: "/SmartCard_LogoBlueOutL.png" },
  openGraph: {
    title: "SmartCards",
    description: "Generate flashcards from any text using OpenAI, Claude, or Gemini",
    images: [{ url: "/SmartCard_LogoBlueOutL.png", width: 512, height: 512, alt: "SmartCards logo" }],
    type: "website",
  },
  twitter: {
    card: "summary",
    title: "SmartCards",
    description: "Generate flashcards from any text using OpenAI, Claude, or Gemini",
    images: ["/SmartCard_LogoBlueOutL.png"],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
