import { useRef, useState, type KeyboardEvent } from 'react';
import { useAuth } from '../context/AuthContext';

interface ChatInputProps {
  onSend: (question: string) => void;
  sending: boolean;
}

export function ChatInput({ onSend, sending }: ChatInputProps) {
  const { status } = useAuth();
  const [value, setValue] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  // Guests can chat too — the only thing gated behind auth is that answers
  // get saved into history server-side. Only block while we're still
  // figuring out whether there's a session at all.
  const disabled = status === 'checking';

  function handleSend() {
    const trimmed = value.trim();
    if (!trimmed || sending) return;
    onSend(trimmed);
    setValue('');
    if (textareaRef.current) textareaRef.current.style.height = 'auto';
  }

  function handleKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  }

  function autoGrow() {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 160)}px`;
  }

  return (
    <div className="input-bar">
      <div className={`input-pill ${sending ? 'is-sending' : ''}`}>
        <textarea
          ref={textareaRef}
          className="input-textarea"
          placeholder={disabled ? 'Секунду…' : 'Спросите что-нибудь по вашим данным…'}
          value={value}
          disabled={disabled || sending}
          rows={1}
          onChange={(e) => {
            setValue(e.target.value);
            autoGrow();
          }}
          onKeyDown={handleKeyDown}
        />
        <button
          type="button"
          className="input-send"
          disabled={disabled || sending || !value.trim()}
          onClick={handleSend}
          aria-label="Отправить"
        >
          {sending ? (
            <span className="input-send-spinner" aria-hidden="true" />
          ) : (
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
              <path
                d="M2 9H15M15 9L10 4M15 9L10 14"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          )}
        </button>
      </div>
      <p className="input-hint">
        {status === 'guest'
          ? 'Вы не авторизованы — ответы придут, но не сохранятся в историю'
          : 'pulse-fetch отвечает на основе найденных источников и может ошибаться'}
      </p>
    </div>
  );
}
