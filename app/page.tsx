'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { supabase } from '../lib/supabase';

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

const AREAS = ['すべて', '秋葉原', '新宿', '渋谷', '池袋'];
const COSTUMES = ['すべて', '男装', '女性制服'];
const SMOKING_OPTIONS = [
  'すべて',
  '禁煙',
  '電子のみ可',
  '紙たばこ可',
  'ブース内電子のみ可',
  'ブース内紙たばこ可',
];
const PRICE_RANGES = ['すべて', '〜3,000円', '3,001〜5,000円', '5,001円〜'] as const;

function getShopFromCast(shops?: Shop | Shop[] | null): Shop | null {
  if (!shops) return null;
  return Array.isArray(shops) ? shops[0] ?? null : shops;
}

function extractYenNumber(text?: string | null): number | null {
  if (!text) return null;
  const normalized = text.replace(/[,，\s]/g, '');
  const match = normalized.match(/(\d{3,6})円?/);
  if (!match) return null;
  const num = Number(match[1]);
  return Number.isNaN(num) ? null : num;
}

function matchesPriceRange(shop: Shop | null, selectedPrice: string): boolean {
  if (selectedPrice === 'すべて') return true;
  if (!shop) return false;

  const num =
    extractYenNumber(shop.min_budget) ?? extractYenNumber(shop.price_detail);
  if (num === null) return false;

  if (selectedPrice === '〜3,000円') return num <= 3000;
  if (selectedPrice === '3,001〜5,000円') return num >= 3001 && num <= 5000;
  if (selectedPrice === '5,001円〜') return num >= 5001;
  return true;
}

export default function HomePage() {
  const [casts, setCasts] = useState<Cast[]>([]);
  const [shops, setShops] = useState<Shop[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [selectedArea, setSelectedArea] = useState('すべて');
  const [selectedCostume, setSelectedCostume] = useState('すべて');
  const [selectedSmoking, setSelectedSmoking] = useState('すべて');
  const [selectedPrice, setSelectedPrice] = useState<string>('すべて');
  const [keyword, setKeyword] = useState('');

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      setErrorMsg(null);

      const [{ data: castsData, error: castsError }, { data: shopsData, error: shopsError }] =
        await Promise.all([
          supabase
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
            .order('created_at', { ascending: false }),
          supabase.from('shops').select('*').order('created_at', { ascending: false }),
        ]);

      if (castsError || shopsError) {
        setErrorMsg(
          `データ取得エラー: ${castsError?.message ?? ''} ${shopsError?.message ?? ''}`
        );
      } else {
        setCasts((castsData as Cast[]) ?? []);
        setShops((shopsData as Shop[]) ?? []);
      }
      setLoading(false);
    }

    loadData();
  }, []);

  const filteredCasts = useMemo(() => {
    const q = keyword.trim().toLowerCase();
    return casts.filter((cast) => {
      const shop = getShopFromCast(cast.shops);
      const areaMatch = selectedArea === 'すべて' || Boolean(shop?.area?.includes(selectedArea));
      const costumeMatch =
        selectedCostume === 'すべて' || cast.costume_type === selectedCostume;
      const smokingMatch =
        selectedSmoking === 'すべて' || shop?.smoking_policy === selectedSmoking;
      const priceMatch = matchesPriceRange(shop, selectedPrice);

      const searchableText = [
        cast.name,
        cast.costume_type,
        cast.charm_point ?? '',
        ...(cast.attributes ?? []),
        ...(cast.hobbies ?? []),
        ...(cast.talk_themes ?? []),
        shop?.name ?? '',
        shop?.area ?? '',
        shop?.access ?? '',
        shop?.min_budget ?? '',
        shop?.price_detail ?? '',
        shop?.set_time ?? '',
        shop?.drink_system ?? '',
        shop?.smoking_policy ?? '',
      ]
        .join(' ')
        .toLowerCase();

      const keywordMatch = !q || searchableText.includes(q);
      return areaMatch && costumeMatch && smokingMatch && priceMatch && keywordMatch;
    });
  }, [casts, selectedArea, selectedCostume, selectedSmoking, selectedPrice, keyword]);

  const filteredShopsOnly = useMemo(() => {
    const q = keyword.trim().toLowerCase();
    const castShopIds = new Set(casts.map((c) => c.shop_id));
    return shops.filter((shop) => {
      if (castShopIds.has(shop.id)) return false;
      const areaMatch = selectedArea === 'すべて' || shop.area.includes(selectedArea);
      const smokingMatch =
        selectedSmoking === 'すべて' || shop.smoking_policy === selectedSmoking;
      const priceMatch = matchesPriceRange(shop, selectedPrice);
      const text = `${shop.name} ${shop.area} ${shop.access ?? ''} ${shop.min_budget ?? ''} ${shop.price_detail ?? ''} ${shop.set_time ?? ''} ${shop.drink_system ?? ''} ${shop.smoking_policy ?? ''}`.toLowerCase();
      const keywordMatch = !q || text.includes(q);
      return areaMatch && smokingMatch && priceMatch && keywordMatch;
    });
  }, [shops, casts, selectedArea, selectedSmoking, selectedPrice, keyword]);

  return (
    <main className="min-h-screen flex-1 bg-neutral-950 text-neutral-100">
      <header className="border-b border-neutral-800 bg-neutral-900/80 backdrop-blur">
        <div className="mx-auto flex max-w-5xl flex-col gap-3 px-4 py-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-semibold tracking-wider text-pink-400">
              OSHICAFE DISCOVERY
            </p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight">コンカフェ推し検索</h1>
            <p className="mt-1 text-sm text-neutral-400">
              属性・趣味・トークテーマ・料金・喫煙環境から「自分に合う推しとお店」を探す
            </p>
          </div>
          <a
            href="https://forms.gle/UumD4ZNQpxTJzhbRA"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center rounded-xl bg-pink-600 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-pink-500"
          >
            無料掲載・修正応募フォーム ↗
          </a>
        </div>
      </header>

      <section className="mx-auto max-w-5xl px-4 py-6">
        <div className="space-y-4 rounded-2xl border border-neutral-800 bg-neutral-900 p-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="mr-1 text-xs font-semibold text-neutral-400">エリア:</span>
            {AREAS.map((area) => (
              <button
                key={area}
                type="button"
                onClick={() => setSelectedArea(area)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                  selectedArea === area
                    ? 'bg-pink-500 text-white'
                    : 'bg-neutral-800 text-neutral-300 hover:bg-neutral-700'
                }`}
              >
                {area}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="mr-1 text-xs font-semibold text-neutral-400">スタイル:</span>
            {COSTUMES.map((costume) => (
              <button
                key={costume}
                type="button"
                onClick={() => setSelectedCostume(costume)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                  selectedCostume === costume
                    ? 'bg-indigo-500 text-white'
                    : 'bg-neutral-800 text-neutral-300 hover:bg-neutral-700'
                }`}
              >
                {costume}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="mr-1 text-xs font-semibold text-neutral-400">タバコ:</span>
            {SMOKING_OPTIONS.map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => setSelectedSmoking(opt)}
                className={`rounded-full px-3 py-1.5 text-xs font-medium transition ${
                  selectedSmoking === opt
                    ? 'bg-emerald-600 text-white'
                    : 'bg-neutral-800 text-neutral-300 hover:bg-neutral-700'
                }`}
              >
                {opt}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="mr-1 text-xs font-semibold text-neutral-400">価格帯:</span>
            {PRICE_RANGES.map((price) => (
              <button
                key={price}
                type="button"
                onClick={() => setSelectedPrice(price)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                  selectedPrice === price
                    ? 'bg-amber-600 text-white'
                    : 'bg-neutral-800 text-neutral-300 hover:bg-neutral-700'
                }`}
              >
                {price}
              </button>
            ))}
          </div>

          <div>
            <input
              type="text"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="名前・店名・属性・趣味・トークテーマで検索（例：男装、聞き上手、アニメ、新宿、禁煙）"
              className="w-full rounded-xl border border-neutral-700 bg-neutral-950 px-4 py-2.5 text-sm text-neutral-100 placeholder-neutral-500 focus:border-pink-500 focus:outline-none"
            />
          </div>
        </div>

        {loading && (
          <p className="mt-8 text-center text-sm text-neutral-400">データを読み込み中...</p>
        )}

        {errorMsg && (
          <div className="mt-6 rounded-xl border border-red-800 bg-red-950/60 p-4 text-sm text-red-200">
            {errorMsg}
          </div>
        )}

        {!loading && !errorMsg && (
          <>
            <div className="mt-6 flex items-center justify-between text-xs text-neutral-400">
              <span>キャスト表示: {filteredCasts.length}件</span>
              <span>登録済み店舗: {shops.length}店舗</span>
            </div>

            {filteredCasts.length === 0 && filteredShopsOnly.length === 0 && (
              <div className="mt-6 rounded-2xl border border-neutral-800 bg-neutral-900/60 p-8 text-center text-sm text-neutral-400">
                <p>現在表示できる掲載データは準備中です。</p>
                <p className="mt-2 text-xs">
                  初期掲載をご希望の店舗様・キャスト様は上部のフォームよりお気軽にご応募ください！
                </p>
              </div>
            )}

            <div className="mt-4 grid gap-4 md:grid-cols-2">
              {filteredCasts.map((cast) => {
                const shop = getShopFromCast(cast.shops);
                return (
                  <article
                    key={cast.id}
                    className="flex flex-col justify-between rounded-2xl border border-neutral-800 bg-neutral-900 p-5 transition hover:border-neutral-700"
                  >
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <Link
                            href={`/casts/${cast.id}`}
                            className="text-lg font-bold text-white hover:text-pink-400"
                          >
                            {cast.name}
                          </Link>
                          <span className="rounded-md bg-neutral-800 px-2 py-0.5 text-xs text-pink-300">
                            {cast.costume_type}
                          </span>
                        </div>
                        {shop?.min_budget && (
                          <span className="rounded-full bg-emerald-950 px-3 py-1 text-xs font-semibold text-emerald-300">
                            最低持参: {shop.min_budget}
                          </span>
                        )}
                      </div>

                      <p className="mt-1.5 text-xs text-neutral-300">
                        <span className="font-semibold text-neutral-200">
                          {shop?.name ?? '店舗未設定'}
                        </span>
                        {shop?.area ? `（${shop.area}）` : ''}
                        {shop?.access ? ` / ${shop.access}` : ''}
                      </p>

                      {(shop?.set_time || shop?.drink_system || shop?.smoking_policy) && (
                        <div className="mt-2.5 flex flex-wrap gap-1.5">
                          {shop.set_time && (
                            <span className="rounded border border-neutral-700 bg-neutral-800/80 px-2 py-0.5 text-[11px] text-neutral-200">
                              1セット: {shop.set_time}
                            </span>
                          )}
                          {shop.drink_system && (
                            <span className="rounded border border-neutral-700 bg-neutral-800/80 px-2 py-0.5 text-[11px] text-neutral-200">
                              {shop.drink_system}
                            </span>
                          )}
                          {shop.smoking_policy && (
                            <span className="rounded border border-neutral-700 bg-neutral-800/80 px-2 py-0.5 text-[11px] text-amber-200">
                              タバコ: {shop.smoking_policy}
                            </span>
                          )}
                        </div>
                      )}

                      {cast.attributes && cast.attributes.length > 0 && (
                        <div className="mt-3 flex flex-wrap gap-1.5">
                          {cast.attributes.map((attr) => (
                            <span
                              key={attr}
                              className="rounded-md bg-neutral-800 px-2 py-0.5 text-xs text-neutral-200"
                            >
                              #{attr}
                            </span>
                          ))}
                        </div>
                      )}

                      <dl className="mt-3 space-y-1.5 text-xs text-neutral-300">
                        {cast.charm_point && (
                          <div>
                            <span className="text-neutral-400">チャームポイント：</span>
                            {cast.charm_point}
                          </div>
                        )}
                        {cast.hobbies && cast.hobbies.length > 0 && (
                          <div>
                            <span className="text-neutral-400">趣味：</span>
                            {cast.hobbies.join('・')}
                          </div>
                        )}
                        {cast.talk_themes && cast.talk_themes.length > 0 && (
                          <div>
                            <span className="text-neutral-400">得意なトーク：</span>
                            {cast.talk_themes.join('・')}
                          </div>
                        )}
                      </dl>
                    </div>

                    <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-neutral-800 pt-3 text-xs">
                      <Link
                        href={`/casts/${cast.id}`}
                        className="rounded-lg bg-pink-600/90 px-3 py-1.5 font-semibold text-white hover:bg-pink-500"
                      >
                        個人ページを見る →
                      </Link>
                      {cast.cast_x_url && (
                        <a
                          href={cast.cast_x_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="rounded-lg bg-neutral-800 px-3 py-1.5 font-medium text-neutral-100 hover:bg-neutral-700"
                        >
                          本人X ↗
                        </a>
                      )}
                      {cast.cast_ig_url && (
                        <a
                          href={cast.cast_ig_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="rounded-lg bg-neutral-800 px-3 py-1.5 font-medium text-neutral-100 hover:bg-neutral-700"
                        >
                          Instagram ↗
                        </a>
                      )}
                      {cast.cast_tiktok_url && (
                        <a
                          href={cast.cast_tiktok_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="rounded-lg bg-neutral-800 px-3 py-1.5 font-medium text-neutral-100 hover:bg-neutral-700"
                        >
                          TikTok ↗
                        </a>
                      )}
                      {shop?.hp_url && (
                        <a
                          href={shop.hp_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="rounded-lg bg-neutral-800 px-3 py-1.5 font-medium text-neutral-300 hover:bg-neutral-700"
                        >
                          店舗HP ↗
                        </a>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>

            {filteredShopsOnly.length > 0 && (
              <section className="mt-10">
                <h2 className="text-sm font-bold text-neutral-300">
                  店舗情報一覧（{filteredShopsOnly.length}件）
                </h2>
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  {filteredShopsOnly.map((shop) => (
                    <div
                      key={shop.id}
                      className="rounded-xl border border-neutral-800 bg-neutral-900/60 p-4 text-xs"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-bold text-white">{shop.name}</span>
                        <span className="rounded bg-neutral-800 px-2 py-0.5 text-neutral-300">
                          {shop.area}
                        </span>
                      </div>
                      {shop.access && (
                        <p className="mt-1 text-neutral-400">アクセス: {shop.access}</p>
                      )}
                      {shop.min_budget && (
                        <p className="mt-1 text-emerald-300">最低持参料金: {shop.min_budget}</p>
                      )}
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {shop.set_time && (
                          <span className="rounded bg-neutral-800 px-2 py-0.5 text-neutral-300">
                            1セット: {shop.set_time}
                          </span>
                        )}
                        {shop.drink_system && (
                          <span className="rounded bg-neutral-800 px-2 py-0.5 text-neutral-300">
                            {shop.drink_system}
                          </span>
                        )}
                        {shop.smoking_policy && (
                          <span className="rounded bg-neutral-800 px-2 py-0.5 text-amber-200">
                            タバコ: {shop.smoking_policy}
                          </span>
                        )}
                      </div>
                      {shop.price_detail && (
                        <p className="mt-1.5 text-neutral-400">{shop.price_detail}</p>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            )}
          </>
        )}
      </section>

      <footer className="mt-12 border-t border-neutral-800 bg-neutral-900/60 py-8 text-xs text-neutral-400">
        <div className="mx-auto max-w-5xl space-y-2 px-4">
          <p className="font-semibold text-neutral-300">コンカフェ推し検索 運営ポリシー</p>
          <p>
            当サイトは有志による中立的なコンカフェ情報データベースです。店舗やキャスト様からの有料枠・ランキング操作等は一切行わず、広告収益のみで運営しています。
          </p>
          <p>
            掲載の応募・情報の修正・掲載削除のご依頼は{' '}
            <a
              href="https://forms.gle/UumD4ZNQpxTJzhbRA"
              target="_blank"
              rel="noopener noreferrer"
              className="text-pink-400 underline hover:text-pink-300"
            >
              掲載・修正応募フォーム
            </a>{' '}
            より随時受け付けております。
          </p>
        </div>
      </footer>
    </main>
  );
}