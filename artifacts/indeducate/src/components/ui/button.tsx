import * as React from "react"
import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "default" | "outline" | "ghost" | "link" | "secondary" | "white" | "whiteOutline"
  size?: "default" | "sm" | "lg" | "icon"
  asChild?: boolean
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "default", size = "default", ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={cn(
          "inline-flex items-center justify-center whitespace-nowrap rounded-xl font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 active:scale-[0.98]",
          {
            "bg-brand-orange text-white shadow-lg shadow-brand-orange/20 hover:bg-brand-orange/90 hover:shadow-xl hover:shadow-brand-orange/30 hover:-translate-y-0.5": variant === "default",
            "border-2 border-brand-blue text-brand-blue hover:bg-brand-blue hover:text-white": variant === "outline",
            "bg-brand-blue text-white shadow-lg shadow-brand-blue/20 hover:bg-brand-blue/90 hover:shadow-xl hover:shadow-brand-blue/30 hover:-translate-y-0.5": variant === "secondary",
            "bg-white text-brand-navy shadow-md hover:bg-gray-50 hover:shadow-lg hover:-translate-y-0.5": variant === "white",
            "border-2 border-white text-white hover:bg-white hover:text-brand-navy": variant === "whiteOutline",
            "hover:bg-accent hover:text-accent-foreground": variant === "ghost",
            "text-primary underline-offset-4 hover:underline": variant === "link",
            "h-10 px-4 py-2": size === "default",
            "h-9 px-3 text-sm": size === "sm",
            "h-12 px-8 text-lg": size === "lg",
            "h-10 w-10": size === "icon",
          },
          className
        )}
        {...props}
      />
    )
  }
)
Button.displayName = "Button"

export { Button }
