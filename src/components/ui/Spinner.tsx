import { cn } from "@/lib/utils";

export default function Spinner({ size = "md", className }: { size?: "sm" | "md" | "lg"; className?: string }) {
  const sizes = { sm: "w-4 h-4 border-2", md: "w-8 h-8 border-2", lg: "w-12 h-12 border-3" };
  return (
    <div
      className={cn(
        "rounded-full border-purple-200 border-t-purple-600 animate-spin",
        sizes[size],
        className
      )}
    />
  );
}
