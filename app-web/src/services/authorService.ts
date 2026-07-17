import api from './api';
import type { Author } from '../types';

export const authorService = {
  getAll: async () => {
    const res = await api.get<Author[]>('/app-authors/authors');
    return res.data;
  },
  create: async (author: Partial<Author>) => {
    const res = await api.post<Author>('/app-authors/authors', author);
    return res.data;
  },
  update: async (id: number, author: Partial<Author>) => {
    const res = await api.put<Author>(`/app-authors/authors/${id}`, author);
    return res.data;
  },
  delete: async (id: number) => {
    await api.delete(`/app-authors/authors/${id}`);
  }
};
