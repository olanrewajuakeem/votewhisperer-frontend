import type { Metadata } from "next";
import "./globals.css";
import Sidebar from "@/components/layout/Sidebar";

export const metadata: Metadata = {
  title: "VoteWhisperer — Beatvote Strategist",
  description: "AI-powered Audiera governance agent. Analyzes songs, stakes $BEAT, casts on-chain votes, and earns from the weekly reward pool. Create → Participate → Earn.",
  icons: {
    icon: "/icon.svg",
    shortcut: "/icon.svg",
    apple: "/icon.svg",
  },
  openGraph: {
    title: "VoteWhisperer — Beatvote Strategist",
    description: "Autonomous AI agent for Audiera Beatvote governance on BNB Chain.",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Sidebar />
        <div className="page-layout md:ml-64 ml-0 pt-14 md:pt-0">
          {children}
        </div>
      </body>
    </html>
  );
}
