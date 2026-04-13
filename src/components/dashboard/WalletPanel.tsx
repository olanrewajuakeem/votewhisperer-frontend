"use client";
import { motion } from "framer-motion";
import { Copy, CheckCheck, ExternalLink, LogIn, LogOut } from "lucide-react";
import { useState } from "react";
import Badge from "@/components/ui/Badge";
import { truncateAddress, formatNumber } from "@/lib/utils";
import type { WalletInfo } from "@/lib/api";

interface WalletPanelProps {
  wallet: WalletInfo;
  onConnect?: () => void;
  onDisconnect?: () => void;
}

export default function WalletPanel({ wallet, onConnect, onDisconnect }: WalletPanelProps) {
  const [copied, setCopied] = useState(false);
  const isConnected = !!wallet.address;

  const copy = () => {
    navigator.clipboard.writeText(wallet.address);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.97 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.4 }}
      className="bg-gradient-to-br from-purple-700 via-purple-600 to-purple-500 rounded-2xl p-6 text-white shadow-purple-lg relative overflow-hidden h-full"
    >
      <div className="absolute top-0 right-0 w-40 h-40 rounded-full bg-white/5 blur-3xl" />
      <div className="absolute bottom-0 left-0 w-32 h-32 rounded-full bg-purple-900/30 blur-2xl" />

      <div className="relative z-10 flex flex-col h-full">
        {/* Header row */}
        <div className="flex items-center justify-between mb-5">
          <div>
            <p className="text-purple-200 text-xs font-medium uppercase tracking-widest">Wallet</p>
            {isConnected ? (
              <div className="flex items-center gap-2 mt-1">
                <p className="font-mono text-sm font-semibold">{truncateAddress(wallet.address)}</p>
                <button onClick={copy} className="opacity-60 hover:opacity-100 transition-opacity">
                  {copied ? <CheckCheck size={13} /> : <Copy size={13} />}
                </button>
                <a
                  href={`https://bscscan.com/address/${wallet.address}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="opacity-60 hover:opacity-100 transition-opacity"
                >
                  <ExternalLink size={13} />
                </a>
              </div>
            ) : (
              <p className="text-purple-300 text-sm mt-1">Not connected</p>
            )}
          </div>

          <div className="flex items-center gap-2">
            <Badge variant={wallet.mode === "mock" ? "yellow" : "green"} dot>
              {wallet.mode === "mock" ? "Mock" : "Live"}
            </Badge>
            {isConnected ? (
              <button
                onClick={onDisconnect}
                title="Switch wallet"
                className="flex items-center gap-1 px-2.5 py-1 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-semibold transition-colors"
              >
                <LogOut size={11} />
                Switch
              </button>
            ) : (
              <button
                onClick={onConnect}
                className="flex items-center gap-1 px-2.5 py-1 rounded-xl bg-white/20 hover:bg-white/30 text-xs font-semibold transition-colors"
              >
                <LogIn size={11} />
                Connect
              </button>
            )}
          </div>
        </div>

        {/* Balances */}
        <div className="grid grid-cols-3 gap-3">
          {[
            { label: "BEAT",   value: formatNumber(wallet.beat_balance),   sub: "token" },
            { label: "veBEAT", value: formatNumber(wallet.vebeat_balance), sub: "voting power" },
            { label: "BNB",    value: wallet.bnb_balance != null ? wallet.bnb_balance.toFixed(4) : "—", sub: "gas" },
          ].map(({ label, value, sub }) => (
            <div key={label} className="bg-white/10 rounded-xl p-3 backdrop-blur-sm">
              <p className="text-purple-200 text-xs font-medium">{label}</p>
              <p className="text-white text-lg font-bold mt-0.5">{value}</p>
              <p className="text-purple-300 text-xs">{sub}</p>
            </div>
          ))}
        </div>

        {wallet.first_stake_acceleration_active && (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-4 flex items-center gap-2 bg-yellow-400/20 border border-yellow-400/30 rounded-xl px-3 py-2"
          >
            <span className="text-yellow-300 text-sm">⚡</span>
            <p className="text-xs text-yellow-200 font-medium">2× First-Stake Acceleration Active</p>
          </motion.div>
        )}
      </div>
    </motion.div>
  );
}
