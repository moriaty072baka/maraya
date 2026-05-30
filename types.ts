
export interface Question {
  id: number;
  text: string;
  options: {
    text: string;
    points: number;
  }[];
}

export interface ResultThreshold {
  minScore: number;
  title: string;
  description: string;
  isPremium: boolean;
  image: string;
}

export interface Quiz {
  id: string;
  title: string;
  slug: string;
  category: 'personality' | 'success' | 'relationships' | 'intelligence' | 'health';
  description: string;
  intro: string;
  questions: Question[];
  results: ResultThreshold[];
  icon: string;
}

export type AppState = 'home' | 'quiz' | 'result';
