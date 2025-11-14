// src/store/commentsSlice.js
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { api } from '../api/api';

export const fetchCommentsByPost = createAsyncThunk('comments/fetchByPost', async (postId) => {
  const comments = await api.getCommentsByPost(postId);
  return { postId, comments };
});

const commentsSlice = createSlice({
  name: 'comments',
  initialState: {
    byPost: {},
    statusByPost: {},
    errorByPost: {}
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchCommentsByPost.pending, (s, action) => {
        s.statusByPost[action.meta.arg] = 'loading';
      })
      .addCase(fetchCommentsByPost.fulfilled, (s, action) => {
        const { postId, comments } = action.payload;
        s.statusByPost[postId] = 'succeeded';
        s.byPost[postId] = comments;
      })
      .addCase(fetchCommentsByPost.rejected, (s, action) => {
        s.statusByPost[action.meta.arg] = 'failed';
        s.errorByPost[action.meta.arg] = action.error.message;
      });
  }
});

export default commentsSlice.reducer;