"use client"

import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"
import { useMergedRefs, usePress } from "@/components/motion/press"

/** Hap (pill) düğmeler: mürekkep dolgu (varsayılan), persimmon vurgu (accent), ince çizgili hayalet (outline). */
const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full text-sm font-semibold tracking-[0.005em] ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default:
          "bg-primary text-primary-foreground shadow-[inset_0_1px_0_rgb(255_255_255/8%),0_6px_16px_-6px_rgb(21_24_29/45%)] hover:bg-primary/90 dark:shadow-[0_6px_16px_-8px_rgb(0_0_0/60%)]",
        accent:
          "bg-persimmon text-white shadow-[0_6px_18px_-6px_color-mix(in_srgb,var(--persimmon)_60%,transparent)] hover:bg-persimmon-ink dark:hover:bg-persimmon/90",
        destructive:
          "bg-destructive text-white hover:bg-destructive/90",
        outline:
          "border border-foreground/20 bg-transparent text-foreground hover:border-foreground hover:bg-foreground/[0.03]",
        secondary:
          "bg-secondary text-secondary-foreground hover:bg-secondary/80",
        ghost: "text-foreground hover:bg-foreground/[0.06]",
        link: "text-foreground underline decoration-persimmon underline-offset-4 hover:decoration-2",
      },
      size: {
        default: "h-11 px-5",
        sm: "h-9 px-4 text-[13.5px]",
        lg: "h-[52px] px-7 text-[15.5px]",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean
  /** Basma ezilmesi (yay). Varsayılan açık; ikon gibi küçük düğmelerde de aynı his. */
  press?: boolean
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, press = true, ...props }, ref) => {
    const Comp = asChild ? Slot : "button"
    const pressRef = usePress<HTMLButtonElement>(press ? 1 : 0)
    const merged = useMergedRefs(ref, press ? pressRef : undefined)
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={merged}
        {...props}
      />
    )
  }
)
Button.displayName = "Button"

export { Button, buttonVariants }
