import React, { useState, useRef, useCallback } from 'react';
import {
  View, Text, TouchableOpacity, ScrollView, TextInput, Modal,
  KeyboardAvoidingView, Platform, StyleSheet, Image, Pressable, Alert, ScrollView as RNScrollView
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import UserProfileModal from './UserProfileModal';

const QUICK_EMOJIS = ['❤️', '🔥', '👏', '😂', '😍', '💎', '🚀'];
const STORY_DURATION = 5000;

function useDoubleTap(onDoubleTap) {
  const lastTap = useRef(0);
  return useCallback(() => {
    const now = Date.now();
    if (now - lastTap.current < 300) {
      onDoubleTap();
      lastTap.current = 0;
    } else {
      lastTap.current = now;
    }
  }, [onDoubleTap]);
}

// ---------- Ряд историй ----------
function StoriesRow({ theme, stories, onAddStory, onOpenStory }) {
  const pickFromGallery = async () => {
    try {
      const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!perm.granted) {
        Alert.alert('Нет доступа', 'Разрешите доступ к галерее в настройках.');
        return;
      }
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.All,
        quality: 0.9,
      });
      if (result.canceled) return;
      const asset = result.assets[0];
      const isVideo = asset.type === 'video' || (asset.mimeType || '').startsWith('video');
      onAddStory({
        uri: asset.uri,
        mediaType: isVideo ? 'video' : 'image',
        duration: isVideo ? 10000 : STORY_DURATION,
      });
    } catch (e) {
      Alert.alert('Ошибка', 'Не удалось открыть галерею: ' + (e.message || ''));
    }
  };

  return (
    <View style={{ paddingVertical: 12 }}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 16, gap: 14 }}>
        <TouchableOpacity onPress={pickFromGallery} style={{ alignItems: 'center', width: 72 }}>
          <View style={{ width: 68, height: 68, borderRadius: 34, borderWidth: 2, borderColor: theme.border, justifyContent: 'center', alignItems: 'center' }}>
            <View style={{ width: 56, height: 56, borderRadius: 28, backgroundColor: theme.card, justifyContent: 'center', alignItems: 'center' }}>
              <Text style={{ fontSize: 22, color: theme.text }}>+</Text>
            </View>
          </View>
          <Text style={{ color: theme.textSec, fontSize: 11, marginTop: 6 }} numberOfLines={1}>Ваша история</Text>
        </TouchableOpacity>

        {stories.map((s) => (
          <TouchableOpacity key={s.id} onPress={() => onOpenStory(s)} style={{ alignItems: 'center', width: 72 }}>
            <View style={{ width: 68, height: 68, borderRadius: 34, borderWidth: 2, borderColor: theme.primary, padding: 3 }}>
              <Image source={{ uri: s.uri }} style={{ width: 56, height: 56, borderRadius: 28 }} />
            </View>
            <Text style={{ color: theme.textSec, fontSize: 11, marginTop: 6 }} numberOfLines={1}>{s.author || 'Вы'}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );
}

// ---------- Просмотр истории ----------
function StoryViewer({ theme, story, onClose }) {
  const [progress, setProgress] = useState(0);
  const timer = useRef(null);

  React.useEffect(() => {
    if (!story) return;
    setProgress(0);
    const start = Date.now();
    const duration = story.duration || STORY_DURATION;
    timer.current = setInterval(() => {
      const p = Math.min(1, (Date.now() - start) / duration);
      setProgress(p);
      if (p >= 1) {
        clearInterval(timer.current);
        onClose();
      }
    }, 50);
    return () => clearInterval(timer.current);
  }, [story, onClose]);

  if (!story) return null;

  return (
    <Modal visible transparent animationType="fade" onRequestClose={onClose}>
      <View style={{ flex: 1, backgroundColor: '#000', justifyContent: 'center' }}>
        <View style={{ position: 'absolute', top: 50, left: 12, right: 12, height: 3, backgroundColor: 'rgba(255,255,255,0.3)', borderRadius: 2, zIndex: 5, overflow: 'hidden' }}>
          <View style={{ height: 3, backgroundColor: '#FFF', width: `${progress * 100}%` }} />
        </View>
        <View style={{ position: 'absolute', top: 62, left: 12, right: 12, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', zIndex: 5 }}>
          <Text style={{ color: '#FFF', fontWeight: '700', fontSize: 15 }}>{story.author || 'История'}</Text>
          <TouchableOpacity onPress={onClose} hitSlop={12}>
            <Text style={{ color: '#FFF', fontSize: 22, fontWeight: '700' }}>✕</Text>
          </TouchableOpacity>
        </View>
        <Image source={{ uri: story.uri }} style={{ width: '100%', height: '100%' }} resizeMode="contain" />
        {story.mediaType === 'video' ? (
          <View style={{ position: 'absolute', bottom: 40, alignSelf: 'center', backgroundColor: 'rgba(0,0,0,0.6)', paddingHorizontal: 14, paddingVertical: 6, borderRadius: 14 }}>
            <Text style={{ color: '#FFF', fontWeight: '700' }}>🎬 Видео-история</Text>
          </View>
        ) : null}
      </View>
    </Modal>
  );
}

// ---------- Карточка поста/рилса с реакциями ----------
function ReactionBadges({ reactions, theme }) {
  if (!reactions) return null;
  const entries = Object.entries(reactions).filter(([k, v]) => k !== 'me' && v > 0);
  if (entries.length === 0) return null;
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 8 }}>
      {entries.map(([emoji, count]) => (
        <View key={emoji} style={{ backgroundColor: theme.card, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 12 }}>
          <Text style={{ color: theme.text, fontSize: 12 }}>{emoji} {count}</Text>
        </View>
      ))}
    </View>
  );
}

export default function FeedScreen({
  theme, feedMode, setFeedMode, posts, reels,
  onTogglePostLike, onToggleReelLike, onShareToChat,
  stories = [], onAddStory, onTogglePostReaction, onToggleReelReaction,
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
  const [reactionPickerId, setReactionPickerId] = useState(null);
  const [activeStory, setActiveStory] = useState(null);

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

      <StoriesRow theme={theme} stories={stories} onAddStory={onAddStory} onOpenStory={setActiveStory} />

      {feedMode === 'reels' ? (
        <ScrollView style={styles.screen} contentContainerStyle={{ paddingBottom: 110 }}>
          {reels.map((r) => {
            const count = (commentsMap[r.id] || []).length;
            return (
              <ReelCard
                key={r.id}
                theme={theme}
                reel={r}
                count={count}
                onToggleReelLike={onToggleReelLike}
                onToggleReelReaction={onToggleReelReaction}
                onOpenComments={() => setCommentItemId(r.id)}
                onOpenShare={() => setShareItem({ id: r.id, title: r.title, type: 'Рилс', author: r.author, color: r.bg })}
                onOpenUser={() => setViewingUser(r.author)}
              />
            );
          })}
        </ScrollView>
      ) : (
        <ScrollView style={styles.screen} contentContainerStyle={{ paddingBottom: 110 }}>
          {posts.map((p) => {
            const count = (commentsMap[p.id] || []).length;
            return (
              <PostCard
                key={p.id}
                theme={theme}
                post={p}
                count={count}
                onTogglePostLike={onTogglePostLike}
                onTogglePostReaction={onTogglePostReaction}
                onOpenComments={() => setCommentItemId(p.id)}
                onOpenShare={() => setShareItem({ id: p.id, title: p.caption, type: p.type, author: p.author, color: p.color })}
                onOpenUser={() => setViewingUser(p.author)}
              />
            );
          })}
        </ScrollView>
      )}

      <StoryViewer theme={theme} story={activeStory} onClose={() => setActiveStory(null)} />

      {/* Шторка комментариев */}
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
              <TouchableOpacity onPress={() => setCommentItemId(null)} style={{
