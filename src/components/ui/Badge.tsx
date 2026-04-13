import { cn } from "@/lib/utils";

interface BadgeProps {
  children: React.ReactNode;
  variant?: "purple" | "green" | "yellow" | "red" | "gray" | "outline";
  size?: "sm" | "md";
  dot?: boolean;
  className?: string;
}

const variants = {
  purple:  "bg-purple-100 text-purple-700",
  green:   "bg-green-100 text-green-700",
  yellow:  "bg-yellow-100 text-yellow-700",
  red:     "bg-red-100 text-red-600",
  gray:    "bg-gray-100 text-gray-600",
  outline: "border border-purple-300 text-purple-700 bg-transparent",
};

export default function Badge({
  children,
  variant = "purple",
  size = "sm",
  dot = false,
  className,
}: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 font-medium rounded-full",
        size === "sm" ? "px-2.5 py-0.5 text-xs" : "px-3 py-1 text-sm",
        variants[variant],
        className
      )}
    >
      {dot && (
        <span
          className={cn(
            "w-1.5 h-1.5 rounded-full animate-pulse",
            variant === "green"  ? "bg-green-500"  :
            variant === "yellow" ? "bg-yellow-500" :
            variant === "red"    ? "bg-red-500"    :
            "bg-purple-500"
          )}
        />
      )}
      {children}
    </span>
  );
}
