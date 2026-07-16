import { useEffect, useState } from 'react';
import { useAuth } from './context/AuthContext';
import { Header } from './components/Header';
import { ChatPanel } from './components/ChatPanel';
import { ChatInput } from './components/ChatInput';
import { AuthModal } from './components/AuthModal';
import * as api from './api/client';
import { ApiRequestError } from './api/client';
import type { ChatMessage } from './types';

function makeId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export default function App() {
  const { status } = useAuth();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [historyError, setHistoryError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [authPromptOpen, setAuthPromptOpen] = useState(false);

  useEffect(() => {
    if (status !== 'authenticated') {
      setMessages([]);
      setHistoryError(null);
      return;
    }
    let cancelled = false;
    setHistoryLoading(true);
    setHistoryError(null);
    api
      .getHistory()
      .then((items) => {
        if (cancelled) return;
        setMessages(
          items.map((item) => ({
            id: `history-${item.id}`,
            question: item.request,
            answer: item.response,
            status: 'done' as const,
          }))
        );
      })
      .catch((err) => {
        if (cancelled) return;
        setHistoryError(err instanceof ApiRequestError ? err.message : 'Не удалось загрузить историю');
      })
      .finally(() => {
        if (!cancelled) setHistoryLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [status]);

  async function handleSend(question: string) {
    const id = makeId();
    setMessages((prev) => [...prev, { id, question, answer: null, status: 'pending' }]);
    setSending(true);
    try {
      const answer = await api.askQuestion(question);
      setMessages((prev) =>
        prev.map((m) => (m.id === id ? { ...m, answer, status: 'done' as const } : m))
      );
    } catch (err) {
      const message = err instanceof ApiRequestError ? err.message : 'Не удалось получить ответ';
      setMessages((prev) =>
        prev.map((m) => (m.id === id ? { ...m, status: 'error' as const, errorMessage: message } : m))
      );
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="app-shell">
      <Header onHistoryCleared={() => setMessages([])} />
      <main className="app-main">
        <ChatPanel
          messages={messages}
          historyLoading={historyLoading}
          historyError={historyError}
          onRequestAuth={() => setAuthPromptOpen(true)}
        />
        <ChatInput onSend={handleSend} sending={sending} />
      </main>

      {authPromptOpen && <AuthModal initialMode="login" onClose={() => setAuthPromptOpen(false)} />}
    </div>
  );
}
