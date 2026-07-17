import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import type { Book } from '../types';
import { bookService } from '../services/bookService';

interface BookState {
  data: Book[];
  loading: boolean;
  error: string | null;
}

const initialState: BookState = { data: [], loading: false, error: null };

export const fetchBooks = createAsyncThunk('books/fetchAll', async () => {
  return await bookService.getAll();
});

export const deleteBook = createAsyncThunk('books/delete', async (isbn: string) => {
  await bookService.delete(isbn);
  return isbn;
});

export const createBook = createAsyncThunk('books/create', async (book: Partial<Book>) => {
  return await bookService.create(book);
});

export const updateBook = createAsyncThunk('books/update', async ({ isbn, book }: { isbn: string; book: Partial<Book> }) => {
  return await bookService.update(isbn, book);
});

const bookSlice = createSlice({
  name: 'books',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchBooks.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(fetchBooks.fulfilled, (state, action) => { state.loading = false; state.data = action.payload; })
      .addCase(fetchBooks.rejected, (state, action) => { state.loading = false; state.error = action.error.message || 'Error fetching books'; })
      .addCase(deleteBook.fulfilled, (state, action) => {
        state.data = state.data.filter(b => b.isbn !== action.payload);
      })
      .addCase(createBook.fulfilled, (state, action) => {
        state.data.push(action.payload);
      })
      .addCase(updateBook.fulfilled, (state, action) => {
        const index = state.data.findIndex(b => b.isbn === action.payload.isbn);
        if (index !== -1) {
          state.data[index] = action.payload;
        }
      });
  },
});

export default bookSlice.reducer;
