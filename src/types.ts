export interface ChatMessage {
  id: string;
  question: string;
  answer: string | null;
  status: 'pending' | 'done' | 'error';
  errorMessage?: string;
}
