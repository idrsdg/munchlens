"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ShoppingCart, Loader2, Sparkles, Plus, Trash2, Check, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { useT } from "@/lib/i18n/context";
import PageHead from "@/components/brand/page-head";
import { Progress } from "@/components/ui/progress";
import PressButton from "@/components/motion/press-button";

interface ShoppingItem { name: string; category: string; checked: boolean; quantity?: string; }
interface ShoppingList { id: string; title: string; items: ShoppingItem[]; createdAt: string; }

// Sabit kategori anahtarları (dilden bağımsız); görünen ad t.shopping.categories'ten gelir.
const CAT_KEYS = ["meat", "dairy", "grain", "fruit", "vegetable", "legume", "sauce", "beverage", "nuts", "other"] as const;
type CatKey = typeof CAT_KEYS[number];

export default function AlisverisPage() {
  const t = useT();
  const [list, setList] = useState<ShoppingList | null>(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [newItem, setNewItem] = useState("");
  const [newCategory, setNewCategory] = useState<CatKey>("other");

  async function fetchList() {
    setLoading(true);
    try {
      const res = await fetch("/api/alisveris");
      setList((await res.json()).list);
    } catch { toast.error(t.shopping.failedLoad); }
    finally { setLoading(false); }
  }
  useEffect(() => { fetchList(); }, []);

  async function generateFromPlan() {
    setGenerating(true);
    try {
      const res = await fetch("/api/alisveris", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "generate" }),
      });
      if (!res.ok) { const err = await res.json(); throw new Error(err.error); }
      setList((await res.json()).list);
      toast.success(t.shopping.success);
    } catch (e: any) { toast.error(e.message || t.shopping.failedGenerate); }
    finally { setGenerating(false); }
  }

  async function toggleItem(index: number) {
    if (!list) return;
    const updated = list.items.map((item, i) => i === index ? { ...item, checked: !item.checked } : item);
    setList({ ...list, items: updated });
    try {
      await fetch("/api/alisveris", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "update_items", listId: list.id, items: updated }),
      });
    } catch { toast.error(t.shopping.failedUpdate); fetchList(); }
  }

  async function addItem() {
    if (!newItem.trim() || !list) { if (!list) toast.error(t.shopping.noPlan); return; }
    const item: ShoppingItem = { name: newItem.trim(), category: t.shopping.categories[newCategory], checked: false };
    setList({ ...list, items: [...list.items, item] });
    setNewItem("");
    try {
      await fetch("/api/alisveris", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "add_item", listId: list.id, item }),
      });
    } catch { toast.error(t.shopping.failedAdd); fetchList(); }
  }

  async function clearChecked() {
    if (!list) return;
    const remaining = list.items.filter((i) => !i.checked);
    setList({ ...list, items: remaining });
    try {
      await fetch("/api/alisveris", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "update_items", listId: list.id, items: remaining }),
      });
      toast.success(t.shopping.clearedSuccess);
    } catch { toast.error(t.shopping.failedUpdate); fetchList(); }
  }

  const grouped = list?.items.reduce<Record<string, { item: ShoppingItem; index: number }[]>>((acc, item, i) => {
    const cat = item.category || t.shopping.categories.other;
    if (!acc[cat]) acc[cat] = [];
    acc[cat].push({ item, index: i });
    return acc;
  }, {}) ?? {};

  const total = list?.items.length ?? 0;
  const checked = list?.items.filter((i) => i.checked).length ?? 0;
  const pct = total > 0 ? Math.round((checked / total) * 100) : 0;

  return (
    <div className="mx-auto max-w-[1280px] px-[18px] py-6 md:px-12 md:py-9">
      <PageHead
        eyebrow={list ? `${checked} / ${total} ${t.shopping.completed}` : undefined}
        title={t.shopping.title}
        subtitle={list?.title ?? undefined}
        actions={list && (
          <Button variant="outline" size="sm" onClick={generateFromPlan} disabled={generating}>
            {generating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
            {t.shopping.generateBtnShort}
          </Button>
        )}
      />

      {loading && <div className="flex justify-center py-20"><Loader2 className="h-7 w-7 animate-spin text-ink-3" /></div>}

      {!loading && !list && (
        <div className="ml-panel mx-auto mt-4 max-w-[640px] px-6 py-12 text-center md:px-10">
          <span className="mx-auto grid h-12 w-12 place-items-center rounded-[12px] bg-background shadow-[inset_0_0_0_1px_var(--panel-edge)]">
            <ShoppingCart className="h-6 w-6" />
          </span>
          <h2 className="mt-6 text-[30px] leading-tight">{t.shopping.noList}</h2>
          <p className="mx-auto mt-3 max-w-sm text-[15px] text-muted-foreground">{t.shopping.noListDesc}</p>
          <Button onClick={generateFromPlan} disabled={generating} size="lg" className="mt-8 w-full max-w-xs">
            {generating ? <><Loader2 className="h-4 w-4 animate-spin" />{t.shopping.generating}</> : <><Sparkles className="h-4 w-4" />{t.shopping.generateBtn}</>}
          </Button>
          <p className="ml-num mt-3 text-[11.5px] text-ink-3">{t.shopping.noListNote}</p>
        </div>
      )}

      {!loading && list && (
        <div className="grid items-start gap-5 lg:grid-cols-[360px_minmax(0,1fr)] lg:gap-6">
          <aside className="ml-panel divide-y divide-rule-2 lg:sticky lg:top-24">
            <div className="px-5 py-5">
              <p className="ml-cap">{t.shopping.progress}</p>
              <p className="ml-num mt-3 flex items-baseline gap-2 text-[46px] leading-[0.9] tracking-[-0.05em]">
                %{pct}
                <span className="text-[12px] tracking-normal text-ink-3">{checked} / {total}</span>
              </p>
              {/* Çubuk yayla dolar (işaretledikçe o anki hızla). */}
              <Progress value={pct} className="mt-4" aria-label={t.shopping.progress} />
              {checked > 0 && (
                <button type="button" onClick={clearChecked}
                  className="ml-num mt-4 flex items-center gap-1.5 text-[12px] text-ink-2 transition-colors hover:text-destructive">
                  <Trash2 className="h-3.5 w-3.5" />{t.shopping.clearChecked}
                </button>
              )}
            </div>
            <div className="space-y-3 px-5 py-5">
              <p className="ml-cap">{t.shopping.addItem}</p>
              <div className="flex gap-2">
                <Input placeholder={t.shopping.addPlaceholder} value={newItem} aria-label={t.shopping.addItem}
                  onChange={(e) => setNewItem(e.target.value)} onKeyDown={(e) => e.key === "Enter" && addItem()}
                  className="flex-1" />
                <Button onClick={addItem} disabled={!newItem.trim()} size="icon" className="h-11 w-11 shrink-0" aria-label={t.common.add}>
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
              <select value={newCategory} onChange={(e) => setNewCategory(e.target.value as CatKey)} aria-label={t.shopping.addItem}
                className="h-11 w-full rounded-[10px] border border-input bg-card px-3.5 text-sm">
                {CAT_KEYS.map((key) => (
                  <option key={key} value={key}>{t.shopping.categories[key]}</option>
                ))}
              </select>
            </div>
          </aside>

          <div className="space-y-4">
            {Object.entries(grouped).sort(([a], [b]) => a.localeCompare(b)).map(([category, entries], gi) => (
              <section key={category} className="ml-panel overflow-hidden">
                <div className="flex items-center gap-3 border-b border-rule px-5 py-3.5">
                  <span className="ml-num text-[11px] text-ink-3">{String(gi + 1).padStart(2, "0")}</span>
                  <h2 className="text-[19px] leading-tight">{category}</h2>
                  <span className="ml-num ml-auto text-[11px] text-ink-2">
                    {entries.filter((e) => !e.item.checked).length} {t.shopping.left}
                  </span>
                </div>
                <div className="divide-y divide-rule-2">
                  {entries.map(({ item, index }) => (
                    <PressButton key={index} amount={0.35} aria-pressed={item.checked} onClick={() => toggleItem(index)}
                      className={cn("flex w-full items-center gap-3.5 px-5 py-3.5 text-left transition-[background-color,opacity] duration-200",
                        item.checked ? "opacity-55" : "hover:bg-foreground/[0.03]")}>
                      <div data-on={item.checked || undefined} className={cn("ml-check flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-[1.5px] transition-colors duration-200",
                        item.checked ? "border-ink bg-ink" : "border-foreground/30")}>
                        {item.checked && <Check className="h-3 w-3 text-background" />}
                      </div>
                      <span className={cn("flex-1 text-[15px] font-medium", item.checked && "text-ink-2 line-through decoration-1")}>{item.name}</span>
                      {item.quantity && <span className="ml-num shrink-0 text-[12px] text-ink-2">{item.quantity}</span>}
                    </PressButton>
                  ))}
                </div>
              </section>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
