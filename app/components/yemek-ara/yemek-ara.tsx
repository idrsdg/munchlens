"use client";

import { useState, useRef } from "react";
import { Sheet, SheetContent, SheetHeader, SheetTitle, useSheetClose } from "@/components/ui/sheet";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, Plus, Loader2, X } from "lucide-react";
import { energySplit } from "@/lib/instrument";
import { toast } from "sonner";
import { useT } from "@/lib/i18n/context";

interface FoodResult {
  foodId: string;
  label: string;
  calories: number;
  protein?: number;
  carbs?: number;
  fat?: number;
  servingSize?: number;
  servingUnit?: string;
}

interface Props {
  mealType: string;
  date: string;
  onClose: () => void;
  onSuccess: () => void;
}

/** Enerji dağılımı (protein mürekkep, karb grafit, yağ persimmon). */
function MacroBar({ p, c, f }: { p: number; c: number; f: number }) {
  const [sp, sc, sf] = energySplit(p, c, f);
  return (
    <span className="flex h-1 w-14 overflow-hidden rounded-full bg-rule-2" aria-hidden>
      <i className="block h-full" style={{ width: `${sp * 100}%`, background: "var(--macro-p)" }} />
      <i className="block h-full" style={{ width: `${sc * 100}%`, background: "var(--macro-c)" }} />
      <i className="block h-full" style={{ width: `${sf * 100}%`, background: "var(--macro-f)" }} />
    </span>
  );
}

export default function YemekAra({ mealType, date, onClose, onSuccess }: Props) {
  const [sheetOpen, closeSheet] = useSheetClose(onClose);
  const t = useT();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<FoodResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [selected, setSelected] = useState<FoodResult | null>(null);
  const [portion, setPortion] = useState("1");
  const [adding, setAdding] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const MEAL_LABELS: Record<string, string> = {
    kahvalti: t.addFood.breakfast,
    ogle: t.addFood.lunch,
    aksam: t.addFood.dinner,
    ara_ogun: t.addFood.snack,
  };

  async function search() {
    if (query.length < 2) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/besin?q=${encodeURIComponent(query)}`);
      const data = await res.json();
      setResults(data.foods || data.hints?.map((h: any) => h.food) || []);
    } catch {
      toast.error(t.food.failedSearch);
    } finally {
      setLoading(false);
    }
  }

  async function addFood() {
    if (!selected) return;
    const multiplier = parseFloat(portion) || 1;
    setAdding(true);
    try {
      await fetch("/api/log", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          date,
          mealType,
          foodName: selected.label,
          portionDescription: `${portion} ${t.food.portion}`,
          calories: Math.round(selected.calories * multiplier),
          proteinG: Math.round((selected.protein || 0) * multiplier),
          carbG: Math.round((selected.carbs || 0) * multiplier),
          fatG: Math.round((selected.fat || 0) * multiplier),
          source: "search",
        }),
      });
      toast.success(`${selected.label} ${t.food.added}`);
      onSuccess();
    } catch {
      toast.error(t.food.failedAdd);
    } finally {
      setAdding(false);
    }
  }

  return (
    <Sheet open={sheetOpen} onOpenChange={(o) => { if (!o) closeSheet(); }}>
      <SheetContent side="bottom" className="h-[85vh] flex flex-col">
        <SheetHeader>
          <div className="ml-cap">{MEAL_LABELS[mealType]}</div>
          <SheetTitle className="flex items-center gap-2.5">
            <Search className="h-5 w-5 text-ink" />
            {t.food.searchTitle}
          </SheetTitle>
        </SheetHeader>

        <div className="mx-auto mt-2 flex w-full max-w-2xl gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              ref={inputRef}
              placeholder={t.food.searchPlaceholder}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && search()}
              className="pl-9"
              autoFocus
            />
          </div>
          <Button onClick={search} disabled={loading || query.length < 2} >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : t.food.searchBtn}
          </Button>
        </div>

        {/* Selected food detail */}
        {selected && (
          <div className="ml-panel mx-auto w-full max-w-2xl space-y-3 p-4">
            <div className="flex items-start justify-between">
              <div>
                <p className="font-display text-[20px] leading-tight">{selected.label}</p>
                <p className="ml-num mt-1 text-[12px] text-ink-2">
                  {Math.round(selected.calories * (parseFloat(portion) || 1))} kcal / {parseFloat(portion) || 1} {t.food.portion}
                </p>
              </div>
              <button type="button" onClick={() => setSelected(null)} aria-label={t.common.close} className="rounded-full p-1.5 text-ink-2 hover:bg-foreground/[0.06] hover:text-foreground">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="flex items-center gap-2">
              <Input
                type="number"
                value={portion}
                onChange={(e) => setPortion(e.target.value)}
                min="0.25"
                step="0.25"
                className="ml-num w-20 text-center"
              />
              <span className="text-sm text-muted-foreground">{t.food.portion}</span>
              <Button
                onClick={addFood}
                disabled={adding}
                className="ml-auto"
              >
                {adding ? <Loader2 className="h-4 w-4 animate-spin" /> : <><Plus className="h-4 w-4 mr-1" /> {t.food.addToMeal}</>}
              </Button>
            </div>
          </div>
        )}

        {/* Results */}
        <div className="mx-auto mt-1 w-full max-w-2xl flex-1 divide-y divide-rule-2 overflow-y-auto">
          {results.map((food) => (
            <button
              key={food.foodId}
              type="button"
              onClick={() => setSelected(food)}
              className="flex w-full items-center justify-between gap-3 rounded-[10px] px-3 py-3 text-left transition-colors hover:bg-foreground/[0.04]"
            >
              <div className="min-w-0">
                <p className="truncate font-display text-[17px] leading-snug">{food.label}</p>
                <p className="ml-num mt-0.5 text-[11px] text-ink-3">
                  P {Math.round(food.protein || 0)} · K {Math.round(food.carbs || 0)} · Y {Math.round(food.fat || 0)} g
                </p>
              </div>
              <span className="flex shrink-0 flex-col items-end gap-1.5">
                <span className="ml-num text-[16px] leading-none">{Math.round(food.calories)} <small className="text-[10.5px] text-ink-3">kcal</small></span>
                <MacroBar p={food.protein || 0} c={food.carbs || 0} f={food.fat || 0} />
              </span>
            </button>
          ))}
          {results.length === 0 && !loading && query.length >= 2 && (
            <p className="py-10 text-center font-display text-[18px] text-ink-3">{t.food.noResult}</p>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
