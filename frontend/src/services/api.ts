import Constants from 'expo-constants';

import { Quote, QuoteInput } from '../types/quote';

const API_URL: string = Constants.expoConfig?.extra?.apiUrl ?? '';

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  if (!API_URL) {
    throw new Error('API URL is not configured. Please set API_URL.');
  }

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

  generateEmail: (id: string) =>
    request<{ email: string }>(`/quotes/${id}/generate-email`, {
      method: 'POST',
    }),

  duplicateQuote: (id: string) =>
    request<Quote>(`/quotes/${id}/duplicate`, {
      method: 'POST',
    }),
};
