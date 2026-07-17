import api from './api';
import type { Book } from '../types';

export const bookService = {
  getAll: async () => {
    const res = await api.get<Book[]>('/app-books/books');
    return res.data;
  },
  create: async (book: Partial<Book>) => {
    const res = await api.post<Book>('/app-books/books', book);
    return res.data;
  },
  update: async (isbn: string, book: Partial<Book>) => {
    const res = await api.put<Book>(`/app-books/books/${isbn}`, book);
    return res.data;
  },
  delete: async (isbn: string) => {
    await api.delete(`/app-books/books/${isbn}`);
  }
};
