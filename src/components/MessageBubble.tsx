import { PulseWave } from './PulseWave';
import type { ChatMessage } from '../types';

export function MessageBubble({ message }: { message: ChatMessage }) {
  return (
    <div className="message-pair">
      <div className="bubble bubble-user">
        <span className="bubble-label">вы</span>
        <p>{message.question}</p>
      </div>

      <div className="bubble bubble-assistant">
        <span className="bubble-label bubble-label-accent">pulse-fetch</span>
        {message.status === 'pending' && (
          <div className="bubble-loading">
            <PulseWave />
            <span>ищу по источникам…</span>
          </div>
        )}
        {message.status === 'done' && <p>{message.answer}</p>}
        {message.status === 'error' && (
          <p className="bubble-error">{message.errorMessage ?? 'Не удалось получить ответ.'}</p>
        )}
      </div>
    </div>
  );
}
