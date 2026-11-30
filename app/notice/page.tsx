import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function NoticePage() {
  return (
    <div className="min-h-screen bg-[#0b0d14] text-slate-100 flex flex-col">
      <header className="border-b border-white/10 bg-[#111522]/90 backdrop-blur">
        <div className="max-w-3xl mx-auto px-4 py-4">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-300 hover:text-pink-300"
          >
            <ArrowLeft className="w-4 h-4 text-pink-400" />
            <span>推し図鑑一覧へ戻る</span>
          </Link>
        </div>
      </header>

      <main className="flex-1 max-w-3xl w-full mx-auto px-4 py-8">
        <article className="bg-[#141824] rounded-2xl border border-white/10 p-6 sm:p-8 space-y-6 shadow-lg shadow-black/20">
          <h1 className="text-2xl font-bold text-white">閲覧者周知事項・運営方針</h1>

          <section className="space-y-2 text-sm text-slate-300 leading-relaxed">
            <h2 className="text-base font-bold text-pink-300">1. サイトの目的と立場について</h2>
            <p>
              当サイト「コンカフェ推し検索」は、個人有志が運営する情報整理・検索支援サイトです。
              特定の店舗やキャストの優遇・排除を目的とせず、来店前に自分に合う推しやお店を探しやすくすることを目的としています。
              当サイトは店舗やキャストの公式情報を代理・保証するものではありません。
            </p>
          </section>

          <section className="space-y-2 text-sm text-slate-300 leading-relaxed">
            <h2 className="text-base font-bold text-pink-300">2. 運営資金・広告について</h2>
            <p>
              当サイトは、特定の店舗からの有料スポンサー枠に依存しない中立的な情報提供を基本方針としています。
              運営にあたっては広告収入等を活用する場合がありますが、掲載順や紹介内容が金銭的対価によって左右されない運用を心がけます。
            </p>
          </section>

          <section className="space-y-2 text-sm text-slate-300 leading-relaxed">
            <h2 className="text-base font-bold text-pink-300">3. 掲載情報の時点・正確性について</h2>
            <p>
              当サイトに掲載している料金目安、喫煙ポリシー、在籍・プロフィール等の情報は、原則として作成または更新を行った時点の情報に基づいています。
              営業状況、料金体系、喫煙ルール、在籍状況などは変更される場合があり、掲載情報の完全性・最新性・正確性を保証するものではありません。
              ご来店前には必ず各店舗・キャストの公式案内をご確認ください。
            </p>
          </section>

          <section className="space-y-2 text-sm text-slate-300 leading-relaxed">
            <h2 className="text-base font-bold text-pink-300">4. 情報の更新・修正依頼およびレビューについて</h2>
            <p>
              キャスト・店舗情報の追加、修正、削除はサイト管理者が行います。
              掲載内容に関する修正・削除のご要望がある場合は、所定の連絡先までお知らせください。
            </p>
            <p>
              また、キャストページから投稿されたレビューは、サイト管理者による確認を経たうえで反映します。
              法令違反、誹謗中傷、プライバシー・権利の侵害、公序良俗に反する内容、または運営方針に沿わないと判断した投稿は、掲載を見送ったり削除したりする場合があります。
              なお、すべての投稿の掲載や審査内容・理由の開示を保証するものではありません。
            </p>
          </section>

          <section className="space-y-2 text-sm text-slate-300 leading-relaxed">
            <h2 className="text-base font-bold text-pink-300">5. 外部リンクおよび知的財産について</h2>
            <p>
              当サイトから遷移する外部サイト・SNS等の内容や安全性、最新性について、当サイトは責任を負いません。
              掲載されている名称・商標・画像・文章等の権利は、それぞれの権利者または運営元に帰属します。
            </p>
          </section>

          <section className="space-y-2 text-sm text-slate-300 leading-relaxed">
            <h2 className="text-base font-bold text-pink-300">6. 個人情報の取り扱いについて</h2>
            <p>
              レビュー投稿等の際には、ご自身や第三者の氏名、連絡先、住所、SNSアカウント等の個人情報を記載しないようご注意ください。
              万が一、個人情報が含まれる投稿が確認された場合、削除や非公開対応を行うことがあります。
            </p>
          </section>

          <section className="space-y-2 text-sm text-slate-300 leading-relaxed">
            <h2 className="text-base font-bold text-pink-300">7. お問い合わせ・修正依頼窓口</h2>
            <p>
              掲載情報の訂正・削除依頼やサイトに関するご連絡は、所定の連絡窓口（公式SNSのDMまたは連絡先メールアドレス等）までお問い合わせください。
              対応にはお時間をいただく場合があります。
            </p>
          </section>

          <section className="space-y-2 text-sm text-slate-300 leading-relaxed">
            <h2 className="text-base font-bold text-pink-300">8. 運営方針の変更について</h2>
            <p>
              当サイトは、運営状況や必要に応じて本周知事項・運営方針を変更する場合があります。
              変更後の内容は、当ページに掲載した時点から適用されます。
            </p>
          </section>
        </article>
      </main>
    </div>
  );
}