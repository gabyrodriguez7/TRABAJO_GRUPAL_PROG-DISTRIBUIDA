import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import type { Customer } from '../types';
import { customerService } from '../services/customerService';

interface CustomerState {
  data: Customer[];
  loading: boolean;
  error: string | null;
}

const initialState: CustomerState = { data: [], loading: false, error: null };

export const fetchCustomers = createAsyncThunk('customers/fetchAll', async () => {
  return await customerService.getAll();
});

export const deleteCustomer = createAsyncThunk('customers/delete', async (id: number) => {
  await customerService.delete(id);
  return id;
});

export const createCustomer = createAsyncThunk('customers/create', async (customer: Partial<Customer>) => {
  return await customerService.create(customer);
});

export const updateCustomer = createAsyncThunk('customers/update', async ({ id, customer }: { id: number; customer: Partial<Customer> }) => {
  return await customerService.update(id, customer);
});

const customerSlice = createSlice({
  name: 'customers',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchCustomers.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(fetchCustomers.fulfilled, (state, action) => { state.loading = false; state.data = action.payload; })
      .addCase(fetchCustomers.rejected, (state, action) => { state.loading = false; state.error = action.error.message || 'Error fetching customers'; })
      .addCase(deleteCustomer.fulfilled, (state, action) => {
        state.data = state.data.filter(c => c.id !== action.payload);
      })
      .addCase(createCustomer.fulfilled, (state, action) => {
        state.data.push(action.payload);
      })
      .addCase(updateCustomer.fulfilled, (state, action) => {
        const index = state.data.findIndex(c => c.id === action.payload.id);
        if (index !== -1) {
          state.data[index] = action.payload;
        }
      });
  },
});

export default customerSlice.reducer;
