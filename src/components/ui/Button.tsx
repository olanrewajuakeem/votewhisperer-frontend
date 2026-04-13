"use client";
import { motion, HTMLMotionProps } from "framer-motion";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface ButtonProps extends Omit<HTMLMotionProps<"button">, "children"> {
  children: React.ReactNode;
  variant?: "primary" | "secondary" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
  loading?: boolean;
  icon?: React.ReactNode;
}

const variants = {
  primary:
    "bg-gradient-to-r from-purple-700 to-purple-500 text-white shadow-purple-md hover:shadow-purple-lg hover:from-purple-600 hover:to-purple-400",
  secondary:
    "bg-purple-50 text-purple-700 border border-purple-200 hover:bg-purple-100 hover:border-purple-300",
  ghost:
    "bg-transparent text-purple-600 hover:bg-purple-50",
  danger:
    "bg-gradient-to-r from-red-600 to-red-400 text-white shadow-sm hover:shadow-md",
};

const sizes = {
  sm:  "px-3 py-1.5 text-sm rounded-lg gap-1.5",
  md:  "px-5 py-2.5 text-sm rounded-xl gap-2",
  lg:  "px-7 py-3.5 text-base rounded-2xl gap-2.5",
};

export default function Button({
  children,
  variant = "primary",
  size = "md",
  loading = false,
  icon,
  className,
  disabled,
  ...props
}: ButtonProps) {
  return (
    <motion.button
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.97 }}
      transition={{ type: "spring", stiffness: 400, damping: 17 }}
      disabled={disabled || loading}
      className={cn(
        "inline-flex items-center justify-center font-semibold transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed select-none",
        variants[variant],
        sizes[size],
        className
      )}
      {...props}
    >
      {loading ? (
        <Loader2 className="animate-spin shrink-0" size={16} />
      ) : icon ? (
        <span className="shrink-0">{icon}</span>
      ) : null}
      {children}
    </motion.button>
  );
}
