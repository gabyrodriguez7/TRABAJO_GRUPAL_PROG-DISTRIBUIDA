import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import type { Author } from '../types';
import { authorService } from '../services/authorService';

interface AuthorState {
  data: Author[];
  loading: boolean;
  error: string | null;
}

const initialState: AuthorState = { data: [], loading: false, error: null };

export const fetchAuthors = createAsyncThunk('authors/fetchAll', async () => {
  return await authorService.getAll();
});

export const deleteAuthor = createAsyncThunk('authors/delete', async (id: number) => {
  await authorService.delete(id);
  return id;
});

export const createAuthor = createAsyncThunk('authors/create', async (author: Partial<Author>) => {
  return await authorService.create(author);
});

export const updateAuthor = createAsyncThunk('authors/update', async ({ id, author }: { id: number; author: Partial<Author> }) => {
  return await authorService.update(id, author);
});

const authorSlice = createSlice({
  name: 'authors',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchAuthors.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(fetchAuthors.fulfilled, (state, action) => { state.loading = false; state.data = action.payload; })
      .addCase(fetchAuthors.rejected, (state, action) => { state.loading = false; state.error = action.error.message || 'Error fetching authors'; })
      .addCase(deleteAuthor.fulfilled, (state, action) => {
        state.data = state.data.filter(a => a.id !== action.payload);
      })
      .addCase(createAuthor.fulfilled, (state, action) => {
        state.data.push(action.payload);
      })
      .addCase(updateAuthor.fulfilled, (state, action) => {
        const index = state.data.findIndex(a => a.id === action.payload.id);
        if (index !== -1) {
          state.data[index] = action.payload;
        }
      });
  },
});

export default authorSlice.reducer;
