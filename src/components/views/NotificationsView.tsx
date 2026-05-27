'use client';
import { useState } from 'react';
import { IconArrowLeft, IconInfoCircle } from '@tabler/icons-react';
import type { ViewType, TrainRoute, SearchResult } from '@/lib/types';
import BottomNav from '../BottomNav';

interface Props {
  result: SearchResult | null;
  selectedRoute: TrainRoute | null;
  onNavigate: (view: ViewType) => void;
}

function minutesBefore(base: string, mins: number): string {
  const [h, m] = base.split(':').map(Number);
  const total = h * 60 + m - mins;
  const nh = Math.floor(((total % (24 * 60)) + 24 * 60) % (24 * 60) / 60);
  const nm = ((total % 60) + 60) % 60;
  return `${nh.toString().padStart(2, '0')}:${nm.toString().padStart(2, '0')}`;
}

export default function NotificationsView({ result, selectedRoute, onNavigate }: Props) {
  const route = selectedRoute ?? result?.routes[0] ?? null;
  const departureTime = route?.departureTime ?? '23:47';

  const [toggles, setToggles] = useState({
    t30: true, t15: true, t5: false,
    push: true, kakao: false,
  });
  const [saved, setSaved] = useState(false);

  const toggle = (key: keyof typeof toggles) =>
    setToggles(prev => ({ ...prev, [key]: !prev[key] }));

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <>
      <div className="screen">
        <div className="topbar" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <button
            onClick={() => onNavigate('results')}
            style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0, display: 'flex' }}
            aria-label="뒤로"
          >
            <IconArrowLeft size={18} color="var(--color-text-secondary)" />
          </button>
          <div>
            <div className="topbar-title">알림 설정</div>
            {result && <div className="topbar-sub">{result.from} → {result.to} · 막차 {departureTime}</div>}
          </div>
        </div>

        <div className="section">
          <div className="section-label">알림 타이밍</div>

          {([
            { key: 't30', label: '30분 전 알림', mins: 30 },
            { key: 't15', label: '15분 전 알림', mins: 15 },
            { key: 't5',  label: '5분 전 알림',  mins: 5  },
          ] as const).map(({ key, label, mins }) => (
            <div className="alert-toggle" key={key}>
              <div>
                <div style={{ fontSize: 13, fontWeight: 500, color: 'var(--color-text-primary)' }}>{label}</div>
                <div style={{ fontSize: 11, color: 'var(--color-text-secondary)' }}>
                  {minutesBefore(departureTime, mins)}에 알림
                </div>
              </div>
              <button
                className={`toggle ${toggles[key] ? 'on' : ''}`}
                onClick={() => toggle(key)}
                aria-label={`${label} 토글`}
              />
            </div>
          ))}

          <div className="section-label" style={{ marginTop: 12 }}>알림 수단</div>

          {([
            { key: 'push',  label: '푸시 알림',     sub: '앱 알림' },
            { key: 'kakao', label: '카카오 알림톡', sub: '카카오톡 메시지' },
          ] as const).map(({ key, label, sub }) => (
            <div className="alert-toggle" key={key}>
              <div>
                <div style={{ fontSize: 13, fontWeight: 500, color: 'var(--color-text-primary)' }}>{label}</div>
                <div style={{ fontSize: 11, color: 'var(--color-text-secondary)' }}>{sub}</div>
              </div>
              <button
                className={`toggle ${toggles[key] ? 'on' : ''}`}
                onClick={() => toggle(key)}
                aria-label={`${label} 토글`}
              />
            </div>
          ))}

          <div className="card" style={{
            marginTop: 10,
            background: 'var(--color-background-info)',
            border: '0.5px solid var(--color-border-info)',
          }}>
            <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
              <IconInfoCircle size={14} color="var(--color-text-info)" style={{ flexShrink: 0, marginTop: 1 }} />
              <span style={{ fontSize: 11, color: 'var(--color-text-info)', lineHeight: 1.5 }}>
                {route
                  ? `지금 출발하면 ${departureTime} 막차를 여유 있게 탈 수 있어요. 이동 시간은 약 12분입니다.`
                  : '막차 알림을 설정하면 출발 시간을 놓치지 않도록 미리 알려드립니다.'}
              </span>
            </div>
          </div>

          <button className="btn-primary" style={{ marginTop: 8 }} onClick={handleSave}>
            {saved ? '✓ 저장됨' : '알림 저장'}
          </button>
        </div>
      </div>

      <BottomNav current="notifications" onNavigate={onNavigate} />
    </>
  );
}
