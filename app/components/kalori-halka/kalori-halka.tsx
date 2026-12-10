"use client";

import { useLayoutEffect, useRef } from "react";
import { createSpringSystem, SPRING_SOFT, type Spring, type SpringSystem } from "@/lib/motion/spring";

interface Props {
  consumed: number;
  goal: number;
  size?: number;
}

/**
 * Günlük kalori halkası. Açılışta ve değer değişince yayla dolar (kesilebilir; hareket azaltılmışsa anında).
 * Yüzde metni halkayla aynı yaydan okunur ama taşmaz (gerçek değeri geçip geri dönmez).
 */
export default function KaloriHalka({ consumed, goal, size = 120 }: Props) {
  const percent = Math.min(100, (consumed / goal) * 100);
  const radius = (size - 16) / 2;

  const isOver = consumed > goal;
  const strokeColor = isOver ? "#ef4444" : percent > 80 ? "#f97316" : "#22c55e";

  const arcRef = useRef<SVGCircleElement>(null);
  const textRef = useRef<HTMLSpanElement>(null);
  const m = useRef<{ sys: SpringSystem; p: Spring; label: Spring } | null>(null);

  useLayoutEffect(() => {
    const sys = createSpringSystem({
      onFrame: () => {
        const s = m.current;
        if (!s) return;
        const p = Math.max(0, sys.value(s.p));
        const arc = arcRef.current;
        if (arc) {
          arc.setAttribute("stroke-dasharray", `${Math.min(100.5, p).toFixed(2)} 100`);
          arc.style.opacity = p > 0.3 ? "1" : "0"; // 0'da yuvarlak uç nokta bırakmasın
        }
        if (textRef.current) textRef.current.textContent = `${Math.round(Math.max(0, sys.value(s.label)))}%`;
      },
    });
    m.current = { sys, p: sys.add(0, SPRING_SOFT, 0.01), label: sys.add(0, { stiffness: 90, damping: 20 }, 0.05) };
    return () => { sys.stop(); m.current = null; };
  }, []);

  useLayoutEffect(() => {
    const s = m.current;
    if (!s) return;
    s.sys.set(s.p, percent);
    s.sys.set(s.label, percent);
  }, [percent]);

  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        {/* Arka plan çemberi */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="currentColor"
          className="text-muted"
          strokeWidth={10}
        />
        {/* İlerleme çemberi (pathLength 100: desen doğrudan yüzde) */}
        <circle
          ref={arcRef}
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={strokeColor}
          strokeWidth={10}
          strokeLinecap="round"
          pathLength={100}
          strokeDasharray="0 100"
          style={{ transition: "stroke 0.3s ease", opacity: 0 }}
        />
      </svg>
      {/* Merkezdeki metin */}
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span ref={textRef} className="text-lg font-bold text-foreground tabular-nums">0%</span>
        <span className="text-xs text-muted-foreground">dolu</span>
      </div>
    </div>
  );
}
