import { useEffect, useState } from "react";
import { Search, Refrigerator, ShoppingCart, X, Play, Clock, Flame, Trash2, Plus } from "lucide-react";
import { cn } from "@/lib/utils";

interface Recipe {
  id: number;
  name: string;
  photo: string;
  time: number;
  kcal: number;
  ingredients: string[];
  steps: string[];
  youtubeId: string | null;
}

interface MealDbMeal {
  idMeal: string;
  strMeal: string;
  strMealThumb: string;
  strCategory: string | null;
  strArea: string | null;
  strInstructions: string | null;
  strYoutube: string | null;
}

const FRIDGE = ["Guruch", "Go'sht", "Sabzi", "Piyoz", "Kartoshka", "Un", "Tuxum", "Yog'", "Pomidor", "Sut"];

const RECIPES: Recipe[] = [
  {
    id: 1,
    name: "Osh (Palov)",
    photo: "https://images.unsplash.com/photo-1516684732162-798a0062be99?w=600&h=400&fit=crop",
    time: 90,
    kcal: 620,
    ingredients: ["Guruch", "Go'sht", "Sabzi", "Piyoz", "Yog'"],
    steps: [
      "Yog'da piyozni oltin rang berguncha qovuring.",
      "Go'shtni qo'shib 10 daqiqa qovuring.",
      "Sabzi va guruchni solib suv quying, 40 daqiqa pishiring.",
    ],
    youtubeId: "6L1k6W5x5qE",
  },
  {
    id: 2,
    name: "Somsa",
    photo: "https://images.unsplash.com/photo-1601050690597-df0568f70950?w=600&h=400&fit=crop",
    time: 60,
    kcal: 480,
    ingredients: ["Un", "Go'sht", "Piyoz", "Yog'"],
    steps: [
      "Xamirni qorib 30 daqiqa dam bering.",
      "Go'sht va piyozdan qiyma tayyorlang.",
      "Xamirga o'rab, pechda qizarguncha pishiring.",
    ],
    youtubeId: "7p0R4m7s0aU",
  },
  {
    id: 3,
    name: "Lag'mon",
    photo: "https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=600&h=400&fit=crop",
    time: 60,
    kcal: 540,
    ingredients: ["Un", "Go'sht", "Sabzi", "Piyoz", "Pomidor"],
    steps: [
      "Xamirdan cho'zma lag'mon tayyorlang.",
      "Go'sht va sabzavotlarni qovurib sous qiling.",
      "Lag'monni qaynatib sous bilan tortiqing.",
    ],
    youtubeId: "5q4s6c9x8vA",
  },
  {
    id: 4,
    name: "Sho'rva",
    photo: "https://images.unsplash.com/photo-1547592166-23ac45744acd?w=600&h=400&fit=crop",
    time: 75,
    kcal: 310,
    ingredients: ["Go'sht", "Kartoshka", "Sabzi", "Piyoz"],
    steps: [
      "Go'shtni suvda qaynatib ko'pikini oling.",
      "Sabzi va piyozni qo'shing.",
      "Kartoshkani solib 20 daqiqa pishiring.",
    ],
    youtubeId: "9g8h7j6k5lM",
  },
  {
    id: 5,
    name: "Mastava",
    photo: "https://images.unsplash.com/photo-1543339308-43e59d6b73a6?w=600&h=400&fit=crop",
    time: 60,
    kcal: 380,
    ingredients: ["Guruch", "Go'sht", "Pomidor", "Sabzi", "Piyoz"],
    steps: [
      "Go'sht va piyozni qovuring.",
      "Pomidor va sabzini qo'shib suv quying.",
      "Guruchni solib qaynaguncha pishiring.",
    ],
    youtubeId: "3f4g5h6j7kL",
  },
  {
    id: 6,
    name: "Chuchvara",
    photo: "https://images.unsplash.com/photo-1496116218417-1a781b1c416c?w=600&h=400&fit=crop",
    time: 70,
    kcal: 450,
    ingredients: ["Un", "Go'sht", "Piyoz", "Tuxum"],
    steps: [
      "Xamirni yupqa qilib yoying.",
      "Go'shtli qiymani kichik-kichik o'rab oling.",
      "Suvda 8 daqiqa qaynating.",
    ],
    youtubeId: "2w3e4r5t6yU",
  },
  {
    id: 7,
    name: "Qatlama",
    photo: "https://images.unsplash.com/photo-1565958011703-44f9829ba187?w=600&h=400&fit=crop",
    time: 45,
    kcal: 400,
    ingredients: ["Un", "Tuxum", "Yog'", "Sut"],
    steps: [
      "Unni tuxum va sut bilan qorib xamir tayyorlang.",
      "Xamirni yupqa yoyib yog' bilan qatlang.",
      "Tovada ikki tomonini pishiring.",
    ],
    youtubeId: "8i9o0p1a2sD",
  },
  {
    id: 8,
    name: "Tuxumli omlet",
    photo: "https://images.unsplash.com/photo-1510693206972-df098062cb71?w=600&h=400&fit=crop",
    time: 15,
    kcal: 250,
    ingredients: ["Tuxum", "Pomidor", "Piyoz", "Yog'"],
    steps: [
      "Piyoz va pomidorni mayda to'g'rang.",
      "Tuxumni sabzavotlar bilan aralashtiring.",
      "Yog'li tovada pishiring.",
    ],
    youtubeId: "4z5x6c7v8bN",
  },
];

interface MealDbResponse {
  meals: MealDbMeal[] | null;
}

const ytId = (url: string | null | undefined): string | null => {
  if (!url) return null;
  const m = url.match(/(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/);
  return m ? m[1] : null;
};

const ytSearch = (query: string) =>
  `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`;

export default function Index() {
  const [search, setSearch] = useState("");
  const [fridge, setFridge] = useState<string[]>([]);
  const [shopping, setShopping] = useState<string[]>([]);
  const [openRecipe, setOpenRecipe] = useState<Recipe | null>(null);
  const [openMeal, setOpenMeal] = useState<MealDbMeal | null>(null);

  const [mealInput, setMealInput] = useState("");
  const [mealQuery, setMealQuery] = useState("chicken");
  const [meals, setMeals] = useState<MealDbMeal[]>([]);
  const [mealLoading, setMealLoading] = useState(false);
  const [mealError, setMealError] = useState<string | null>(null);

  useEffect(() => {
    const ctrl = new AbortController();
    setMealLoading(true);
    setMealError(null);
    fetch(`https://www.themealdb.com/api/json/v1/1/search.php?s=${encodeURIComponent(mealQuery)}`, { signal: ctrl.signal })
      .then((r) => {
        if (!r.ok) throw new Error("bad response");
        return r.json() as Promise<MealDbResponse>;
      })
      .then((d) => setMeals(d.meals ?? []))
      .catch((e: Error) => {
        if (e.name !== "AbortError") setMealError("Taomlarni yuklab bo'lmadi");
      })
      .finally(() => setMealLoading(false));
    return () => ctrl.abort();
  }, [mealQuery]);

  const toggleFridge = (item: string) =>
    setFridge((f) => (f.includes(item) ? f.filter((i) => i !== item) : [...f, item]));

  const addMissing = (recipe: Recipe) =>
    setShopping((s) => Array.from(new Set([...s, ...recipe.ingredients.filter((i) => !fridge.includes(i))])));

  const q = search.trim().toLowerCase();
  const visible = RECIPES.map((r) => ({
    recipe: r,
    matches: r.ingredients.filter((i) => fridge.includes(i)).length,
  }))
    .filter(({ recipe }) => recipe.name.toLowerCase().includes(q))
    .filter(({ matches }) => fridge.length === 0 || matches > 0)
    .sort((a, b) => b.matches - a.matches);

  const openYoutubeId = openRecipe?.youtubeId ?? (openMeal ? ytId(openMeal.strYoutube) : null);
  const openTitle = openRecipe?.name ?? openMeal?.strMeal ?? "";
  const openPhoto = openRecipe?.photo ?? openMeal?.strMealThumb ?? null;

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-30 border-b border-border bg-background/95 backdrop-blur">
        <div className="mx-auto max-w-6xl px-4 pt-4 pb-3">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold tracking-tight">Nima Pishiray?</h1>
              <p className="text-sm text-muted-foreground">Muzlatkichingizdagi mahsulotlardan taom toping</p>
            </div>
            <div className="relative flex h-11 w-11 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-md">
              <ShoppingCart className="h-5 w-5" />
              {shopping.length > 0 && (
                <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-destructive px-1 text-xs font-semibold text-destructive-foreground">
                  {shopping.length}
                </span>
              )}
            </div>
          </div>
          <div className="relative mt-3">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Taom qidirish..."
              className="h-11 w-full rounded-xl border border-border bg-card pl-10 pr-4 text-sm outline-none transition focus:ring-2 focus:ring-ring"
            />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-8 px-4 py-6">
        <section>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-lg font-semibold">
              <Refrigerator className="h-5 w-5 text-primary" /> Muzlatkichim
            </h2>
            {fridge.length > 0 && (
              <button onClick={() => setFridge([])} className="text-sm font-medium text-primary hover:underline">
                Tozalash ({fridge.length})
              </button>
            )}
          </div>
          <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1">
            {FRIDGE.map((item) => {
              const active = fridge.includes(item);
              return (
                <button
                  key={item}
                  onClick={() => toggleFridge(item)}
                  className={cn(
                    "min-h-11 shrink-0 rounded-full border px-4 text-sm font-medium transition",
                    active
                      ? "border-primary bg-primary text-primary-foreground shadow-sm"
                      : "border-border bg-card text-foreground hover:border-primary/50"
                  )}
                >
                  {item}
                </button>
              );
            })}
          </div>
        </section>

        <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
          <div className="space-y-8">
            <section>
              <h2 className="mb-3 text-lg font-semibold">Tayyor taomlar</h2>
              {visible.length === 0 ? (
                <p className="rounded-xl bg-muted p-6 text-center text-sm text-muted-foreground">Hech narsa topilmadi</p>
              ) : (
                <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4">
                  {visible.map(({ recipe, matches }) => {
                    const missing = recipe.ingredients.length - matches;
                    return (
                      <button
                        key={recipe.id}
                        onClick={() => setOpenRecipe(recipe)}
                        className="group overflow-hidden rounded-2xl border border-border bg-card text-left shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
                      >
                        <div className="h-28 w-full overflow-hidden bg-muted sm:h-32">
                          <img
                            src={recipe.photo}
                            alt={recipe.name}
                            onError={(e) => (e.currentTarget.style.display = "none")}
                            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                          />
                        </div>
                        <div className="space-y-2 p-3">
                          <h3 className="line-clamp-1 font-semibold">{recipe.name}</h3>
                          <div className="flex items-center gap-3 text-xs text-muted-foreground">
                            <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" />{recipe.time} daq</span>
                            <span className="flex items-center gap-1"><Flame className="h-3.5 w-3.5" />{recipe.kcal} kkal</span>
                          </div>
                          {fridge.length > 0 && (
                            <p className="text-xs font-medium text-primary">
                              {missing === 0 ? "Hammasi bor" : `Yetishmaydi: ${missing} ta`}
                            </p>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </section>

            <section>
              <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
                <div>
                  <h2 className="text-lg font-semibold">Dunyo taomlari</h2>
                  <p className="text-xs text-muted-foreground">TheMealDB</p>
                </div>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    setMealQuery(mealInput.trim() || "chicken");
                  }}
                  className="flex gap-2"
                >
                  <input
                    value={mealInput}
                    onChange={(e) => setMealInput(e.target.value)}
                    placeholder="Masalan: beef"
                    className="h-10 w-40 rounded-lg border border-border bg-card px-3 text-sm outline-none focus:ring-2 focus:ring-ring"
                  />
                  <button type="submit" className="h-10 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground">
                    Qidirish
                  </button>
                </form>
              </div>
              {mealLoading && <p className="text-sm text-muted-foreground">Yuklanmoqda...</p>}
              {mealError && <p className="text-sm text-destructive">{mealError}</p>}
              {!mealLoading && !mealError && meals.length === 0 && (
                <p className="rounded-xl bg-muted p-6 text-center text-sm text-muted-foreground">Hech narsa topilmadi</p>
              )}
              <div className="-mx-4 flex gap-4 overflow-x-auto px-4 pb-2">
                {meals.map((meal) => (
                  <button
                    key={meal.idMeal}
                    onClick={() => setOpenMeal(meal)}
                    className="group w-44 shrink-0 overflow-hidden rounded-2xl border border-border bg-card text-left shadow-sm transition hover:shadow-md sm:w-52"
                  >
                    <div className="relative h-28 w-full overflow-hidden bg-muted sm:h-32">
                      <img src={meal.strMealThumb} alt={meal.strMeal} className="h-full w-full object-cover transition duration-300 group-hover:scale-105" />
                      {ytId(meal.strYoutube) && (
                        <span className="absolute bottom-2 right-2 flex h-8 w-8 items-center justify-center rounded-full bg-background/90 text-primary shadow">
                          <Play className="h-4 w-4 fill-current" />
                        </span>
                      )}
                    </div>
                    <div className="p-3">
                      <h3 className="line-clamp-1 font-semibold">{meal.strMeal}</h3>
                      <p className="text-xs text-muted-foreground">{[meal.strArea, meal.strCategory].filter(Boolean).join(" · ")}</p>
                    </div>
                  </button>
                ))}
              </div>
            </section>
          </div>

          <aside className="h-fit rounded-2xl border border-border bg-card p-4 shadow-sm lg:sticky lg:top-40">
            <h2 className="mb-3 flex items-center gap-2 text-lg font-semibold">
              <ShoppingCart className="h-5 w-5 text-primary" /> Xarid ro'yxati
            </h2>
            {shopping.length === 0 ? (
              <p className="py-6 text-center text-sm text-muted-foreground">Ro'yxat bo'sh</p>
            ) : (
              <ul className="space-y-2">
                {shopping.map((item) => (
                  <li key={item} className="flex items-center justify-between rounded-lg bg-muted px-3 py-2 text-sm">
                    <span>{item}</span>
                    <button onClick={() => setShopping((s) => s.filter((i) => i !== item))} aria-label={`${item} ni o'chirish`} className="text-muted-foreground hover:text-destructive">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
            {shopping.length > 0 && (
              <button onClick={() => setShopping([])} className="mt-3 w-full rounded-lg border border-border py-2 text-sm font-medium hover:bg-muted">
                Tozalash
              </button>
            )}
          </aside>
        </div>
      </main>

      {(openRecipe || openMeal) && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-foreground/50 p-0 sm:items-center sm:p-4" onClick={() => { setOpenRecipe(null); setOpenMeal(null); }}>
          <div onClick={(e) => e.stopPropagation()} className="max-h-[92vh] w-full overflow-y-auto rounded-t-3xl bg-background shadow-xl sm:max-w-lg sm:rounded-3xl">
            <div className="flex items-center justify-between border-b border-border p-4">
              <h3 className="line-clamp-1 text-lg font-semibold">{openTitle}</h3>
              <button onClick={() => { setOpenRecipe(null); setOpenMeal(null); }} aria-label="Yopish" className="flex h-10 w-10 items-center justify-center rounded-full bg-muted">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="space-y-5 p-4">
              {openPhoto && (
                <img
                  src={openPhoto}
                  alt={openTitle}
                  onError={(e) => (e.currentTarget.style.display = "none")}
                  className="max-h-48 w-full rounded-2xl object-cover"
                />
              )}
              <div className="aspect-video w-full overflow-hidden rounded-2xl bg-muted">
                {openYoutubeId ? (
                  <iframe
                    className="h-full w-full"
                    src={`https://www.youtube.com/embed/${openYoutubeId}`}
                    title={openTitle}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                ) : (
                  <div className="flex h-full flex-col items-center justify-center gap-3 p-4 text-center">
                    <p className="text-sm text-muted-foreground">Video ko'rsatish uchun YouTube'ga o'ting</p>
                    <a
                      href={ytSearch(`${openTitle} retsept`)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground"
                    >
                      <Play className="h-4 w-4 fill-current" /> YouTube'da ko'rish
                    </a>
                  </div>
                )}
              </div>

              {openRecipe && (
                <>
                  <div>
                    <h4 className="mb-2 font-semibold">Ingredientlar</h4>
                    <div className="flex flex-wrap gap-2">
                      {openRecipe.ingredients.map((i) => (
                        <span key={i} className={cn("rounded-full px-3 py-1 text-xs font-medium", fridge.includes(i) ? "bg-primary text-primary-foreground" : "bg-muted text-foreground")}>
                          {i}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div>
                    <h4 className="mb-2 font-semibold">Tayyorlash</h4>
                    <ol className="list-decimal space-y-2 pl-5 text-sm text-muted-foreground">
                      {openRecipe.steps.map((s) => <li key={s}>{s}</li>)}
                    </ol>
                  </div>
                  <button onClick={() => addMissing(openRecipe)} className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-3 font-semibold text-primary-foreground">
                    <Plus className="h-4 w-4" /> Xaridga qo'shish
                  </button>
                </>
              )}

              {openMeal && (
                <div>
                  <h4 className="mb-2 font-semibold">Tayyorlash</h4>
                  <p className="whitespace-pre-line text-sm text-muted-foreground">{openMeal.strInstructions}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
