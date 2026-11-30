"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Sparkles, MapPin, Cigarette, Wallet } from "lucide-react";
import { supabase, type CastWithShop } from "@/lib/supabase";

const MAIN_AREAS = ["秋葉原", "新宿", "渋谷", "池袋"] as const;
const AREAS = ["すべて", ...MAIN_AREAS, "その他地域"] as const;
const STYLES = ["すべて", "男装", "女性制服"] as const;
const SMOKING_OPTIONS = [
  "すべて",
  "禁煙",
  "電子のみ可",
  "紙たばこ可",
  "ブース内電子のみ可",
  "ブース内紙たばこ可",
] as const;
const BUDGET_OPTIONS = [
  { label: "すべて", value: "all" },
  { label: "〜3,000円", value: "under3000" },
  { label: "3,001〜4,000円", value: "3001to4000" },
  { label: "4,001〜5,000円", value: "4001to5000" },
  { label: "5,001〜6,000円", value: "5001to6000" },
  { label: "6,001〜7,000円", value: "6001to7000" },
  { label: "7,001〜8,000円", value: "7001to8000" },
  { label: "8,001〜9,000円", value: "8001to9000" },
  { label: "9,001〜10,000円", value: "9001to10000" },
  { label: "10,001円以上", value: "over10000" },
] as const;

type ColorToken = {
  buttonActive: string;
  buttonIdle: string;
  badge: string;
  iconText: string;
};

const DEFAULT_TOKEN: ColorToken = {
  buttonActive: "bg-pink-600 text-white border-pink-500 shadow-sm shadow-pink-600/30",
  buttonIdle: "bg-[#1b2030] text-slate-300 border-white/10 hover:border-white/25 hover:text-white",
  badge: "bg-white/[0.06] text-slate-200 border-white/15",
  iconText: "text-pink-400",
};

const STYLE_THEMES: Record<string, ColorToken> = {
  すべて: DEFAULT_TOKEN,
  男装: {
    buttonActive: "bg-sky-600 text-white border-sky-400 shadow-sm shadow-sky-600/35",
    buttonIdle: "bg-sky-950/35 text-sky-200 border-sky-500/25 hover:border-sky-400/50 hover:bg-sky-950/60",
    badge: "bg-sky-500/15 text-sky-300 border-sky-400/35",
    iconText: "text-sky-400",
  },
  女性制服: {
    buttonActive: "bg-pink-600 text-white border-pink-400 shadow-sm shadow-pink-600/35",
    buttonIdle: "bg-pink-950/35 text-pink-200 border-pink-500/25 hover:border-pink-400/50 hover:bg-pink-950/60",
    badge: "bg-pink-500/15 text-pink-300 border-pink-400/35",
    iconText: "text-pink-400",
  },
};

const AREA_THEMES: Record<string, ColorToken> = {
  すべて: DEFAULT_TOKEN,
  秋葉原: {
    buttonActive: "bg-cyan-600 text-white border-cyan-400 shadow-sm shadow-cyan-600/35",
    buttonIdle: "bg-cyan-950/35 text-cyan-200 border-cyan-500/25 hover:border-cyan-400/50 hover:bg-cyan-950/60",
    badge: "bg-cyan-500/15 text-cyan-300 border-cyan-400/35",
    iconText: "text-cyan-400",
  },
  新宿: {
    buttonActive: "bg-violet-600 text-white border-violet-400 shadow-sm shadow-violet-600/35",
    buttonIdle: "bg-violet-950/35 text-violet-200 border-violet-500/25 hover:border-violet-400/50 hover:bg-violet-950/60",
    badge: "bg-violet-500/15 text-violet-300 border-violet-400/35",
    iconText: "text-violet-400",
  },
  渋谷: {
    buttonActive: "bg-amber-600 text-white border-amber-400 shadow-sm shadow-amber-600/35",
    buttonIdle: "bg-amber-950/35 text-amber-200 border-amber-500/25 hover:border-amber-400/50 hover:bg-amber-950/60",
    badge: "bg-amber-500/15 text-amber-300 border-amber-400/35",
    iconText: "text-amber-400",
  },
  池袋: {
    buttonActive: "bg-emerald-600 text-white border-emerald-400 shadow-sm shadow-emerald-600/35",
    buttonIdle: "bg-emerald-950/35 text-emerald-200 border-emerald-500/25 hover:border-emerald-400/50 hover:bg-emerald-950/60",
    badge: "bg-emerald-500/15 text-emerald-300 border-emerald-400/35",
    iconText: "text-emerald-400",
  },
  その他地域: {
    buttonActive: "bg-rose-600 text-white border-rose-400 shadow-sm shadow-rose-600/35",
    buttonIdle: "bg-rose-950/35 text-rose-200 border-rose-500/25 hover:border-rose-400/50 hover:bg-rose-950/60",
    badge: "bg-rose-500/15 text-rose-300 border-rose-400/35",
    iconText: "text-rose-400",
  },
};

function getStyleTheme(style?: string | null): ColorToken {
  if (!style) return DEFAULT_TOKEN;
  return STYLE_THEMES[style] ?? DEFAULT_TOKEN;
}

function getAreaTheme(area?: string | null): ColorToken {
  if (!area) return DEFAULT_TOKEN;
  return AREA_THEMES[area] ?? AREA_THEMES["その他地域"] ?? DEFAULT_TOKEN;
}

export default function HomePage() {
  const [casts, setCasts] = useState<CastWithShop[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [keyword, setKeyword] = useState("");
  const [selectedArea, setSelectedArea] = useState<string>("すべて");
  const [selectedStyle, setSelectedStyle] = useState<string>("すべて");
  const [selectedSmoking, setSelectedSmoking] = useState<string>("すべて");
  const [selectedBudget, setSelectedBudget] = useState<string>("all");

  useEffect(() => {
    let active = true;

    async function fetchCasts() {
      setLoading(true);
      setErrorMsg(null);

      const { data, error } = await supabase
        .from("casts")
        .select(
          `
          id,
          shop_id,
          name,
          area,
          style,
          smoking_policy,
          min_budget,
          tags,
          hobbies,
          talk_themes,
          profile,
          x_url,
          image_url,
          created_at,
          shops (
            id,
            name,
            area,
            style,
            smoking_policy,
            min_budget,
            price_system,
            description,
            official_url
          )
        `
        )
        .order("created_at", { ascending: false });

      if (!active) return;

      if (error) {
        setErrorMsg(`データの読み込みに失敗しました: ${error.message}`);
        setCasts([]);
      } else {
        const normalized: CastWithShop[] = (data ?? []).map((row: any) => {
          const shop = Array.isArray(row.shops) ? row.shops[0] ?? null : row.shops ?? null;
          return {
            ...row,
            area: row.area ?? shop?.area ?? "",
            style: row.style ?? shop?.style ?? "",
            smoking_policy: row.smoking_policy ?? shop?.smoking_policy ?? "",
            min_budget: row.min_budget ?? shop?.min_budget ?? 0,
            tags: Array.isArray(row.tags) ? row.tags : [],
            shop,
          };
        });
        setCasts(normalized);
      }

      setLoading(false);
    }

    fetchCasts();
    return () => {
      active = false;
    };
  }, []);

  const filteredCasts = useMemo(() => {
    const q = keyword.trim().toLowerCase();

    return casts.filter((cast) => {
      const shopName = cast.shops?.name ?? "";
      const area = cast.area || cast.shops?.area || "";
      const style = cast.style || cast.shops?.style || "";
      const smoking = cast.smoking_policy || cast.shops?.smoking_policy || "";
      const budget = Number(cast.min_budget ?? cast.shops?.min_budget ?? 0);
      const tagsText = (cast.tags ?? []).join(" ");

      if (selectedArea === "その他地域") {
        if (!area || (MAIN_AREAS as readonly string[]).includes(area)) return false;
      } else if (selectedArea !== "すべて" && area !== selectedArea) {
        return false;
      }

      if (selectedStyle !== "すべて" && style !== selectedStyle) return false;
      if (selectedSmoking !== "すべて" && smoking !== selectedSmoking) return false;

      if (selectedBudget === "under3000" && !(budget > 0 && budget <= 3000)) return false;
      if (selectedBudget === "3001to4000" && !(budget >= 3001 && budget <= 4000)) return false;
      if (selectedBudget === "4001to5000" && !(budget >= 4001 && budget <= 5000)) return false;
      if (selectedBudget === "5001to6000" && !(budget >= 5001 && budget <= 6000)) return false;
      if (selectedBudget === "6001to7000" && !(budget >= 6001 && budget <= 7000)) return false;
      if (selectedBudget === "7001to8000" && !(budget >= 7001 && budget <= 8000)) return false;
      if (selectedBudget === "8001to9000" && !(budget >= 8001 && budget <= 9000)) return false;
      if (selectedBudget === "9001to10000" && !(budget >= 9001 && budget <= 10000)) return false;
      if (selectedBudget === "over10000" && !(budget >= 10001)) return false;

      if (q) {
        const haystack = [
          cast.name,
          shopName,
          area,
          style,
          tagsText,
          cast.hobbies ?? "",
          cast.talk_themes ?? "",
          cast.profile ?? "",
        ]
          .join(" ")
          .toLowerCase();

        if (!haystack.includes(q)) return false;
      }

      return true;
    });
  }, [casts, keyword, selectedArea, selectedStyle, selectedSmoking, selectedBudget]);

  const resetFilters = () => {
    setKeyword("");
    setSelectedArea("すべて");
    setSelectedStyle("すべて");
    setSelectedSmoking("すべて");
    setSelectedBudget("all");
  };

  return (
    <div className="min-h-screen bg-[#0b0d14] text-slate-100 flex flex-col">
      <header className="border-b border-white/10 bg-[#111522]/90 backdrop-blur">
        <div className="max-w-5xl mx-auto px-4 py-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-[11px] font-semibold tracking-[0.18em] text-pink-400 uppercase mb-1">
              OSHICAFE DISCOVERY
            </p>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-pink-400 shrink-0" />
              <span>コンカフェ推し検索</span>
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
              来店前に自分に合う推しとお店を探すコンカフェ図鑑
            </p>
          </div>

          <Link
            href="/notice"
            className="text-xs sm:text-sm font-medium text-slate-300 hover:text-pink-300 underline underline-offset-4"
          >
            閲覧者周知事項
          </Link>
        </div>
      </header>

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 py-6 space-y-6">
        <section className="bg-[#141824] rounded-2xl border border-white/10 p-4 sm:p-5 space-y-4 shadow-lg shadow-black/20">
          <div>
            <label htmlFor="search-input" className="sr-only">
              キーワード検索
            </label>
            <input
              id="search-input"
              type="text"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="キャスト名・店名・趣味・トークテーマ・タグで検索"
              className="w-full rounded-xl border border-white/15 bg-[#0e121c] px-4 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-pink-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <div className="text-xs font-semibold text-slate-400 mb-2">エリア</div>
              <div className="flex flex-wrap gap-1.5">
                {AREAS.map((area) => {
                  const isActive = selectedArea === area;
                  const token = getAreaTheme(area);
                  return (
                    <button
                      key={area}
                      type="button"
                      onClick={() => setSelectedArea(area)}
                      className={`px-3 py-1.5 rounded-full text-xs font-medium border transition ${
                        isActive ? token.buttonActive : token.buttonIdle
                      }`}
                    >
                      {area}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <div className="text-xs font-semibold text-slate-400 mb-2">スタイル</div>
              <div className="flex flex-wrap gap-1.5">
                {STYLES.map((style) => {
                  const isActive = selectedStyle === style;
                  const token = getStyleTheme(style);
                  return (
                    <button
                      key={style}
                      type="button"
                      onClick={() => setSelectedStyle(style)}
                      className={`px-3 py-1.5 rounded-full text-xs font-medium border transition ${
                        isActive ? token.buttonActive : token.buttonIdle
                      }`}
                    >
                      {style}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
            <div>
              <label htmlFor="smoking-select" className="block text-xs font-semibold text-slate-400 mb-1.5">
                タバコ
              </label>
              <select
                id="smoking-select"
                value={selectedSmoking}
                onChange={(e) => setSelectedSmoking(e.target.value)}
                className="w-full rounded-xl border border-white/15 bg-[#0e121c] px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-pink-500"
              >
                {SMOKING_OPTIONS.map((opt) => (
                  <option key={opt} value={opt} className="bg-[#141824] text-slate-100">
                    {opt}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="budget-select" className="block text-xs font-semibold text-slate-400 mb-1.5">
                価格帯（目安）
              </label>
              <select
                id="budget-select"
                value={selectedBudget}
                onChange={(e) => setSelectedBudget(e.target.value)}
                className="w-full rounded-xl border border-white/15 bg-[#0e121c] px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-pink-500"
              >
                {BUDGET_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value} className="bg-[#141824] text-slate-100">
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </section>

        <div className="flex items-center justify-between text-sm">
          <p className="text-slate-300">
            該当キャスト：<span className="font-bold text-pink-400">{filteredCasts.length}</span> 件
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="text-xs text-slate-400 hover:text-pink-300 underline underline-offset-4"
          >
            条件をリセット
          </button>
        </div>

        {loading && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[0, 1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-48 rounded-2xl bg-[#141824] border border-white/10 animate-pulse"
              />
            ))}
          </div>
        )}

        {!loading && errorMsg && (
          <div className="rounded-2xl border border-red-500/40 bg-red-950/40 p-4 text-sm text-red-200">
            {errorMsg}
          </div>
        )}

        {!loading && !errorMsg && filteredCasts.length === 0 && (
          <div className="rounded-2xl border border-white/10 bg-[#141824] p-8 text-center text-sm text-slate-400">
            条件に合うキャストが見つかりませんでした。検索条件を変更してみてください。
          </div>
        )}

        {!loading && !errorMsg && filteredCasts.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredCasts.map((cast) => {
              const area = cast.area || cast.shops?.area || "未設定";
              const style = cast.style || cast.shops?.style || "未設定";
              const smoking = cast.smoking_policy || cast.shops?.smoking_policy || "未設定";
              const budget = Number(cast.min_budget ?? cast.shops?.min_budget ?? 0);

              const styleToken = getStyleTheme(style);
              const areaToken = getAreaTheme(area);

              return (
                <article
                  key={cast.id}
                  className="bg-[#141824] rounded-2xl border border-white/10 hover:border-white/25 transition p-5 flex flex-col justify-between gap-4 shadow-md shadow-black/20"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex flex-wrap items-center gap-1.5 mb-1.5">
                          <span
                            className={`inline-block text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${styleToken.badge}`}
                          >
                            {style}
                          </span>
                          <span
                            className={`inline-block text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${areaToken.badge}`}
                          >
                            {area}
                          </span>
                        </div>
                        <h2 className="text-lg font-bold text-white">{cast.name}</h2>
                        <p className="text-xs text-slate-400">{cast.shops?.name ?? "店舗未設定"}</p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-300">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className={`w-3.5 h-3.5 ${areaToken.iconText}`} />
                        {area}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Cigarette className="w-3.5 h-3.5 text-slate-400" />
                        {smoking}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Wallet className="w-3.5 h-3.5 text-slate-400" />
                        {budget > 0 ? `目安 ${budget.toLocaleString()}円〜` : "料金未設定"}
                      </span>
                    </div>

                    {cast.tags && cast.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {cast.tags.map((tag) => (
                          <span
                            key={tag}
                            className="text-[11px] px-2 py-0.5 rounded-md bg-white/[0.05] text-slate-300 border border-white/10"
                          >
                            #{tag}
                          </span>
                        ))}
                      </div>
                    )}

                    {cast.profile && (
                      <p className="text-xs text-slate-300 line-clamp-2 leading-relaxed">
                        {cast.profile}
                      </p>
                    )}
                  </div>

                  <div className="pt-2 border-t border-white/10 flex items-center justify-end">
                    <Link
                      href={`/casts/${cast.id}`}
                      className={`text-xs font-semibold hover:underline underline-offset-4 ${styleToken.iconText}`}
                    >
                      個人ページを見る →
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>

      <footer className="border-t border-white/10 bg-[#111522] mt-12">
        <div className="max-w-5xl mx-auto px-4 py-5 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-400">
          <span>コンカフェ推し検索（有志による中立的なコンカフェ図鑑サイト）</span>
          <Link href="/notice" className="hover:text-pink-300 underline underline-offset-4">
            閲覧者周知事項・運営方針
          </Link>
        </div>
      </footer>
    </div>
  );
}