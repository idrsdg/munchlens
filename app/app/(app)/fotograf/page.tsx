"use client";

import { useState } from "react";
import { Camera, Search, Barcode, ArrowRight } from "lucide-react";
import FotografYukle from "@/components/fotograf-yukle/fotograf-yukle";
import YemekAra from "@/components/yemek-ara/yemek-ara";
import BarkodScanner from "@/components/barkod-scanner/barkod-scanner";
import { useRouter } from "next/navigation";
import { SlidingPill } from "@/components/motion/sliding-pill";
import PressButton from "@/components/motion/press-button";
import PageHead from "@/components/brand/page-head";
import { useT } from "@/lib/i18n/context";

type ModalType = "photo" | "search" | "barcode" | null;

export default function FotografPage() {
  const router = useRouter();
  const t = useT();
  const [modal, setModal] = useState<ModalType>(null);
  const [selectedMeal, setSelectedMeal] = useState("ogle");
  const today = new Date().toISOString().split("T")[0];

  const MEAL_OPTIONS = [
    { value: "kahvalti", label: t.addFood.breakfast },
    { value: "ogle", label: t.addFood.lunch },
    { value: "aksam", label: t.addFood.dinner },
    { value: "ara_ogun", label: t.addFood.snack },
  ];
  const METHODS = [
    { key: "photo" as const, icon: Camera, title: t.addFood.photoTitle, desc: t.addFood.photoDesc, no: "01" },
    { key: "search" as const, icon: Search, title: t.addFood.searchTitle, desc: t.addFood.searchDesc, no: "02" },
    { key: "barcode" as const, icon: Barcode, title: t.addFood.barcodeTitle, desc: t.addFood.barcodeDesc, no: "03" },
  ];

  function onSuccess() {
    setModal(null);
    router.push("/dashboard");
  }

  return (
    <div className="mx-auto max-w-[780px] px-[18px] pb-10 pt-6 md:px-12 md:pt-9">
      <PageHead eyebrow={`${t.nav.dashboard} · ${MEAL_OPTIONS.find((m) => m.value === selectedMeal)?.label ?? ""}`} title={t.addFood.title} subtitle={t.addFood.subtitle} />

      {/* Öğün seçimi: seçim zemini tek düğüm, öğün değişince yeni hapın altına yayla kayar (2B). */}
      <div role="radiogroup" aria-label={t.addFood.subtitle} className="group/pill relative grid grid-cols-2 gap-1 rounded-[18px] bg-foreground/[0.05] p-1 sm:grid-cols-4 sm:rounded-full">
        <SlidingPill activeKey={selectedMeal} className="rounded-full bg-card shadow-[var(--sh-1)]" />
        {MEAL_OPTIONS.map((m) => {
          const on = selectedMeal === m.value;
          return (
            <PressButton
              key={m.value}
              role="radio"
              aria-checked={on}
              data-pill-key={m.value}
              onClick={() => setSelectedMeal(m.value)}
              className={`relative h-11 rounded-full text-sm font-semibold transition-colors duration-200 ${
                on
                  ? "bg-card text-foreground shadow-[var(--sh-1)] group-data-[pill-ready]/pill:bg-transparent group-data-[pill-ready]/pill:shadow-none"
                  : "text-ink-2 hover:text-foreground"
              }`}
            >
              {m.label}
            </PressButton>
          );
        })}
      </div>

      {/* Ekleme yöntemleri */}
      <div className="mt-6 space-y-3">
        {METHODS.map(({ key, icon: Icon, title, desc, no }) => (
          <PressButton
            key={key}
            amount={0.5}
            onClick={() => setModal(key)}
            className="ml-panel group flex w-full items-center gap-4 p-4 text-left transition-shadow hover:shadow-[var(--sh-3)] md:p-5"
          >
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-[12px] bg-background shadow-[inset_0_0_0_1px_var(--panel-edge)]">
              <Icon className="h-[22px] w-[22px] text-ink" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="ml-cap block text-ink-3">No. {no}</span>
              <span className="mt-1 block font-display text-[20px] leading-tight tracking-[-0.015em]">{title}</span>
              <span className="mt-0.5 block text-[13.5px] text-ink-2">{desc}</span>
            </span>
            <ArrowRight className="h-4 w-4 shrink-0 text-ink-3 transition-colors group-hover:text-persimmon" />
          </PressButton>
        ))}
      </div>

      {/* Modallar */}
      {modal === "photo" && (
        <FotografYukle mealType={selectedMeal} date={today} onClose={() => setModal(null)} onSuccess={onSuccess} />
      )}
      {modal === "search" && (
        <YemekAra mealType={selectedMeal} date={today} onClose={() => setModal(null)} onSuccess={onSuccess} />
      )}
      {modal === "barcode" && (
        <BarkodScanner mealType={selectedMeal} date={today} onClose={() => setModal(null)} onSuccess={onSuccess} />
      )}
    </div>
  );
}
