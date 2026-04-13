"use client";
import { motion, HTMLMotionProps } from "framer-motion";
import { cn } from "@/lib/utils";

interface CardProps extends Omit<HTMLMotionProps<"div">, "children"> {
  children: React.ReactNode;
  glow?: boolean;
  hover?: boolean;
  padding?: "none" | "sm" | "md" | "lg";
}

export default function Card({
  children,
  glow = false,
  hover = false,
  padding = "md",
  className,
  ...props
}: CardProps) {
  const paddings = { none: "", sm: "p-4", md: "p-6", lg: "p-8" };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
      whileHover={hover ? { y: -2, boxShadow: "0 8px 40px rgba(124,58,237,0.2)" } : undefined}
      className={cn(
        "bg-white rounded-2xl border border-purple-100",
        glow ? "shadow-purple-md" : "shadow-sm",
        paddings[padding],
        className
      )}
      {...props}
    >
      {children}
    </motion.div>
  );
}
