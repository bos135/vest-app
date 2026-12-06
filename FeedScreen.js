import React, { useState } from 'react';
import {
  View, Text, TouchableOpacity, ScrollView, TextInput, Modal,
  KeyboardAvoidingView, Platform, StyleSheet
} from 'react-native';
import UserProfileModal from './UserProfileModal';

export default function FeedScreen({
  theme, feedMode, setFeedMode, posts, reels,
  onTogglePostLike, onToggleReelLike, onShareToChat
}) {
  const [commentsMap, setCommentsMap] = useState({
    '1': [
      { id: 'c1', author: 'anna_ton', text: 'Очень стильный дизайн, лучше чем в инсте!', time: '5 мин', likes: 4, liked: true },
      { id: 'c2', author: 'alex_design', text: 'Плавающая панель снизу просто топ 🔥', time: '2 мин', likes: 1, liked: false },
    ],
    r1: [
      { id: 'c3', author: 'maria_style', text: 'Жду когда можно будет залить свои рилсы 😍', time: '12 мин', likes: 7, liked: false },
    ],
  });
  const [commentItemId, setCommentItemId] = useState(null);
  const [commentText, setCommentText] = useState('');
  const [shareItem, setShareItem] = useState(null);
  const [viewingUser, setViewingUser] = useState(null);

  const sendComment = () => {
    if (!commentText.trim() || !commentItemId) return;
    const prev = commentsMap[commentItemId] || [];
    const newComment = {
      id: Date.now().toString(),
      author: 'vest_creator',
      text: commentText.trim(),
      time: 'только что',
      likes: 0,
      liked: false,
    };
    setCommentsMap({ ...commentsMap, [commentItemId]: [...prev, newComment] });
    setCommentText('');
  };

  const toggleCommentLike = (commentId) => {
    if (!commentItemId) return;
    const list = commentsMap[commentItemId] || [];
    const updated = list.map((c) =>
      c.id === commentId ? { ...c, liked: !c.liked, likes: c.liked ? c.likes - 1 : c.likes + 1 } : c
    );
    setCommentsMap({ ...commentsMap, [commentItemId]: updated });
  };

  const activeComments = commentItemId ? commentsMap[commentItemId] || [] : [];

  return (
    <View style={{ flex: 1, backgroundColor: theme.bg }}>
      <View style={styles.topHeader}>
        <Text style={[styles.brand, { color: theme.text }]}>Vest</Text>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <TouchableOpacity onPress={() => setFeedMode('posts')} style={[styles.pill, { backgroundColor: feedMode === 'posts' ? theme.primary : theme.card }]}>
            <Text style={{ color: feedMode === 'posts' ? '#FFF' : theme.text, fontWeight: '700', fontSize: 13 }}>Посты</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => setFeedMode('reels')} style={[styles.pill, { backgroundColor: feedMode === 'reels' ? theme.primary : theme.card }]}>
            <Text style={{ color: feedMode === 'reels' ? '#FFF' : theme.text, fontWeight: '700', fontSize: 13 }}>Рилсы</Text>
          </TouchableOpacity>
        </View>
      </View>

      {feedMode === 'reels' ? (
        <ScrollView style={styles.screen} contentContainerStyle={{ paddingBottom: 110 }}>
          {reels.map((r) => {
            const count = (commentsMap[r.id] || []).length;
            return (
              <View key={r.id} style={[styles.reel, { backgroundColor: r.bg }]}>
                <View>
                  <TouchableOpacity onPress={() => setViewingUser(r.author)}>
                    <Text style={{ color: '#FFF', fontWeight: '800', fontSize: 17 }}>{r.author} ›</Text>
                  </TouchableOpacity>
                  <Text style={{ color: '#FFF', marginVertical: 6, fontSize: 15 }}>{r.title}</Text>
                  <Text style={{ color: '#CBD5E1', fontSize: 12 }}>Просмотров: {r.views}</Text>
                </View>

                <View style={styles.actionsRow}>
                  <TouchableOpacity style={styles.reelBtn} onPress={() => onToggleReelLike(r.id)}>
                    <Text style={styles.reelBtnText}>{r.liked ? '❤️' : '🤍'} {r.likes}</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.reelBtn} onPress={() => setCommentItemId(r.id)}>
                    <Text style={styles.reelBtnText}>💬 {count}</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.reelBtn} onPress={() => setShareItem({ title: r.title, type: 'Рилс' })}>
                    <Text style={styles.reelBtnText}>➤ Отправить</Text>
                  </TouchableOpacity>
                </View>
              </View>
            );
          })}
        </ScrollView>
      ) : (
        <ScrollView style={styles.screen} contentContainerStyle={{ paddingBottom: 110 }}>
          {posts.map((p) => {
            const count = (commentsMap[p.id] || []).length;
            return (
              <View key={p.id} style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
                <TouchableOpacity onPress={() => setViewingUser(p.author)} style={styles.authorHeader}>
                  <View style={[styles.miniAvatar, { backgroundColor: p.color }]}>
                    <Text style={{ color: '#FFF', fontWeight: '800', fontSize: 12 }}>{p.author[0].toUpperCase()}</Text>
                  </View>
                  <Text style={{ color: theme.text, fontWeight: '800' }}>@{p.author}</Text>
                  <Text style={{ color: theme.textSec, fontSize: 12 }}> • {p.type}</Text>
                </TouchableOpacity>

                <View style={[styles.media, { backgroundColor: p.color }]}>
                  <Text style={{ color: '#FFF', fontWeight: '800', fontSize: 16 }}>[{p.type}]</Text>
                </View>
                <Text style={{ color: theme.text, marginBottom: 12, fontSize: 15 }}>{p.caption}</Text>

                <View style={styles.actionsRow}>
                  <TouchableOpacity style={[styles.postBtn, { backgroundColor: theme.card }]} onPress={() => onTogglePostLike(p.id)}>
                    <Text style={{ color: p.liked ? '#EF4444' : theme.text, fontWeight: '700' }}>{p.liked ? '❤️' : '🤍'} {p.likes}</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={[styles.postBtn, { backgroundColor: theme.card }]} onPress={() => setCommentItemId(p.id)}>
                    <Text style={{ color: theme.text, fontWeight: '700' }}>💬 {count}</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={[styles.postBtn, { backgroundColor: theme.card }]} onPress={() => setShareItem({ title: p.caption, type: p.type })}>
                    <Text style={{ color: theme.primary, fontWeight: '700' }}>➤ Отправить</Text>
                  </TouchableOpacity>
                </View>
              </View>
            );
          })}
        </ScrollView>
      )}

      {/* ШТОРКА КОММЕНТАРИЕВ КАК В INSTAGRAM */}
      <Modal visible={commentItemId !== null} transparent animationType="slide" onRequestClose={() => setCommentItemId(null)}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.sheetOverlay}>
          <TouchableOpacity style={{ flex: 1 }} activeOpacity={1} onPress={() => setCommentItemId(null)} />
          <View style={[styles.igSheet, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            <View style={styles.dragHandleWrap}>
              <View style={[styles.dragHandle, { backgroundColor: theme.textSec }]} />
            </View>
            <View style={[styles.igHeader, { borderBottomColor: theme.border }]}>
              <View style={{ width: 50 }} />
              <Text style={{ color: theme.text, fontWeight: '800', fontSize: 16 }}>Комментарии</Text>
              <TouchableOpacity onPress={() => setCommentItemId(null)} style={{ width: 50, alignItems: 'flex-end' }}>
                <Text style={{ color: theme.primary, fontWeight: '700', fontSize: 14 }}>Готово</Text>
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.igList} contentContainerStyle={{ paddingVertical: 12 }}>
              {activeComments.map((c) => (
                <View key={c.id} style={styles.igCommentRow}>
                  <TouchableOpacity
                    onPress={() => {
                      setCommentItemId(null);
                      setViewingUser(c.author);
                    }}
                    style={[styles.igAvatar, { backgroundColor: theme.primary }]}
                  >
                    <Text style={{ color: '#FFF', fontWeight: '800', fontSize: 14 }}>{c.author[0].toUpperCase()}</Text>
                  </TouchableOpacity>
                  <View style={{ flex: 1 }}>
                    <TouchableOpacity
                      onPress={() => {
                        setCommentItemId(null);
                        setViewingUser(c.author);
                      }}
                    >
                      <Text style={{ color: theme.text, fontWeight: '700', fontSize: 13 }}>
                        {c.author} <Text style={{ color: theme.textSec, fontWeight: '400', fontSize: 11 }}>{c.time}</Text>
                      </Text>
                    </TouchableOpacity>
                    <Text style={{ color: theme.text, fontSize: 14, marginTop: 3 }}>{c.text}</Text>
                    <TouchableOpacity onPress={() => setCommentText(`@${c.author} `)} style={{ marginTop: 5 }}>
                      <Text style={{ color: theme.textSec, fontSize: 12, fontWeight: '700' }}>Ответить</Text>
                    </TouchableOpacity>
                  </View>
                  <TouchableOpacity onPress={() => toggleCommentLike(c.id)} style={{ alignItems: 'center', paddingLeft: 8 }}>
                    <Text style={{ fontSize: 14 }}>{c.liked ? '❤️' : '🤍'}</Text>
                    {c.likes > 0 ? <Text style={{ color: theme.textSec, fontSize: 11 }}>{c.likes}</Text> : null}
                  </TouchableOpacity>
                </View>
              ))}
            </ScrollView>

                        <View style={[styles.emojiBar, { borderTopColor: theme.border }]}>
              {['❤️', '🔥', '👏', '😂', '😍', '💎', '🚀'].map((em) => (
                <TouchableOpacity key={em} onPress={() => setCommentText(commentText + em)}>
                  <Text style={{ fontSize: 22 }}>{em}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <View style={[styles.igInputBar, { borderTopColor: theme.border }]}>
              <View style={[styles.igAvatarSmall, { backgroundColor: theme.accent }]}>
                <Text style={{ color: '#FFF', fontWeight: '800', fontSize: 13 }}>V</Text>
              </View>
              <TextInput
                value={commentText}
                onChangeText={setCommentText}
                placeholder="Добавьте комментарий..."
                placeholderTextColor={theme.textSec}
                style={[styles.igInput, { backgroundColor: theme.card, color: theme.text, borderColor: theme.border }]}
              />
              {commentText.trim().length > 0 ? (
                <TouchableOpacity style={[styles.igSendBtn, { backgroundColor: theme.primary }]} onPress={sendComment}>
                  <Text style={{ color: '#FFF', fontWeight: '900', fontSize: 16 }}>↑</Text>
                </TouchableOpacity>
              ) : null}
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      <Modal visible={shareItem !== null} transparent animationType="fade">
        <View style={styles.modalBg}>
          <View style={[styles.shareCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            <Text style={{ color: theme.text, fontWeight: '800', fontSize: 17, marginBottom: 10 }}>Отправить в чат:</Text>
            {[{ id: 'c1', name: 'Избранное' }, { id: 'c2', name: 'VIP Клуб Vest' }].map((chat) => (
              <TouchableOpacity
                key={chat.id}
                style={[styles.cItem, { backgroundColor: theme.card }]}
                onPress={() => {
                  onShareToChat(chat.id, shareItem);
                  setShareItem(null);
                }}
              >
                <Text style={{ color: theme.text, fontWeight: '700' }}>➤ {chat.name}</Text>
              </TouchableOpacity>
            ))}
            <TouchableOpacity style={{ marginTop: 8, alignItems: 'center' }} onPress={() => setShareItem(null)}>
              <Text style={{ color: theme.textSec }}>Отмена</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <UserProfileModal
        username={viewingUser}
        theme={theme}
        posts={posts}
        onClose={() => setViewingUser(null)}
        onMessageUser={(handle) => onShareToChat('c1', { type: 'Диалог', title: `Чат с ${handle}` })}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, paddingHorizontal: 16 },
  topHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 12 },
  brand: { fontSize: 24, fontWeight: '900' },
  pill: { paddingHorizontal: 14, paddingVertical: 7, borderRadius: 16 },
  card: { padding: 16, borderRadius: 16, borderWidth: 1, marginBottom: 12 },
  authorHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  miniAvatar: { width: 28, height: 28, borderRadius: 14, justifyContent: 'center', alignItems: 'center', marginRight: 8 },
  media: { height: 150, borderRadius: 12, justifyContent: 'center', alignItems: 'center', marginVertical: 6 },
  reel: { height: 240, borderRadius: 18, padding: 18, justifyContent: 'space-between', marginBottom: 14 },
  actionsRow: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  postBtn: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 12 },
  reelBtn: { backgroundColor: 'rgba(0,0,0,0.45)', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 12 },
  reelBtnText: { color: '#FFF', fontWeight: '700', fontSize: 13 },
  sheetOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.55)', justifyContent: 'flex-end' },
  igSheet: { height: '76%', borderTopLeftRadius: 24, borderTopRightRadius: 24, borderTopWidth: 1 },
  dragHandleWrap: { alignItems: 'center', paddingTop: 10, paddingBottom: 4 },
  dragHandle: { width: 40, height: 4, borderRadius: 2, opacity: 0.4 },
  igHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, paddingBottom: 12, borderBottomWidth: 1 },
  igList: { flex: 1, paddingHorizontal: 16 },
  igCommentRow: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 18 },
  igAvatar: { width: 36, height: 36, borderRadius: 18, justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  igAvatarSmall: { width: 32, height: 32, borderRadius: 16, justifyContent: 'center', alignItems: 'center', marginRight: 10 },
  emojiBar: { flexDirection: 'row', justifyContent: 'space-around', paddingVertical: 8, borderTopWidth: 1 },
  igInputBar: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, paddingVertical: 10, borderTopWidth: 1 },
  igInput: { flex: 1, borderWidth: 1, borderRadius: 20, paddingHorizontal: 14, paddingVertical: 8, fontSize: 14 },
  igSendBtn: { width: 34, height: 34, borderRadius: 17, justifyContent: 'center', alignItems: 'center', marginLeft: 8 },
  modalBg: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'center', padding: 20 },
  shareCard: { padding: 20, borderRadius: 20, borderWidth: 1 },
  cItem: { padding: 12, borderRadius: 12, marginBottom: 8 },
});
