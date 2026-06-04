import { cn } from "@/lib/utils"
import { HTMLAttributes } from "react"

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: "default" | "success" | "warning" | "danger" | "info" | "purple"
}

export function Badge({ className, variant = "default", ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold",
        {
          "bg-[#2a3050] text-[#8b9bb8]": variant === "default",
          "bg-[#003d30] text-[#00d4aa]": variant === "success",
          "bg-[#3d2800] text-[#ff8c42]": variant === "warning",
          "bg-[#3d0015] text-[#ff4d6d]": variant === "danger",
          "bg-[#002a4d] text-[#4f9dff]": variant === "info",
          "bg-[#250050] text-[#9b6dff]": variant === "purple",
        },
        className
      )}
      {...props}
    />
  )
}
