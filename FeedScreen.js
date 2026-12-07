import React, { useState, useRef, useCallback } from 'react';
import {
  View, Text, TouchableOpacity, ScrollView, TextInput, Modal,
  KeyboardAvoidingView, Platform, StyleSheet, Image, Pressable, Alert, Animated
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

// ---------- Большое сердце при двойном тапе ----------
function HeartBurst({ trigger }) {
  const scale = useRef(new Animated.Value(0)).current;
  const opacity = useRef(new Animated.Value(0)).current;

  React.useEffect(() => {
    if (!trigger) return;
    scale.setValue(0);
    opacity.setValue(1);
    Animated.parallel([
      Animated.spring(scale, { toValue: 1.2, friction: 4, useNativeDriver: true }),
      Animated.timing(opacity, { toValue: 0, duration: 650, delay: 250, useNativeDriver: true }),
    ]).start();
  }, [trigger]);

  return (
    <Animated.View
      pointerEvents="none"
      style={{
        position: 'absolute',
        top: 0, left: 0, right: 0, bottom: 0,
        justifyContent: 'center', alignItems: 'center',
        opacity,
        transform: [{ scale }],
      }}
    >
      <Text style={{ fontSize: 90 }}>❤️</Text>
    </Animated.View>
  );
}

// ---------- Ряд историй (сворачиваемый) ----------
function StoriesRow({ theme, stories, onAddStory, onOpenStory }) {
  const [collapsed, setCollapsed] = useState(false);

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
    <View style={{ paddingVertical: collapsed ? 6 : 12, borderBottomWidth: 1, borderBottomColor: theme.border }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, marginBottom: collapsed ? 0 : 8 }}>
        <Text style={{ color: theme.text, fontWeight: '800', fontSize: 13, letterSpacing: 0.5 }}>ИСТОРИИ</Text>
        <TouchableOpacity onPress={() => setCollapsed((v) => !v)} hitSlop={10} style={{ padding: 4 }}>
          <Text style={{ color: theme.textSec, fontWeight: '800', fontSize: 14 }}>
            {collapsed ? 'Показать ▾' : 'Свернуть ▴'}
          </Text>
        </TouchableOpacity>
      </View>

      {!collapsed ? (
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
      ) : null}
    </View>
  );
}

// ---------- Просмотр истории ----------
function StoryViewer({ story, onClose }) {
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

// ---------- Бейджи реакций ----------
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

// ---------- Карточка поста (двойной тап = лайк, без 😊) ----------
function PostCard({ theme, post, count, onTogglePostLike, onTogglePostReaction, onOpenComments, onOpenShare, onOpenUser }) {
  const [pickerOpen, setPickerOpen] = useState(false);
  const [burstKey, setBurstKey] = useState(0);

  const handleDouble = useCallback(() => {
    // Двойной тап ставит лайк (как в Instagram). Снять — только кнопкой 🤍/❤️
    if (!post.liked) onTogglePostLike(post.id);
    setBurstKey((k) => k + 1);
  }, [post.id, post.liked, onTogglePostLike]);

  const handleTap = useDoubleTap(handleDouble);

  return (
    <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
      <TouchableOpacity onPress={onOpenUser} style={styles.authorHeader}>
        <View style={[styles.miniAvatar, { backgroundColor: post.color }]}>
          <Text style={{ color: '#FFF', fontWeight: '800', fontSize: 12 }}>{post.author[0].toUpperCase()}</Text>
        </View>
        <Text style={{ color: theme.text, fontWeight: '800' }}>@{post.author}</Text>
        <Text style={{ color: theme.textSec, fontSize: 12 }}> • {post.type}</Text>
      </TouchableOpacity>

      <Pressable onPress={handleTap} onLongPress={() => setPickerOpen(true)} delayLongPress={280}>
        <View style={[styles.media, { backgroundColor: post.color }]}>
          <Text style={{ color: '#FFF', fontWeight: '800', fontSize: 16 }}>[{post.type}]</Text>
          <HeartBurst trigger={burstKey} />
        </View>
      </Pressable>
      <Text style={{ color: theme.text, marginBottom: 12, fontSize: 15 }}>{post.caption}</Text>

      <View style={styles.actionsRow}>
        <TouchableOpacity style={[styles.postBtn, { backgroundColor: theme.card }]} onPress={() => onTogglePostLike(post.id)}>
          <Text style={{ color: post.liked ? '#EF4444' : theme.text, fontWeight: '700' }}>{post.liked ? '❤️' : '🤍'} {post.likes}</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.postBtn, { backgroundColor: theme.card }]} onPress={onOpenComments}>
          <Text style={{ color: theme.text, fontWeight: '700' }}>💬 {count}</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.postBtn, { backgroundColor: theme.card }]} onPress={onOpenShare}>
          <Text style={{ color: theme.primary, fontWeight: '700' }}>➤ Отправить</Text>
        </TouchableOpacity>
      </View>

      <ReactionBadges theme={theme} reactions={post.reactions} />

      {pickerOpen ? (
        <View style={[styles.reactionPanel, { backgroundColor: theme.card, borderColor: theme.border }]}>
          {QUICK_EMOJIS.map((e) => (
            <TouchableOpacity key={e} onPress={() => { onTogglePostReaction(post.id, e); setPickerOpen(false); }} style={{ padding: 6 }}>
              <Text style={{ fontSize: 22 }}>{e}</Text>
            </TouchableOpacity>
          ))}
        </View>
      ) : null}
    </View>
  );
}

// ---------- Карточка рилса (двойной тап = лайк, без 😊) ----------
function ReelCard({ theme, reel, count, onToggleReelLike, onToggleReelReaction, onOpenComments, onOpenShare, onOpenUser }) {
  const [pickerOpen, setPickerOpen] = useState(false);
  const [burstKey, setBurstKey] = useState(0);

  const handleDouble = useCallback(() => {
    if (!reel.liked) onToggleReelLike(reel.id);
    setBurstKey((k) => k + 1);
  }, [reel.id, reel.liked, onToggleReelLike]);

  const handleTap = useDoubleTap(handleDouble);

  return (
    <View style={[styles.reel, { backgroundColor: reel.bg }]}>
      <Pressable onPress={handleTap} onLongPress={() => setPickerOpen(true)} delayLongPress={280}>
        <TouchableOpacity onPress={onOpenUser}>
          <Text style={{ color: '#FFF', fontWeight: '800', fontSize: 17 }}>{reel.author} ›</Text>
        </TouchableOpacity>
        <Text style={{ color: '#FFF', marginVertical: 6, fontSize: 15 }}>{reel.title}</Text>
        <Text style={{ color: '#CBD5E1', fontSize: 12 }}>Просмотров: {reel.views}</Text>
        <HeartBurst trigger={burstKey} />
      </Pressable>

      <View style={styles.actionsRow}>
        <TouchableOpacity style={styles.reelBtn} onPress={() => onToggleReelLike(reel.id)}>
          <Text style={styles.reelBtnText}>{reel.liked ? '❤️' : '🤍'} {reel.likes}</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.reelBtn} onPress={onOpenComments}>
          <Text style={styles.reelBtnText}>💬 {count}</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.reelBtn} onPress={onOpenShare}>
          <Text style={styles.reelBtnText}>➤ Отправить</Text>
        </TouchableOpacity>
      </View>

      <ReactionBadges theme={theme} reactions={reel.reactions} />

      {pickerOpen ? (
        <View style={[styles.reactionPanel, { backgroundColor: 'rgba(0,0,0,0.75)', borderColor: theme.border }]}>
          {QUICK_EMOJIS.map((e) => (
            <TouchableOpacity key={e} onPress={() => { onToggleReelReaction(reel.id, e); setPickerOpen(false); }} style={{ padding: 6 }}>
              <Text style={{ fontSize: 22 }}>{e}</Text>
            </TouchableOpacity>
          ))}
        </View>
      ) : null}
    </View>
  );  
}
// ---------- Главный компонент ----------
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

      <StoryViewer story={activeStory} onClose={() => setActiveStory(null)} />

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
              <TouchableOpacity onPress={() => setCommentItemId(null)} style={{ width: 50, alignItems: 'flex-end' }}>
                <Text style={{ color: theme.primary, fontWeight: '700', fontSize: 14 }}>Готово</Text>
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.igList} contentContainerStyle={{ paddingVertical: 12 }}>
              {activeComments.map((c) => (
                <View key={c.id} style={styles.igCommentRow}>
                  <TouchableOpacity
                    onPress={() => { setCommentItemId(null); setViewingUser(c.author); }}
                    style={[styles.igAvatar, { backgroundColor: theme.primary }]}
                  >
                    <Text style={{ color: '#FFF', fontWeight: '800', fontSize: 14 }}>{c.author[0].toUpperCase()}</Text>
                  </TouchableOpacity>
                  <View style={{ flex: 1 }}>
                    <TouchableOpacity onPress={() => { setCommentItemId(null); setViewingUser(c.author); }}>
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
              {QUICK_EMOJIS.map((em) => (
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

      {/* Модалка выбора чата для отправки */}
      <Modal visible={shareItem !== null} transparent animationType="fade">
        <View style={styles.modalBg}>
          <View style={[styles.shareCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            <Text style={{ color: theme.text, fontWeight: '800', fontSize: 17, marginBottom: 10 }}>Отправить в чат:</Text>
            {[{ id: 'c1', name: 'Избранное' }, { id: 'c2', name: 'VIP Клуб Vest' }, { id: 'c3', name: 'Алексей (Дизайн)' }].map((chat) => (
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
  media: { height: 150, borderRadius: 12, justifyContent: 'center', alignItems: 'center', marginVertical: 6, overflow: 'hidden' },
  reel: { height: 260, borderRadius: 18, padding: 18, justifyContent: 'space-between', marginBottom: 14, overflow: 'hidden' },
  actionsRow: { flexDirection: 'row', gap: 8, alignItems: 'center', flexWrap: 'wrap' },
  postBtn: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 12 },
  reelBtn: { backgroundColor: 'rgba(0,0,0,0.45)', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 12 },
  reelBtnText: { color: '#FFF', fontWeight: '700', fontSize: 13 },
  reactionPanel: { flexDirection: 'row', justifyContent: 'space-around', marginTop: 10, padding: 6, borderRadius: 16, borderWidth: 1 },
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
