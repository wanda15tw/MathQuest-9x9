export interface Question {
  a: number;
  b: number;
  answer: number;
}

export enum GameState {
  MENU = 'MENU',
  PLAYING = 'PLAYING',
  SUMMARY = 'SUMMARY'
}

export interface HistoryItem {
  question: Question;
  userAnswer: number;
  isCorrect: boolean;
  timestamp: number;
}

export interface AIChatMessage {
  role: 'user' | 'model';
  text: string;
}
