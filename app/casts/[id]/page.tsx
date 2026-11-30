"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import {
  ArrowLeft,
  MapPin,
  Cigarette,
  Wallet,
  Store,
  MessageSquarePlus,
  Users,
} from "lucide-react";
import { supabase, type CastWithShop } from "@/lib/supabase";

type ReviewItem = {
  id: string;
  cast_id: string;
  nickname: string;
  rating: number;
  comment: string;
  status: string;
  created_at: string;
};

function getCastIdFromLocation(): string {
  if (typeof window === "undefined") return "";
  const parts = window.location.pathname.split("/").filter(Boolean);
  const castsIndex = parts.indexOf("casts");
  if (castsIndex !== -1 && parts[castsIndex + 1]) {
    return decodeURIComponent(parts[castsIndex + 1]);
  }
  return "";
}

export default function CastDetailPage() {
  const [castId, setCastId] = useState<string>("");
  const [cast, setCast] = useState<CastWithShop | null>(null);
  const [sameShopCasts, setSameShopCasts] = useState<CastWithShop[]>([]);
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  const [nickname, setNickname] = useState("");
  const [rating, setRating] = useState<number>(5);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitMessage, setSubmitMessage] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);

  useEffect(() => {
    const id = getCastIdFromLocation();
    setCastId(id);

    if (!id) {
      setLoading(false);
      setNotFound(true);
      return;
    }

    let active = true;

    async function loadDetail() {
      setLoading(true);
      setNotFound(false);

      const { data: castRow, error: castError } = await supabase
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
        .eq("id", id)
        .maybeSingle();

      if (!active) return;

      if (castError || !castRow) {
        setNotFound(true);
        setLoading(false);
        return;
      }

      const shop = Array.isArray((castRow as any).shops)
        ? (castRow as any).shops[0] ?? null
        : (castRow as any).shops ?? null;

      const normalizedCast: CastWithShop = {
        ...(castRow as any),
        area: (castRow as any).area ?? shop?.area ?? "",
        style: (castRow as any).style ?? shop?.style ?? "",
        smoking_policy:
          (castRow as any).smoking_policy ?? shop?.smoking_policy ?? "",
        min_budget: (castRow as any).min_budget ?? shop?.min_budget ?? 0,
        tags: Array.isArray((castRow as any).tags) ? (castRow as any).tags : [],
        shops: shop,
      };

      setCast(normalizedCast);

      if (normalizedCast.shop_id) {
        const { data: peers } = await supabase
          .from("casts")
          .select("id, shop_id, name, area, style, tags, profile")
          .eq("shop_id", normalizedCast.shop_id)
          .neq("id", normalizedCast.id)
          .limit(6);

        if (active) {
          setSameShopCasts((peers as any) ?? []);
        }
      } else {
        setSameShopCasts([]);
      }

      const { data: approvedReviews } = await supabase
        .from("reviews")
        .select("id, cast_id, nickname, rating, comment, status, created_at")
        .eq("cast_id", normalizedCast.id)
        .eq("status", "approved")
        .order("created_at", { ascending: false });

      if (active) {
        setReviews((approvedReviews as any) ?? []);
        setLoading(false);
      }
    }

    loadDetail();
    return () => {
      active = false;
    };
  }, []);

  async function handleReviewSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!cast && !castId) return;

    setSubmitError(null);
    setSubmitMessage(null);

    const trimmedComment = comment.trim();
    if (!trimmedComment) {
      setSubmitError("感想・レビュー本文を入力してください。");
      return;
    }

    setSubmitting(true);

    const { error } = await supabase.from("reviews").insert({
      cast_id: cast?.id ?? castId,
      nickname: nickname.trim() || "匿名",
      rating,
      comment: trimmedComment,
      status: "pending",
    });

    setSubmitting(false);

    if (error) {
      setSubmitError(`送信に失敗しました: ${error.message}`);
      return;
    }

    setNickname("");
    setRating(5);
    setComment("");
    setSubmitMessage(
      "レビューを受け付けました。運営確認後に掲載されます。"
    );
  }

  const shop = cast?.shops ?? null;
  const area = cast?.area || shop?.area || "未設定";
  const style = cast?.style || shop?.style || "未設定";
  const smoking = cast?.smoking_policy || shop?.smoking_policy || "未設定";
  const budget = Number(cast?.min_budget ?? shop?.min_budget ?? 0);

  return (
    <div className="min-h-screen bg-[#0b0d14] text-slate-100 flex flex-col">
      <header className="border-b border-white/10 bg-[#111522]/90 backdrop-blur">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm text-slate-300 hover:text-pink-300"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>一覧へ戻る</span>
          </Link>

          <Link
            href="/notice"
            className="text-xs sm:text-sm text-slate-400 hover:text-pink-300 underline underline-offset-4"
          >
            閲覧者周知事項
          </Link>
        </div>
      </header>

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 py-6 space-y-6">
        {loading && (
          <div className="h-64 rounded-2xl bg-[#141824] border border-white/10 animate-pulse" />
        )}

        {!loading && notFound && (
          <div className="rounded-2xl border border-white/10 bg-[#141824] p-8 text-center space-y-3">
            <p className="text-sm text-slate-300">
              該当するキャストが見つかりませんでした。
            </p>
            <Link
              href="/"
              className="inline-block text-xs font-semibold text-pink-400 hover:underline underline-offset-4"
            >
              推し一覧へ戻る
            </Link>
          </div>
        )}

        {!loading && cast && (
          <>
            <section className="rounded-2xl border border-white/10 bg-[#141824] p-5 sm:p-6 space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-pink-500/15 text-pink-300 border border-pink-400/35">
                  {style}
                </span>
                <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-cyan-500/15 text-cyan-300 border border-cyan-400/35">
                  {area}
                </span>
              </div>

              <div>
                <h1 className="text-2xl font-bold text-white">{cast.name}</h1>
                <p className="text-sm text-slate-400 mt-0.5">
                  {shop?.name ?? "店舗未設定"}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs sm:text-sm text-slate-300">
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-cyan-400" />
                  {area}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Cigarette className="w-4 h-4 text-slate-400" />
                  {smoking}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Wallet className="w-4 h-4 text-slate-400" />
                  {budget > 0
                    ? `目安 ${budget.toLocaleString()}円〜`
                    : "料金未設定"}
                </span>
              </div>

              {cast.tags && cast.tags.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {cast.tags.map((tag) => (
                    <span
                      key={tag}
                      className="text-xs px-2.5 py-0.5 rounded-md bg-white/[0.05] text-slate-300 border border-white/10"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              )}

              {cast.profile && (
                <p className="text-sm text-slate-300 leading-relaxed whitespace-pre-line">
                  {cast.profile}
                </p>
              )}

              {(cast.hobbies || cast.talk_themes || cast.x_url) && (
                <div className="pt-3 border-t border-white/10 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-slate-300">
                  {cast.hobbies && (
                    <div>
                      <span className="font-semibold text-slate-400 block mb-0.5">
                        趣味
                      </span>
                      <span>{cast.hobbies}</span>
                    </div>
                  )}
                  {cast.talk_themes && (
                    <div>
                      <span className="font-semibold text-slate-400 block mb-0.5">
                        トークテーマ
                      </span>
                      <span>{cast.talk_themes}</span>
                    </div>
                  )}
                  {cast.x_url && (
                    <div className="sm:col-span-2">
                      <a
                        href={cast.x_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-pink-400 hover:underline underline-offset-4"
                      >
                        公式SNS・Xを見る →
                      </a>
                    </div>
                  )}
                </div>
              )}
            </section>

            {shop && (
              <section className="rounded-2xl border border-white/10 bg-[#141824] p-5 sm:p-6 space-y-2.5">
                <h2 className="text-base font-bold text-white flex items-center gap-2">
                  <Store className="w-4 h-4 text-pink-400" />
                  <span>店舗情報：{shop.name}</span>
                </h2>
                {shop.price_system && (
                  <p className="text-xs text-slate-300">
                    料金システム：{shop.price_system}
                  </p>
                )}
                {shop.description && (
                  <p className="text-xs text-slate-300 leading-relaxed whitespace-pre-line">
                    {shop.description}
                  </p>
                )}
                {shop.official_url && (
                  <a
                    href={shop.official_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-block text-xs font-semibold text-pink-400 hover:underline underline-offset-4 pt-1"
                  >
                    店舗公式ページを開く →
                  </a>
                )}
              </section>
            )}

            {sameShopCasts.length > 0 && (
              <section className="rounded-2xl border border-white/10 bg-[#141824] p-5 sm:p-6 space-y-3">
                <h2 className="text-base font-bold text-white flex items-center gap-2">
                  <Users className="w-4 h-4 text-cyan-400" />
                  <span>同じ店舗のキャスト</span>
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {sameShopCasts.map((peer) => (
                    <Link
                      key={peer.id}
                      href={`/casts/${peer.id}`}
                      className="rounded-xl border border-white/10 bg-[#0e121c] hover:border-pink-400/50 p-3.5 transition block"
                    >
                      <div className="text-sm font-bold text-white">
                        {peer.name}
                      </div>
                      {peer.profile && (
                        <p className="text-xs text-slate-400 line-clamp-2 mt-1">
                          {peer.profile}
                        </p>
                      )}
                    </Link>
                  ))}
                </div>
              </section>
            )}

            <section className="rounded-2xl border border-white/10 bg-[#141824] p-5 sm:p-6 space-y-5">
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <MessageSquarePlus className="w-4 h-4 text-pink-400" />
                <span>レビュー・感想</span>
              </h2>

              {reviews.length === 0 ? (
                <p className="text-xs text-slate-400">
                  掲載済みのレビューはまだありません。
                </p>
              ) : (
                <div className="space-y-3">
                  {reviews.map((rev) => (
                    <div
                      key={rev.id}
                      className="rounded-xl border border-white/10 bg-[#0e121c] p-3.5 space-y-1"
                    >
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-slate-200">
                          {rev.nickname || "匿名"}
                        </span>
                        <span className="text-amber-300">
                          評価：{rev.rating} / 5
                        </span>
                      </div>
                      <p className="text-xs text-slate-300 whitespace-pre-line leading-relaxed">
                        {rev.comment}
                      </p>
                    </div>
                  ))}
                </div>
              )}

              <form
                onSubmit={handleReviewSubmit}
                className="pt-4 border-t border-white/10 space-y-3.5"
              >
                <div className="text-xs font-semibold text-slate-300">
                  レビューを投稿する（運営確認後に反映）
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="nickname"
                      className="block text-xs text-slate-400 mb-1"
                    >
                      ニックネーム（任意）
                    </label>
                    <input
                      id="nickname"
                      type="text"
                      value={nickname}
                      onChange={(e) => setNickname(e.target.value)}
                      placeholder="匿名"
                      className="w-full rounded-xl border border-white/15 bg-[#0e121c] px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-pink-500"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="rating"
                      className="block text-xs text-slate-400 mb-1"
                    >
                      評価
                    </label>
                    <select
                      id="rating"
                      value={rating}
                      onChange={(e) => setRating(Number(e.target.value))}
                      className="w-full rounded-xl border border-white/15 bg-[#0e121c] px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-pink-500"
                    >
                      <option value={5}>5 - とても良かった</option>
                      <option value={4}>4 - 良かった</option>
                      <option value={3}>3 - 普通</option>
                      <option value={2}>2 - やや微妙</option>
                      <option value={1}>1 - 合わなかった</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="comment"
                    className="block text-xs text-slate-400 mb-1"
                  >
                    感想・レビュー本文
                  </label>
                  <textarea
                    id="comment"
                    rows={4}
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="接客の雰囲気や話しやすさ、お店の居心地など（個人情報はお控えください）"
                    className="w-full rounded-xl border border-white/15 bg-[#0e121c] px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-pink-500"
                  />
                </div>

                {submitError && (
                  <div className="rounded-xl border border-red-500/40 bg-red-950/40 p-3 text-xs text-red-200">
                    {submitError}
                  </div>
                )}

                {submitMessage && (
                  <div className="rounded-xl border border-emerald-500/40 bg-emerald-950/40 p-3 text-xs text-emerald-200">
                    {submitMessage}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="rounded-xl bg-pink-600 hover:bg-pink-500 disabled:opacity-50 px-5 py-2.5 text-xs font-semibold text-white transition"
                >
                  {submitting ? "送信中..." : "レビューを送信する"}
                </button>
              </form>
            </section>
          </>
        )}
      </main>

      <footer className="border-t border-white/10 bg-[#111522] mt-12">
        <div className="max-w-4xl mx-auto px-4 py-5 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-400">
          <span>コンカフェ推し検索</span>
          <Link
            href="/notice"
            className="hover:text-pink-300 underline underline-offset-4"
          >
            閲覧者周知事項・運営方針
          </Link>
        </div>
      </footer>
    </div>
  );
}