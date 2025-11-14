// src/screens/PostScreen.js
import React, { useEffect, useCallback, useState, useMemo } from 'react';
import {
  View,
  SafeAreaView,
  FlatList,
  Linking,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  ActivityIndicator,
  Platform,
  Modal,
  Pressable,
  LayoutAnimation,
  UIManager,
} from 'react-native';
import { useSelector, useDispatch } from 'react-redux';
import { fetchCommentsByPost } from '../store/commentsSlice';
import { fetchUsers } from '../store/usersSlice';
import { SafeAreaView as SafeArea } from 'react-native-safe-area-context';



export default function PostScreen({ route, navigation }) {
  const { postId, title: fallbackTitle, userId } = route.params;
  const dispatch = useDispatch();

  useEffect(() => {
    if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
      UIManager.setLayoutAnimationEnabledExperimental(true);
    }
  }, []);

  const posts = useSelector((s) => s.posts.items);
  const post = posts.find((p) => p.id === postId) || {};

  const users = useSelector((s) => s.users.items);
  const user = users.find((u) => u.id === userId);

  const comments = useSelector((s) => s.comments.byPost[postId] || []);
  const commentsStatus = useSelector((s) => s.comments.statusByPost[postId] || 'idle');

  const [refreshing, setRefreshing] = useState(false);
  const [authorModalVisible, setAuthorModalVisible] = useState(false);
  const [showComments, setShowComments] = useState(true);

  useEffect(() => {
    if (!user) dispatch(fetchUsers());
    if (commentsStatus === 'idle') dispatch(fetchCommentsByPost(postId));
  }, [dispatch, postId, user, commentsStatus]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await dispatch(fetchCommentsByPost(postId));
    } catch (err) {
    } finally {
      setRefreshing(false);
    }
  }, [dispatch, postId]);

  const openUser = useCallback(() => {
    if (user?.id) navigation.navigate('User', { userId: user.id, username: user.username });
  }, [navigation, user]);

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

  const toggleComments = useCallback(() => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setShowComments((prev) => !prev);
  }, []);

  const renderComment = ({ item }) => {
    const initial = (item.email && item.email[0]) ? item.email[0].toUpperCase() : 'C';
    return (
      <View style={styles.commentCard}>
        <View style={styles.commentHeader}>
          <View style={styles.avatarSmall}>
            <Text style={styles.avatarText}>{initial}</Text>
          </View>

          <View style={styles.commentMeta}>
            <Text style={styles.commentSubject} numberOfLines={1}>{item.name}</Text>
            <Text style={styles.commentEmail} numberOfLines={1}>{item.email}</Text>
          </View>

          <TouchableOpacity
            style={styles.emailBtn}
            onPress={() => openEmail(item.email, `Re: ${item.name}`)}
            accessibilityRole="button"
            accessibilityLabel={`Email ${item.email}`}
          >
            <Text style={styles.emailBtnText}>✉️</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.commentBody}>{item.body}</Text>
      </View>
    );
  };

  const keyExtractor = (c) => `${c.id}`;

  const headerAvatarInitial = useMemo(() => {
    if (user?.username) return user.username[0].toUpperCase();
    if (post?.title) return post.title[0].toUpperCase();
    if (fallbackTitle) return fallbackTitle[0].toUpperCase();
    return 'P';
  }, [user, post, fallbackTitle]);

  return (
    <SafeAreaView style={styles.screen}>
      <FlatList
        data={comments}
        keyExtractor={keyExtractor}
        ListHeaderComponent={
          <>
            <View style={styles.postCard}>
              <View style={styles.postTopRow}>
                <View style={styles.avatarLarge}>
                  <Text style={styles.avatarLargeText}>{headerAvatarInitial}</Text>
                </View>

                <View style={styles.postMeta}>
                  <Text style={styles.postTitle} numberOfLines={2}>{post.title ?? fallbackTitle ?? 'Untitled post'}</Text>

                  <View style={styles.metaRow}>
                    <TouchableOpacity onPress={openUser} activeOpacity={0.7}>
                      <Text style={styles.username}>@{user?.username ?? 'unknown'}</Text>
                    </TouchableOpacity>

                    {/* {user?.website ? (
                      <TouchableOpacity onPress={() => openWebsite(user.website)} activeOpacity={0.7}>
                        <Text style={styles.website}>Visit</Text>
                      </TouchableOpacity>
                    ) : null} */}
                  </View>
                </View>
              </View>

              <View style={styles.separator} />

              <Text style={styles.postBody}>{post.body ?? 'No content available for this post.'}</Text>

              <View style={styles.postActionsRow}>
                {/* Touchable badge toggles comments with animation */}
                <TouchableOpacity
                  onPress={toggleComments}
                  activeOpacity={0.8}
                  style={styles.actionBadge}
                >
                  <Text style={styles.actionText}>
                    💬 {comments.length} • {showComments ? 'Hide' : 'Show'}
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={() => setAuthorModalVisible(true)}
                  style={styles.contactBtn}
                  activeOpacity={0.8}
                >
                  <Text style={styles.contactBtnText}>Contact Author</Text>
                </TouchableOpacity>
              </View>
            </View>

            <View style={styles.commentsHeaderRow}>
                {showComments &&(
              <Text style={styles.commentsHeader}>Comments</Text>
                )}
              {commentsStatus === 'loading' && <ActivityIndicator style={{ marginLeft: 8 }} />}
            </View>
          </>
        }
        renderItem={showComments ? renderComment : () => null}
        ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
        contentContainerStyle={{ padding: 12, paddingBottom: 36 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        ListEmptyComponent={() => {
          if (!showComments) return null; 
          if (commentsStatus === 'loading') {
            return null;
          }
          return (
            <View style={styles.empty}>
              <Text style={styles.emptyText}>No comments yet. Be the first to comment!</Text>
            </View>
          );
        }}
      />

      {/* ---------- AUTHOR DETAILS MODAL ---------- */}
      <Modal
  visible={authorModalVisible}
  transparent
  animationType="slide"
  onRequestClose={() => setAuthorModalVisible(false)}
>

  <View style={styles.modalOverlay}>
    <View style={styles.modalCardQuick}>
    <SafeArea style={styles.modalCardSafeArea}>
      <View style={styles.modalCardInner}>
        <View style={styles.modalHeader}>
          <View style={styles.modalAvatar}>
            <Text style={styles.modalAvatarText}>
              {(user?.username || 'A')[0].toUpperCase()}
            </Text>
          </View>
          <View style={{ flex: 1, marginLeft: 12 }}>
            <Text style={styles.modalUsername}>@{user?.username ?? 'unknown'}</Text>
            <Text style={[styles.modalName,{ color: '#000' }]}>{user?.name ?? 'Unknown Author'}</Text>
          </View>
        </View>

        <View style={styles.modalBody}>
          <Text style={styles.modalLabel}>Email</Text>
          <TouchableOpacity onPress={() => openEmail(user?.email, `Question about: ${post.title ?? ''}`)} activeOpacity={0.7}>
            <Text style={styles.modalValue}>{user?.email ?? '-'}</Text>
          </TouchableOpacity>

          <Text style={[styles.modalLabel, { marginTop: 10 }]}>Website</Text>
          <TouchableOpacity onPress={() => openWebsite(user?.website)} activeOpacity={0.7}>
            <Text style={styles.modalValue}>{user?.website ?? '-'}</Text>
          </TouchableOpacity>

          <Text style={[styles.modalLabel, { marginTop: 10 }]}>Company</Text>
          <Text style={styles.modalValue}>{user?.company?.name ?? '-'}</Text>
          {user?.company?.catchPhrase ? <Text style={styles.modalSmall}>{user.company.catchPhrase}</Text> : null}
          {user?.company?.bs ? <Text style={styles.modalSmall}>{user.company.bs}</Text> : null}
        </View>

        <View style={styles.modalActions}>
          <TouchableOpacity
            onPress={() => openEmail(user?.email, `Question about: ${post.title ?? ''}`)}
            style={[styles.modalActionBtn, styles.modalPrimaryBtn]}
            activeOpacity={0.8}
          >
            <Text style={[styles.modalActionText, { color: '#fff' }]}>Email Author</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => openWebsite(user?.website)}
            style={[styles.modalActionBtn, styles.modalSecondaryBtn]}
            activeOpacity={0.8}
          >
            <Text style={[styles.modalActionText ,{ color: '#000' }]}>Open Website</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.modalCloseRow}>
          <Pressable onPress={() => setAuthorModalVisible(false)} style={({ pressed }) => [styles.modalCloseBtn, pressed && styles.pressed]}>
            <Text style={[styles.modalCloseText,{color:"red"}]}>Close</Text>
          </Pressable>
        </View>
      </View>
    </SafeArea>
    </View>
  </View>
</Modal>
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
  screen: {
    flex: 1,
    backgroundColor: '#f6f7fb',
  },

  // POST CARD
  postCard: {
    marginVertical: 8,
    marginHorizontal: 4,
    padding: 14,
    borderRadius: 12,
    backgroundColor: '#fff',
    ...shadowStyle,
  },
  postTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatarLarge: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: '#eef6ff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarLargeText: {
    fontSize: 28,
    fontWeight: '700',
    color: '#0b84ff',
  },
  postMeta: {
    flex: 1,
    marginLeft: 12,
  },
  postTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 6,
  },
  username: {
    color: '#0b84ff',
    marginRight: 12,
    fontWeight: '600',
  },
  website: {
    color: '#6b7280',
    textDecorationLine: 'underline',
  },
  separator: {
    height: 1,
    backgroundColor: '#eef2f7',
    marginVertical: 12,
    borderRadius: 1,
  },
  postBody: {
    color: '#374151',
    lineHeight: 20,
  },
  postActionsRow: {
    marginTop: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  actionBadge: {
    backgroundColor: '#f0f9ff',
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 20,
  },
  actionText: {
    color: '#0b84ff',
    fontWeight: '700',
  },
  contactBtn: {
    backgroundColor: '#0b84ff',
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 8,
  },
  contactBtnText: {
    color: '#fff',
    fontWeight: '700',
  },

  // COMMENTS
  commentsHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12,
    marginBottom: 6,
    marginLeft: 4,
  },
  commentsHeader: {
    fontSize: 16,
    fontWeight: '700',
    color: '#111827',
  },
  commentCard: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 12,
    ...shadowStyle,
  },
  commentHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatarSmall: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#f3f4f6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#111827',
  },
  commentMeta: {
    flex: 1,
    marginLeft: 12,
  },
  commentSubject: {
    fontWeight: '700',
    color: '#111827',
  },
  commentEmail: {
    color: '#6b7280',
    fontSize: 13,
    marginTop: 2,
  },
  emailBtn: {
    padding: 6,
    marginLeft: 8,
    borderRadius: 8,
  },
  emailBtnText: {
    fontSize: 18,
  },
  commentBody: {
    marginTop: 10,
    lineHeight: 19,
    color: '#374151',
  },

  // Misc
  pressed: {
    opacity: 0.6,
  },
  empty: {
    padding: 20,
    alignItems: 'center',
  },
  emptyText: {
    color: '#6b7280',
  },

  // MODAL
 modalOverlay: {
  flex: 1,
  backgroundColor: 'rgba(12,14,20,0.45)',
  justifyContent: 'flex-end',
},
modalCardQuick: {
  backgroundColor: '#fff',
  borderTopLeftRadius: 16,
  borderTopRightRadius: 16,
  paddingTop: 16,
  paddingHorizontal: 16,
  paddingBottom: Platform.OS === 'ios' ? 34 : 16, 
  maxHeight: '80%',
  marginTop: 'auto',
  marginBottom: 0,
  ...shadowStyle,
},
  modalCard: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    padding: 16,
    maxHeight: '80%',
    ...shadowStyle,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  modalAvatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#eef6ff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalAvatarText: {
    fontSize: 26,
    fontWeight: '800',
    color: '#0b84ff',
  },
  modalUsername: {
    color: '#0b84ff',
    fontWeight: '700',
  },
  modalName: {
    fontWeight: '700',
    fontSize: 16,
    marginTop: 2,
  },
  modalBody: {
    marginTop: 12,
  },
  modalLabel: {
    color: '#6b7280',
    fontSize: 13,
  },
  modalValue: {
    fontSize: 15,
    color: '#111827',
    marginTop: 4,
  },
  modalSmall: {
    fontSize: 13,
    color: '#6b7280',
    marginTop: 4,
  },
  modalActions: {
    flexDirection: 'row',
    marginTop: 16,
    justifyContent: 'space-between',
  },
  modalActionBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: 'center',
    marginHorizontal: 6,
  },
  modalPrimaryBtn: {
    backgroundColor: '#0b84ff',
  },
  modalSecondaryBtn: {
    borderWidth: 1,
    borderColor: '#d1d5db',
  },
  modalActionText: {
    fontWeight: '700',
  },
  modalCloseRow: {
    marginTop: 14,
    alignItems: 'center',
  },
  modalCloseBtn: {
    paddingVertical: 10,
    paddingHorizontal: 28,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  modalCloseText: {
    fontWeight: '700',
    color: '#111827',
  },
  modalCardSafeArea: {
  backgroundColor: 'transparent', 
},
modalCardInner: {
  backgroundColor: '#fff',
  borderTopLeftRadius: 16,
  borderTopRightRadius: 16,
  padding: 16,
  maxHeight: '100%',
  marginTop: 'auto', 
  ...shadowStyle,
},

});