"use client";

import { forwardRef, type ButtonHTMLAttributes } from "react";
import { useMergedRefs, usePress } from "./press";

/** Düz `<button>` + basma ezilmesi (ui/Button kullanmayan seçim düğmeleri, çipler, liste satırları için). */
const PressButton = forwardRef<HTMLButtonElement, ButtonHTMLAttributes<HTMLButtonElement> & { amount?: number }>(
  ({ amount = 1, type = "button", ...props }, ref) => {
    const press = usePress<HTMLButtonElement>(amount);
    const merged = useMergedRefs(ref, press);
    return <button ref={merged} type={type} {...props} />;
  },
);
PressButton.displayName = "PressButton";
export default PressButton;
