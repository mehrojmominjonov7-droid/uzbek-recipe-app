import { useEffect, useMemo, useState } from "react";

type Meal = "nonushta" | "tushlik" | "kechki";
type Step = { text: string; min?: number };
type Recipe = {
  id: number; name: string; emoji: string; time: number; difficulty: "Oson" | "O'rta"; meal: Meal;
  ingredients: string[]; steps: Step[];
  video?: string; // YouTube video ID (youtube.com/embed/ID)
};
type Detail = { title: string; emoji: string; ingredients: string[]; steps: Step[]; embed?: string | null; search: string };
type GlobalMeal = { idMeal: string; strMeal: string; strMealThumb: string; strCategory: string; strArea: string; strInstructions: string; strYoutube: string; [k: string]: string };
type ShopItem = { id: number; name: string; done: boolean };

const RECIPES: Recipe[] = [
  { id: 1, name: "Tuxum va kartoshkali qovurma", emoji: "🍳", time: 20, difficulty: "Oson", meal: "kechki",
    ingredients: ["Tuxum", "Kartoshka", "Piyoz", "Yog'"],
    steps: [{ text: "Kartoshkani yupqa halqa qilib kesing." }, { text: "Piyozni oltin rang bo'lguncha qovuring.", min: 3 }, { text: "Kartoshkani qo'shib qovuring.", min: 12 }, { text: "Tuxumni sindirib, qopqoq ostida pishiring.", min: 3 }] },
  { id: 2, name: "Tez tayyor tovuqli makaron", emoji: "🍝", time: 25, difficulty: "O'rta", meal: "tushlik",
    ingredients: ["Makaron", "Tovuq go'shti", "Piyoz", "Sabzi", "Yog'"],
    steps: [{ text: "Makaronni tuzli suvda qaynating.", min: 10 }, { text: "Tovuq, piyoz va sabzini qovuring.", min: 10 }, { text: "Makaronni qo'shib aralashtiring." }] },
  { id: 3, name: "Kartoshka pyuresi", emoji: "🥔", time: 25, difficulty: "Oson", meal: "kechki",
    ingredients: ["Kartoshka", "Sut", "Saryog'"],
    steps: [{ text: "Kartoshkani 20 daqiqa qaynating.", min: 20 }, { text: "Suvni to'kib, sut va saryog'ni qo'shing." }, { text: "Yanchib, silliq qilib aralashtiring." }] },
  { id: 4, name: "Sabzavotli omlet", emoji: "🍅", time: 10, difficulty: "Oson", meal: "nonushta",
    ingredients: ["Tuxum", "Pomidor", "Bulg'or qalampiri", "Piyoz", "Sut"],
    steps: [{ text: "Sabzavotlarni 3 daqiqa qovuring.", min: 3 }, { text: "Tuxumni sut bilan chayqab quying." }, { text: "Qopqoq ostida pishiring.", min: 4 }] },
  { id: 5, name: "Qiyma va kartoshkali zapekanka", emoji: "🥘", time: 50, difficulty: "O'rta", meal: "kechki",
    ingredients: ["Qiyma", "Kartoshka", "Piyoz", "Pishloq", "Sut"],
    steps: [{ text: "Qiymani piyoz bilan qovuring.", min: 10 }, { text: "Kartoshkani qatlam-qatlam joylang." }, { text: "Sut va pishloqni quyib, pechda pishiring.", min: 30 }] },
  { id: 6, name: "Tovuq sho'rva", emoji: "🍲", time: 60, difficulty: "O'rta", meal: "tushlik",
    ingredients: ["Tovuq go'shti", "Kartoshka", "Sabzi", "Piyoz", "Guruch", "Ko'katlar"],
    steps: [{ text: "Tovuqni qaynatib, ko'pigini oling.", min: 25 }, { text: "Sabzavotlarni soling.", min: 15 }, { text: "Guruch va ko'katlarni qo'shing.", min: 10 }] },
  { id: 7, name: "Pishloqli sendvich", emoji: "🥪", time: 10, difficulty: "Oson", meal: "nonushta",
    ingredients: ["Pishloq", "Pomidor", "Ko'katlar", "Saryog'"],
    steps: [{ text: "Non ustiga saryog' surting." }, { text: "Pishloq va pomidorni qo'ying." }, { text: "Tovada 3 daqiqa torting.", min: 3 }] },
  { id: 8, name: "Karamli dimlama", emoji: "🥬", time: 50, difficulty: "O'rta", meal: "kechki",
    ingredients: ["Karam", "Sabzi", "Piyoz", "Qiyma", "Pomidor"],
    steps: [{ text: "Qiymani piyoz va sabzi bilan qovuring.", min: 8 }, { text: "Karam va pomidorni qo'shib dimlang.", min: 35 }, { text: "Tuz va ziravorni sozlab torting." }] },
  { id: 9, name: "Guruchli tez palov", emoji: "🍚", time: 45, difficulty: "O'rta", meal: "kechki",
    ingredients: ["Guruch", "Mol go'shti", "Sabzi", "Piyoz", "Yog'"],
    steps: [{ text: "Go'shtni piyoz bilan qovuring.", min: 10 }, { text: "Sabzini qo'shib qovuring.", min: 5 }, { text: "Guruchni soling, suv quyib dimlang.", min: 25 }] },
  { id: 10, name: "Tvorogli quymoq", emoji: "🥟", time: 40, difficulty: "O'rta", meal: "nonushta",
    ingredients: ["Tvorog", "Tuxum", "Un", "Saryog'"],
    steps: [{ text: "Tvorog, tuxum va saryog'ni aralashtiring." }, { text: "Unni qo'shib xamir qoring." }, { text: "Quymoqlarni bug'da pishiring.", min: 25 }] },
  { id: 11, name: "Kartoshkali tovuq qanotlari", emoji: "🍗", time: 40, difficulty: "Oson", meal: "kechki",
    ingredients: ["Tovuq qanoti", "Kartoshka", "Sarimsoq", "Yog'"],
    steps: [{ text: "Qanotlarni sarimsoq bilan ishqalang." }, { text: "Kartoshka bilan tovaga joylang." }, { text: "Pechda pishiring.", min: 30 }] },
  { id: 12, name: "Bodringli qatiq salat", emoji: "🥗", time: 10, difficulty: "Oson", meal: "tushlik",
    ingredients: ["Bodring", "Pomidor", "Ko'katlar", "Qatiq/Kefir"],
    steps: [{ text: "Bodring va pomidorni kubik qilib kesing." }, { text: "Ko'katlarni maydalab, qatiq bilan aralashtiring." }] },
];

const CATEGORIES: { title: string; items: string[] }[] = [
  { title: "Asosiy", items: ["Tuxum", "Kartoshka", "Piyoz", "Sabzi", "Guruch", "Makaron", "Un", "Yog'"] },
  { title: "Go'sht", items: ["Tovuq go'shti", "Mol go'shti", "Qiyma", "Tovuq qanoti"] },
  { title: "Sabzavot", items: ["Pomidor", "Bodring", "Karam", "Bulg'or qalampiri", "Ko'katlar", "Sarimsoq"] },
  { title: "Sut mahsulotlari", items: ["Pishloq", "Tvorog", "Qatiq/Kefir", "Saryog'", "Sut"] },
];

const MEAL_LABEL: Record<Meal, string> = { nonushta: "Nonushta", tushlik: "Tushlik", kechki: "Kechki ovqat" };
const PILLS = ["Hammasi", "15-20 daqiqada", "Oson", "Nonushta", "Tushlik", "Kechki ovqat"];
const GLOBAL_SEARCHES = ["chicken", "beef", "pasta", "rice", "fish", "soup"];

function useStored<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(() => {
    try {
      const raw = localStorage.getItem(key);
      return raw ? (JSON.parse(raw) as T) : initial;
    } catch {
      return initial;
    }
  });
  useEffect(() => localStorage.setItem(key, JSON.stringify(value)), [key, value]);
  return [value, setValue] as const;
}

function Timer({ minutes }: { minutes: number }) {
  const [left, setLeft] = useState(minutes * 60);
  const [running, setRunning] = useState(false);
  useEffect(() => {
    if (!running) return;
    if (left <= 0) { setRunning(false); return; }
    const t = setInterval(() => setLeft((l) => l - 1), 1000);
    return () => clearInterval(t);
  }, [running, left]);
  const m = Math.floor(left / 60);
  const s = String(left % 60).padStart(2, "0");
  return (
    <div className="mt-3 flex flex-wrap items-center gap-3">
      <span className="font-mono text-2xl font-bold text-[#E85D04]">{left <= 0 ? "Tayyor!" : `${m}:${s}`}</span>
      <button
        onClick={() => { if (left <= 0) setLeft(minutes * 60); setRunning((r) => !r); }}
        className="min-h-11 rounded-full bg-[#E85D04] px-5 text-sm font-semibold text-white active:scale-95"
      >
        {running ? "⏸ To'xtatish" : `▶ ${minutes} daqiqa`}
      </button>
    </div>
  );
}

function Index() {
  const [selected, setSelected] = useStored<string[]>("nima-fridge", []);
  const [shop, setShop] = useStored<ShopItem[]>("nima-shop", []);
  const [saved, setSaved] = useStored<number[]>("nima-saved", []);
  const [filter, setFilter] = useState("Hammasi");
  const [tab, setTab] = useState<"recipes" | "global" | "shop">("recipes");
  const [detail, setDetail] = useState<Detail | null>(null);
  const [customItem, setCustomItem] = useState("");

  // Global recipes (TheMealDB, test key 1)
  const [query, setQuery] = useState("chicken");
  const [globalMeals, setGlobalMeals] = useState<GlobalMeal[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [globalSearch, setGlobalSearch] = useState("");

  useEffect(() => {
    if (tab !== "global") return;
    const ctrl = new AbortController();
    setLoading(true);
    setError("");
    fetch(`https://www.themealdb.com/api/json/v1/1/search.php?s=${encodeURIComponent(query)}`, { signal: ctrl.signal })
      .then((r) => r.json())
      .then((d) => setGlobalMeals(d.meals ?? []))
      .catch((e) => { if (e.name !== "AbortError") setError("Yuklashda xatolik. Qayta urinib ko'ring."); })
      .finally(() => setLoading(false));
    return () => ctrl.abort();
  }, [query, tab]);

  const toggleIngredient = (name: string) =>
    setSelected((prev) => (prev.includes(name) ? prev.filter((x) => x !== name) : [...prev, name]));

  const ranked = useMemo(() => {
    const list = RECIPES.filter((r) => {
      if (filter === "15-20 daqiqada") return r.time <= 20;
      if (filter === "Oson") return r.difficulty === "Oson";
      if (filter === "Nonushta") return r.meal === "nonushta";
      if (filter === "Tushlik") return r.meal === "tushlik";
      if (filter === "Kechki ovqat") return r.meal === "kechki";
      return true;
    });
    return list
      .map((r) => ({ r, missing: r.ingredients.filter((i) => !selected.includes(i)) }))
      .sort((a, b) => a.missing.length - b.missing.length);
  }, [selected, filter]);

  const matchCount = ranked.filter((x) => x.missing.length <= 2).length;
  const pendingCount = shop.filter((s) => !s.done).length;

  const addToShop = (names: string[]) =>
    setShop((prev) => {
      const existing = new Set(prev.map((p) => p.name));
      const fresh = names.filter((n) => !existing.has(n)).map((name, i) => ({ id: Date.now() + i, name, done: false }));
      return [...prev, ...fresh];
    });

  const addCustom = () => {
    const name = customItem.trim();
    if (!name) return;
    addToShop([name]);
    setCustomItem("");
  };

  const openLocal = (r: Recipe) => {
    const missing = r.ingredients.filter((i) => !selected.includes(i));
    setDetail({
      title: r.name, emoji: r.emoji, ingredients: r.ingredients, steps: r.steps,
      embed: r.video ? `https://www.youtube.com/embed/${r.video}` : null,
      search: `${r.name} retsept`,
    });
    setMissingForDetail(missing);
  };
  const [missingForDetail, setMissingForDetail] = useState<string[]>([]);

  const openGlobal = (m: GlobalMeal) => {
    const ingredients: string[] = [];
    for (let i = 1; i <= 20; i++) {
      const ing = m[`strIngredient${i}`]?.trim();
      const measure = m[`strMeasure${i}`]?.trim();
      if (ing) ingredients.push(measure ? `${ing} — ${measure}` : ing);
    }
    const steps: Step[] = (m.strInstructions || "")
      .split(/\r?\n/).map((s) => s.trim()).filter(Boolean).map((text) => ({ text }));
    setMissingForDetail([]);
    setDetail({
      title: m.strMeal, emoji: "🌍", ingredients, steps,
      embed: toEmbed(m.strYoutube),
      search: `${m.strMeal} recipe`,
    });
  };

  const [copied, setCopied] = useState(false);
  const shareText = () => {
    const lines = shop.map((i) => `${i.done ? "✅" : "☐"} ${i.name}`).join("\n");
    navigator.clipboard?.writeText(`Xarid ro'yxati:\n${lines || "(bo'sh)"}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const visibleGlobal = globalMeals.filter((m) =>
    !globalSearch.trim() || m.strMeal.toLowerCase().includes(globalSearch.trim().toLowerCase()),
  );

  return (
    <div translate="no" className="notranslate min-h-screen bg-[#FAF7F2] pb-28 text-[#1F2937]">
      <header className="sticky top-0 z-20 border-b border-[#1F2937]/10 bg-[#FAF7F2]/95 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
          <h1 className="text-xl font-extrabold tracking-tight">
            Nima <span className="text-[#E85D04]">Pishiray?</span>
          </h1>
          <span className="rounded-full bg-[#2D6A4F]/10 px-3 py-1 text-xs font-semibold text-[#2D6A4F]">
            🥕 {selected.length} ta mahsulot
          </span>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 pt-5">
        {tab === "recipes" && (
          <>
            <section className="rounded-2xl bg-white p-4 shadow-sm sm:p-6">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-lg font-bold">🧊 Muzlatkichim</h2>
                <button onClick={() => setSelected([])} className="min-h-11 rounded-full px-4 text-sm font-semibold text-[#E85D04] hover:bg-[#E85D04]/10">
                  Tozalash
                </button>
              </div>
              <div className="space-y-4">
                {CATEGORIES.map((cat) => (
                  <div key={cat.title}>
                    <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-[#1F2937]/50">{cat.title}</p>
                    <div className="flex flex-wrap gap-2">
                      {cat.items.map((item) => {
                        const on = selected.includes(item);
                        return (
                          <button
                            key={item}
                            onClick={() => toggleIngredient(item)}
                            aria-pressed={on}
                            className={`min-h-11 rounded-full border px-4 text-sm font-medium transition active:scale-95 ${
                              on ? "border-[#2D6A4F] bg-[#2D6A4F] text-white" : "border-[#1F2937]/15 bg-white hover:border-[#2D6A4F]"
                            }`}
                          >
                            {on ? "✓ " : ""}{item}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section className="mt-4 flex items-center justify-between rounded-2xl bg-white p-4 shadow-sm sm:p-6">
              <p className="text-sm">
                <span className="text-2xl font-extrabold text-[#2D6A4F]">{matchCount}</span> ta mos retsept topildi
              </p>
              <button
                onClick={() => setFilter("Hammasi")}
                className="min-h-11 rounded-full bg-[#2D6A4F] px-5 text-sm font-semibold text-white active:scale-95"
              >
                🎲 Hammasini ko'rish
              </button>
            </section>

            <div className="mt-5 flex gap-2 overflow-x-auto pb-1">
              {PILLS.map((p) => (
                <button
                  key={p}
                  onClick={() => setFilter(p)}
                  className={`min-h-11 shrink-0 rounded-full px-4 text-sm font-medium transition ${
                    filter === p ? "bg-[#E85D04] text-white" : "bg-white ring-1 ring-[#1F2937]/10 hover:ring-[#E85D04]"
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>

            <section className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {ranked.map(({ r, missing }) => {
                const ready = missing.length === 0;
                return (
                  <article key={r.id} className="flex flex-col rounded-2xl bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
                    <div className="flex items-start justify-between">
                      <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#FAF7F2] text-4xl">{r.emoji}</span>
                      <button
                        onClick={() => setSaved((p) => (p.includes(r.id) ? p.filter((x) => x !== r.id) : [...p, r.id]))}
                        aria-label="Saqlash"
                        className="min-h-11 min-w-11 text-2xl active:scale-90"
                      >
                        {saved.includes(r.id) ? "❤️" : "🤍"}
                      </button>
                    </div>
                    <h3 className="mt-3 text-lg font-bold leading-snug">{r.name}</h3>
                    <div className="mt-2 flex flex-wrap gap-2 text-xs font-semibold">
                      <span className="rounded-full bg-[#E85D04]/10 px-3 py-1 text-[#E85D04]">⏱ {r.time} daqiqa</span>
                      <span className="rounded-full bg-[#1F2937]/5 px-3 py-1">{r.difficulty}</span>
                      <span className="rounded-full bg-[#1F2937]/5 px-3 py-1">{MEAL_LABEL[r.meal]}</span>
                    </div>
                    <p className={`mt-3 text-sm font-semibold ${ready ? "text-[#2D6A4F]" : "text-[#E85D04]"}`}>
                      {ready ? "✅ 100% tayyorlash mumkin" : `${missing.length} ta mahsulot yetishmaydi`}
                    </p>
                    {!ready && <p className="mt-1 text-xs text-[#1F2937]/70">Yetishmaydi: {missing.join(", ")}</p>}
                    <button onClick={() => openLocal(r)} className="mt-auto min-h-11 pt-4">
                      <span className="flex min-h-11 w-full items-center justify-center rounded-full bg-[#1F2937] text-sm font-semibold text-white hover:bg-[#E85D04] active:scale-95">
                        Pishirishni boshlash
                      </span>
                    </button>
                  </article>
                );
              })}
            </section>
          </>
        )}

        {tab === "global" && (
          <>
            <section className="rounded-2xl bg-white p-4 shadow-sm sm:p-6">
              <h2 className="text-lg font-bold">🌍 Jahon retseptlari</h2>
              <div className="mt-3 flex flex-wrap gap-2">
                {GLOBAL_SEARCHES.map((q) => (
                  <button
                    key={q}
                    onClick={() => setQuery(q)}
                    className={`min-h-11 rounded-full px-4 text-sm font-medium capitalize ${
                      query === q ? "bg-[#E85D04] text-white" : "bg-[#FAF7F2] ring-1 ring-[#1F2937]/10"
                    }`}
                  >
                    {q}
                  </button>
                ))}
              </div>
              <input
                value={globalSearch}
                onChange={(e) => setGlobalSearch(e.target.value)}
                placeholder="Yuklangan retseptlar ichidan qidirish..."
                className="mt-3 min-h-11 w-full rounded-full border border-[#1F2937]/15 bg-[#FAF7F2] px-4 text-sm outline-none focus:border-[#E85D04]"
              />
            </section>

            {loading && <p className="py-10 text-center text-sm text-[#1F2937]/60">Yuklanmoqda...</p>}
            {error && <p className="py-6 text-center text-sm text-[#E85D04]">{error}</p>}
            {!loading && !error && visibleGlobal.length === 0 && (
              <p className="py-10 text-center text-sm text-[#1F2937]/60">Retsept topilmadi</p>
            )}

            <section className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {visibleGlobal.map((m) => (
                <button
                  key={m.idMeal}
                  onClick={() => openGlobal(m)}
                  className="overflow-hidden rounded-2xl bg-white text-left shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
                >
                  <img src={`${m.strMealThumb}/preview`} alt={m.strMeal} loading="lazy" className="h-44 w-full object-cover" />
                  <div className="p-4">
                    <h3 className="font-bold leading-snug">{m.strMeal}</h3>
                    <p className="mt-1 text-xs text-[#1F2937]/60">{m.strCategory} · {m.strArea}</p>
                    {m.strYoutube && <p className="mt-2 text-xs font-semibold text-[#E85D04]">▶ Video mavjud</p>}
                  </div>
                </button>
              ))}
            </section>
          </>
        )}

        {tab === "shop" && (
          <section className="rounded-2xl bg-white p-4 shadow-sm sm:p-6">
            <h2 className="text-lg font-bold">🛒 Xarid ro'yxati</h2>
            <div className="mt-3 flex gap-2">
              <input
                value={customItem}
                onChange={(e) => setCustomItem(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && addCustom()}
                placeholder="Masalan: non, olma..."
                className="min-h-11 flex-1 rounded-full border border-[#1F2937]/15 bg-[#FAF7F2] px-4 text-sm outline-none focus:border-[#E85D04]"
              />
              <button onClick={addCustom} className="min-h-11 rounded-full bg-[#E85D04] px-5 text-sm font-semibold text-white active:scale-95">
                Qo'shish
              </button>
            </div>
            {shop.length === 0 ? (
              <p className="py-10 text-center text-sm text-[#1F2937]/60">Ro'yxat hozircha bo'sh</p>
            ) : (
              <ul className="mt-4 divide-y divide-[#1F2937]/10">
                {shop.map((item) => (
                  <li key={item.id} className="flex items-center gap-3 py-1">
                    <button
                      onClick={() => setShop((p) => p.map((x) => (x.id === item.id ? { ...x, done: !x.done } : x)))}
                      aria-pressed={item.done}
                      className="flex min-h-11 flex-1 items-center gap-3 text-left"
                    >
                      <span className={`flex h-6 w-6 items-center justify-center rounded-md border-2 text-xs ${
                        item.done ? "border-[#2D6A4F] bg-[#2D6A4F] text-white" : "border-[#1F2937]/30"}`}>
                        {item.done ? "✓" : ""}
                      </span>
                      <span className={item.done ? "text-[#1F2937]/40 line-through" : ""}>{item.name}</span>
                    </button>
                    <button onClick={() => setShop((p) => p.filter((x) => x.id !== item.id))} aria-label="O'chirish" className="min-h-11 min-w-11 text-[#1F2937]/50 hover:text-[#E85D04]">
                      ✕
                    </button>
                  </li>
                ))}
              </ul>
            )}
            {shop.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-2">
                <button onClick={shareText} className="min-h-11 rounded-full bg-[#2D6A4F] px-5 text-sm font-semibold text-white active:scale-95">
                  {copied ? "Nusxalandi ✓" : "📋 Nusxalash"}
                </button>
                <button onClick={() => setShop((p) => p.filter((x) => !x.done))} className="min-h-11 rounded-full border border-[#1F2937]/15 px-5 text-sm font-semibold">
                  Olinganlarni tozalash
                </button>
              </div>
            )}
          </section>
        )}
      </main>

      <nav className="fixed inset-x-0 bottom-0 z-20 border-t border-[#1F2937]/10 bg-white/95 backdrop-blur">
        <div className="mx-auto grid max-w-5xl grid-cols-3">
          {([
            ["recipes", "🍽️ Retseptlar"],
            ["global", "🌍 Jahon"],
            ["shop", `🛒 Xarid${pendingCount ? ` (${pendingCount})` : ""}`],
          ] as const).map(([key, label]) => (
            <button
              key={key}
              onClick={() => setTab(key)}
              className={`min-h-16 text-sm font-semibold transition ${tab === key ? "text-[#E85D04]" : "text-[#1F2937]/60"}`}
            >
              {label}
            </button>
          ))}
        </div>
      </nav>

      {detail && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 sm:items-center sm:p-6" onClick={() => setDetail(null)}>
          <div onClick={(e) => e.stopPropagation()} className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-t-3xl bg-[#FAF7F2] p-5 shadow-2xl sm:rounded-3xl sm:p-7">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-4xl">{detail.emoji}</p>
                <h2 className="mt-2 text-2xl font-extrabold leading-tight">{detail.title}</h2>
              </div>
              <button onClick={() => setDetail(null)} aria-label="Yopish" className="min-h-11 min-w-11 rounded-full bg-white text-lg shadow-sm">✕</button>
            </div>

            <h3 className="mt-6 font-bold">🎬 Video</h3>
            {detail.embed ? (
              <iframe
                src={detail.embed}
                title={detail.title}
                className="mt-2 aspect-video w-full rounded-2xl shadow-sm"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            ) : (
              <a
                href={`https://www.youtube.com/results?search_query=${encodeURIComponent(detail.search)}`}
                target="_blank"
                rel="noreferrer"
                className="mt-2 flex min-h-11 items-center justify-center rounded-2xl bg-white text-sm font-semibold text-[#E85D04] shadow-sm"
              >
                ▶ YouTube'da video qidirish
              </a>
            )}

            <h3 className="mt-6 font-bold">Ingredientlar</h3>
            <ul className="mt-2 space-y-2">
              {detail.ingredients.map((ing) => {
                const have = selected.includes(ing);
                return (
                  <li key={ing} className={`flex items-center justify-between rounded-xl px-4 py-2 text-sm ${have ? "bg-[#2D6A4F]/10 text-[#2D6A4F]" : "bg-white"}`}>
                    <span className="font-medium">{ing}</span>
                    {!ing.includes(" — ") && <span className="font-semibold">{have ? "✓ bor" : "yo'q"}</span>}
                  </li>
                );
              })}
            </ul>
            {missingForDetail.length > 0 && (
              <button
                onClick={() => addToShop(missingForDetail)}
                className="mt-3 min-h-11 w-full rounded-full bg-[#E85D04] px-5 text-sm font-semibold text-white active:scale-95"
              >
                🛒 Xarid ro'yxatiga qo'shish ({missingForDetail.length})
              </button>
            )}

            <h3 className="mt-6 font-bold">Tayyorlash bosqichlari</h3>
            <ol className="mt-2 space-y-3">
              {detail.steps.map((s, idx) => (
                <li key={idx} className="rounded-2xl bg-white p-4 shadow-sm">
                  <div className="flex gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#2D6A4F] font-bold text-white">{idx + 1}</span>
                    <p className="text-base leading-relaxed">{s.text}</p>
                  </div>
                  {s.min ? <Timer key={`${detail.title}-${idx}`} minutes={s.min} /> : null}
                </li>
              ))}
            </ol>
          </div>
        </div>
      )}
    </div>
  );
}

function toEmbed(url?: string | null): string | null {
  if (!url) return null;
  try {
    const u = new URL(url);
    const id = u.hostname.includes("youtu.be") ? u.pathname.slice(1) : u.searchParams.get("v");
    return id ? `https://www.youtube.com/embed/${id}` : null;
  } catch {
    return null;
  }
}

export default Index;
