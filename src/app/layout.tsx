import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: '막차지킴이',
  description: '오늘도 안전하게 귀가하세요 — 막차 정보 & 알림 서비스',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}
