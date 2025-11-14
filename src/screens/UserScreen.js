// src/screens/UserScreen.js
import React, { useEffect, useCallback } from 'react';
import {
  View,
  Text,
  SafeAreaView,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
  Linking,
  Platform,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { fetchUsers } from '../store/usersSlice';

export default function UserScreen({ route, navigation }) {
  const { userId } = route.params;
  const dispatch = useDispatch();

  const usersState = useSelector((s) => s.users);
  const users = usersState.items;

  useEffect(() => {
    if (usersState.status === 'idle') dispatch(fetchUsers());
  }, [dispatch, usersState.status]);

  if (usersState.status === 'loading') {
    return (
      <SafeAreaView style={styles.center}>
        <ActivityIndicator />
      </SafeAreaView>
    );
  }

  const user = users.find((u) => u.id === userId);
  if (!user) {
    return (
      <SafeAreaView style={styles.center}>
        <Text>User not found</Text>
      </SafeAreaView>
    );
  }

  const openEmail = useCallback((email, subject) => {
    if (!email) return;
    const mailto = `mailto:${email}${subject ? `?subject=${encodeURIComponent(subject)}` : ''}`;
    Linking.openURL(mailto).catch(() => {});
  }, []);

  const openWebsite = useCallback((website) => {
    if (!website) return;
    const url = website.startsWith('http') ? website : `http://${website}`;
    Linking.openURL(url).catch(() => {});
  }, []);

  const avatarInitial = (user.username || user.name || 'U')[0].toUpperCase();

  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.card}>
        <View style={styles.headerRow}>
          <View style={styles.avatarLarge}>
            <Text style={styles.avatarLargeText}>{avatarInitial}</Text>
          </View>

          <View style={styles.meta}>
            <Text style={styles.username}>@{user.username}</Text>
            <Text style={styles.name}>{user.name}</Text>

            <View style={styles.metaRow}>
              <TouchableOpacity onPress={() => openEmail(user.email, `Hello ${user.name}`)} activeOpacity={0.7}>
                <Text style={styles.link}>{user.email}</Text>
              </TouchableOpacity>

              {user.website ? (
                <TouchableOpacity onPress={() => openWebsite(user.website)} activeOpacity={0.7}>
                  <Text style={[styles.link, { marginLeft: 12 }]}>Visit</Text>
                </TouchableOpacity>
              ) : null}
            </View>
          </View>
        </View>

        <View style={styles.separator} />

        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Company</Text>
          <Text style={styles.sectionValue}>{user.company?.name ?? '-'}</Text>
          {user.company?.catchPhrase ? <Text style={styles.sectionSmall}>{user.company.catchPhrase}</Text> : null}
          {user.company?.bs ? <Text style={styles.sectionSmall}>{user.company.bs}</Text> : null}
        </View>

        <View style={styles.actionsRow}>
          <TouchableOpacity
            onPress={() => openEmail(user.email, `Question from app`)}
            style={[styles.actionBtn, styles.primaryBtn]}
            activeOpacity={0.85}
          >
            <Text style={[styles.actionText, { color: '#fff' }]}>Email</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => openWebsite(user.website)}
            style={[styles.actionBtn, styles.outlineBtn]}
            activeOpacity={0.85}
          >
            <Text style={styles.actionText}>Website</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={[styles.actionBtn, styles.outlineBtn]}
            activeOpacity={0.85}
          >
            <Text style={[styles.actionText,{color:"red"}]}>Close</Text>
          </TouchableOpacity>
        </View>
      </View>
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
  screen: { flex: 1, backgroundColor: '#f6f7fb', padding: 12 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },

  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    ...shadowStyle,
  },

  headerRow: { flexDirection: 'row', alignItems: 'center' },
  avatarLarge: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#eef6ff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarLargeText: { fontSize: 30, fontWeight: '800', color: '#0b84ff' },

  meta: { flex: 1, marginLeft: 14 },
  username: { color: '#0b84ff', fontWeight: '700', marginBottom: 4 },
  name: { fontSize: 18, fontWeight: '800', color: '#111827' },
  metaRow: { flexDirection: 'row', alignItems: 'center', marginTop: 8 },

  link: { color: '#0b84ff', textDecorationLine: 'underline' },

  separator: {
    height: 1,
    backgroundColor: '#eef2f7',
    marginVertical: 14,
    borderRadius: 1,
  },

  section: { marginBottom: 8 },
  sectionLabel: { color: '#6b7280', fontSize: 13 },
  sectionValue: { fontSize: 15, color: '#111827', marginTop: 6, fontWeight: '700' },
  sectionSmall: { marginTop: 6, color: '#6b7280' },

  actionsRow: {
    marginTop: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  actionBtn: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 10,
    alignItems: 'center',
    marginHorizontal: 4,
  },
  primaryBtn: { backgroundColor: '#0b84ff' },
  outlineBtn: { borderWidth: 1, borderColor: '#d1d5db' },
  ghostBtn: { backgroundColor: '#fff' },

  actionText: { fontWeight: '700', color: '#111827' },
});