"use client";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { RefreshCw, Wifi, WifiOff } from "lucide-react";
import Badge from "@/components/ui/Badge";
import { api } from "@/lib/api";

interface HeaderProps {
  title: string;
  subtitle?: string;
}

export default function Header({ title, subtitle }: HeaderProps) {
  const [mode, setMode]       = useState<string | null>(null);
  const [online, setOnline]   = useState<boolean | null>(null);
  const [checking, setChecking] = useState(false);

  const check = async () => {
    setChecking(true);
    try {
      const data = await api.root();
      setMode(data.mode);
      setOnline(true);
    } catch {
      setOnline(false);
    } finally {
      setChecking(false);
    }
  };

  useEffect(() => { check(); }, []);

  return (
    <header className="h-14 md:h-16 bg-white border-b border-purple-100 flex items-center justify-between px-4 md:px-8 sticky top-14 md:top-0 z-30">
      <motion.div
        initial={{ opacity: 0, y: -6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        <h1 className="text-lg font-bold text-gray-900">{title}</h1>
        {subtitle && <p className="text-xs text-gray-400 mt-0.5">{subtitle}</p>}
      </motion.div>

      <div className="flex items-center gap-3">
        {mode && (
          <Badge variant={mode === "mock" ? "yellow" : "green"} dot>
            {mode === "mock" ? "Mock Mode" : "Live Mode"}
          </Badge>
        )}

        <div className="flex items-center gap-1.5 text-xs font-medium">
          {online === null ? (
            <span className="text-gray-400">Connecting…</span>
          ) : online ? (
            <>
              <Wifi size={14} className="text-green-500" />
              <span className="text-green-600">API Online</span>
            </>
          ) : (
            <>
              <WifiOff size={14} className="text-red-400" />
              <span className="text-red-500">API Offline</span>
            </>
          )}
        </div>

        <button
          onClick={check}
          disabled={checking}
          className="p-1.5 rounded-lg hover:bg-purple-50 text-gray-400 hover:text-purple-600 transition-colors"
        >
          <RefreshCw size={14} className={checking ? "animate-spin" : ""} />
        </button>
      </div>
    </header>
  );
}
