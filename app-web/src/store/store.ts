import { configureStore } from '@reduxjs/toolkit';
import authorReducer from './authorSlice';
import bookReducer from './bookSlice';
import customerReducer from './customerSlice';

export const store = configureStore({
  reducer: {
    authors: authorReducer,
    books: bookReducer,
    customers: customerReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
