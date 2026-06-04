import { Quote } from '../types/quote';

/**
 * Sorts an array of Quote objects by `createdAt` in descending order
 * (most recently created first). Does not mutate the original array.
 */
export function sortQuotesByDate(quotes: Quote[]): Quote[] {
  return [...quotes].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );
}
