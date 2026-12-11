"use client";

import { useState, useRef, useEffect, useLayoutEffect } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, useSheetClose } from "@/components/ui/sheet";
import { Camera, X, Loader2, ArrowRight, Sparkles } from "lucide-react";
import { useT } from "@/lib/i18n/context";
import { cn } from "@/lib/utils";
import { usePress } from "@/components/motion/press";
import SpecimenScan, { type ScanFoodItem } from "@/components/analysis/specimen-scan";
import Dials from "@/components/instrument/dials";
import { createSpringSystem } from "@/lib/motion/spring";

type DetectedFood = ScanFoodItem;

interface Props {
  mealType: string;
  date: string;
  onClose: () => void;
  onSuccess: () => void;
}

type Goals = { kcal: number; p: number; c: number; f: number };
/** Kullanıcı hedefi okunamazsa (çevrimdışı, önizleme) genel başvuru değerleri. */
const DEFAULT_GOALS: Goals = { kcal: 2000, p: 150, c: 200, f: 65 };

/** Kalori sayacı: kritik sönümlü yayla sayar (hedefi geçmez); hareket azaltılmışsa anında. */
function KcalCount({ value, play, locale }: { value: number; play: boolean; locale: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const m = useRef<{ set: (v: number) => void } | null>(null);
  useLayoutEffect(() => {
    const nf = new Intl.NumberFormat(locale, { maximumFractionDigits: 0 });
    const sys = createSpringSystem({ onFrame: () => { if (ref.current) ref.current.textContent = nf.format(Math.max(0, sys.value(s))); } });
    const s = sys.add(0, { stiffness: 90, damping: 19 }, 0.5);
    m.current = { set: (v) => sys.set(s, v) };
    return () => { sys.stop(); m.current = null; };
  }, [locale]);
  useLayoutEffect(() => { if (play) m.current?.set(value); }, [value, play]);
  return <span ref={ref} className="ml-num">0</span>;
}

export default function FotografYukle({ mealType, date, onClose, onSuccess }: Props) {
  const [sheetOpen, closeSheet] = useSheetClose(onClose);
  const t = useT();
  const fileRef = useRef<HTMLInputElement>(null);
  const pickPress = usePress<HTMLButtonElement>(0.4);
  const [preview, setPreview] = useState<string | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [detected, setDetected] = useState<DetectedFood[]>([]);
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const [ready, setReady] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [goals, setGoals] = useState<Goals>(DEFAULT_GOALS);
  // Günlük ücretsiz hak (sunucu sayar; burada yalnız gösterilir). null = bilinmiyor → hiçbir şey gösterme.
  const [remaining, setRemaining] = useState<number | null>(null);
  const limitReached = remaining === 0;

  useEffect(() => {
    let live = true;
    fetch("/api/ai/fotograf-analiz")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => { if (live && d && typeof d.remaining === "number") setRemaining(d.remaining); })
      .catch(() => {});
    // Kadran ölçekleri için kullanıcının günlük hedefleri (okunamazsa başvuru değerleri kalır).
    fetch("/api/kullanici")
      .then((r) => (r.ok ? r.json() : null))
      .then((u) => {
        if (!live || !u || typeof u.dailyCalorieGoal !== "number") return;
        setGoals({ kcal: u.dailyCalorieGoal || 2000, p: u.proteinGoalG || 150, c: u.carbGoalG || 200, f: u.fatGoalG || 65 });
      })
      .catch(() => {});
    return () => { live = false; };
  }, []);

  const MEAL_LABELS: Record<string, string> = {
    kahvalti: t.dashboard.breakfast,
    ogle: t.dashboard.lunch,
    aksam: t.dashboard.dinner,
    ara_ogun: t.dashboard.snack,
  };

  function reset() {
    setDetected([]);
    setReady(false);
  }

  function handleFile(file: File) {
    const reader = new FileReader();
    reader.onload = (e) => {
      setPreview(e.target?.result as string);
      reset();
    };
    reader.readAsDataURL(file);
  }

  async function analyzePhoto() {
    if (!preview) return;
    setAnalyzing(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append("base64", preview);

      const res = await fetch("/api/ai/fotograf-analiz", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();

      if (res.status === 429 && data.code === "photo_limit") {
        setRemaining(0);
        return;
      }
      if (!res.ok) {
        setError(data.error || t.photo.analysisFailed);
        return;
      }
      if (typeof data.remaining === "number") setRemaining(data.remaining);

      setReady(false);
      setDetected(data.foods || []);
      setSelected(new Set((data.foods || []).map((_: unknown, i: number) => i)));
    } catch {
      setError(t.photo.connectionError);
    } finally {
      setAnalyzing(false);
    }
  }

  async function saveSelected() {
    setSaving(true);
    const toSave = detected.filter((_, i) => selected.has(i));

    try {
      await Promise.all(
        toSave.map((food) =>
          fetch("/api/log", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              date,
              mealType,
              foodName: food.name,
              portionGrams: food.portionGrams,
              portionDescription: food.portionDescription,
              calories: food.calories,
              proteinG: food.protein,
              carbG: food.carbs,
              fatG: food.fat,
              source: "photo",
              aiConfidence: food.confidence,
            }),
          })
        )
      );
      onSuccess();
    } catch {
      setError(t.photo.saveFailed);
    } finally {
      setSaving(false);
    }
  }

  function toggle(i: number) {
    const next = new Set(selected);
    if (next.has(i)) next.delete(i);
    else next.add(i);
    setSelected(next);
  }

  const chosen = detected.filter((_, i) => selected.has(i));
  const tot = chosen.reduce((a, f) => ({ kcal: a.kcal + f.calories, p: a.p + f.protein, c: a.c + f.carbs, f: a.f + f.fat }), { kcal: 0, p: 0, c: 0, f: 0 });
  const has = detected.length > 0;
  const nf0 = new Intl.NumberFormat(t.dateLocale, { maximumFractionDigits: 0 });
  const status = analyzing || (has && !ready);

  return (
    <Sheet open={sheetOpen} onOpenChange={(o) => { if (!o) closeSheet(); }}>
      <SheetContent side="bottom" className="h-[92vh] overflow-y-auto rounded-t-[22px] px-[18px] md:px-8">
        <div className={cn("mx-auto w-full", has ? "max-w-[1180px]" : preview ? "max-w-[760px]" : "max-w-xl")}>
          <SheetHeader className="text-left">
            <div className="ml-cap">{t.photo.title} · {MEAL_LABELS[mealType]}</div>
            <div className="flex items-end justify-between gap-4">
              <SheetTitle className="ml-display text-[32px] leading-none md:text-[40px]">
                {has ? <>{t.photo.detected} <span className="text-ink-3">· {detected.length}</span></> : t.photo.selectPhoto}
              </SheetTitle>
              {(analyzing || has) && (
                <span role="status" className="mb-1 inline-flex shrink-0 items-center gap-2 font-mono text-[11px] font-medium uppercase tracking-[0.05em] text-ink-2">
                  <i className={cn("inline-block h-1.5 w-1.5 rounded-full", status ? "ml-dot" : "bg-ink")} />
                  {status ? t.landing.aiStepAnalyzing : t.landing.aiStepReady}
                </span>
              )}
            </div>
          </SheetHeader>

          <div className={cn("mt-6 grid items-start gap-6", has && "lg:grid-cols-[minmax(0,1fr)_360px]")}>
            <div className="space-y-4">
              {!preview ? (
                <button
                  ref={pickPress}
                  type="button"
                  className="block w-full rounded-[14px] border border-dashed border-foreground/25 bg-card/60 p-10 text-center transition-colors hover:border-foreground/60"
                  onClick={() => fileRef.current?.click()}
                >
                  <span className="mx-auto mb-4 grid h-12 w-12 place-items-center rounded-[12px] bg-background shadow-[inset_0_0_0_1px_var(--panel-edge)]">
                    <Camera className="h-6 w-6" />
                  </span>
                  <span className="block font-display text-[22px]">{t.photo.selectPhoto}</span>
                  <span className="mt-1 block text-sm text-ink-2">{t.photo.fromGallery}</span>
                </button>
              ) : (
                <SpecimenScan
                  photo={preview}
                  alt={t.photo.photoAlt}
                  foods={has ? detected : null}
                  scanning={analyzing}
                  selected={selected}
                  onToggle={toggle}
                  onDone={() => setReady(true)}
                  locale={t.dateLocale}
                  macroAbbr={{ p: t.landing.macroAbbrP, c: t.landing.macroAbbrC, f: t.landing.macroAbbrF }}
                >
                  <Button
                    size="icon"
                    variant="secondary"
                    className="ml-glass absolute right-2.5 top-2.5 h-9 w-9 text-foreground"
                    aria-label={t.photo.removePhoto}
                    onClick={() => { setPreview(null); reset(); }}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </SpecimenScan>
              )}
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                capture="environment"
                className="hidden"
                onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
              />
              {has && (
                <div className="flex justify-between font-mono text-[11px] text-ink-3">
                  <span>{t.photo.tapToToggle} · {t.photo.portionNote}</span>
                </div>
              )}

              {/* Hak doldu: sakin bir kart + fiyatsız üst paket bağlantısı */}
              {limitReached && !has && (
                <div data-in className="ml-rise ml-panel p-6" role="status">
                  <div className="ml-cap text-ink-3">{t.photo.quotaLeft.replace("{n}", "0")}</div>
                  <p className="mt-2 font-display text-[24px] leading-tight">{t.photo.limitTitle}</p>
                  <p className="mt-1 text-[15px] text-ink-2">{t.photo.limitDesc}</p>
                  <Button asChild variant="accent" className="mt-4">
                    <Link href="/ust-paket"><Sparkles />{t.photo.upgradeCta} <ArrowRight /></Link>
                  </Button>
                </div>
              )}

              {preview && !has && !limitReached && (
                <Button data-ml-analyze size="lg" className="w-full" onClick={analyzePhoto} disabled={analyzing}>
                  {analyzing ? <><Loader2 className="animate-spin" />{t.photo.analyzing}</> : <><Camera />{t.photo.analyzeBtn}</>}
                </Button>
              )}

              {/* Kalan hak: sessiz mono satır + iki yuva */}
              {remaining !== null && remaining > 0 && !has && (
                <p className="flex items-center justify-center gap-2 font-mono text-[12px] text-ink-2">
                  <span aria-hidden className="inline-flex gap-[3px]">
                    {[0, 1].map((k) => <i key={k} className={cn("block h-3.5 w-1.5 rounded-[2px] border border-ink", k >= remaining && "bg-ink")} />)}
                  </span>
                  {remaining === 1 ? t.photo.quotaLeftOne : t.photo.quotaLeft.replace("{n}", String(remaining))}
                </p>
              )}

              {error && (
                <div role="alert" className="rounded-[10px] border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">{error}</div>
              )}
            </div>

            {/* Okuma paneli: önce kalori sayar, sonra kadranlar döner (etiketler damgalanınca). */}
            {has && (
              <aside data-in={ready || undefined} className="ml-rise grid gap-3.5">
                <div className="ml-panel overflow-hidden">
                  <div className="px-5 pb-[18px] pt-4">
                    <div className="ml-cap mb-3 text-ink-3">{t.photo.mealTotal}</div>
                    <div className="flex items-baseline gap-2.5">
                      <span className="text-[60px] font-normal leading-[0.9] tracking-[-0.05em]"><KcalCount value={tot.kcal} play={ready} locale={t.dateLocale} /></span>
                      <span className="font-display text-[18px] text-ink-2">kcal</span>
                    </div>
                    <div className="mt-3.5 h-1 overflow-hidden rounded-full bg-rule-2">
                      <i className="block h-full rounded-full bg-ink transition-[width] duration-700 ease-out" style={{ width: ready ? `${Math.min(100, (tot.kcal / goals.kcal) * 100)}%` : 0 }} />
                    </div>
                    <div className="mt-3 flex justify-between font-mono text-[11px] text-ink-3">
                      <span>{t.photo.dailyShare.replace("{n}", nf0.format((tot.kcal / goals.kcal) * 100))}</span>
                      <span>{t.photo.goalShort.replace("{n}", nf0.format(goals.kcal))}</span>
                    </div>
                  </div>
                  <div className="border-t border-rule-2 px-3 pb-4 pt-3">
                    <Dials
                      play={ready}
                      delay={0.15}
                      locale={t.dateLocale}
                      goalWord={t.photo.goalWord}
                      items={[
                        { key: "p", label: t.dashboard.protein, unit: "g", value: tot.p, goal: goals.p },
                        { key: "c", label: t.dashboard.carbs, unit: "g", value: tot.c, goal: goals.c },
                        { key: "f", label: t.dashboard.fat, unit: "g", value: tot.f, goal: goals.f },
                      ]}
                    />
                  </div>
                </div>
                <Button size="lg" className="w-full" disabled={selected.size === 0 || saving} onClick={saveSelected}>
                  {saving ? <><Loader2 className="animate-spin" /> {t.common.saving}</> : <>{t.photo.saveSelected} <ArrowRight /></>}
                </Button>
                <Button variant="outline" className="w-full" onClick={closeSheet}>{t.common.cancel}</Button>
                <p className="font-mono text-[11px] text-ink-3">{selected.size} {t.photo.selectedCount}</p>
              </aside>
            )}
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
