import { useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { MessageBubble } from './MessageBubble';
import type { ChatMessage } from '../types';

interface ChatPanelProps {
  messages: ChatMessage[];
  historyLoading: boolean;
  historyError: string | null;
  onRequestAuth: () => void;
}

export function ChatPanel({ messages, historyLoading, historyError, onRequestAuth }: ChatPanelProps) {
  const { status } = useAuth();
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages.length, messages[messages.length - 1]?.status]);

  if (status === 'checking') {
    return (
      <div className="chat-panel">
        <div className="empty-state">
          <div className="empty-state-pulse" aria-hidden="true" />
          <p className="empty-state-title">Проверяю сеанс…</p>
        </div>
      </div>
    );
  }

  if (status === 'guest' && messages.length === 0) {
    return (
      <div className="chat-panel">
        <div className="empty-state">
          <svg width="40" height="40" viewBox="0 0 40 40" fill="none" aria-hidden="true">
            <circle cx="20" cy="20" r="18.5" stroke="var(--border)" />
            <path
              d="M6 20H14L17 11L23 29L26 20H34"
              stroke="var(--text-muted)"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <p className="empty-state-title">Нет истории, потому что вы не авторизовались</p>
          <p className="empty-state-subtitle">
            Можете спрашивать и так — но ответы не сохранятся. Войдите или зарегистрируйтесь,
            чтобы вести историю переписки.
          </p>
          <button type="button" className="btn btn-primary" onClick={onRequestAuth}>
            Войти
          </button>
        </div>
      </div>
    );
  }

  if (historyError) {
    return (
      <div className="chat-panel">
        <div className="empty-state">
          <p className="empty-state-title">Не удалось загрузить историю</p>
          <p className="empty-state-subtitle">{historyError}</p>
        </div>
      </div>
    );
  }

  if (!historyLoading && messages.length === 0) {
    return (
      <div className="chat-panel">
        <div className="empty-state">
          <svg width="40" height="40" viewBox="0 0 40 40" fill="none" aria-hidden="true">
            <circle cx="20" cy="20" r="18.5" stroke="var(--border)" />
            <path
              d="M6 20H14L17 11L23 29L26 20H34"
              stroke="var(--accent)"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <p className="empty-state-title">Пока тихо</p>
          <p className="empty-state-subtitle">Задайте первый вопрос — ответ придёт на основе ваших источников.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="chat-panel">
      <div className="chat-scroll">
        {status === 'guest' && (
          <div className="guest-banner">
            Вы не авторизованы — эта переписка не сохранится.{' '}
            <button type="button" className="guest-banner-link" onClick={onRequestAuth}>
              Войти
            </button>
          </div>
        )}
        {historyLoading && (
          <div className="history-loading">
            <span className="dot" />
            <span className="dot" />
            <span className="dot" />
          </div>
        )}
        {messages.map((m) => (
          <MessageBubble key={m.id} message={m} />
        ))}
        <div ref={bottomRef} />
      </div>
    </div>
  );
}
