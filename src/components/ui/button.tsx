import { ButtonHTMLAttributes, forwardRef } from "react";
import { cn } from "@/lib/utils";

type Variant = "primary" | "outline" | "ghost";

const variantClass: Record<Variant, string> = {
  primary:
    "bg-espresso-950 text-gold-300 ring-1 ring-gold-500/40 hover:bg-espresso-800 hover:ring-gold-400 hover:shadow-[0_8px_24px_-8px_rgba(200,162,76,0.5)] hover:-translate-y-0.5 active:translate-y-0",
  outline:
    "border border-gold-500 text-espresso-950 hover:bg-gold-500 hover:text-espresso-950",
  ghost: "text-ink-500 hover:bg-espresso-950/5",
};

export const Button = forwardRef<
  HTMLButtonElement,
  ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }
>(({ className, variant = "primary", ...props }, ref) => (
  <button
    ref={ref}
    className={cn(
      "inline-flex items-center justify-center rounded-full px-5 py-2 text-sm font-medium tracking-wide transition-all duration-300 disabled:opacity-40 disabled:pointer-events-none disabled:shadow-none",
      variantClass[variant],
      className
    )}
    {...props}
  />
));
Button.displayName = "Button";
