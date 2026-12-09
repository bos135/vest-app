import React, { useState, useRef, useCallback, useEffect } from 'react';
import {
  View, Text, TouchableOpacity, ScrollView, TextInput, Modal,
  KeyboardAvoidingView, Platform, StyleSheet, Image, Pressable, Alert, Animated,
  FlatList, useWindowDimensions
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import UserProfileModal from './UserProfileModal';

const QUICK_EMOJIS = ['❤️', '🔥', '👏', '😂', '😍', '💎', '🚀'];
const STORY_DURATION = 5000;
const FRIEND_AUTHORS = ['@vest_official'];
const SUBSCRIBED_AUTHORS = ['anna_ton', 'alex_design', 'maria_style', 'crypto_art', 'vest_official', 'creator_ru'];

const SHARE_CHATS = [
  { id: 'c1', name: 'Избранное', username: '@vest_creator', color: '#3B82F6' },
  { id: 'c2', name: 'VIP Клуб Vest', username: '@vip_club', color: '#8B5CF6' },
  { id: 'c3', name: 'Алексей (Дизайн)', username: '@alex_design', color: '#10B981' },
  { id: 'c4', name: 'Анна TON', username: '@anna_ton', color: '#DB2777' },
  { id: 'c5', name: 'Мария Мода', username: '@maria_style', color: '#D97706' },
  { id: 'c6', name: 'Артём Крипто', username: '@crypto_art', color: '#7C3AED' },
];

const TRENDING_HASHTAGS = [
  { tag: '#vest', count: 12 },
  { tag: '#nft', count: 8 },
  { tag: '#мода', count: 6 },
  { tag: '#стиль', count: 5 },
  { tag: '#крипто', count: 4 },
];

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
    <View style={{ paddingTop: collapsed ? 8 : 12, paddingBottom: 8, borderBottomWidth: 1, borderBottomColor: theme.border }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, marginBottom: collapsed ? 0 : 10 }}>
        <Text style={{ color: theme.textSec, fontWeight: '800', fontSize: 12, letterSpacing: 1.2 }}>ИСТОРИИ</Text>
        <TouchableOpacity onPress={() => setCollapsed((v) => !v)} hitSlop={10} style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
          <Text style={{ color: theme.textSec, fontWeight: '600', fontSize: 12 }}>
            {collapsed ? 'Показать ▾' : 'Свернуть ▴'}
          </Text>
        </TouchableOpacity>
      </View>

      {!collapsed ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 16, gap: 14 }}>
          <TouchableOpacity onPress={pickFromGallery} style={{ alignItems: 'center', width: 76 }}>
            <View style={{ width: 72, height: 72, borderRadius: 36, borderWidth: 2, borderColor: theme.border, justifyContent: 'center', alignItems: 'center' }}>
              <View style={{ width: 62, height: 62, borderRadius: 31, backgroundColor: theme.card, justifyContent: 'center', alignItems: 'center' }}>
                <Text style={{ fontSize: 26, color: theme.text }}>+</Text>
              </View>
            </View>
            <Text style={{ color: theme.textSec, fontSize: 11, marginTop: 6 }} numberOfLines={1}>Ваша история</Text>
          </TouchableOpacity>

          {stories.map((s) => (
            <TouchableOpacity key={s.id} onPress={() => onOpenStory(s)} style={{ alignItems: 'center', width: 76 }}>
              <View style={{ width: 72, height: 72, borderRadius: 36, padding: 3, justifyContent: 'center', alignItems: 'center', borderWidth: 2, borderColor: theme.primary }}>
                <Image source={{ uri: s.uri }} style={{ width: 62, height: 62, borderRadius: 31, borderWidth: 2, borderColor: theme.bg }} />
              </View>
              <Text style={{ color: theme.textSec, fontSize: 11, marginTop: 6 }} numberOfLines={1}>{s.author || 'Вы'}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      ) : null}
    </View>
  );
}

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
        <View style={{ position: 'absolute', top: 60, left: 12, right: 12, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', zIndex: 5 }}>
          <Text style={{ color: '#FFF', fontWeight: '700', fontSize: 15 }}>{story.author || 'История'}</Text>
          <TouchableOpacity onPress={onClose} hitSlop={12}>
            <Text style={{ color: '#FFF', fontSize: 26 }}>✕</Text>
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

function ReactionBadges({ reactions, theme }) {
  if (!reactions) return null;
  const entries = Object.entries(reactions).filter(([k, v]) => k !== 'me' && v > 0);
  if (entries.length === 0) return null;
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 8 }}>
      {entries.map(([emoji, count]) => (
        <View key={emoji} style={{ backgroundColor: theme.card, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 }}>
          <Text style={{ color: theme.text, fontSize: 12 }}>{emoji} {count}</Text>
        </View>
      ))}
    </View>
  );
            }
function PostCard({ theme, post, count, onTogglePostLike, onTogglePostReaction, onOpenComments, onOpenShare, onOpenUser }) {
  const [pickerOpen, setPickerOpen] = useState(false);
  const [burstKey, setBurstKey] = useState(0);

  const handleDouble = useCallback(() => {
    if (!post.liked) onTogglePostLike(post.id);
    setBurstKey((k) => k + 1);
  }, [post.id, post.liked, onTogglePostLike]);

  const handleTap = useDoubleTap(handleDouble);

  return (
    <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
      <TouchableOpacity onPress={onOpenUser} style={styles.authorHeader} activeOpacity={0.7}>
        <View style={[styles.avatar, { backgroundColor: post.color }]}>
          <Text style={{ color: '#FFF', fontWeight: '800', fontSize: 15 }}>{post.author[0].toUpperCase()}</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={{ color: theme.text, fontWeight: '700', fontSize: 15 }}>@{post.author}</Text>
          <Text style={{ color: theme.textSec, fontSize: 12, marginTop: 1 }}>{post.type}</Text>
        </View>
        <TouchableOpacity hitSlop={10}>
          <Text style={{ color: theme.textSec, fontSize: 18, fontWeight: '700' }}>⋯</Text>
        </TouchableOpacity>
      </TouchableOpacity>

      <Pressable onPress={handleTap} onLongPress={() => setPickerOpen(true)} delayLongPress={280}>
        <View style={[styles.media, { backgroundColor: post.color, overflow: 'hidden' }]}>
          {post.mediaUri ? (
            <Image
              source={{ uri: post.mediaUri }}
              style={{ width: '100%', height: '100%' }}
              resizeMode="cover"
            />
          ) : (
            <Text style={{ color: '#FFF', fontWeight: '800', fontSize: 16, opacity: 0.85 }}>[{post.type}]</Text>
          )}
          {(post.mediaType === 'video' || post.type === 'Видео') ? (
            <View style={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              marginLeft: -22,
              marginTop: -22,
              width: 44,
              height: 44,
              borderRadius: 22,
              backgroundColor: 'rgba(0,0,0,0.6)',
              justifyContent: 'center',
              alignItems: 'center',
            }}>
              <Text style={{ color: '#FFF', fontSize: 20 }}>▶</Text>
            </View>
          ) : null}
          <HeartBurst trigger={burstKey} />
        </View>
      </Pressable>

      <View style={styles.postBody}>
        <Text style={{ color: theme.text, fontSize: 15, lineHeight: 22 }}>{post.caption}</Text>
      </View>

      <View style={styles.actionsRow}>
        <TouchableOpacity
          style={[styles.actionBtn, { backgroundColor: post.liked ? 'rgba(239,68,68,0.12)' : theme.card }]}
          onPress={() => onTogglePostLike(post.id)}
        >
          <Text style={{ fontSize: 16 }}>{post.liked ? '❤️' : '🤍'}</Text>
          <Text style={{ color: post.liked ? theme.danger : theme.text, fontWeight: '700', fontSize: 13 }}>{post.likes}</Text>
        </TouchableOpacity>

        <TouchableOpacity style={[styles.actionBtn, { backgroundColor: theme.card }]} onPress={onOpenComments}>
          <Text style={{ fontSize: 16 }}>💬</Text>
          <Text style={{ color: theme.text, fontWeight: '700', fontSize: 13 }}>{count}</Text>
        </TouchableOpacity>

        <TouchableOpacity style={[styles.actionBtn, { backgroundColor: theme.card }]} onPress={onOpenShare}>
          <Text style={{ fontSize: 16 }}>➤</Text>
          <Text style={{ color: theme.primary, fontWeight: '700', fontSize: 13 }}>Отправить</Text>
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

function ReelCard({ theme, reel, count, height, onToggleReelLike, onToggleReelReaction, onOpenComments, onOpenShare, onOpenUser }) {
  const [pickerOpen, setPickerOpen] = useState(false);
  const [burstKey, setBurstKey] = useState(0);

  const handleDouble = useCallback(() => {
    if (!reel.liked) onToggleReelLike(reel.id);
    setBurstKey((k) => k + 1);
  }, [reel.id, reel.liked, onToggleReelLike]);

  const handleTap = useDoubleTap(handleDouble);

  return (
    <View style={{ width: '100%', height, backgroundColor: reel.bg }}>
      <Pressable onPress={handleTap} onLongPress={() => setPickerOpen(true)} delayLongPress={280} style={{ flex: 1 }}>
        {reel.mediaUri ? (
          <Image
            source={{ uri: reel.mediaUri }}
            style={[StyleSheet.absoluteFill, { width: '100%', height: '100%' }]}
            resizeMode="cover"
          />
        ) : null}
        <View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(0,0,0,0.35)' }]} />

        {(reel.mediaType === 'video' || reel.mediaUri) ? (
          <View style={{
            position: 'absolute',
            top: '45%',
            left: '50%',
            marginLeft: -30,
            marginTop: -30,
            width: 60,
            height: 60,
            borderRadius: 30,
            backgroundColor: 'rgba(0,0,0,0.5)',
            justifyContent: 'center',
            alignItems: 'center',
          }}>
            <Text style={{ color: '#FFF', fontSize: 28 }}>▶</Text>
          </View>
        ) : null}

        <HeartBurst trigger={burstKey} />

        <View style={{ position: 'absolute', left: 16, right: 80, bottom: 40 }}>
          <TouchableOpacity onPress={onOpenUser} style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 10 }}>
            <View style={{ width: 38, height: 38, borderRadius: 19, backgroundColor: 'rgba(255,255,255,0.2)', justifyContent: 'center', alignItems: 'center' }}>
              <Text style={{ color: '#FFF', fontWeight: '800', fontSize: 15 }}>{reel.author.replace('@', '')[0].toUpperCase()}</Text>
            </View>
            <Text style={{ color: '#FFF', fontWeight: '800', fontSize: 16 }}>{reel.author} ›</Text>
          </TouchableOpacity>
          <Text style={{ color: '#FFF', fontSize: 15, fontWeight: '600', marginBottom: 6 }}>{reel.title}</Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
            <Text style={{ color: '#CBD5E1', fontSize: 12 }}>👁 {reel.views}</Text>
          </View>
        </View>

        <View style={{ position: 'absolute', right: 12, bottom: 50, alignItems: 'center', gap: 20 }}>
          <TouchableOpacity style={styles.tiktokBtn} onPress={() => onToggleReelLike(reel.id)}>
            <Text style={{ fontSize: 30 }}>{reel.liked ? '❤️' : '🤍'}</Text>
            <Text style={styles.tiktokBtnText}>{reel.likes}</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.tiktokBtn} onPress={onOpenComments}>
            <Text style={{ fontSize: 28 }}>💬</Text>
            <Text style={styles.tiktokBtnText}>{count}</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.tiktokBtn} onPress={onOpenShare}>
            <Text style={{ fontSize: 28 }}>➤</Text>
            <Text style={styles.tiktokBtnText}>Отпр.</Text>
          </TouchableOpacity>
        </View>

        {pickerOpen ? (
          <View style={[styles.reactionPanel, { backgroundColor: 'rgba(0,0,0,0.85)', borderColor: theme.border, position: 'absolute', bottom: 100, left: 16, right: 16 }]}>
            {QUICK_EMOJIS.map((e) => (
              <TouchableOpacity key={e} onPress={() => { onToggleReelReaction(reel.id, e); setPickerOpen(false); }} style={{ padding: 6 }}>
                <Text style={{ fontSize: 22 }}>{e}</Text>
              </TouchableOpacity>
            ))}
          </View>
        ) : null}
      </Pressable>

      <ReactionBadges theme={theme} reactions={reel.reactions} />
    </View>
  );
        }
// ===== МОДАЛКА УВЕДОМЛЕНИЙ =====
function NotificationsModal({ visible, onClose, theme, notifications, onMarkAllRead, onOpenItem }) {
  const [tab, setTab] = useState('all');

  const filtered = tab === 'all'
    ? notifications
    : tab === 'subscriptions'
    ? notifications.filter((n) => n.fromSubscribed)
    : notifications.filter((n) => n.type === 'mention');

  const groupByDate = (items) => {
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    const groups = { today: [], yesterday: [], earlier: [] };
    items.forEach((n) => {
      const d = new Date(n.date);
      if (d.toDateString() === today.toDateString()) groups.today.push(n);
      else if (d.toDateString() === yesterday.toDateString()) groups.yesterday.push(n);
      else groups.earlier.push(n);
    });
    return groups;
  };

  const groups = groupByDate(filtered);

  const renderGroup = (title, items) => {
    if (items.length === 0) return null;
    return (
      <View key={title} style={{ marginBottom: 12 }}>
        <Text style={{ color: theme.textSec, fontWeight: '800', fontSize: 12, letterSpacing: 1, marginBottom: 8, marginLeft: 4 }}>
          {title}
        </Text>
        {items.map((n) => (
          <TouchableOpacity
            key={n.id}
            onPress={() => onOpenItem && onOpenItem(n)}
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              padding: 12,
              borderRadius: 14,
              marginBottom: 6,
              backgroundColor: n.unread ? theme.card : 'transparent',
              gap: 12,
            }}
          >
            <View style={{ width: 42, height: 42, borderRadius: 21, backgroundColor: n.avatarColor || theme.primary, justifyContent: 'center', alignItems: 'center' }}>
              <Text style={{ color: '#FFF', fontWeight: '800', fontSize: 16 }}>{(n.author || '?')[0].toUpperCase()}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ color: theme.text, fontSize: 14 }}>
                <Text style={{ fontWeight: '800' }}>@{n.author}</Text>
                {' '}
                {n.type === 'post' ? 'выложил новый пост' : n.type === 'reel' ? 'выложил новый рилс' : 'упомянул вас'}
              </Text>
              <Text style={{ color: theme.textSec, fontSize: 12, marginTop: 2 }}>{n.time}</Text>
            </View>
            {n.unread ? <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: theme.primary }} /> : null}
            {n.previewColor ? (
              <View style={{ width: 44, height: 44, borderRadius: 8, backgroundColor: n.previewColor }} />
            ) : null}
          </TouchableOpacity>
        ))}
      </View>
    );
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.55)', justifyContent: 'flex-end' }}>
        <TouchableOpacity style={{ flex: 1 }} activeOpacity={1} onPress={onClose} />
        <View style={[styles.notifSheet, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <View style={styles.dragHandleWrap}>
            <View style={[styles.dragHandle, { backgroundColor: theme.textSec }]} />
          </View>
          <View style={[styles.notifHeader, { borderBottomColor: theme.border }]}>
            <Text style={{ color: theme.text, fontWeight: '900', fontSize: 20 }}>Уведомления</Text>
            <TouchableOpacity onPress={onMarkAllRead}>
              <Text style={{ color: theme.primary, fontWeight: '700', fontSize: 13 }}>Прочитать все</Text>
            </TouchableOpacity>
          </View>

          <View style={{ flexDirection: 'row', gap: 8, paddingHorizontal: 16, paddingVertical: 10 }}>
            {[
              { k: 'all', l: 'Все' },
              { k: 'subscriptions', l: 'Подписки' },
              { k: 'mentions', l: 'Упоминания' },
            ].map((t) => (
              <TouchableOpacity
                key={t.k}
                onPress={() => setTab(t.k)}
                style={[styles.notifTab, { backgroundColor: tab === t.k ? theme.primary : theme.card }]}
              >
                <Text style={{ color: tab === t.k ? '#FFF' : theme.text, fontWeight: '700', fontSize: 13 }}>{t.l}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <ScrollView style={{ paddingHorizontal: 16 }} contentContainerStyle={{ paddingBottom: 24 }}>
            {filtered.length === 0 ? (
              <Text style={{ color: theme.textSec, textAlign: 'center', marginTop: 30, fontSize: 14 }}>
                Пока нет уведомлений
              </Text>
            ) : (
              <>
                {renderGroup('Сегодня', groups.today)}
                {renderGroup('Вчера', groups.yesterday)}
                {renderGroup('Ранее', groups.earlier)}
              </>
            )}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

// ===== INSTAGRAM-ШТОРКА «ПОДЕЛИТЬСЯ» =====
function ShareSheet({ visible, onClose, theme, item, onSend, chats }) {
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState([]);

  React.useEffect(() => {
    if (visible) {
      setSearch('');
      setSelected([]);
    }
  }, [visible]);

  if (!item) return null;

  const filteredChats = chats.filter(
    (c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.username.toLowerCase().includes(search.toLowerCase())
  );

  const toggleChat = (chatId) => {
    setSelected((prev) =>
      prev.includes(chatId) ? prev.filter((id) => id !== chatId) : [...prev, chatId]
    );
  };

  const handleSend = () => {
    if (selected.length === 0) return;
    selected.forEach((chatId) => onSend(chatId, item));
    onClose();
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.shareOverlay}>
        <TouchableOpacity style={{ flex: 1 }} activeOpacity={1} onPress={onClose} />
        <View style={[styles.shareSheet, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <View style={styles.shareHandle} />

          <View style={styles.shareHeader}>
            <TouchableOpacity onPress={onClose} hitSlop={10}>
              <Text style={{ color: theme.textSec, fontSize: 22 }}>✕</Text>
            </TouchableOpacity>
            <Text style={{ color: theme.text, fontWeight: '800', fontSize: 17 }}>Отправить</Text>
            <View style={{ width: 22 }} />
          </View>

          <View style={[styles.sharePreview, { backgroundColor: theme.card, borderColor: theme.border }]}>
            <View style={[styles.sharePreviewIcon, { backgroundColor: item.color || theme.primary }]}>
              <Text style={{ fontSize: 20 }}>{item.type === 'Рилс' ? '🎞' : '🖼'}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ color: theme.text, fontWeight: '700', fontSize: 13 }} numberOfLines={1}>{item.title}</Text>
              <Text style={{ color: theme.textSec, fontSize: 11 }}>{item.type} • @{item.author}</Text>
            </View>
          </View>

          <View style={[styles.shareSearchWrap, { backgroundColor: theme.card, borderColor: theme.border }]}>
            <Text style={{ fontSize: 15 }}>🔍</Text>
            <TextInput
              value={search}
              onChangeText={setSearch}
              placeholder="Поиск"
              placeholderTextColor={theme.textSec}
              style={{ flex: 1, color: theme.text, fontSize: 14, marginLeft: 8, paddingVertical: 0 }}
            />
          </View>

          {search.length === 0 ? (
            <View style={{ marginBottom: 12 }}>
              <Text style={{ color: theme.textSec, fontWeight: '700', fontSize: 12, marginBottom: 8, marginLeft: 4 }}>БЫСТРАЯ ОТПРАВКА</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 14, paddingHorizontal: 4 }}>
                {chats.slice(0, 6).map((c) => {
                  const isSelected = selected.includes(c.id);
                  return (
                    <TouchableOpacity key={c.id} onPress={() => toggleChat(c.id)} style={{ alignItems: 'center', width: 68 }}>
                      <View style={{
                        width: 62, height: 62, borderRadius: 31,
                        backgroundColor: c.color || theme.primary,
                        justifyContent: 'center', alignItems: 'center',
                        borderWidth: 3,
                        borderColor: isSelected ? theme.primary : 'transparent',
                      }}>
                        <Text style={{ color: '#FFF', fontWeight: '800', fontSize: 22 }}>{c.name[0].toUpperCase()}</Text>
                        {isSelected ? (
                          <View style={{ position: 'absolute', bottom: -2, right: -2, width: 22, height: 22, borderRadius: 11, backgroundColor: theme.primary, justifyContent: 'center', alignItems: 'center', borderWidth: 2, borderColor: theme.surface }}>
                            <Text style={{ color: '#FFF', fontSize: 12, fontWeight: '900' }}>✓</Text>
                          </View>
                        ) : null}
                      </View>
                      <Text style={{ color: theme.textSec, fontSize: 11, marginTop: 4 }} numberOfLines={1}>{c.name}</Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            </View>
          ) : null}

          <ScrollView style={{ maxHeight: 320 }} showsVerticalScrollIndicator={false}>
            {filteredChats.length === 0 ? (
              <Text style={{ color: theme.textSec, textAlign: 'center', padding: 20, fontSize: 14 }}>Никого не найдено</Text>
            ) : (
              filteredChats.map((c) => {
                const isSelected = selected.includes(c.id);
                return (
                  <TouchableOpacity
                    key={c.id}
                    onPress={() => toggleChat(c.id)}
                    style={[styles.shareChatRow, { backgroundColor: theme.card, borderColor: isSelected ? theme.primary : theme.border }]}
                  >
                    <View style={[styles.shareChatAvatar, { backgroundColor: c.color || theme.primary }]}>
                      <Text style={{ color: '#FFF', fontWeight: '800', fontSize: 16 }}>{c.name[0].toUpperCase()}</Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={{ color: theme.text, fontWeight: '700', fontSize: 14 }}>{c.name}</Text>
                      <Text style={{ color: theme.textSec, fontSize: 12 }}>{c.username}</Text>
                    </View>
                    <View style={{
                      width: 24, height: 24, borderRadius: 12,
                      borderWidth: 2,
                      borderColor: isSelected ? theme.primary : theme.border,
                      backgroundColor: isSelected ? theme.primary : 'transparent',
                      justifyContent: 'center', alignItems: 'center',
                    }}>
                      {isSelected ? <Text style={{ color: '#FFF', fontSize: 14, fontWeight: '900' }}>✓</Text> : null}
                    </View>
                  </TouchableOpacity>
                );
              })
            )}
          </ScrollView>

          <TouchableOpacity
            style={[styles.shareSendBtn, { backgroundColor: selected.length > 0 ? theme.primary : theme.card }]}
            onPress={handleSend}
            disabled={selected.length === 0}
          >
            <Text style={{ color: selected.length > 0 ? '#FFF' : theme.textSec, fontWeight: '800', fontSize: 15 }}>
              {selected.length > 0 ? `Отправить (${selected.length})` : 'Выберите чат'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

// ===== ПОИСК (ПОСТЫ / РИЛСЫ / ХЕШТЕГИ) =====
function SearchSheet({ visible, onClose, theme, posts, reels, trendingHashtags }) {
  const [query, setQuery] = useState('');
  const [tab, setTab] = useState('all');

  React.useEffect(() => {
    if (visible) {
      setQuery('');
      setTab('all');
    }
  }, [visible]);

  const q = query.trim().toLowerCase();
  const hasQuery = q.length > 0;

  const matchedPosts = hasQuery
    ? posts.filter(
        (p) =>
          (p.caption || '').toLowerCase().includes(q) ||
          (p.author || '').toLowerCase().includes(q)
      )
    : [];
  const matchedReels = hasQuery
    ? reels.filter(
        (r) =>
          (r.title || '').toLowerCase().includes(q) ||
          (r.author || '').toLowerCase().includes(q)
      )
    : [];

  const allTags = {};
  posts.forEach((p) => {
    (p.caption || '').match(/#[\wа-яА-ЯёЁ]+/g)?.forEach((t) => {
      allTags[t] = (allTags[t] || 0) + 1;
    });
  });
  reels.forEach((r) => {
    (r.title || '').match(/#[\wа-яА-ЯёЁ]+/g)?.forEach((t) => {
      allTags[t] = (allTags[t] || 0) + 1;
    });
  });

  const matchedTags = hasQuery
    ? Object.entries(allTags)
        .filter(([tag]) => tag.toLowerCase().includes(q))
        .map(([tag, count]) => ({ tag, count }))
        .sort((a, b) => b.count - a.count)
    : trendingHashtags;

  const showPosts = tab === 'all' || tab === 'posts';
  const showReels = tab === 'all' || tab === 'reels';
  const showTags = tab === 'all' || tab === 'tags';

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'flex-end' }}>
        <TouchableOpacity style={{ flex: 1 }} activeOpacity={1} onPress={onClose} />
        <View style={[styles.searchSheet, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <View style={styles.shareHandle} />

          <View style={styles.shareHeader}>
            <TouchableOpacity onPress={onClose} hitSlop={10}>
              <Text style={{ color: theme.textSec, fontSize: 22 }}>✕</Text>
            </TouchableOpacity>
            <Text style={{ color: theme.text, fontWeight: '800', fontSize: 17 }}>Поиск</Text>
            <View style={{ width: 22 }} />
          </View>

          <View style={[styles.shareSearchWrap, { backgroundColor: theme.card, borderColor: theme.border }]}>
            <Text style={{ fontSize: 15 }}>🔍</Text>
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder="Поиск постов, рилсов, #хештегов..."
              placeholderTextColor={theme.textSec}
              style={{ flex: 1, color: theme.text, fontSize: 14, marginLeft: 8, paddingVertical: 0 }}
              autoFocus
            />
            {query.length > 0 ? (
              <TouchableOpacity onPress={() => setQuery('')}>
                <Text style={{ color: theme.textSec, fontSize: 16 }}>✕</Text>
              </TouchableOpacity>
            ) : null}
          </View>

          <View style={{ flexDirection: 'row', gap: 8, marginBottom: 12 }}>
            {[
              { k: 'all', l: 'Все' },
              { k: 'posts', l: 'Посты' },
              { k: 'reels', l: 'Рилсы' },
              { k: 'tags', l: 'Хештеги' },
            ].map((t) => (
              <TouchableOpacity
                key={t.k}
                onPress={() => setTab(t.k)}
                style={[styles.notifTab, { backgroundColor: tab === t.k ? theme.primary : theme.card }]}
              >
                <Text style={{ color: tab === t.k ? '#FFF' : theme.text, fontWeight: '700', fontSize: 12 }}>{t.l}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <ScrollView style={{ maxHeight: 450 }} showsVerticalScrollIndicator={false}>
            {showTags && matchedTags.length > 0 ? (
              <View style={{ marginBottom: 16 }}>
                <Text style={{ color: theme.textSec, fontWeight: '800', fontSize: 12, marginBottom: 8 }}>
                  {hasQuery ? 'ХЕШТЕГИ' : 'ПОПУЛЯРНЫЕ ХЕШТЕГИ'}
                </Text>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                  {matchedTags.map((t) => (
                    <TouchableOpacity
                      key={t.tag}
                      onPress={() => setQuery(t.tag)}
                      style={[styles.tagPill, { backgroundColor: theme.card, borderColor: theme.border }]}
                    >
                      <Text style={{ color: theme.primary, fontWeight: '700', fontSize: 13 }}>{t.tag}</Text>
                      <Text style={{ color: theme.textSec, fontSize: 11 }}>{t.count}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            ) : null}

            {showPosts && matchedPosts.length > 0 ? (
              <View style={{ marginBottom: 16 }}>
                <Text style={{ color: theme.textSec, fontWeight: '800', fontSize: 12, marginBottom: 8 }}>ПОСТЫ</Text>
                {matchedPosts.map((p) => (
                  <View
                    key={p.id}
                    style={[styles.searchResultRow, { backgroundColor: theme.card, borderColor: theme.border }]}
                  >
                    <View style={[styles.searchResultIcon, { backgroundColor: p.color || theme.primary }]}>
                      <Text style={{ fontSize: 18 }}>🖼</Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={{ color: theme.text, fontWeight: '700', fontSize: 13 }} numberOfLines={1}>
                        @{p.author}
                      </Text>
                      <Text style={{ color: theme.textSec, fontSize: 12 }} numberOfLines={1}>
                        {p.caption}
                      </Text>
                    </View>
                  </View>
                ))}
              </View>
            ) : null}

            {showReels && matchedReels.length > 0 ? (
              <View style={{ marginBottom: 16 }}>
                <Text style={{ color: theme.textSec, fontWeight: '800', fontSize: 12, marginBottom: 8 }}>РИЛСЫ</Text>
                {matchedReels.map((r) => (
                  <View
                    key={r.id}
                    style={[styles.searchResultRow, { backgroundColor: theme.card, borderColor: theme.border }]}
                  >
                    <View style={[styles.searchResultIcon, { backgroundColor: r.bg || theme.accent }]}>
                      <Text style={{ fontSize: 18 }}>🎞</Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={{ color: theme.text, fontWeight: '700', fontSize: 13 }} numberOfLines={1}>
                        {r.author}
                      </Text>
                      <Text style={{ color: theme.textSec, fontSize: 12 }} numberOfLines={1}>
                        {r.title}
                      </Text>
                    </View>
                  </View>
                ))}
              </View>
            ) : null}

            {hasQuery && matchedPosts.length === 0 && matchedReels.length === 0 && matchedTags.length === 0 ? (
              <Text style={{ color: theme.textSec, textAlign: 'center', padding: 20, fontSize: 14 }}>
                Ничего не найдено
              </Text>
            ) : null}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
    }
export default function FeedScreen({
  theme, feedMode, setFeedMode, posts, reels,
  onTogglePostLike, onToggleReelLike, onShareToChat,
  stories = [], onAddStory, onTogglePostReaction, onToggleReelReaction,
  onReelsModeChange,
}) {
  const { height: SCREEN_HEIGHT } = useWindowDimensions();

  useEffect(() => {
    if (onReelsModeChange) {
      onReelsModeChange(feedMode === 'reels');
    }
  }, [feedMode, onReelsModeChange]);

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
  const [activeReelIndex, setActiveReelIndex] = useState(0);
  const [reelTab, setReelTab] = useState('foryou');
  const [notifVisible, setNotifVisible] = useState(false);
  const [readNotifIds, setReadNotifIds] = useState([]);
  const [searchVisible, setSearchVisible] = useState(false);

  const reelData = reelTab === 'friends'
    ? reels.filter((r) => FRIEND_AUTHORS.includes(r.author))
    : reels;

  const generatedNotifications = React.useMemo(() => {
    const now = Date.now();
    const result = [];

    posts.forEach((p, idx) => {
      if (SUBSCRIBED_AUTHORS.includes(p.author)) {
        result.push({
          id: `notif_post_${p.id}`,
          type: 'post',
          author: p.author,
          time: idx === 0 ? '5 мин' : idx === 1 ? '2 ч' : 'Вчера',
          date: new Date(now - idx * 3600 * 1000),
          avatarColor: p.color,
          previewColor: p.color,
          fromSubscribed: true,
          postId: p.id,
        });
      }
    });

    reels.forEach((r, idx) => {
      const cleanAuthor = r.author.replace('@', '');
      if (SUBSCRIBED_AUTHORS.includes(cleanAuthor)) {
        result.push({
          id: `notif_reel_${r.id}`,
          type: 'reel',
          author: cleanAuthor,
          time: idx === 0 ? '10 мин' : idx === 1 ? '3 ч' : 'Вчера',
          date: new Date(now - (idx + 1) * 3600 * 1000),
          avatarColor: r.bg,
          previewColor: r.bg,
          fromSubscribed: true,
          reelId: r.id,
        });
      }
    });

    return result.sort((a, b) => b.date - a.date);
  }, [posts, reels]);

  const notifications = generatedNotifications.map((n) => ({
    ...n,
    unread: !readNotifIds.includes(n.id),
  }));

  const unreadCount = notifications.filter((n) => n.unread).length;

  const markAllRead = () => {
    setReadNotifIds(notifications.map((n) => n.id));
  };

  const handleOpenNotif = (n) => {
    setReadNotifIds((prev) => (prev.includes(n.id) ? prev : [...prev, n.id]));
    setNotifVisible(false);
  };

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

  const onViewableItemsChanged = useRef(({ viewableItems }) => {
    if (viewableItems.length > 0) {
      setActiveReelIndex(viewableItems[0].index || 0);
    }
  }).current;

  const viewabilityConfig = useRef({ itemVisiblePercentThreshold: 60 }).current;

  const handleShareSend = (chatId, item) => {
    onShareToChat(chatId, item);
  };

  return (
    <View style={{ flex: 1, backgroundColor: theme.bg }}>
      {feedMode === 'reels' ? (
        // ===== TIKTOK-РЕЖИМ =====
        <View style={{ flex: 1, backgroundColor: '#000' }}>
          <View style={{ position: 'absolute', top: 50, left: 0, right: 0, zIndex: 10, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16 }}>
            <TouchableOpacity onPress={() => setFeedMode('posts')} style={{ padding: 8 }}>
              <Text style={{ color: '#FFF', fontSize: 22, fontWeight: '700' }}>‹</Text>
            </TouchableOpacity>
            <View style={{ flexDirection: 'row', gap: 18 }}>
              <TouchableOpacity onPress={() => setReelTab('foryou')}>
                <Text style={{ color: reelTab === 'foryou' ? '#FFF' : 'rgba(255,255,255,0.55)', fontSize: 16, fontWeight: '800' }}>Для вас</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => setReelTab('friends')}>
                <Text style={{ color: reelTab === 'friends' ? '#FFF' : 'rgba(255,255,255,0.55)', fontSize: 16, fontWeight: '800' }}>Друзья</Text>
              </TouchableOpacity>
            </View>
            <TouchableOpacity style={{ padding: 8 }} onPress={() => setSearchVisible(true)}>
              <Text style={{ color: '#FFF', fontSize: 18 }}>🔍</Text>
            </TouchableOpacity>
          </View>

          {reelData.length === 0 ? (
            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 }}>
              <Text style={{ color: '#FFF', fontSize: 16, fontWeight: '700', marginBottom: 8 }}>Пока нет рилсов от друзей</Text>
              <Text style={{ color: 'rgba(255,255,255,0.6)', fontSize: 13, textAlign: 'center' }}>
                Подпишитесь на авторов, чтобы видеть их рилсы здесь
              </Text>
            </View>
          ) : (
            <FlatList
              data={reelData}
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => {
                const count = (commentsMap[item.id] || []).length;
                return (
                  <ReelCard
                    theme={theme}
                    reel={item}
                    count={count}
                    height={SCREEN_HEIGHT}
                    onToggleReelLike={onToggleReelLike}
                    onToggleReelReaction={onToggleReelReaction}
                    onOpenComments={() => setCommentItemId(item.id)}
                    onOpenShare={() => setShareItem({ id: item.id, title: item.title, type: 'Рилс', author: item.author, color: item.bg })}
                    onOpenUser={() => setViewingUser(item.author)}
                  />
                );
              }}
              pagingEnabled
              showsVerticalScrollIndicator={false}
              snapToInterval={SCREEN_HEIGHT}
              snapToAlignment="start"
              decelerationRate="fast"
              onViewableItemsChanged={onViewableItemsChanged}
              viewabilityConfig={viewabilityConfig}
              getItemLayout={(data, index) => ({
                length: SCREEN_HEIGHT,
                offset: SCREEN_HEIGHT * index,
                index,
              })}
            />
          )}

          <View style={{ position: 'absolute', top: 90, left: 0, right: 0, flexDirection: 'row', justifyContent: 'center', gap: 4, zIndex: 10 }}>
            {reelData.map((r, i) => (
              <View
                key={r.id}
                style={{
                  width: i === activeReelIndex ? 16 : 6,
                  height: 6,
                  borderRadius: 3,
                  backgroundColor: i === activeReelIndex ? '#FFF' : 'rgba(255,255,255,0.4)',
                }}
              />
            ))}
          </View>
        </View>
      ) : (
        // ===== РЕЖИМ ПОСТОВ =====
        <View style={{ flex: 1 }}>
          {/* Шапка */}
          <View style={[styles.topHeader, { borderBottomColor: theme.border }]}>
            <View style={{ flex: 1, alignItems: 'flex-start' }}>
              <TouchableOpacity
                style={[styles.iconBtn, { backgroundColor: theme.card, borderColor: theme.border }]}
                onPress={() => setSearchVisible(true)}
              >
                <Text style={{ fontSize: 17 }}>🔍</Text>
              </TouchableOpacity>
            </View>

            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Text style={[styles.brand, { color: theme.text }]}>Vest</Text>
            </View>

            <View style={{ flex: 1, alignItems: 'flex-end' }}>
              <TouchableOpacity
                style={[styles.iconBtn, { backgroundColor: theme.card, borderColor: theme.border }]}
                onPress={() => setNotifVisible(true)}
              >
                <Text style={{ fontSize: 17 }}>🔔</Text>
                {unreadCount > 0 ? (
                  <View style={{
                    position: 'absolute',
                    top: -4,
                    right: -4,
                    minWidth: 18,
                    height: 18,
                    borderRadius: 9,
                    backgroundColor: theme.danger,
                    justifyContent: 'center',
                    alignItems: 'center',
                    paddingHorizontal: 4,
                  }}>
                    <Text style={{ color: '#FFF', fontSize: 10, fontWeight: '900' }}>
                      {unreadCount > 9 ? '9+' : unreadCount}
                    </Text>
                  </View>
                ) : null}
              </TouchableOpacity>
            </View>
          </View>

          {/* Переключатель Посты / Рилсы */}
          <View style={{ flexDirection: 'row', gap: 8, paddingHorizontal: 16, paddingTop: 4, paddingBottom: 8 }}>
            <TouchableOpacity
              onPress={() => setFeedMode('posts')}
              style={[styles.modePill, { backgroundColor: feedMode === 'posts' ? theme.primary : theme.card }]}
            >
              <Text style={{ fontSize: 13 }}>▦</Text>
              <Text style={{ color: feedMode === 'posts' ? '#FFF' : theme.text, fontWeight: '700', fontSize: 13 }}>Посты</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => setFeedMode('reels')}
              style={[styles.modePill, { backgroundColor: feedMode === 'reels' ? theme.primary : theme.card }]}
            >
              <Text style={{ fontSize: 13 }}>🎞</Text>
              <Text style={{ color: feedMode === 'reels' ? '#FFF' : theme.text, fontWeight: '700', fontSize: 13 }}>Рилсы</Text>
            </TouchableOpacity>
          </View>

          {/* Посты + истории */}
          <ScrollView style={styles.screen} contentContainerStyle={{ paddingTop: 0, paddingBottom: 110 }}>
            <StoriesRow theme={theme} stories={stories} onAddStory={onAddStory} onOpenStory={setActiveStory} />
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
        </View>
      )}

      <StoryViewer story={activeStory} onClose={() => setActiveStory(null)} />

      <NotificationsModal
        visible={notifVisible}
        onClose={() => setNotifVisible(false)}
        theme={theme}
        notifications={notifications}
        onMarkAllRead={markAllRead}
        onOpenItem={handleOpenNotif}
      />

      <ShareSheet
        visible={shareItem !== null}
        onClose={() => setShareItem(null)}
        theme={theme}
        item={shareItem}
        chats={SHARE_CHATS}
        onSend={handleShareSend}
      />

      <SearchSheet
        visible={searchVisible}
        onClose={() => setSearchVisible(false)}
        theme={theme}
        posts={posts}
        reels={reels}
        trendingHashtags={TRENDING_HASHTAGS}
      />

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
              {activeComments.length === 0 ? (
                <Text style={{ color: theme.textSec, textAlign: 'center', marginTop: 24 }}>Пока нет комментариев</Text>
              ) : null}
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
                  <Text style={{ color: '#FFF', fontSize: 18, fontWeight: '800' }}>↑</Text>
                </TouchableOpacity>
              ) : null}
            </View>
          </View>
        </KeyboardAvoidingView>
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
  topHeader: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 16, paddingTop: 54, paddingBottom: 12,
    borderBottomWidth: 1,
  },
  brand: { fontSize: 26, fontWeight: '900', letterSpacing: 0.5 },
  iconBtn: {
    width: 38, height: 38, borderRadius: 19, borderWidth: 1,
    justifyContent: 'center', alignItems: 'center',
  },
  modePill: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    paddingHorizontal: 14, paddingVertical: 7, borderRadius: 16,
  },
  card: {
    padding: 0, borderRadius: 20, borderWidth: 1, marginBottom: 16,
    overflow: 'hidden',
    shadowColor: '#000', shadowOpacity: 0.25, shadowRadius: 12, shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },
  authorHeader: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 14 },
  avatar: { width: 40, height: 40, borderRadius: 20, justifyContent: 'center', alignItems: 'center' },
  media: { height: 320, justifyContent: 'center', alignItems: 'center', overflow: 'hidden' },
  postBody: { paddingHorizontal: 14, paddingBottom: 12 },
  actionsRow: { flexDirection: 'row', gap: 8, paddingHorizontal: 14, paddingBottom: 12, flexWrap: 'wrap' },
  actionBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    paddingHorizontal: 12, paddingVertical: 8, borderRadius: 14,
  },
  reactionPanel: {
    flexDirection: 'row', justifyContent: 'space-around',
    marginHorizontal: 14, marginBottom: 12, padding: 8,
    borderRadius: 16, borderWidth: 1,
  },
  tiktokBtn: { alignItems: 'center', gap: 4, padding: 6 },
  tiktokBtnText: { color: '#FFF', fontSize: 12, fontWeight: '700' },

  notifSheet: { height: '80%', borderTopLeftRadius: 24, borderTopRightRadius: 24, borderTopWidth: 1 },
  notifHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, paddingBottom: 12, borderBottomWidth: 1 },
  notifTab: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 16 },

  searchSheet: {
    borderTopLeftRadius: 24, borderTopRightRadius: 24, borderTopWidth: 1,
    paddingHorizontal: 16, paddingBottom: 24, paddingTop: 8,
    maxHeight: '85%',
  },
    tagPill: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    paddingHorizontal: 12, paddingVertical: 8, borderRadius: 16, borderWidth: 1,
  },
  searchResultRow: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    padding: 10, borderRadius: 12, borderWidth: 1, marginBottom: 8,
  },
  searchResultIcon: {
    width: 38, height: 38, borderRadius: 10,
    justifyContent: 'center', alignItems: 'center',
  },

  shareOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'flex-end' },
  shareSheet: {
    borderTopLeftRadius: 24, borderTopRightRadius: 24, borderTopWidth: 1,
    paddingHorizontal: 16, paddingBottom: 24, paddingTop: 8,
    maxHeight: '85%',
  },
  shareHandle: {
    width: 40, height: 4, borderRadius: 2,
    backgroundColor: 'rgba(150,150,150,0.4)',
    alignSelf: 'center', marginBottom: 12,
  },
  shareHeader: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    marginBottom: 14,
  },
  sharePreview: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    borderWidth: 1, borderRadius: 14, padding: 10, marginBottom: 14,
  },
  sharePreviewIcon: {
    width: 42, height: 42, borderRadius: 10,
    justifyContent: 'center', alignItems: 'center',
  },
  shareSearchWrap: {
    flexDirection: 'row', alignItems: 'center',
    borderWidth: 1, borderRadius: 14, paddingHorizontal: 12, paddingVertical: 10,
    marginBottom: 14,
  },
  shareChatRow: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    padding: 10, borderRadius: 14, borderWidth: 1, marginBottom: 8,
  },
  shareChatAvatar: {
    width: 44, height: 44, borderRadius: 22,
    justifyContent: 'center', alignItems: 'center',
  },
  shareSendBtn: {
    marginTop: 14, paddingVertical: 14, borderRadius: 14,
    alignItems: 'center',
  },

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
  igSendBtn: { width: 36, height: 36, borderRadius: 18, justifyContent: 'center', alignItems: 'center', marginLeft: 8 },
});
