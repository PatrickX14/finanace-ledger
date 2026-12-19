export type Necessity = 'necessary' | 'unnecessary';

export interface SpendingItem {
  id: string;
  name: string;
  amount: number;
  necessity: Necessity;
  category?: string;
  paid: boolean;
}

export interface MonthData {
  income: number;
  items: SpendingItem[];
}

export type BudgetData = Record<string, MonthData>;

export type Theme = 'light' | 'dark';

export interface Preferences {
  theme: Theme;
  categories: string[];
}

export type PieMode = 'necessity' | 'category';
