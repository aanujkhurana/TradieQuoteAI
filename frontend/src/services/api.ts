import { Quote, QuoteInput } from '../types/quote';

const API_URL = 'http://localhost:3000';

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });

  if (!res.ok) {
    throw new Error(`API error: ${res.status}`);
  }

  return res.json();
}

export const api = {
  listQuotes: () => request<Quote[]>('/quotes'),

  getQuote: (id: string) => request<Quote>(`/quotes/${id}`),

  createQuote: (data: QuoteInput) =>
    request<Quote>('/quotes', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  updateQuote: (id: string, data: Partial<QuoteInput>) =>
    request<Quote>(`/quotes/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),

  deleteQuote: (id: string) =>
    request<{ message: string }>(`/quotes/${id}`, {
      method: 'DELETE',
    }),

  generateAiContent: (id: string) =>
    request<Quote>(`/quotes/${id}/generate`, {
      method: 'POST',
    }),

  exportPdf: (id: string) =>
    request<{ url: string }>(`/quotes/${id}/export-pdf`, {
      method: 'POST',
    }),
};
