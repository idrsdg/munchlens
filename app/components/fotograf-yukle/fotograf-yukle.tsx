"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Sheet, SheetContent, SheetHeader, SheetTitle, useSheetClose } from "@/components/ui/sheet";
import { Camera, X, Check, Loader2, Sparkles } from "lucide-react";
import { useT } from "@/lib/i18n/context";
import { cn } from "@/lib/utils";
import MealScan from "@/components/motion/meal-scan";
import { usePress } from "@/components/motion/press";

interface DetectedFood {
  name: string;
  portionDescription: string;
  portionGrams: number;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  confidence: number;
}

interface Props {
  mealType: string;
  date: string;
  onClose: () => void;
  onSuccess: () => void;
}

/** Tespit edilen yemek satırı: gerçek düğme (aria-pressed), basma ezilmesi; karo halkaya varınca belirir. */
function FoodRow({ food, on, arrived, onToggle }: { food: DetectedFood; on: boolean; arrived: boolean; onToggle: () => void }) {
  const press = usePress<HTMLButtonElement>(0.5);
  return (
    <button
      ref={press}
      type="button"
      aria-pressed={on}
      onClick={onToggle}
      data-in={arrived || undefined}
      className={cn(
        "ml-rise w-full rounded-xl border bg-card px-4 py-3 text-left transition-[background-color,border-color,opacity] duration-200",
        on ? "border-primary/60 bg-primary/5 dark:bg-primary/10" : "border-border opacity-60",
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="font-medium text-sm truncate">{food.name}</span>
            <Badge
              variant="outline"
              className={`text-xs ${food.confidence > 0.8 ? "border-green-400 text-green-600 dark:text-green-400" : "border-yellow-400 text-yellow-600 dark:text-yellow-400"}`}
            >
              {Math.round(food.confidence * 100)}%
            </Badge>
          </div>
          <p className="text-xs text-muted-foreground mt-0.5">{food.portionDescription}</p>
          <div className="flex gap-3 mt-1.5 text-xs text-muted-foreground">
            <span>P: {food.protein}g</span>
            <span>K: {food.carbs}g</span>
            <span>Y: {food.fat}g</span>
          </div>
        </div>
        <div className="text-right shrink-0">
          <span className="font-bold text-primary tabular-nums">{Math.round(food.calories)}</span>
          <span className="text-xs text-muted-foreground block">kcal</span>
          <Check className={cn("ml-auto mt-1 h-4 w-4 text-primary transition-opacity", on ? "opacity-100" : "opacity-0")} />
        </div>
      </div>
    </button>
  );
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
  const [arrived, setArrived] = useState<Set<number>>(new Set());
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // Günlük ücretsiz hak (sunucu sayar; burada yalnız gösterilir). null = bilinmiyor → hiçbir şey gösterme.
  const [remaining, setRemaining] = useState<number | null>(null);
  const limitReached = remaining === 0;

  useEffect(() => {
    let live = true;
    fetch("/api/ai/fotograf-analiz")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => { if (live && d && typeof d.remaining === "number") setRemaining(d.remaining); })
      .catch(() => {});
    return () => { live = false; };
  }, []);

  const MEAL_LABELS: Record<string, string> = {
    kahvalti: t.dashboard.breakfast,
    ogle: t.dashboard.lunch,
    aksam: t.dashboard.dinner,
    ara_ogun: t.dashboard.snack,
  };

  function handleFile(file: File) {
    const reader = new FileReader();
    reader.onload = (e) => {
      setPreview(e.target?.result as string);
      setDetected([]);
      setArrived(new Set());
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

      setArrived(new Set());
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

  const allArrived = detected.length > 0 && arrived.size >= detected.length;

  return (
    <Sheet open={sheetOpen} onOpenChange={(o) => { if (!o) closeSheet(); }}>
      <SheetContent side="bottom" className="h-[90vh] overflow-y-auto rounded-t-3xl">
        <div className="mx-auto w-full max-w-xl">
          <SheetHeader>
            <SheetTitle>{t.photo.title} — {MEAL_LABELS[mealType]}</SheetTitle>
          </SheetHeader>

          <div className="mt-4 space-y-4">
            {/* Photo selector */}
            {!preview ? (
              <button
                ref={pickPress}
                type="button"
                className="block w-full border-2 border-dashed border-border rounded-2xl p-8 text-center cursor-pointer hover:border-primary/50 transition-colors"
                onClick={() => fileRef.current?.click()}
              >
                <Camera className="mx-auto h-10 w-10 text-muted-foreground mb-3" />
                <p className="font-medium text-foreground">{t.photo.selectPhoto}</p>
                <p className="text-sm text-muted-foreground mt-1">{t.photo.fromGallery}</p>
              </button>
            ) : (
              <MealScan
                photo={preview}
                alt={t.photo.title}
                foods={detected.length > 0 ? detected : null}
                selected={selected}
                labels={{ protein: t.dashboard.protein, carbs: t.dashboard.carbs, fat: t.dashboard.fat, kcal: t.common.kcal, ring: t.photo.macroRing }}
                onArrive={(i) => setArrived((prev) => new Set(prev).add(i))}
              >
                <Button
                  size="sm"
                  variant="secondary"
                  className="absolute top-2 right-2 ml-glass text-foreground hover:bg-white/40"
                  aria-label={t.common.close}
                  onClick={() => { setPreview(null); setDetected([]); setArrived(new Set()); }}
                >
                  <X className="h-4 w-4" />
                </Button>
              </MealScan>
            )}
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              capture="environment"
              className="hidden"
              onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
            />

            {/* Hak doldu: sakin bir kart + fiyatsız üst paket bağlantısı */}
            {limitReached && detected.length === 0 && (
              <div data-in className="ml-rise rounded-2xl border border-orange-200 dark:border-orange-900 bg-orange-50 dark:bg-orange-950/40 p-4 text-center" role="status">
                <p className="font-semibold text-orange-800 dark:text-orange-300">{t.photo.limitTitle}</p>
                <p className="text-sm text-orange-700/80 dark:text-orange-300/80 mt-1">{t.photo.limitDesc}</p>
                <Button asChild className="mt-3 rounded-xl bg-orange-500 hover:bg-orange-600 text-white gap-1.5">
                  <Link href="/ust-paket"><Sparkles className="h-4 w-4" />{t.photo.upgradeCta}</Link>
                </Button>
              </div>
            )}

            {/* Analyze button */}
            {preview && detected.length === 0 && !limitReached && (
              <Button
                data-ml-analyze
                className="w-full bg-orange-500 hover:bg-orange-600"
                onClick={analyzePhoto}
                disabled={analyzing}
              >
                {analyzing ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    {t.photo.analyzing}
                  </>
                ) : (
                  <>
                    <Camera className="mr-2 h-4 w-4" />
                    {t.photo.analyzeBtn}
                  </>
                )}
              </Button>
            )}

            {/* Kalan hak: analiz düğmesinin altında küçük, sessiz satır */}
            {remaining !== null && remaining > 0 && detected.length === 0 && (
              <p className="text-center text-xs text-muted-foreground tabular-nums">
                {remaining === 1 ? t.photo.quotaLeftOne : t.photo.quotaLeft.replace("{n}", String(remaining))}
              </p>
            )}

            {/* Error message */}
            {error && (
              <div className="bg-red-50 text-red-600 dark:bg-red-950/40 dark:text-red-300 text-sm p-3 rounded-lg">{error}</div>
            )}

            {/* Detected foods — each row appears as its tile lands in the ring */}
            {detected.length > 0 && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-medium">{t.photo.detected}</h3>
                  <span className="text-xs text-muted-foreground">{t.photo.tapToToggle}</span>
                </div>

                {detected.map((food, i) => (
                  <FoodRow key={i} food={food} on={selected.has(i)} arrived={arrived.has(i)} onToggle={() => toggle(i)} />
                ))}

                {/* Total */}
                <div data-in={allArrived || undefined} className="ml-rise bg-muted/60 rounded-lg p-3 flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">
                    {selected.size} {t.photo.selectedCount}
                  </span>
                  <span className="font-bold tabular-nums">
                    {Math.round(
                      detected.filter((_, i) => selected.has(i)).reduce((s, f) => s + f.calories, 0)
                    )} kcal
                  </span>
                </div>

                <Button
                  className="w-full bg-orange-500 hover:bg-orange-600"
                  disabled={selected.size === 0 || saving}
                  onClick={saveSelected}
                >
                  {saving ? (
                    <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> {t.common.saving}</>
                  ) : (
                    <><Check className="mr-2 h-4 w-4" /> {selected.size} {t.photo.saveSelected}</>
                  )}
                </Button>
              </div>
            )}
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
