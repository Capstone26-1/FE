'use client';
import { useState, useRef, useEffect } from 'react';
import {
  IconHome, IconBuilding, IconStar, IconPlus, IconSend,
} from '@tabler/icons-react';
import type { ViewType, ChatMessage } from '@/lib/types';
import { FAVORITE_ROUTES } from '@/lib/mock-data';
import BottomNav from '../BottomNav';

interface Props {
  onNavigate: (view: ViewType) => void;
}

const ICON_MAP = {
  home: IconHome,
  building: IconBuilding,
  star: IconStar,
};

const INITIAL_MESSAGES: ChatMessage[] = [
  { role: 'assistant', content: '안녕하세요! 막차 정보를 도와드릴게요. 어디서 어디로 가시나요?' },
];

export default function FavoritesView({ onNavigate }: Props) {
  const [messages, setMessages] = useState<ChatMessage[]>(INITIAL_MESSAGES);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = async () => {
    const text = input.trim();
    if (!text || loading) return;

    const userMsg: ChatMessage = { role: 'user', content: text };
    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setInput('');
    setLoading(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: newMessages.map(m => ({
            role: m.role,
            content: m.content,
          })),
        }),
      });

      const data = await res.json();
      if (data.reply) {
        setMessages(prev => [...prev, { role: 'assistant', content: data.reply }]);
      } else if (data.error) {
        setMessages(prev => [...prev, { role: 'assistant', content: `오류: ${data.error}` }]);
      }
    } catch {
      setMessages(prev => [...prev, { role: 'assistant', content: '연결 오류가 발생했습니다.' }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="screen">
        <div className="topbar">
          <div className="topbar-title">즐겨찾기</div>
          <div className="topbar-sub">자주 이용하는 경로</div>
        </div>

        <div className="section">
          <div className="section-label">저장된 경로</div>

          {FAVORITE_ROUTES.map(fav => {
            const Icon = ICON_MAP[fav.icon];
            return (
              <div className="fav-item" key={fav.id}>
                <div className="fav-icon">
                  <Icon size={15} color="var(--color-text-secondary)" />
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 12, fontWeight: 500, color: 'var(--color-text-primary)' }}>
                    {fav.from} → {fav.to}
                  </div>
                  <div style={{ fontSize: 11, color: 'var(--color-text-secondary)' }}>
                    {fav.lines.join(' · ')}
                  </div>
                </div>
                <div className="time-badge">{fav.lastTrainTime}</div>
              </div>
            );
          })}

          <button className="btn-secondary" style={{ marginTop: 4 }}>
            <IconPlus size={14} />
            경로 추가
          </button>

          <div className="section-label" style={{ marginTop: 14 }}>AI 어시스턴트</div>
          <div style={{
            background: 'var(--color-background-secondary)',
            border: '0.5px solid var(--color-border-secondary)',
            borderRadius: 'var(--border-radius-md)',
            overflow: 'hidden',
          }}>
            <div style={{
              display: 'flex',
              flexDirection: 'column',
              padding: '12px 14px',
              gap: 6,
              maxHeight: 200,
              overflowY: 'auto',
            }}>
              {messages.map((msg, i) => (
                <div
                  key={i}
                  className={`chat-bubble ${msg.role === 'assistant' ? 'bubble-ai' : 'bubble-user'}`}
                  style={{ alignSelf: msg.role === 'assistant' ? 'flex-start' : 'flex-end' }}
                  dangerouslySetInnerHTML={{
                    __html: msg.content
                      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
                      .replace(/\n/g, '<br/>'),
                  }}
                />
              ))}
              {loading && (
                <div className="chat-bubble bubble-ai" style={{ alignSelf: 'flex-start' }}>
                  <span style={{ opacity: 0.6 }}>입력 중...</span>
                </div>
              )}
              <div ref={bottomRef} />
            </div>

            <div style={{
              display: 'flex',
              gap: 8,
              padding: '8px 14px 12px',
              borderTop: '0.5px solid var(--color-border-tertiary)',
              alignItems: 'center',
            }}>
              <input
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && sendMessage()}
                placeholder="막차 물어보기..."
                style={{
                  flex: 1,
                  background: 'var(--color-background-primary)',
                  border: '0.5px solid var(--color-border-secondary)',
                  borderRadius: 16,
                  padding: '7px 12px',
                  fontSize: 12,
                  color: 'var(--color-text-primary)',
                  outline: 'none',
                }}
              />
              <button
                onClick={sendMessage}
                disabled={loading || !input.trim()}
                style={{
                  width: 30,
                  height: 30,
                  borderRadius: '50%',
                  background: loading || !input.trim() ? '#ccc' : 'var(--color-accent)',
                  border: 'none',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: loading || !input.trim() ? 'default' : 'pointer',
                  flexShrink: 0,
                }}
                aria-label="전송"
              >
                <IconSend size={14} color="white" />
              </button>
            </div>
          </div>
        </div>
      </div>

      <BottomNav current="favorites" onNavigate={onNavigate} />
    </>
  );
}
