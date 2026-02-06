// Simple types without Zod
export type PageSize = 'A4' | 'A5' | 'Letter';

export interface FormSchema {
  title: string;
  content: string;
  pageSize: PageSize;
  amount: number;
}

export interface HistoryItem {
  id: string;
  title: string;
  content: string;
  pageSize: PageSize;
  amount: number;
  date: string;
}
