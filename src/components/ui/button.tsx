"use client"

import { cn } from "@/lib/utils"
import { ButtonHTMLAttributes, forwardRef } from "react"

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost" | "outline" | "danger"
  size?: "sm" | "md" | "lg"
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size = "md", ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={cn(
          "inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2",
          {
            "bg-[#4f9dff] text-white hover:bg-[#3b8de8] active:scale-95 focus-visible:ring-[#4f9dff]":
              variant === "primary",
            "bg-[#1a1f2e] text-[#f0f4ff] border border-[#2a3050] hover:border-[#4f9dff] hover:bg-[#232840]":
              variant === "secondary",
            "text-[#8b9bb8] hover:text-[#f0f4ff] hover:bg-[#1a1f2e]": variant === "ghost",
            "border border-[#2a3050] text-[#f0f4ff] hover:bg-[#1a1f2e]": variant === "outline",
            "bg-[#ff4d6d] text-white hover:bg-[#e8364f]": variant === "danger",
          },
          {
            "px-3 py-1.5 text-sm": size === "sm",
            "px-5 py-2.5 text-base": size === "md",
            "px-8 py-4 text-lg": size === "lg",
          },
          className
        )}
        {...props}
      />
    )
  }
)
Button.displayName = "Button"
