// src/api/api.js
const BASE = 'https://jsonplaceholder.typicode.com';

const defaultHeaders = {
  'Content-Type': 'application/json',
};

const cache = {
  posts: null,
  users: null,
  commentsByPost: {}
};

async function request(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, {
    headers: defaultHeaders,
    ...options,
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`API ${res.status} ${text}`);
  }
  return res.json();
}

export const api = {
  getPosts: async (force = false) => {
    if (!force && cache.posts) return cache.posts;
    const data = await request('/posts');
    cache.posts = data;
    return data;
  },
  getUsers: async (force = false) => {
    if (!force && cache.users) return cache.users;
    const data = await request('/users');
    cache.users = data;
    return data;
  },
  getCommentsByPost: async (postId, force = false) => {
    if (!force && cache.commentsByPost[postId]) return cache.commentsByPost[postId];
    const data = await request(`/posts/${postId}/comments`);
    cache.commentsByPost[postId] = data;
    return data;
  },
  clearCache: () => {
    cache.posts = null;
    cache.users = null;
    cache.commentsByPost = {};
  }
};