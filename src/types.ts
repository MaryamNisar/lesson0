export type Category = {
  id: number;
  name: string;
  description: string;
  art: string;
  position: number;
};
export type Topic = { id: number; name: string; category: number };
export type Author = {
  id: number;
  name: string;
  bio: string;
  period: string;
  country: string;
  profession: string;
  reference: string;
  portrait: string;
};
export type Quote = {
  id: number;
  body: string;
  author: number;
  source: string;
  url: string;
  explanation: string;
  practice: string;
  question: string;
  created: string;
  popularity: number;
  categories: number[];
  topics: number[];
};
export type Daily = { id: number; date: string; quotation: number };
export type Catalog = {
  categories: Category[];
  authors: Author[];
  subcategories: Topic[];
  quotations: Quote[];
  daily_wisdom: Daily[];
  today: string;
};
export type Library = {
  favorites: number[];
  collections: { id: number; name: string; items: number[] }[];
  reflections: {
    id: number;
    quotation: number;
    body: string;
    created: string;
  }[];
  history: number[];
};
export const dayIndex = (date: string) =>
  Math.floor(Date.parse(date) / 86400000);
