import api from './api';
import type { Customer } from '../types';

export const customerService = {
  getAll: async () => {
    const res = await api.get<Customer[]>('/app-customers/customers');
    return res.data;
  },
  create: async (customer: Partial<Customer>) => {
    const res = await api.post<Customer>('/app-customers/customers', customer);
    return res.data;
  },
  update: async (id: number, customer: Partial<Customer>) => {
    const res = await api.put<Customer>(`/app-customers/customers/${id}`, customer);
    return res.data;
  },
  delete: async (id: number) => {
    await api.delete(`/app-customers/customers/${id}`);
  }
};
