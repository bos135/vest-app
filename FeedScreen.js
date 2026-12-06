import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, TextInput, Modal, StyleSheet } from 'react-native';

export default function FeedScreen({
  theme, feedMode, setFeedMode, posts, reels,
  onTogglePostLike, onToggleReelLike, onShareToChat
}) {
  const [commentsMap, setCommentsMap] = useState({
    '1': [{ id: 'c1', author: '@anna_ton', text: 'Крутой старт Vest!' }],
    r1: [{ id: 'c2', author: '@alex_design', text: 'Отличный интерфейс!' }],
  });
  const [commentItemId, setCommentItemId] = useState(null);
  const [commentText, setCommentText] = useState('');
  const [shareItem, setShareItem] = useState(null);

  const sendComment = () => {
    if (!commentText.trim() || !commentItemId) return;
    const prev = commentsMap[commentItemId] || [];
    setCommentsMap({
      ...commentsMap,
      [commentItemId]: [...prev, { id: Date.now().toString(), author: '@vest_creator', text: commentText }],
    });
    setCommentText('');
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
                  <Text style={{ color: '#FFF', fontWeight: '800', fontSize: 17 }}>{r.author}</Text>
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
                <Text style={{ color: theme.text, fontWeight: '700' }}>@{p.author} • {p.type}</Text>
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

      {/* Окно комментариев */}
      <Modal visible={commentItemId !== null} transparent animationType="slide">
        <View style={styles.modalBg}>
          <View style={[styles.sheet, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            <View style={styles.rowBetween}>
              <Text style={{ color: theme.text, fontWeight: '800', fontSize: 17 }}>Комментарии ({activeComments.length})</Text>
              <TouchableOpacity onPress={() => setCommentItemId(null)}>
                <Text style={{ color: theme.primary, fontWeight: '700' }}>Закрыть</Text>
              </TouchableOpacity>
            </View>
            <ScrollView style={{ maxHeight: 220, marginVertical: 10 }}>
              {activeComments.length === 0 ? (
                <Text style={{ color: theme.textSec }}>Пока нет комментариев</Text>
              ) : (
                activeComments.map((c) => (
                  <View key={c.id} style={[styles.cItem, { backgroundColor: theme.card }]}>
                    <Text style={{ color: theme.primary, fontWeight: '700', fontSize: 12 }}>{c.author}</Text>
                    <Text style={{ color: theme.text }}>{c.text}</Text>
                  </View>
                ))
              )}
            </ScrollView>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <TextInput
                value={commentText}
                onChangeText={setCommentText}
                placeholder="Ваш комментарий..."
                placeholderTextColor={theme.textSec}
                style={[styles.input, { flex: 1, backgroundColor: theme.card, color: theme.text, borderColor: theme.border }]}
              />
              <TouchableOpacity style={[styles.sendBtn, { backgroundColor: theme.primary }]} onPress={sendComment}>
                <Text style={{ color: '#FFF', fontWeight: '700' }}>OK</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Окно отправки поста/рилса в чат */}
      <Modal visible={shareItem !== null} transparent animationType="fade">
        <View style={styles.modalBg}>
          <View style={[styles.sheet, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            <Text style={{ color: theme.text, fontWeight: '800', fontSize: 17, marginBottom: 10 }}>Отправить в чат:</Text>
            {[
              { id: 'c1', name: 'Избранное' },
              { id: 'c2', name: 'VIP Клуб Vest' },
            ].map((chat) => (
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
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, paddingHorizontal: 16 },
  topHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 12 },
  brand: { fontSize: 24, fontWeight: '900' },
  pill: { paddingHorizontal: 14, paddingVertical: 7, borderRadius: 16 },
  card: { padding: 16, borderRadius: 16, borderWidth: 1, marginBottom: 12 },
  media: { height: 150, borderRadius: 12, justifyContent: 'center', alignItems: 'center', marginVertical: 10 },
  reel: { height: 240, borderRadius: 18, padding: 18, justifyContent: 'space-between', marginBottom: 14 },
  actionsRow: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  postBtn: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 12 },
  reelBtn: { backgroundColor: 'rgba(0,0,0,0.45)', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 12 },
  reelBtnText: { color: '#FFF', fontWeight: '700', fontSize: 13 },
  modalBg: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'center', padding: 20 },
  sheet: { padding: 20, borderRadius: 20, borderWidth: 1 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cItem: { padding: 12, borderRadius: 12, marginBottom: 8 },
  input: { borderWidth: 1, borderRadius: 12, padding: 11 },
  sendBtn: { paddingHorizontal: 16, borderRadius: 12, justifyContent: 'center' },
});
            
