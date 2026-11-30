'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { supabase } from '../../../lib/supabase';

type Shop = {
  id: string;
  name: string;
  area: string;
  access: string | null;
  min_budget: string | null;
  price_detail: string | null;
  set_time: string | null;
  drink_system: string | null;
  smoking_policy: string | null;
  hp_url: string | null;
  shop_x_url: string | null;
  shop_ig_url: string | null;
  shop_tiktok_url: string | null;
  official_line_url: string | null;
  remote_order_url: string | null;
};

type Cast = {
  id: string;
  shop_id: string;
  name: string;
  costume_type: string;
  attributes: string[] | null;
  hobbies: string[] | null;
  charm_point: string | null;
  talk_themes: string[] | null;
  cast_x_url: string | null;
  cast_ig_url: string | null;
  cast_tiktok_url: string | null;
  avatar_url: string | null;
  shops?: Shop | Shop[] | null;
};

function getShopFromCast(shops?: Shop | Shop[] | null): Shop | null {
  if (!shops) return null;
  return Array.isArray(shops) ? shops[0] ?? null : shops;
}

export default function CastDetailPage() {
  const params = useParams<{ id: string }>();
  const [cast, setCast] = useState<Cast | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    async function loadCast() {
      if (!params?.id) return;
      setLoading(true);

      const { data, error } = await supabase
        .from('casts')
        .select(
          `
          id, shop_id, name, costume_type, attributes, hobbies, charm_point, talk_themes,
          cast_x_url, cast_ig_url, cast_tiktok_url, avatar_url,
          shops (
            id, name, area, access, min_budget, price_detail,
            set_time, drink_system, smoking_policy,
            hp_url, shop_x_url, shop_ig_url, shop_tiktok_url,
            official_line_url, remote_order_url
          )
        `
        )
        .eq('id', params.id)
        .single();

      if (error) {
        setErrorMsg('キャスト情報が見つかりませんでした。');
      } else {
        setCast(data as Cast);
      }
      setLoading(false);
    }

    loadCast();
  }, [params?.id]);

  const shop = getShopFromCast(cast?.shops);

  return (
    <main className="min-h-screen flex-1 bg-neutral-950 text-neutral-100">
      <header className="border-b border-neutral-800 bg-neutral-900/80 backdrop-blur">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-5">
          <div>
            <p className="text-xs font-semibold tracking-wider text-pink-400">
              コンカフェ推し検索
            </p>
            <h1 className="mt-0.5 text-lg font-bold">キャストプロフィール</h1>
          </div>
          <Link
            href="/"
            className="rounded-xl bg-neutral-800 px-3.5 py-2 text-xs font-medium text-neutral-200 hover:bg-neutral-700"
          >
            ← 一覧へ戻る
          </Link>
        </div>
      </header>

      <section className="mx-auto max-w-3xl px-4 py-8">
        {loading && (
          <p className="text-center text-sm text-neutral-400">読み込み中...</p>
        )}

        {errorMsg && (
          <div className="rounded-xl border border-red-800 bg-red-950/60 p-4 text-sm text-red-200">
            {errorMsg}
          </div>
        )}

        {!loading && cast && (
          <div className="space-y-6">
            <div className="rounded-2xl border border-neutral-800 bg-neutral-900 p-6">
              <div className="flex flex-wrap items-center gap-3">
                {cast.avatar_url && (
                  <img
                    src={cast.avatar_url}
                    alt={cast.name}
                    className="h-20 w-20 rounded-2xl object-cover border border-neutral-700"
                  />
                )}
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-2xl font-bold text-white">{cast.name}</h2>
                    <span className="rounded-md bg-neutral-800 px-2.5 py-1 text-xs font-medium text-pink-300">
                      {cast.costume_type}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-neutral-300">
                    所属：{shop?.name ?? '店舗未設定'}
                    {shop?.area ? `（${shop.area}）` : ''}
                  </p>
                </div>
              </div>

              {cast.attributes && cast.attributes.length > 0 && (
                <div className="mt-5 flex flex-wrap gap-2">
                  {cast.attributes.map((attr) => (
                    <span
                      key={attr}
                      className="rounded-lg bg-neutral-800 px-2.5 py-1 text-xs text-neutral-200"
                    >
                      #{attr}
                    </span>
                  ))}
                </div>
              )}

              <dl className="mt-6 space-y-3 border-t border-neutral-800 pt-5 text-sm">
                {cast.charm_point && (
                  <div>
                    <dt className="text-xs font-semibold text-neutral-400">チャームポイント</dt>
                    <dd className="mt-1 text-neutral-100">{cast.charm_point}</dd>
                  </div>
                )}
                {cast.hobbies && cast.hobbies.length > 0 && (
                  <div>
                    <dt className="text-xs font-semibold text-neutral-400">趣味・好きなこと</dt>
                    <dd className="mt-1 text-neutral-100">{cast.hobbies.join(' / ')}</dd>
                  </div>
                )}
                {cast.talk_themes && cast.talk_themes.length > 0 && (
                  <div>
                    <dt className="text-xs font-semibold text-neutral-400">得意なトークテーマ</dt>
                    <dd className="mt-1 text-neutral-100">{cast.talk_themes.join(' / ')}</dd>
                  </div>
                )}
              </dl>

              <div className="mt-6 flex flex-wrap gap-2.5 border-t border-neutral-800 pt-5 text-xs">
                {cast.cast_x_url && (
                  <a
                    href={cast.cast_x_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-xl bg-neutral-800 px-4 py-2 font-semibold text-white hover:bg-neutral-700"
                  >
                    本人X ↗
                  </a>
                )}
                {cast.cast_ig_url && (
                  <a
                    href={cast.cast_ig_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-xl bg-neutral-800 px-4 py-2 font-semibold text-white hover:bg-neutral-700"
                  >
                    Instagram ↗
                  </a>
                )}
                {cast.cast_tiktok_url && (
                  <a
                    href={cast.cast_tiktok_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-xl bg-neutral-800 px-4 py-2 font-semibold text-white hover:bg-neutral-700"
                  >
                    TikTok ↗
                  </a>
                )}
              </div>
            </div>

            {shop && (
              <div className="rounded-2xl border border-neutral-800 bg-neutral-900 p-6">
                <h3 className="text-base font-bold text-white">所属店舗・システム情報</h3>
                <p className="mt-1 text-sm font-semibold text-pink-300">
                  {shop.name}（{shop.area}）
                </p>
                {shop.access && (
                  <p className="mt-1 text-xs text-neutral-400">アクセス：{shop.access}</p>
                )}

                <div className="mt-4 grid gap-3 sm:grid-cols-2 text-xs">
                  {shop.min_budget && (
                    <div className="rounded-xl bg-neutral-950 p-3">
                      <span className="text-neutral-400">最低持参料金</span>
                      <p className="mt-1 text-sm font-bold text-emerald-300">{shop.min_budget}</p>
                    </div>
                  )}
                  {shop.set_time && (
                    <div className="rounded-xl bg-neutral-950 p-3">
                      <span className="text-neutral-400">1セット時間</span>
                      <p className="mt-1 text-sm font-semibold text-neutral-100">{shop.set_time}</p>
                    </div>
                  )}
                  {shop.drink_system && (
                    <div className="rounded-xl bg-neutral-950 p-3">
                      <span className="text-neutral-400">ドリンクシステム</span>
                      <p className="mt-1 text-sm font-semibold text-neutral-100">{shop.drink_system}</p>
                    </div>
                  )}
                  {shop.smoking_policy && (
                    <div className="rounded-xl bg-neutral-950 p-3">
                      <span className="text-neutral-400">タバコ区分</span>
                      <p className="mt-1 text-sm font-semibold text-amber-200">{shop.smoking_policy}</p>
                    </div>
                  )}
                </div>

                {shop.price_detail && (
                  <p className="mt-4 rounded-xl bg-neutral-950 p-3 text-xs leading-relaxed text-neutral-300">
                    {shop.price_detail}
                  </p>
                )}

                <div className="mt-4 flex flex-wrap gap-2 text-xs">
                  {shop.hp_url && (
                    <a
                      href={shop.hp_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-lg bg-neutral-800 px-3 py-2 text-neutral-200 hover:bg-neutral-700"
                    >
                      店舗公式HP ↗
                    </a>
                  )}
                  {shop.official_line_url && (
                    <a
                      href={shop.official_line_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-lg bg-neutral-800 px-3 py-2 text-neutral-200 hover:bg-neutral-700"
                    >
                      公式LINE ↗
                    </a>
                  )}
                  {shop.remote_order_url && (
                    <a
                      href={shop.remote_order_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-lg bg-neutral-800 px-3 py-2 text-pink-300 hover:bg-neutral-700"
                    >
                      遠隔注文ページ ↗
                    </a>
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </section>
    </main>
  );
}