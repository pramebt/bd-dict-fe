export interface DictionaryResult {
  word: string;
  results: Array<{
    type: string;
    meaning: string;
    examples?: string[];
  }>;
}

export interface Word {
  id: string;
  word: string;
  meaning: string;
  type?: string;
  examples?: string[];
  createdBy?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Favorite {
  id: string;
  userId: string;
  word: string;
  result: DictionaryResult | null;
  createdAt: string;
  updatedAt: string;
}

export interface User {
  id: string;
  email: string;
  name?: string;
  role: string;
  createdAt: string;
}

export interface SearchHistory {
  id: string;
  word: string;
  result: DictionaryResult | null;
  createdAt: string;
  updatedAt: string;
}

