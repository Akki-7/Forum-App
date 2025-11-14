// src/store/usersSlice.js
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { api } from '../api/api';

export const fetchUsers = createAsyncThunk('users/fetchUsers', async () => {
  const users = await api.getUsers();
  return users;
});

const usersSlice = createSlice({
  name: 'users',
  initialState: {
    items: [],
    status: 'idle',
    error: null
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchUsers.pending, (s) => { s.status = 'loading'; })
      .addCase(fetchUsers.fulfilled, (s, action) => {
        s.status = 'succeeded';
        s.items = action.payload;
      })
      .addCase(fetchUsers.rejected, (s, action) => {
        s.status = 'failed';
        s.error = action.error.message;
      });
  }
});

export default usersSlice.reducer;