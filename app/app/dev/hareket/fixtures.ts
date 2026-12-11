/**
 * YALNIZ GELİŞTİRME: hareket önizlemesinin örnek verisi (/dev/hareket/*). Veritabanı, oturum ve yapay zekâ
 * çağrısı olmadan sayfaları çizmek için; üretimde bu sayfalar 404 verir.
 */
const today = new Date();
const iso = (d: Date) => d.toISOString().split("T")[0];
const daysAgo = (n: number) => { const d = new Date(today); d.setDate(d.getDate() - n); return d; };

export const BOWL_PHOTO = "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=900&q=75";

export const sampleUser = {
  id: "dev-user", name: "Elif Yılmaz", email: "elif@example.com", image: null,
  age: 29, heightCm: 168, weightKg: 64, targetWeightKg: 60, goalType: "ver", activityLevel: "orta", dietType: "normal",
  dailyCalorieGoal: 1900, proteinGoalG: 120, carbGoalG: 220, fatGoalG: 62, waterGoalMl: 2500,
  currentStreak: 6, isPro: false, language: "tr",
};

export const sampleLogs = [
  { id: "l1", mealType: "kahvalti", foodName: "Yulaf ezmesi", portionDescription: "1 kase", calories: 310, proteinG: 11, carbG: 52, fatG: 6 },
  { id: "l2", mealType: "kahvalti", foodName: "Yaban mersini", portionDescription: "1 avuç", calories: 45, proteinG: 0.6, carbG: 11, fatG: 0.2 },
  { id: "l3", mealType: "ogle", foodName: "Izgara tavuk salatası", portionDescription: "1 tabak", calories: 420, proteinG: 38, carbG: 14, fatG: 22 },
  { id: "l4", mealType: "ara_ogun", foodName: "Yoğurt", portionDescription: "1 kase", calories: 120, proteinG: 9, carbG: 8, fatG: 5 },
];

export const sampleRecentFoods = [
  { foodName: "Mercimek çorbası", calories: 180, proteinG: 9, carbG: 26, fatG: 4, portionDescription: "1 kase" },
  { foodName: "Menemen", calories: 260, proteinG: 13, carbG: 9, fatG: 19, portionDescription: "1 porsiyon" },
  { foodName: "Tavuk şiş", calories: 330, proteinG: 42, carbG: 4, fatG: 15, portionDescription: "1 porsiyon" },
  { foodName: "Muz", calories: 105, proteinG: 1.3, carbG: 27, fatG: 0.4, portionDescription: "1 adet" },
];

const meal = (name: string, portion: string, calories: number, protein: number, carbs: number, fat: number) => ({ name, portion, calories, protein, carbs, fat });
const DAY_NAMES = ["Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi", "Pazar"];
export const samplePlan = {
  id: "p1", weekStartDate: iso(today), totalCaloriesAvg: 1880, createdAt: today.toISOString(),
  planData: {
    days: DAY_NAMES.map((dayName, i) => ({
      dayName,
      totalCalories: 1820 + (i % 3) * 45,
      meals: {
        kahvalti: meal(["Yulaf + meyve", "Menemen", "Peynirli omlet"][i % 3], "1 kase", 380 + i * 5, 14, 58, 9),
        ogle: meal(["Izgara tavuk salatası", "Mercimek çorbası + ekmek", "Ton balıklı wrap"][i % 3], "1 tabak", 520, 38, 42, 18),
        aksam: meal(["Somon + kinoa", "Fırın sebze + bulgur", "Köfte + salata"][i % 3], "1 porsiyon", 640, 41, 55, 24),
        ara_ogun: meal(["Yoğurt + fındık", "Elma + badem", "Humus + havuç"][i % 3], "1 kase", 210, 9, 18, 11),
      },
    })),
  },
};

const RECIPE_IMAGES = [
  "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=480&q=70",
  "https://images.unsplash.com/photo-1484980972926-edee96e0960d?auto=format&fit=crop&w=480&q=70",
  "https://images.unsplash.com/photo-1490645935967-10de6ba17061?auto=format&fit=crop&w=480&q=70",
  "https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=480&q=70",
  "https://images.unsplash.com/photo-1498837167922-ddd27525d352?auto=format&fit=crop&w=480&q=70",
  "https://images.unsplash.com/photo-1466637574441-749b8f19452f?auto=format&fit=crop&w=480&q=70",
  "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=480&q=70",
  "https://images.unsplash.com/photo-1490474418585-ba9bad8fd0ea?auto=format&fit=crop&w=480&q=70",
];
const RECIPE_TITLES = ["Nohutlu Buda kasesi", "Humuslu sebze tabağı", "Fırın somon", "Meal prep tavuk", "Kinoa salatası", "Sebzeli makarna", "Izgara biftek", "Meyve kasesi"];
export const sampleRecipes = RECIPE_TITLES.map((title, i) => ({
  id: 1000 + i, title, image: RECIPE_IMAGES[i], readyInMinutes: [20, 15, 35, 45, 25, 30, 40, 10][i], servings: 2,
  calories: [540, 410, 620, 480, 390, 560, 710, 230][i], missedIngredientCount: i === 1 ? 0 : 2,
}));
export const sampleRecipeDetail = {
  id: 1000, title: "Nohutlu Buda kasesi", image: RECIPE_IMAGES[0], readyInMinutes: 20, servings: 2,
  summary: "Avokado, nohut, tatlı patates ve çeri domatesle doyurucu bir kase.",
  diets: ["gluten free"], vegan: true, vegetarian: true, glutenFree: true, dairyFree: true,
  extendedIngredients: [
    { id: 1, original: "1 su bardağı haşlanmış nohut" }, { id: 2, original: "1 adet tatlı patates" },
    { id: 3, original: "1/2 avokado" }, { id: 4, original: "8 çeri domates" }, { id: 5, original: "1 yemek kaşığı tahin" },
  ],
  analyzedInstructions: [{ steps: [
    { number: 1, step: "Tatlı patatesi küp doğrayıp fırında 25 dakika pişirin." },
    { number: 2, step: "Nohutu süzün, domatesleri ikiye bölün." },
    { number: 3, step: "Hepsini kaseye dizin, tahinle servis edin." },
  ] }],
  nutrition: { nutrients: [
    { name: "Calories", amount: 540, unit: "kcal" }, { name: "Protein", amount: 17, unit: "g" },
    { name: "Carbohydrates", amount: 62, unit: "g" }, { name: "Fat", amount: 24, unit: "g" },
  ] },
};

export const sampleAnalytics = {
  dailySummaries: Array.from({ length: 7 }, (_, i) => ({
    date: iso(daysAgo(6 - i)), calories: [1750, 1920, 1810, 2050, 1690, 1880, 1840][i],
    protein: [98, 112, 105, 120, 90, 110, 104][i], carbs: [210, 230, 205, 250, 190, 220, 215][i], fat: [58, 66, 60, 71, 55, 62, 61][i],
  })),
  averages: { calories: 1849, protein: 106, carbs: 217, fat: 62 },
  topFoods: [{ name: "Yulaf ezmesi", count: 6 }, { name: "Tavuk göğsü", count: 5 }, { name: "Yoğurt", count: 5 }, { name: "Muz", count: 4 }],
  mealDist: { kahvalti: 2400, ogle: 3700, aksam: 4300, ara_ogun: 1200 },
  loggedDays: 7, streak: 6,
  goals: { dailyCalorieGoal: 1900, proteinGoalG: 120, carbGoalG: 220, fatGoalG: 62 },
};

export const sampleWeight = {
  logs: Array.from({ length: 8 }, (_, i) => ({ id: `w${i}`, date: iso(daysAgo(28 - i * 4)), weightKg: [66.8, 66.4, 66.1, 65.7, 65.5, 65.0, 64.6, 64.2][i] })),
  currentWeight: 64.2, targetWeight: 60, goalType: "ver",
};

export const sampleShopping = {
  list: {
    id: "s1", title: "Bu haftanın listesi", createdAt: today.toISOString(),
    items: [
      { name: "Tavuk göğsü", category: "Et & Balık", checked: true, quantity: "1 kg" },
      { name: "Somon", category: "Et & Balık", checked: false, quantity: "400 g" },
      { name: "Yoğurt", category: "Süt Ürünleri", checked: false, quantity: "1 kg" },
      { name: "Lor peyniri", category: "Süt Ürünleri", checked: true, quantity: "250 g" },
      { name: "Avokado", category: "Meyve", checked: false, quantity: "3 adet" },
      { name: "Muz", category: "Meyve", checked: false, quantity: "6 adet" },
      { name: "Ispanak", category: "Sebze", checked: false, quantity: "1 demet" },
      { name: "Çeri domates", category: "Sebze", checked: true, quantity: "500 g" },
    ],
  },
};

/** Analiz yanıtı: bowl fotoğrafındaki yemekler (gerçek yapay zekâ çağrısı yok). */
export const sampleAnalysis = {
  foods: [
    { name: "Avokado", portionDescription: "Yarım adet", portionGrams: 70, calories: 112, protein: 1.4, carbs: 6, fat: 10.3, confidence: 0.93, center: { x: 0.36, y: 0.42 } },
    { name: "Nohut", portionDescription: "1/2 su bardağı", portionGrams: 80, calories: 131, protein: 7, carbs: 22, fat: 2, confidence: 0.88, center: { x: 0.62, y: 0.3 } },
    { name: "Fırın tatlı patates", portionDescription: "1 avuç küp", portionGrams: 120, calories: 108, protein: 2, carbs: 25, fat: 0.2, confidence: 0.84, center: { x: 0.66, y: 0.66 } },
    { name: "Çeri domates", portionDescription: "6 adet", portionGrams: 100, calories: 18, protein: 0.9, carbs: 3.9, fat: 0.2, confidence: 0.76, center: { x: 0.3, y: 0.7 } },
  ],
  totalCalories: 369, remaining: 4,
};

export const sampleSub = null;
