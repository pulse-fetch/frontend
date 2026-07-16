export interface UserInfo {
  username: string;
  email: string;
}

export interface HistoryItem {
  id: number;
  request: string;
  response: string;
}

export interface ApiError {
  error: string;
}
