// src/store/postsSlice.js
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { api } from '../api/api';

export const fetchPosts = createAsyncThunk('posts/fetchPosts', async (_, thunkAPI) => {
  const posts = await api.getPosts();
  return posts;
});

const postsSlice = createSlice({
  name: 'posts',
  initialState: {
    items: [],
    status: 'idle',
    error: null
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchPosts.pending, (s) => { s.status = 'loading'; })
      .addCase(fetchPosts.fulfilled, (s, action) => {
        s.status = 'succeeded';
        s.items = action.payload;
      })
      .addCase(fetchPosts.rejected, (s, action) => {
        s.status = 'failed';
        s.error = action.error.message;
      });
  }
});

export default postsSlice.reducer;