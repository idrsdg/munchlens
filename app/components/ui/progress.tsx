"use client"

import * as React from "react"
import * as ProgressPrimitive from "@radix-ui/react-progress"

import { cn } from "@/lib/utils"
import { SPRING_UI, createSpringSystem } from "@/lib/motion/spring"

/** Çubuk yayla dolar (açılışta 0'dan, değer değişince o anki hızla); hareket azaltılmışsa anında. */
function useSpringFill(value: number) {
  const ref = React.useRef<HTMLDivElement>(null)
  const m = React.useRef<{ set: (v: number) => void } | null>(null)
  React.useLayoutEffect(() => {
    const sys = createSpringSystem({
      onFrame: () => {
        if (ref.current) ref.current.style.transform = `translateX(-${(100 - Math.max(0, Math.min(100, sys.value(s)))).toFixed(2)}%)`
      },
    })
    const s = sys.add(0, SPRING_UI, 0.05)
    m.current = { set: (v) => sys.set(s, v) }
    return () => { sys.stop(); m.current = null }
  }, [])
  React.useLayoutEffect(() => { m.current?.set(value) }, [value])
  return ref
}

const Progress = React.forwardRef<
  React.ElementRef<typeof ProgressPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof ProgressPrimitive.Root>
>(({ className, value, ...props }, ref) => {
  const fill = useSpringFill(value || 0)
  return (
    <ProgressPrimitive.Root
      ref={ref}
      className={cn(
        "relative h-1.5 w-full overflow-hidden rounded-full bg-rule-2",
        className
      )}
      value={value}
      {...props}
    >
      <ProgressPrimitive.Indicator
        ref={fill}
        className="h-full w-full flex-1 rounded-full bg-ink"
        style={{ transform: "translateX(-100%)" }}
      />
    </ProgressPrimitive.Root>
  )
})
Progress.displayName = ProgressPrimitive.Root.displayName

export { Progress }
