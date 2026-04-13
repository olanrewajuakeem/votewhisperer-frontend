"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import {
  LayoutDashboard,
  Music2,
  Terminal,
  MessageCircle,
  Mic2,
  ExternalLink,
  History,
  Send,
} from "lucide-react";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/",        label: "Dashboard", icon: LayoutDashboard },
  { href: "/board",   label: "Beatvote",  icon: Music2 },
  { href: "/console", label: "Agent",     icon: Terminal },
  { href: "/chat",    label: "Chat",      icon: MessageCircle },
  { href: "/create",  label: "Create",    icon: Mic2 },
  { href: "/history", label: "History",   icon: History },
];

export default function Sidebar() {
  const path = usePathname();

  return (
    <>
      {/* ── Desktop sidebar (md+) ─────────────────────────────── */}
      <aside className="hidden md:flex fixed left-0 top-0 h-full w-64 bg-white border-r border-purple-100 flex-col z-40">
        {/* Logo */}
        <div className="px-6 py-6 border-b border-purple-100">
          <motion.div
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center gap-3"
          >
            <div className="relative">
              <img src="/icon.svg" alt="VoteWhisperer" className="w-9 h-9 rounded-xl shadow-sm" />
              <span className="absolute -top-1 -right-1 w-3 h-3 bg-green-400 rounded-full border-2 border-white animate-pulse" />
            </div>
            <div>
              <p className="font-bold text-gray-900 text-sm leading-tight">VoteWhisperer</p>
              <p className="text-xs text-purple-500 font-medium">Beatvote Strategist</p>
            </div>
          </motion.div>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {navItems.map(({ href, label, icon: Icon }, i) => {
            const active = path === href;
            return (
              <motion.div
                key={href}
                initial={{ opacity: 0, x: -16 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.06, duration: 0.3 }}
              >
                <Link href={href}>
                  <div className={cn(
                    "relative flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 group cursor-pointer",
                    active
                      ? "bg-gradient-to-r from-purple-700 to-purple-500 text-white shadow-sm"
                      : "text-gray-600 hover:bg-purple-50 hover:text-purple-700"
                  )}>
                    {active && (
                      <motion.div
                        layoutId="activeNav"
                        className="absolute inset-0 rounded-xl bg-gradient-to-r from-purple-700 to-purple-500"
                        transition={{ type: "spring", stiffness: 380, damping: 30 }}
                      />
                    )}
                    <Icon size={17} className={cn("relative z-10 shrink-0", active ? "text-white" : "text-gray-400 group-hover:text-purple-500")} />
                    <span className="relative z-10">{label}</span>
                    {active && (
                      <span className="relative z-10 ml-auto w-1.5 h-1.5 rounded-full bg-white/70 animate-pulse" />
                    )}
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </nav>

        {/* Footer */}
        <div className="px-4 py-4 border-t border-purple-100">
          <a
            href="https://votewhispererbackend.onrender.com/docs"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs text-gray-500 hover:bg-purple-50 hover:text-purple-600 transition-colors group"
          >
            <ExternalLink size={14} className="shrink-0 group-hover:text-purple-500" />
            <span>API Docs</span>
          </a>
          <a
            href="https://t.me/VoteWhispererBot"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs text-gray-500 hover:bg-purple-50 hover:text-purple-600 transition-colors group mt-1"
          >
            <Send size={13} className="shrink-0 group-hover:text-purple-500" />
            <span>Telegram: @VoteWhispererBot</span>
          </a>
          <div className="mt-2 px-3">
            <p className="text-xs text-gray-400">Audiera Agent Contest</p>
            <p className="text-xs font-semibold text-purple-600 mt-0.5">$4,000 USDT Prize Pool</p>
          </div>
        </div>
      </aside>

      {/* ── Mobile top bar ────────────────────────────────────── */}
      <header className="md:hidden fixed top-0 left-0 right-0 h-14 bg-white border-b border-purple-100 flex items-center justify-between px-4 z-40">
        <div className="flex items-center gap-2.5">
          <div className="relative">
            <img src="/icon.svg" alt="VoteWhisperer" className="w-8 h-8 rounded-xl" />
            <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 bg-green-400 rounded-full border-2 border-white animate-pulse" />
          </div>
          <div>
            <p className="font-bold text-gray-900 text-sm leading-tight">VoteWhisperer</p>
            <p className="text-xs text-purple-500">Beatvote Strategist</p>
          </div>
        </div>
        <a
          href="https://t.me/VoteWhispererBot"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-purple-50 text-purple-600 text-xs font-semibold"
        >
          <Send size={12} />
          Telegram
        </a>
      </header>

      {/* ── Mobile bottom tab bar ─────────────────────────────── */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-purple-100 z-40 flex items-center">
        {navItems.map(({ href, label, icon: Icon }) => {
          const active = path === href;
          return (
            <Link key={href} href={href} className="flex-1">
              <div className={cn(
                "flex flex-col items-center justify-center py-2 gap-0.5 transition-colors",
                active ? "text-purple-700" : "text-gray-400"
              )}>
                <div className={cn(
                  "w-8 h-1 rounded-full mb-1 transition-all",
                  active ? "bg-purple-600" : "bg-transparent"
                )} />
                <Icon size={20} />
                <span className="text-[10px] font-medium leading-tight">{label}</span>
              </div>
            </Link>
          );
        })}
      </nav>
    </>
  );
}
