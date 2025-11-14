// src/components/PostCard.js
import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';

export default function PostCard({ post, username, onPressPost, onPressUser }) {
  return (
    <TouchableOpacity style={styles.card} onPress={onPressPost}>
      <View>
        <Text style={styles.title} numberOfLines={2}>{post.title}</Text>
        <TouchableOpacity onPress={onPressUser}>
          <Text style={styles.user}>@{username}</Text>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: 14,
    marginVertical: 6,
    marginHorizontal: 12,
    borderRadius: 8,
    backgroundColor: '#fff',
    elevation: 1
  },
  title: { fontSize: 16, fontWeight: '600', marginBottom: 6 },
  user: { color: '#0b84ff' }
});