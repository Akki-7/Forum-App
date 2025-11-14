// src/screens/PostsListScreen.js
import React, { useEffect, useMemo, useState, useCallback } from 'react';
import {
  View,
  FlatList,
  ActivityIndicator,
  Text,
  SafeAreaView,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Keyboard,
  RefreshControl,
  Platform,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { fetchPosts } from '../store/postsSlice';
import { fetchUsers } from '../store/usersSlice';
import debounce from 'lodash.debounce';

export default function PostsListScreen({ navigation }) {
  const dispatch = useDispatch();
  const postsState = useSelector((s) => s.posts);
  const usersState = useSelector((s) => s.users);
  const posts = postsState.items;
  const users = usersState.items;

  const [inputValue, setInputValue] = useState('');
  const [query, setQuery] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    if (postsState.status === 'idle') dispatch(fetchPosts());
    if (usersState.status === 'idle') dispatch(fetchUsers());
  }, [dispatch, postsState.status, usersState.status]);

  const idToUser = useMemo(() => {
    const map = {};
    for (const u of users) map[u.id] = u;
    return map;
  }, [users]);

  const debouncedSetQuery = useMemo(
    () =>
      debounce((text) => {
        setQuery(text);
      }, 250),
    []
  );

  useEffect(() => {
    return () => {
      debouncedSetQuery.cancel();
    };
  }, [debouncedSetQuery]);

  const handleChangeText = (text) => {
    setInputValue(text);
    debouncedSetQuery(text);
  };

  const handleClear = () => {
    setInputValue('');
    debouncedSetQuery.cancel();
    setQuery('');
    Keyboard.dismiss();
  };

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await Promise.all([dispatch(fetchPosts()), dispatch(fetchUsers())]);
    } catch (e) {

    } finally {
      setRefreshing(false);
    }
  }, [dispatch]);

  const filtered = useMemo(() => {
    if (!query) return posts;
    const q = query.toLowerCase();
    return posts.filter((p) => {
      const titleMatch = (p.title ?? '').toLowerCase().includes(q);
      const username = idToUser[p.userId]?.username ?? '';
      const userMatch = username.toLowerCase().includes(q);
      return titleMatch || userMatch;
    });
  }, [posts, query, idToUser]);

  if (postsState.status === 'loading' || usersState.status === 'loading') {
    return (
      <SafeAreaView style={styles.center}>
        <ActivityIndicator size="large" />
      </SafeAreaView>
    );
  }

  if (postsState.status === 'failed') {
    return (
      <SafeAreaView style={styles.center}>
        <Text>Error loading posts: {postsState.error}</Text>
      </SafeAreaView>
    );
  }

  const renderItem = ({ item }) => {
    const user = idToUser[item.userId];
    const initial = (user?.username || item.title || 'P')[0].toUpperCase();

    return (
      <TouchableOpacity
        activeOpacity={0.85}
        style={styles.postCard}
        onPress={() => navigation.navigate('Post', { postId: item.id, title: item.title, userId: item.userId,username: user?.username })}
      >
        <View style={styles.cardRow}>
          <View style={styles.avatarLarge}>
            <Text style={styles.avatarLargeText}>{initial}</Text>
          </View>

          <View style={styles.postContent}>
            <Text style={styles.postTitle} numberOfLines={2}>
              {item.title}
            </Text>

            <View style={styles.metaRow}>
              <TouchableOpacity
                onPress={(e) => {
                  e.stopPropagation?.(); 
                  navigation.navigate('User', { userId: item.userId, username: user?.username });
                }}
                activeOpacity={0.7}
              >
                <Text style={styles.username}>@{user?.username ?? 'unknown'}</Text>
              </TouchableOpacity>

              <Text style={styles.dot}>•</Text>
              <Text style={styles.smallText}>{user?.company?.name ?? 'No Company'}</Text>
            </View>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.searchContainer}>
        <TextInput
          value={inputValue}
          onChangeText={handleChangeText}
          placeholder="Search title or username..."
          placeholderTextColor={"#6b7280"}
          style={styles.input}
          returnKeyType="search"
          onSubmitEditing={() => {
            debouncedSetQuery.cancel();
            setQuery(inputValue);
            Keyboard.dismiss();
          }}
          clearButtonMode="never"
        />
        {inputValue.length > 0 ? (
          <TouchableOpacity onPress={handleClear} style={styles.clearButton} activeOpacity={0.7}>
            <Text style={styles.clearText}>✕</Text>
          </TouchableOpacity>
        ) : null}
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item) => `${item.id}`}
        renderItem={renderItem}
        contentContainerStyle={{ padding: 12, paddingBottom: 36 }}
        keyboardShouldPersistTaps="handled"
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        ListEmptyComponent={() =>
          filtered.length === 0 ? (
            <View style={styles.empty}>
              <Text style={styles.emptyTitle}>No posts found</Text>
              <Text style={styles.emptySub}>Try a different search term or refresh.</Text>
            </View>
          ) : null
        }
      />
    </SafeAreaView>
  );
}

const shadowStyle = Platform.select({
  ios: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
  },
  android: {
    elevation: 4,
  },
});

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#f6f7fb' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },

  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderColor: '#eef2f7',
  },
  input: {
    flex: 1,
    height: 44,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#e6e9ef',
    paddingHorizontal: 12,
    color:"#000000ff",
    fontSize: 16,
    backgroundColor: '#fff',
  },
  clearButton: {
    marginLeft: 8,
    padding: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  clearText: {
    fontSize: 16,
    color: '#666',
  },

  postCard: {
    marginVertical: 8,
    padding: 12,
    borderRadius: 12,
    backgroundColor: '#fff',
    ...shadowStyle,
  },
  cardRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatarLarge: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#eef6ff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarLargeText: {
    fontSize: 22,
    fontWeight: '700',
    color: '#0b84ff',
  },
  postContent: { flex: 1, marginLeft: 12 },
  postTitle: { fontSize: 16, fontWeight: '700', color: '#111827' },
  metaRow: { flexDirection: 'row', alignItems: 'center', marginTop: 6 },
  username: { color: '#0b84ff', fontWeight: '600' },
  dot: { marginHorizontal: 8, color: '#9ca3af' },
  smallText: { color: '#6b7280' },

  empty: { padding: 28, alignItems: 'center' },
  emptyTitle: { fontSize: 16, fontWeight: '700', marginBottom: 6 },
  emptySub: { color: '#6b7280' },
});