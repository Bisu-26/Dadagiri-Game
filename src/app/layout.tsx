import type { Metadata } from "next";
import "./globals.css";
import { StudioProvider } from "@/context/StudioContext";

export const metadata: Metadata = {
  title: "DADAGIRI Unlimited Season Online | দাদাগিরি আনলিমিটেড",
  description:
    "Real-time 5-round multiplayer quiz tournament inspired by Zee Bangla's Dadagiri Unlimited in Bengali, English & Hindi.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="bn" className="h-full antialiased">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@500;700&family=Noto+Sans+Bengali:wght@400;500;600;700;800&family=Noto+Sans+Devanagari:wght@400;500;600;700;800&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Space+Grotesk:wght@500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-full flex flex-col bg-[#060B19] text-slate-50 selection:bg-[#00E5FF]/30 selection:text-white">
        <StudioProvider>{children}</StudioProvider>
      </body>
    </html>
  );
}
