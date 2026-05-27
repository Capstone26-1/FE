'use client';
import { IconHome, IconStar, IconBell, IconUser } from '@tabler/icons-react';
import type { ViewType } from '@/lib/types';

interface Props {
  current: ViewType | 'home';
  onNavigate: (view: ViewType) => void;
}

const ITEMS = [
  { view: 'home'          as ViewType, Icon: IconHome,  label: '홈' },
  { view: 'favorites'     as ViewType, Icon: IconStar,  label: '즐겨찾기' },
  { view: 'notifications' as ViewType, Icon: IconBell,  label: '알림' },
  { view: null,                         Icon: IconUser,  label: '내 정보' },
] as const;

export default function BottomNav({ current, onNavigate }: Props) {
  return (
    <div className="bottom-nav">
      {ITEMS.map(({ view, Icon, label }) => (
        <div
          key={label}
          className={`nav-item ${current === view ? 'active' : ''}`}
          onClick={() => view && onNavigate(view)}
        >
          <Icon size={20} />
          <span>{label}</span>
        </div>
      ))}
    </div>
  );
}
