'use client';
import { IconArrowLeft, IconBell } from '@tabler/icons-react';
import type { ViewType, SearchResult, TrainRoute } from '@/lib/types';
import BottomNav from '../BottomNav';

interface Props {
  result: SearchResult | null;
  onNavigate: (view: ViewType) => void;
  onSelectRoute: (route: TrainRoute) => void;
}

const DOT_CLASS: Record<string, string> = {
  blue: 'dot-blue', green: 'dot-green',
  orange: 'dot-orange', red: 'dot-red', purple: 'dot-purple',
};

export default function ResultsView({ result, onNavigate, onSelectRoute }: Props) {
  if (!result) {
    return (
      <>
        <div className="screen" style={{ justifyContent: 'center', alignItems: 'center' }}>
          <p style={{ color: 'var(--color-text-secondary)', fontSize: 13 }}>검색 결과가 없습니다.</p>
        </div>
        <BottomNav current="home" onNavigate={onNavigate} />
      </>
    );
  }

  const [recommended, ...others] = result.routes;
  const lineDesc = recommended?.segments.map(s => s.line).join(' · ') ?? '';

  return (
    <>
      <div className="screen">
        <div className="topbar" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <button
            onClick={() => onNavigate('home')}
            style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0, display: 'flex' }}
            aria-label="뒤로"
          >
            <IconArrowLeft size={18} color="var(--color-text-secondary)" />
          </button>
          <div>
            <div className="topbar-title">{result.from} → {result.to}</div>
            {lineDesc && <div className="topbar-sub">{lineDesc} {recommended?.transfers ? '환승' : '직통'}</div>}
          </div>
        </div>

        <div className="section">
          {recommended ? (
            <div className="card" style={{ borderLeft: '3px solid #378add', borderRadius: '0 var(--border-radius-md) var(--border-radius-md) 0' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: 10, color: 'var(--color-text-secondary)' }}>가장 빠른 막차</span>
                <span className="pill pill-blue">추천</span>
              </div>
              <div style={{ marginTop: 6 }}>
                <span style={{ fontSize: 20, fontWeight: 700, color: 'var(--color-text-primary)' }}>
                  {recommended.departureTime}
                </span>
                <span style={{ fontSize: 11, color: 'var(--color-text-secondary)', marginLeft: 6 }}>
                  {result.from}역 출발
                </span>
              </div>
              <div style={{ fontSize: 11, color: 'var(--color-text-secondary)', marginTop: 3 }}>
                {result.to} 도착 {recommended.arrivalTime} · {recommended.duration}분 소요
              </div>

              <div className="divider" style={{ margin: '8px 0' }} />

              {recommended.segments.map((seg, i) => (
                <div className="train-row" key={i}>
                  <div className={`train-dot ${DOT_CLASS[seg.color]}`} />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 12, fontWeight: 500, color: 'var(--color-text-primary)' }}>{seg.line}</div>
                    <div style={{ fontSize: 11, color: 'var(--color-text-secondary)' }}>
                      {seg.from} → {seg.to} ({seg.stops}정거장)
                    </div>
                  </div>
                  <span style={{ fontSize: 11, color: 'var(--color-text-secondary)' }}>{seg.departureTime}</span>
                </div>
              ))}
            </div>
          ) : (
            <div className="card">
              <p style={{ fontSize: 13, color: 'var(--color-text-secondary)', textAlign: 'center' }}>
                막차 정보를 찾을 수 없습니다.
              </p>
            </div>
          )}

          {others.length > 0 && (
            <>
              <div className="section-label" style={{ marginTop: 4 }}>다른 경로</div>
              {others.map(route => (
                <div className="card" key={route.id}
                  style={{ cursor: 'pointer' }}
                  onClick={() => onSelectRoute(route)}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--color-text-primary)' }}>
                      {route.departureTime}
                    </span>
                    <span className={`pill ${route.urgency === 'warning' ? 'pill-amber' : 'pill-red'}`}>
                      막차 임박
                    </span>
                  </div>
                  <div style={{ fontSize: 11, color: 'var(--color-text-secondary)', marginTop: 2 }}>
                    {route.transferStation ? `${route.transferStation} 환승` : '직통'} · {route.duration}분
                  </div>
                </div>
              ))}
            </>
          )}

          {recommended && (
            <button
              className="btn-secondary"
              style={{ marginTop: 2 }}
              onClick={() => {
                onSelectRoute(recommended);
                onNavigate('notifications');
              }}
            >
              <IconBell size={14} />
              막차 알림 설정
            </button>
          )}
        </div>
      </div>

      <BottomNav current="home" onNavigate={onNavigate} />
    </>
  );
}
