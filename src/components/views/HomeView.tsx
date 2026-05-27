'use client';
import { useState, useEffect } from 'react';
import {
  IconMapPin, IconFlag, IconSearch, IconClock,
} from '@tabler/icons-react';
import type { ViewType, SearchResult } from '@/lib/types';
import { RECENT_SEARCHES } from '@/lib/mock-data';
import BottomNav from '../BottomNav';

interface Props {
  onNavigate: (view: ViewType, result?: SearchResult) => void;
}

export default function HomeView({ onNavigate }: Props) {
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [currentTime, setCurrentTime] = useState('');
  const [minutesLeft, setMinutesLeft] = useState(0);

  useEffect(() => {
    const tick = () => {
      const now = new Date();
      const h = now.getHours().toString().padStart(2, '0');
      const m = now.getMinutes().toString().padStart(2, '0');
      setCurrentTime(`${h}:${m}`);
      // Mock: last train at 23:47, show minutes remaining
      const lastH = 23, lastM = 47;
      const diffMin = (lastH - now.getHours()) * 60 + (lastM - now.getMinutes());
      setMinutesLeft(Math.max(0, diffMin));
    };
    tick();
    const id = setInterval(tick, 30000);
    return () => clearInterval(id);
  }, []);

  const handleSearch = () => {
    if (!from.trim() || !to.trim()) return;
    const { searchLastTrainFuzzy } = require('@/lib/mock-data');
    const result: SearchResult | null = searchLastTrainFuzzy(from.trim(), to.trim());
    onNavigate('results', result ?? {
      from: from.trim(), to: to.trim(), searchTime: currentTime, routes: [],
    });
  };

  return (
    <>
      <div className="screen">
        <div className="topbar">
          <div className="topbar-title">막차지킴이</div>
          <div className="topbar-sub">오늘도 안전하게 귀가하세요</div>
        </div>

        <div className="section">
          <div className="section-label">출발지</div>
          <div className="search-box">
            <IconMapPin size={16} color="var(--color-text-tertiary)" />
            <input
              value={from}
              onChange={e => setFrom(e.target.value)}
              placeholder="역 또는 정류장 검색"
              onKeyDown={e => e.key === 'Enter' && handleSearch()}
            />
          </div>

          <div className="section-label" style={{ marginTop: 10 }}>도착지</div>
          <div className="search-box">
            <IconFlag size={16} color="var(--color-text-tertiary)" />
            <input
              value={to}
              onChange={e => setTo(e.target.value)}
              placeholder="역 또는 정류장 검색"
              onKeyDown={e => e.key === 'Enter' && handleSearch()}
            />
          </div>

          <div className="card" style={{ marginTop: 4 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: 11, color: 'var(--color-text-secondary)' }}>현재 시각</span>
              <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--color-text-primary)' }}>{currentTime}</span>
            </div>
            <div className="divider" style={{ margin: '6px 0' }} />
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: 11, color: 'var(--color-text-secondary)' }}>막차까지 남은 시간</span>
              <span style={{ fontSize: 13, fontWeight: 600, color: minutesLeft <= 15 ? '#e24b4a' : '#0c447c' }}>
                {minutesLeft > 0 ? `${minutesLeft}분` : '막차 종료'}
              </span>
            </div>
          </div>

          <button className="btn-primary" style={{ marginTop: 2 }} onClick={handleSearch}>
            <IconSearch size={15} />
            막차 검색
          </button>
        </div>

        <div className="section" style={{ paddingTop: 0 }}>
          <div className="section-label">최근 검색</div>
          {RECENT_SEARCHES.map((s, i) => (
            <div
              key={i}
              className="fav-item"
              style={{ cursor: 'pointer' }}
              onClick={() => {
                setFrom(s.from);
                setTo(s.to);
              }}
            >
              <div className="fav-icon">
                <IconClock size={15} color="var(--color-text-secondary)" />
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 12, fontWeight: 500, color: 'var(--color-text-primary)' }}>
                  {s.from} → {s.to}
                </div>
                <div style={{ fontSize: 11, color: 'var(--color-text-secondary)' }}>{s.searchedAt}</div>
              </div>
              <div className="time-badge">막차 {s.lastTrainTime}</div>
            </div>
          ))}
        </div>
      </div>

      <BottomNav current="home" onNavigate={onNavigate} />
    </>
  );
}
