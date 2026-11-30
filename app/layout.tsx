import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import './globals.css';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: 'コンカフェ推し検索 | 秋葉原・新宿・渋谷・池袋のコンカフェ＆推し検索',
  description:
    '属性・趣味・トークテーマ・最低持参料金・1セット時間・ドリンク制・タバコ区分から自分に合うコンカフェと推しを探せる有志の中立データベース「コンカフェ推し検索」。',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="ja"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-neutral-950 text-neutral-100">
        {children}
      </body>
    </html>
  );
}