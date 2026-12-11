"use client";

import { useState, useEffect, useCallback } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Search, Clock, BookOpen, ChefHat, Loader2, Filter, UtensilsCrossed, Check } from "lucide-react";
import { cn } from "@/lib/utils";
import Link from "next/link";
import PageHead from "@/components/brand/page-head";
import { useT } from "@/lib/i18n/context";
import { SlidingPill } from "@/components/motion/sliding-pill";
import PressButton from "@/components/motion/press-button";
import SpringHeight from "@/components/motion/spring-height";
import { usePress } from "@/components/motion/press";

/** Tarif kartı: gerçek bağlantı; basınca ezilir, üzerine gelince yayla kalkar, listede sırayla yükselir. */
function RecipeLink({ href, order, children }: { href: string; order: number; children: React.ReactNode }) {
  const press = usePress<HTMLAnchorElement>(0.35);
  return (
    <Link ref={press} href={href} data-in className="ml-rise ml-lift block rounded-[14px] focus-visible:outline-2 focus-visible:outline-offset-4" style={{ animationDelay: `${Math.min(order, 8) * 45}ms` }}>
      {children}
    </Link>
  );
}

interface Recipe {
  id: number;
  title: string;
  image: string;
  readyInMinutes: number;
  servings: number;
  calories?: number;
  missedIngredientCount?: number;
}

export default function TariflerPage() {
  const t = useT();
  const [tab, setTab] = useState<"discover" | "ingredients">("discover");
  const [query, setQuery] = useState("");
  const [mealType, setMealType] = useState("");
  const [maxTime, setMaxTime] = useState("");
  const [ingredients, setIngredients] = useState("");
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [loading, setLoading] = useState(false);
  const [showFilters, setShowFilters] = useState(false);

  const MEAL_TYPES = [
    { value: "", label: t.recipes.all },
    { value: "breakfast", label: t.analysis.breakfast },
    { value: "main course", label: t.recipes.mainCourse },
    { value: "salad", label: t.recipes.salad },
    { value: "soup", label: t.recipes.soup },
    { value: "dessert", label: t.recipes.dessert },
    { value: "snack", label: t.recipes.snackType },
  ];

  const TIME_FILTERS = [
    { value: "", label: t.recipes.anyDuration },
    { value: "15", label: t.recipes.time15 },
    { value: "30", label: t.recipes.time30 },
    { value: "60", label: t.recipes.time60 },
  ];

  const TABS = [
    { key: "discover", label: t.recipes.tabDiscover, icon: BookOpen },
    { key: "ingredients", label: t.recipes.tabIngredients, icon: ChefHat },
  ];

  const fetchRecipes = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (tab === "discover") {
        if (query) params.set("q", query);
        if (mealType) params.set("type", mealType);
        if (maxTime) params.set("maxTime", maxTime);
      } else {
        if (ingredients) params.set("ingredients", ingredients);
      }
      const res = await fetch(`/api/tarifler?${params}`);
      const data = await res.json();
      setRecipes(data.results || []);
    } catch {
      // silent error
    } finally {
      setLoading(false);
    }
  }, [tab, query, mealType, maxTime, ingredients]);

  useEffect(() => {
    fetchRecipes();
  }, [fetchRecipes]);

  return (
    <div className="mx-auto max-w-[1280px] space-y-5 px-[18px] py-6 md:px-12 md:py-9">
      <PageHead
        eyebrow={t.recipes.tabDiscover}
        title={t.recipes.title}
        subtitle={t.recipes.subtitle}
        actions={
          <Button
            variant={showFilters ? "default" : "outline"}
            size="sm"
            aria-expanded={showFilters}
            onClick={() => setShowFilters(!showFilters)}
          >
            <Filter className="h-4 w-4" />
            {t.recipes.filter}
          </Button>
        }
        className="pb-2"
      />

      {/* Tabs */}
      {/* Seçili sekme zemini tek düğüm: sekme değişince yayla kayar. */}
      <div role="tablist" className="group/pill relative flex w-full max-w-md rounded-full bg-foreground/[0.05] p-1">
        <SlidingPill activeKey={tab} className="rounded-full bg-card shadow-[var(--sh-1)]" />
        {TABS.map(({ key, label, icon: Icon }) => (
          <PressButton
            key={key}
            role="tab"
            aria-selected={tab === key}
            data-pill-key={key}
            amount={0.5}
            onClick={() => { setTab(key as any); setRecipes([]); }}
            className={cn(
              "relative flex flex-1 items-center justify-center gap-2 rounded-full py-2.5 text-sm font-semibold transition-colors duration-200",
              tab === key ? "bg-card text-foreground shadow-[var(--sh-1)] group-data-[pill-ready]/pill:bg-transparent group-data-[pill-ready]/pill:shadow-none" : "text-ink-2 hover:text-foreground"
            )}
          >
            <Icon className="h-4 w-4" />
            {label}
          </PressButton>
        ))}
      </div>

      {/* Search */}
      {tab === "discover" && (
        <div className="relative max-w-2xl">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-3" />
          <Input
            placeholder={t.recipes.search}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && fetchRecipes()}
            className="h-12 rounded-full pl-11"
          />
        </div>
      )}

      {tab === "ingredients" && (
        <div className="flex max-w-2xl flex-col gap-2.5 sm:flex-row">
          <div className="relative flex-1">
            <ChefHat className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-3" />
            <Input
              placeholder={t.recipes.ingredientsPlaceholder}
              value={ingredients}
              onChange={(e) => setIngredients(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && fetchRecipes()}
              className="h-12 rounded-full pl-11"
            />
          </div>
          <Button
            onClick={fetchRecipes}
            className="h-12 sm:px-6"
            disabled={loading || !ingredients}
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
            {t.recipes.findRecipe}
          </Button>
        </div>
      )}

      {/* Filters — panel yerinde açılır (yükseklik yayla) */}
      <SpringHeight className="!mt-0">
      {showFilters && tab === "discover" && (
        <div className="pt-5"><div className="ml-panel space-y-5 p-5">
          <div>
            <p className="ml-cap mb-3">{t.recipes.category}</p>
            <div className="group/pill relative flex flex-wrap gap-2">
              <SlidingPill activeKey={mealType || "_all"} className="rounded-full bg-primary" />
              {MEAL_TYPES.map((m) => (
                <PressButton
                  key={m.value}
                  data-pill-key={m.value || "_all"}
                  aria-pressed={mealType === m.value}
                  onClick={() => setMealType(m.value)}
                  className={cn(
                    "relative rounded-full border px-3.5 py-1.5 text-[13px] font-medium transition-colors duration-200",
                    mealType === m.value
                      ? "border-primary bg-primary text-primary-foreground group-data-[pill-ready]/pill:border-transparent group-data-[pill-ready]/pill:bg-transparent"
                      : "border-foreground/15 text-ink-2 hover:text-foreground"
                  )}
                >
                  {m.label}
                </PressButton>
              ))}
            </div>
          </div>
          <div>
            <p className="ml-cap mb-3">{t.recipes.prepTime}</p>
            <div className="group/pill relative flex flex-wrap gap-2">
              <SlidingPill activeKey={maxTime || "_any"} className="rounded-full bg-primary" />
              {TIME_FILTERS.map((tf) => (
                <PressButton
                  key={tf.value}
                  data-pill-key={tf.value || "_any"}
                  aria-pressed={maxTime === tf.value}
                  onClick={() => setMaxTime(tf.value)}
                  className={cn(
                    "relative rounded-full border px-3.5 py-1.5 text-[13px] font-medium transition-colors duration-200",
                    maxTime === tf.value
                      ? "border-primary bg-primary text-primary-foreground group-data-[pill-ready]/pill:border-transparent group-data-[pill-ready]/pill:bg-transparent"
                      : "border-foreground/15 text-ink-2 hover:text-foreground"
                  )}
                >
                  {tf.label}
                </PressButton>
              ))}
            </div>
          </div>
          <Button size="sm" onClick={fetchRecipes}>
            {t.recipes.apply}
          </Button>
        </div></div>
      )}
      </SpringHeight>

      {/* Recipe list */}
      {loading ? (
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <Skeleton key={i} className="h-60 rounded-[14px]" />
          ))}
        </div>
      ) : recipes.length === 0 ? (
        <div className="ml-panel py-16 text-center">
          <span className="mx-auto mb-5 grid h-12 w-12 place-items-center rounded-[12px] bg-background shadow-[inset_0_0_0_1px_var(--panel-edge)]">
            <UtensilsCrossed className="h-6 w-6" />
          </span>
          <p className="font-display text-[22px]">{t.recipes.noResults}</p>
          <p className="mt-1 text-sm text-muted-foreground">{t.recipes.tryDifferent}</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4 lg:grid-cols-4">
          {recipes.map((recipe, i) => {
            const cal = recipe.calories ? Math.round(recipe.calories) : null;
            return (
              <RecipeLink key={recipe.id} order={i} href={`/tarifler/${recipe.id}`}>
                <Card className="h-full overflow-hidden transition-shadow duration-200 hover:shadow-[var(--sh-3)]">
                  <div className="relative p-2 pb-0">
                    <img
                      src={recipe.image}
                      alt={recipe.title}
                      className="h-32 w-full rounded-[9px] object-cover md:h-40"
                    />
                    {recipe.missedIngredientCount === 0 && (
                      <Badge className="absolute left-4 top-4 border-[var(--panel-edge)] bg-card/90 text-foreground backdrop-blur-sm">
                        <Check className="mr-1 h-3 w-3 text-persimmon" /> {t.recipes.perfectMatch}
                      </Badge>
                    )}
                  </div>
                  <CardContent className="p-3.5 md:p-4">
                    <p className="ml-num text-[10.5px] text-ink-3">No. {String(i + 1).padStart(2, "0")}</p>
                    <p className="mt-1.5 line-clamp-2 font-display text-[17px] leading-snug tracking-[-0.01em]">{recipe.title}</p>
                    <div className="ml-num mt-3 flex items-center justify-between gap-2 border-t border-rule-2 pt-2.5 text-[11.5px] text-ink-2">
                      {recipe.readyInMinutes ? (
                        <span className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />{recipe.readyInMinutes}{t.recipes.minutes}
                        </span>
                      ) : <span />}
                      {cal && (
                        <span className="text-foreground">
                          <b className="font-medium">{cal}</b> <small className="text-ink-3">kcal</small>
                        </span>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </RecipeLink>
            );
          })}
        </div>
      )}
    </div>
  );
}
