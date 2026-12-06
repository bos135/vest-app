import React, { useState } from 'react';
import {
  View, Text, TouchableOpacity, ScrollView, TextInput, Modal,
  KeyboardAvoidingView, Platform, StyleSheet
} from 'react-native';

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

      {/* ШТОРКА КОММЕНТАРИЕВ КАК В INSTAGRAM */}
      <Modal visible={commentItemId !== null} transparent animationType="slide" onRequestClose={() => setCommentItemId(null)}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.sheetOverlay}>
          <TouchableOpacity style={{ flex: 1 }} activeOpacity={1} onPress={() => setCommentItemId(null)} />

          <View style={[styles.igSheet, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            {/* Полоска-ручка сверху как в Instagram */}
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
              {activeComments.length === 0 ? (
                <View style={{ alignItems: 'center', marginTop: 40 }}>
                  <Text style={{ color: theme.text, fontWeight: '800', fontSize: 17 }}>Комментариев пока нет</Text>
                  <Text style={{ color: theme.textSec, fontSize: 13, marginTop: 4 }}>Начните обсуждение первым.</Text>
                </View>
              ) : (
                activeComments.map((c) => (
                  <View key={c.id} style={styles.igCommentRow}>
                    <View style={[styles.igAvatar, { backgroundColor: theme.primary }]}>
                      <Text style={{ color: '#FFF', fontWeight: '800', fontSize: 14 }}>{c.author[0].toUpperCase()}</Text>
                    </View>

                    <View style={{ flex: 1 }}>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                        <Text style={{ color: theme.text, fontWeight: '700', fontSize: 13 }}>{c.author}</Text>
                        <Text style={{ color: theme.textSec, fontSize: 11 }}>{c.time}</Text>
                      </View>
                      <Text style={{ color: theme.text, fontSize: 14, marginTop: 3, lineHeight: 19 }}>{c.text}</Text>
                      <TouchableOpacity onPress={() => setCommentText(`@${c.author} `)} style={{ marginTop: 5 }}>
                        <Text style={{ color: theme.textSec, fontSize: 12, fontWeight: '700' }}>Ответить</Text>
                      </TouchableOpacity>
                    </View>

                    <TouchableOpacity onPress={() => toggleCommentLike(c.id)} style={{ alignItems: 'center', paddingLeft: 8 }}>
                      <Text style={{ fontSize: 14 }}>{c.liked ? '❤️' : '🤍'}</Text>
                      {c.likes > 0 ? (
                        <Text style={{ color: theme.textSec, fontSize: 11, marginTop: 2 }}>{c.likes}</Text>
                      ) : null}
                    </TouchableOpacity>
                  </View>
                ))
              )}
            </ScrollView>

            {/* Панель быстрых реакций */}
            <View style={[styles.emojiBar, { borderTopColor: theme.border }]}>
              {['❤️', '🔥', '👏', '😂', '😍', '💎', '🚀'].map((em) => (
                <TouchableOpacity key={em} onPress={() => setCommentText(commentText + em)}>
                  <Text style={{ fontSize: 22 }}>{em}</Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Поле ввода комментария снизу */}
            <View style={[styles.igInputBar, { borderTopColor: theme.border }]}>
              <View style={[styles.igAvatarSmall, { backgroundColor: theme.accent }]}>
        
