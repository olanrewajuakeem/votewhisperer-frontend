"use client";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface StatCardProps {
  label: string;
  value: string | number;
  sub?: string;
  icon: React.ReactNode;
  trend?: "up" | "down" | "neutral";
  color?: "purple" | "green" | "yellow" | "blue";
  delay?: number;
}

const colors = {
  purple: { bg: "bg-purple-50",   icon: "bg-purple-100 text-purple-600", border: "border-purple-100" },
  green:  { bg: "bg-green-50",    icon: "bg-green-100 text-green-600",   border: "border-green-100" },
  yellow: { bg: "bg-yellow-50",   icon: "bg-yellow-100 text-yellow-600", border: "border-yellow-100" },
  blue:   { bg: "bg-blue-50",     icon: "bg-blue-100 text-blue-600",     border: "border-blue-100" },
};

export default function StatCard({ label, value, sub, icon, color = "purple", delay = 0 }: StatCardProps) {
  const c = colors[color];
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.4, ease: "easeOut" }}
      whileHover={{ y: -3, boxShadow: "0 8px 32px rgba(124,58,237,0.13)" }}
      className={cn("bg-white rounded-2xl border p-6 flex items-start gap-4 transition-all duration-200", c.border)}
    >
      <div className={cn("p-3 rounded-xl shrink-0", c.icon)}>
        {icon}
      </div>
      <div className="min-w-0">
        <p className="text-xs text-gray-500 font-medium uppercase tracking-wide">{label}</p>
        <p className="text-2xl font-bold text-gray-900 mt-0.5 truncate">{value}</p>
        {sub && <p className="text-xs text-gray-400 mt-1">{sub}</p>}
      </div>
    </motion.div>
  );
}
