"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Clock, Heart, Plus, ArrowLeft, Loader2, Users } from "lucide-react";
import { energySplit } from "@/lib/instrument";
import { toast } from "sonner";
import { useT } from "@/lib/i18n/context";
import { SlidingPill } from "@/components/motion/sliding-pill";
import PressButton from "@/components/motion/press-button";

interface RecipeDetail {
  id: number;
  title: string;
  image: string;
  readyInMinutes: number;
  servings: number;
  summary: string;
  diets: string[];
  extendedIngredients: Array<{ id: number; original: string }>;
  analyzedInstructions: Array<{ steps: Array<{ number: number; step: string }> }>;
  nutrition?: { nutrients: Array<{ name: string; amount: number; unit: string }> };
  vegan?: boolean;
  vegetarian?: boolean;
  glutenFree?: boolean;
  dairyFree?: boolean;
}

export default function TarifDetayPage() {
  const t = useT();
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const [recipe, setRecipe] = useState<RecipeDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [saved, setSaved] = useState(false);
  const [logging, setLogging] = useState(false);
  const [selectedMeal, setSelectedMeal] = useState("ogle");

  const MEAL_OPTIONS = [
    { value: "kahvalti", label: t.dashboard.breakfast },
    { value: "ogle", label: t.dashboard.lunch },
    { value: "aksam", label: t.dashboard.dinner },
    { value: "ara_ogun", label: t.dashboard.snack },
  ];

  useEffect(() => {
    fetch(`/api/tarifler/${id}`)
      .then((r) => r.json())
      .then((d) => { setRecipe(d); setLoading(false); })
      .catch(() => { toast.error(t.recipes.failedLoad); setLoading(false); });
  }, [id]);

  async function handleSave() {
    if (!recipe) return;
    try {
      await fetch("/api/tarifler/kaydet", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          recipeId: String(recipe.id),
          recipeTitle: recipe.title,
          recipeImage: recipe.image,
          calories: recipe.nutrition?.nutrients.find((n) => n.name === "Calories")?.amount,
          servings: recipe.servings,
        }),
      });
      setSaved(true);
      toast.success(t.recipes.savedOk);
    } catch {
      toast.error(t.recipes.saveFailed);
    }
  }

  async function handleLog() {
    if (!recipe) return;
    const cal = recipe.nutrition?.nutrients.find((n) => n.name === "Calories");
    const prot = recipe.nutrition?.nutrients.find((n) => n.name === "Protein");
    const carb = recipe.nutrition?.nutrients.find((n) => n.name === "Carbohydrates");
    const fat = recipe.nutrition?.nutrients.find((n) => n.name === "Fat");

    setLogging(true);
    try {
      const today = new Date().toISOString().split("T")[0];
      await fetch("/api/log", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          date: today,
          mealType: selectedMeal,
          foodName: recipe.title,
          portionDescription: `1 ${t.recipes.servings}`,
          calories: cal?.amount || 0,
          proteinG: prot?.amount || 0,
          carbG: carb?.amount || 0,
          fatG: fat?.amount || 0,
          source: "recipe",
          recipeId: String(recipe.id),
        }),
      });
      toast.success(t.recipes.addedToDay);
      router.push("/dashboard");
    } catch {
      toast.error(t.recipes.saveFailed);
    } finally {
      setLogging(false);
    }
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-[1280px] space-y-4 px-[18px] py-6 md:px-12 md:py-9">
        <Skeleton className="h-4 w-32" />
        <Skeleton className="h-10 w-2/3" />
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
          <Skeleton className="h-72 w-full rounded-[14px] md:h-96" />
          <Skeleton className="h-72 w-full rounded-[14px]" />
        </div>
      </div>
    );
  }

  if (!recipe) return null;

  const cal = recipe.nutrition?.nutrients.find((n) => n.name === "Calories");
  const prot = recipe.nutrition?.nutrients.find((n) => n.name === "Protein");
  const carb = recipe.nutrition?.nutrients.find((n) => n.name === "Carbohydrates");
  const fat = recipe.nutrition?.nutrients.find((n) => n.name === "Fat");

  const dietBadges = [
    recipe.vegan && "Vegan",
    recipe.vegetarian && !recipe.vegan && t.recipes.vegetarianLabel,
    recipe.glutenFree && t.recipes.glutenFreeLabel,
    recipe.dairyFree && t.recipes.dairyFree,
    ...recipe.diets,
  ].filter(Boolean) as string[];

  const split = energySplit(prot?.amount || 0, carb?.amount || 0, fat?.amount || 0);
  const readings = [
    { label: t.dashboard.protein, value: Math.round(prot?.amount || 0), w: split[0], cls: "bg-macro-p" },
    { label: t.dashboard.carbs, value: Math.round(carb?.amount || 0), w: split[1], cls: "bg-macro-c" },
    { label: t.dashboard.fat, value: Math.round(fat?.amount || 0), w: split[2], cls: "bg-macro-f" },
  ];

  return (
    <div className="mx-auto max-w-[1280px] px-[18px] py-6 md:px-12 md:py-9">
      <div className="flex items-center justify-between gap-3">
        <Button variant="ghost" size="sm" onClick={() => router.back()} className="-ml-3">
          <ArrowLeft className="h-4 w-4" /> {t.common.back}
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={handleSave}
          aria-pressed={saved}
          aria-label={t.common.save}
        >
          <Heart className={saved ? "h-4 w-4 fill-persimmon text-persimmon" : "h-4 w-4"} />
          <span className="hidden sm:inline">{t.common.save}</span>
        </Button>
      </div>

      <div className="pb-6 pt-4">
        <p className="ml-cap">{t.recipes.title} · No. {recipe.id}</p>
        <h1 className="ml-display mt-2.5 max-w-[22em] text-[32px] leading-[1.05] md:text-[44px]">{recipe.title}</h1>
        <div className="ml-num mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-[12.5px] text-ink-2">
          <span className="flex items-center gap-1.5"><Clock className="h-3.5 w-3.5" /> {recipe.readyInMinutes} {t.recipes.minutes}</span>
          <span className="flex items-center gap-1.5"><Users className="h-3.5 w-3.5" /> {recipe.servings} {t.recipes.servings}</span>
          {cal && <span className="text-foreground">{Math.round(cal.amount)} <small className="text-ink-3">kcal</small></span>}
        </div>
        {dietBadges.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2">
            {dietBadges.slice(0, 5).map((d) => (
              <Badge key={d} variant="default">{d}</Badge>
            ))}
          </div>
        )}
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
        <div className="space-y-6">
          <div className="ml-panel p-2">
            <img src={recipe.image} alt={recipe.title} className="h-60 w-full rounded-[9px] object-cover md:h-[420px]" />
          </div>

          {/* Ingredients */}
          <section className="ml-panel px-5 py-5 md:px-6">
            <h2 className="text-[26px] leading-tight">{t.recipes.ingredients}</h2>
            <ul className="mt-3">
              {recipe.extendedIngredients?.map((ing, i) => (
                <li key={ing.id} className="flex items-baseline gap-4 border-b border-rule-2 py-3 last:border-0">
                  <span className="ml-num w-7 shrink-0 text-[11px] text-ink-3">{String(i + 1).padStart(2, "0")}</span>
                  <span className="text-[15px]">{ing.original}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* Instructions */}
          {recipe.analyzedInstructions?.[0]?.steps?.length > 0 && (
            <section className="ml-panel px-5 py-5 md:px-6">
              <h2 className="text-[26px] leading-tight">{t.recipes.instructions}</h2>
              <ol className="mt-4 space-y-5">
                {recipe.analyzedInstructions[0].steps.map((s) => (
                  <li key={s.number} className="grid grid-cols-[auto_minmax(0,1fr)] gap-4">
                    <span className="ml-num pt-0.5 text-[12px] font-semibold text-persimmon">{String(s.number).padStart(2, "0")}</span>
                    <p className="text-[15px] leading-relaxed text-foreground">{s.step}</p>
                  </li>
                ))}
              </ol>
            </section>
          )}
        </div>

        <aside className="space-y-4 lg:sticky lg:top-24">
          {cal && (
            <div className="ml-panel divide-y divide-rule-2">
              <div className="px-5 py-5">
                <p className="ml-cap">{t.analysis.calorie} · 1 {t.recipes.servings}</p>
                <p className="ml-num mt-3 flex items-baseline gap-2 text-[52px] leading-[0.9] tracking-[-0.05em]">
                  {Math.round(cal.amount)}
                  <span className="font-display text-[18px] tracking-normal text-ink-2">kcal</span>
                </p>
              </div>
              <div className="grid grid-cols-3 gap-3 px-5 py-5">
                {readings.map((r) => (
                  <div key={r.label}>
                    <p className="ml-num text-[22px] leading-none">{r.value}<small className="ml-0.5 text-[11px] text-ink-3">g</small></p>
                    <p className="mt-1.5 text-[12px] text-ink-2">{r.label}</p>
                    <div className="mt-2.5 h-[3px] overflow-hidden rounded-full bg-rule-2">
                      <i className={`block h-full rounded-full ${r.cls}`} style={{ width: `${Math.round(r.w * 100)}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Add to meal */}
          <div className="ml-panel space-y-4 p-5">
            <p className="ml-cap">{t.recipes.whichMeal}</p>
            <div role="radiogroup" className="group/pill relative grid grid-cols-2 gap-2">
              <SlidingPill activeKey={selectedMeal} className="rounded-full bg-primary" />
              {MEAL_OPTIONS.map((m) => (
                <PressButton
                  key={m.value}
                  role="radio"
                  aria-checked={selectedMeal === m.value}
                  data-pill-key={m.value}
                  onClick={() => setSelectedMeal(m.value)}
                  className={`relative rounded-full border px-2 py-2 text-center text-[13px] font-medium transition-colors duration-200 ${
                    selectedMeal === m.value
                      ? "border-primary bg-primary text-primary-foreground group-data-[pill-ready]/pill:bg-transparent"
                      : "border-foreground/15 text-ink-2 hover:border-foreground/40"
                  }`}
                >
                  {m.label}
                </PressButton>
              ))}
            </div>
            <Button onClick={handleLog} disabled={logging} size="lg" className="w-full">
              {logging ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
              {t.recipes.addToToday}
            </Button>
          </div>
        </aside>
      </div>
    </div>
  );
}
