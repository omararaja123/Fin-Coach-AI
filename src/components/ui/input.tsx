import { cn } from "@/lib/utils"
import { InputHTMLAttributes, forwardRef } from "react"

export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(
  ({ className, ...props }, ref) => (
    <input
      ref={ref}
      className={cn(
        "w-full rounded-xl border border-[#2a3050] bg-[#0f1117] px-4 py-3 text-[#f0f4ff] placeholder:text-[#4a5568] focus:outline-none focus:ring-2 focus:ring-[#4f9dff] focus:border-transparent transition-all text-sm",
        className
      )}
      {...props}
    />
  )
)
Input.displayName = "Input"
