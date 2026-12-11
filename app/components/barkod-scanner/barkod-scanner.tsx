"use client";

import { useState } from "react";
import { Sheet, SheetContent, SheetHeader, SheetTitle, useSheetClose } from "@/components/ui/sheet";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Barcode, Search, Plus, Loader2, Package } from "lucide-react";
import { toast } from "sonner";
import { useT } from "@/lib/i18n/context";

interface Product {
  name: string;
  calories: number;
  protein?: number;
  carbs?: number;
  fat?: number;
  servingSize?: number;
  servingUnit?: string;
  brand?: string;
}

interface Props {
  mealType: string;
  date: string;
  onClose: () => void;
  onSuccess: () => void;
}

export default function BarkodScanner({ mealType, date, onClose, onSuccess }: Props) {
  const [sheetOpen, closeSheet] = useSheetClose(onClose);
  const t = useT();
  const [code, setCode] = useState("");
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(false);
  const [portion, setPortion] = useState("100");
  const [adding, setAdding] = useState(false);

  const MEAL_LABELS: Record<string, string> = {
    kahvalti: t.addFood.breakfast,
    ogle: t.addFood.lunch,
    aksam: t.addFood.dinner,
    ara_ogun: t.addFood.snack,
  };

  async function lookup() {
    if (!code.trim()) return;
    setLoading(true);
    setProduct(null);
    try {
      const res = await fetch(`/api/barkod?code=${encodeURIComponent(code.trim())}`);
      if (!res.ok) {
        toast.error(t.barcode.notFound);
        return;
      }
      const data = await res.json();
      setProduct(data);
    } catch {
      toast.error(t.barcode.failedSearch);
    } finally {
      setLoading(false);
    }
  }

  async function addProduct() {
    if (!product) return;
    const g = parseFloat(portion) || 100;
    const multiplier = g / 100;
    setAdding(true);
    try {
      await fetch("/api/log", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          date,
          mealType,
          foodName: product.name,
          portionGrams: g,
          portionDescription: `${g}g`,
          calories: Math.round(product.calories * multiplier),
          proteinG: Math.round((product.protein || 0) * multiplier),
          carbG: Math.round((product.carbs || 0) * multiplier),
          fatG: Math.round((product.fat || 0) * multiplier),
          source: "barcode",
          barcode: code,
        }),
      });
      toast.success(`${product.name} ${t.barcode.added}`);
      onSuccess();
    } catch {
      toast.error(t.barcode.failedAdd);
    } finally {
      setAdding(false);
    }
  }

  const g = parseFloat(portion) || 100;
  const mult = g / 100;

  return (
    <Sheet open={sheetOpen} onOpenChange={(o) => { if (!o) closeSheet(); }}>
      <SheetContent side="bottom" className="h-[75vh] flex flex-col">
        <SheetHeader>
          <div className="ml-cap">{MEAL_LABELS[mealType]}</div>
          <SheetTitle className="flex items-center gap-2.5">
            <Barcode className="h-5 w-5 text-ink" />
            {t.barcode.title}
          </SheetTitle>
        </SheetHeader>

        <div className="mx-auto mt-2 flex w-full max-w-xl gap-2">
          <div className="relative flex-1">
            <Barcode className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder={t.barcode.placeholder}
              value={code}
              onChange={(e) => setCode(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && lookup()}
              className="pl-9 font-mono tracking-wider"
              inputMode="numeric"
              autoFocus
            />
          </div>
          <Button onClick={lookup} disabled={loading || !code.trim()} size="icon" className="h-11 w-11" aria-label={t.common.search}>
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
          </Button>
        </div>

        <p className="ml-num mx-auto max-w-xl text-center text-[11px] text-ink-3">{t.barcode.hint}</p>

        {/* Product result */}
        {product && (
          <div className="ml-panel mx-auto mt-2 w-full max-w-xl space-y-4 p-5">
            <div className="flex items-start gap-3">
              <div className="grid h-11 w-11 shrink-0 place-items-center rounded-[12px] bg-background shadow-[inset_0_0_0_1px_var(--panel-edge)]">
                <Package className="h-5 w-5 text-ink" />
              </div>
              <div>
                <p className="font-display text-[20px] leading-tight">{product.name}</p>
                {product.brand && (
                  <p className="ml-cap mt-1">{product.brand}</p>
                )}
              </div>
            </div>

            {/* Macro per portion */}
            <div className="grid grid-cols-4 gap-px overflow-hidden rounded-[12px] border border-rule bg-rule text-center">
              {[
                { label: t.barcode.calories, value: `${Math.round(product.calories * mult)}`, unit: "kcal", dot: "var(--ink-3)" },
                { label: t.barcode.protein, value: `${Math.round((product.protein || 0) * mult)}`, unit: "g", dot: "var(--macro-p)" },
                { label: t.barcode.carbs, value: `${Math.round((product.carbs || 0) * mult)}`, unit: "g", dot: "var(--macro-c)" },
                { label: t.barcode.fat, value: `${Math.round((product.fat || 0) * mult)}`, unit: "g", dot: "var(--macro-f)" },
              ].map(({ label, value, unit, dot }) => (
                <div key={label} className="bg-card px-2 py-3">
                  <p className="ml-num text-[20px] leading-none">{value}<small className="ml-0.5 text-[10.5px] text-ink-3">{unit}</small></p>
                  <p className="ml-cap mt-2 inline-flex items-center gap-1.5 text-[10px]">
                    <span className="h-1.5 w-1.5 rounded-full" style={{ background: dot }} />
                    {label}
                  </p>
                </div>
              ))}
            </div>

            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2">
                <Input
                  type="number"
                  value={portion}
                  onChange={(e) => setPortion(e.target.value)}
                  className="ml-num w-20 text-center"
                  min="1"
                />
                <span className="ml-cap">{t.barcode.gram}</span>
              </div>
              <Button
                onClick={addProduct}
                disabled={adding}
                className="flex-1"
              >
                {adding ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Plus className="h-4 w-4 mr-2" />}
                {t.barcode.addToMeal}
              </Button>
            </div>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
