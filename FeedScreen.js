import React, { useState, useRef, useCallback, useEffect } from 'react';
import {
  View, Text, TouchableOpacity, ScrollView, TextInput, Modal,
  KeyboardAvoidingView, Platform, StyleSheet, Image, Pressable, Alert, Animated,
  FlatList, useWindowDimensions
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import * as FileSystem from 'expo-file-system';
import UserProfileModal from './UserProfileModal';
import { filterText } from './moderation';
import VideoPlayer from './VideoPlayer';
import { loadState, saveState } from './storage';
import {
  IconSearch, IconBell, IconHeart, IconComment, IconSend, IconBookmark,
  IconMore, IconPlay, IconClose, IconImage, IconFilm, IconVideo,
  IconCheck, IconArrowUp, IconChevronRight, IconBack, IconRepost,
} from './Icons';

const QUICK_EMOJIS = ['❤️', '🔥', '👏', '😂', '😍', '💎', '🚀'];
const STORY_DURATION = 5000;

const SHARE_CHATS = [
  { id: 'c1', name: 'Избранное', username: '@vest_creator' },
  { id: 'c2', name: 'Клуб Vest', username: '@vip_club' },
  { id: 'c3', name: 'Алексей (Дизайн)', username: '@alex_design' },
  { id: 'c4', name: 'Анна TON', username: '@anna_ton' },
  { id: 'c5', name: 'Мария Мода', username: '@maria_style' },
  { id: 'c6', name: 'Артём Крипто', username: '@crypto_art' },
];

const TRENDING_HASHTAGS = [
  { tag: '#vest', count: 12 },
  { tag: '#мода', count: 6 },
  { tag: '#стиль', count: 5 },
  { tag: '#крипто', count: 4 },
];

function formatCount(n) {
  if (!n && n !== 0) return '0';
  if (n >= 1000000) return (n / 1000000).toFixed(1).replace('.0', '') + 'M';
  if (n >= 1000) return (n / 1000).toFixed(1).replace('.0', '') + 'K';
  return String(n);
}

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
    scale.setValue(0.4);
    opacity.setValue(1);
    Animated.parallel([
      Animated.spring(scale, { toValue: 1, friction: 5, tension: 120, useNativeDriver: true }),
      Animated.timing(opacity, { toValue: 0, duration: 400, delay: 250, useNativeDriver: true }),
    ]).start();
  }, [trigger]);

  return (
    <Animated.View pointerEvents="none" style={styles.burstWrap}>
      <Animated.Text style={{ fontSize: 90, transform: [{ scale }] }}>❤️</Animated.Text>
    </Animated.View>
  );
}

function StoriesRow({ theme, stories, onAddStory, onOpenStory }) {
  const pickFromGallery = async () => {
    try {
      const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!perm.granted) {
        Alert.alert('Нет доступа', 'Разрешите доступ к галерее в настройках.');
        return;
      }
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images', 'videos'],
        quality: 1,
        allowsEditing: false,
      });
      if (result.canceled) return;
      const asset = result.assets[0];
      const isVideo = asset.type === 'video' || (asset.mimeType || '').startsWith('video');
      const ext = isVideo ? 'mp4' : 'jpg';
      let uri = asset.uri;
      try {
        const dest = FileSystem.cacheDirectory + `story_${Date.now()}.${ext}`;
        await FileSystem.copyAsync({ from: asset.uri, to: dest });
        uri = dest;
      } catch (e) {}
      onAddStory({
        uri,
        mediaType: isVideo ? 'video' : 'image',
        duration: isVideo ? 10000 : STORY_DURATION,
      });
    } catch (e) {
      Alert.alert('Ошибка', 'Не удалось открыть галерею: ' + (e.message || ''));
    }
  };

  return (
    <View style={{ paddingVertical: 10 }}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 16, gap: 12 }}>
        <TouchableOpacity onPress={pickFromGallery} style={styles.storyItem} activeOpacity={0.85}>
          <View style={[styles.storyRing, { borderColor: 'rgba(255,255,255,0.25)' }]}>
            <View style={[styles.storyInner, { backgroundColor: theme.card }]}>
              <Text style={{ fontSize: 26, color: theme.textSec, fontWeight: '300' }}>+</Text>
            </View>
          </View>
          <Text style={[styles.storyName, { color: theme.textSec }]} numberOfLines={1}>Ваша история</Text>
        </TouchableOpacity>

        {stories.map((s) => (
          <TouchableOpacity key={s.id} onPress={() => onOpenStory(s)} style={styles.storyItem} activeOpacity={0.85}>
            <View style={[styles.storyRing, { borderColor: '#FFF' }]}>
              <Image source={{ uri: s.uri }} style={styles.storyImage} />
            </View>
            <Text style={[styles.storyName, { color: theme.text }]} numberOfLines={1}>
              {s.author ? s.author.replace('@', '') : 'Вы'}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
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
        <View style={styles.storyProgressWrap}>
          <View style={{ height: 2, backgroundColor: '#FFFFFF', width: `${progress * 100}%` }} />
        </View>

        <View style={styles.storyTopBar}>
          <Text style={{ color: '#FFFFFF', fontWeight: '600', fontSize: 14 }}>
            {story.author ? story.author.replace('@', '') : 'История'}
          </Text>
          <TouchableOpacity onPress={onClose} hitSlop={12}>
            <IconClose size={22} color="#FFFFFF" />
          </TouchableOpacity>
        </View>

        {story.mediaType === 'video' ? (
          <VideoPlayer uri={story.uri} style={{ width: '100%', height: '100%' }} contentFit="contain" autoPlay loop muted />
        ) : (
          <Image source={{ uri: story.uri }} style={{ width: '100%', height: '100%' }} resizeMode="contain" />
        )}

        {story.mediaType === 'video' ? (
          <View style={styles.storyVideoBadge}>
            <IconVideo size={14} color="#FFFFFF" />
            <Text style={{ color: '#FFFFFF', fontWeight: '500', fontSize: 11, letterSpacing: 0.5 }}>ВИДЕО</Text>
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
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 10, paddingHorizontal: 16 }}>
      {entries.map(([emoji, count]) => (
        <View key={emoji} style={[styles.reactionBadge, { backgroundColor: theme.card }]}>
          <Text style={{ color: theme.text, fontSize: 12, fontWeight: '500' }}>{emoji} {count}</Text>
        </View>
      ))}
    </View>
  );
}
function PostCard({
  theme, post, count, onTogglePostLike, onTogglePostReaction,
  onOpenComments, onOpenShare, onOpenUser, onOpenReport, onHidePost,
  savedPosts = [], onToggleSavePost,
}) {
  const [pickerOpen, setPickerOpen] = useState(false);
  const [burstKey, setBurstKey] = useState(0);

  const handleDouble = useCallback(() => {
    if (!post.liked) onTogglePostLike(post.id);
    setBurstKey((k) => k + 1);
  }, [post.id, post.liked, onTogglePostLike]);

  const handleTap = useDoubleTap(handleDouble);
  const isSaved = savedPosts.includes(post.id);

  return (
    <View style={styles.postWrap}>
      <View style={styles.postHeader}>
        <TouchableOpacity onPress={onOpenUser} activeOpacity={0.7} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 }}>
          <View style={[styles.postAvatar, { backgroundColor: theme.card, borderColor: theme.border }]}>
            <Text style={{ color: theme.primary, fontWeight: '900', fontSize: 16 }}>
              {(post.author || 'V')[0].toUpperCase()}
            </Text>
          </View>
          <View style={{ flex: 1 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
              <Text style={[styles.postAuthor, { color: theme.text }]} numberOfLines={1}>
                {post.author}
              </Text>
              <View style={styles.postVerified}>
                <IconCheck size={9} color="#FFF" />
              </View>
            </View>
            <Text style={[styles.postMeta, { color: theme.textSec }]} numberOfLines={1}>
              @{String(post.author || '').replace('@', '')} · 2 ч. назад
            </Text>
          </View>
        </TouchableOpacity>

        <TouchableOpacity
          hitSlop={10}
          onPress={() =>
            Alert.alert('Пост', 'Выберите действие', [
              { text: 'Пожаловаться', onPress: () => onOpenReport && onOpenReport('post', post) },
              { text: 'Не интересно', onPress: () => onHidePost && onHidePost(post.id) },
              { text: 'Отмена', style: 'cancel' },
            ])
          }
        >
          <IconMore size={20} color={theme.text} />
        </TouchableOpacity>
      </View>

      {post.caption ? (
        <Text style={[styles.postCaption, { color: theme.text }]}>
          {filterText(post.caption)}
        </Text>
      ) : null}

      <Pressable onPress={handleTap} onLongPress={() => setPickerOpen(true)} delayLongPress={280}>
        <View style={[styles.postMedia, { backgroundColor: theme.card }]}>
          {post.mediaUri ? (
            (post.mediaType === 'video' || post.type === 'Видео') ? (
              <VideoPlayer
                uri={post.mediaUri}
                style={{ width: '100%', height: '100%' }}
                contentFit="cover"
                autoPlay
                loop
                muted
              />
            ) : (
              <Image source={{ uri: post.mediaUri }} style={{ width: '100%', height: '100%' }} resizeMode="cover" />
            )
          ) : (
            <View style={styles.postMediaFallback}>
              <Text style={{ color: '#FFF', fontWeight: '700', fontSize: 14 }}>[{post.type}]</Text>
            </View>
          )}

          <View style={styles.postCounter}>
            <Text style={{ color: '#FFF', fontSize: 11, fontWeight: '600' }}>1 / 1</Text>
          </View>

          <HeartBurst trigger={burstKey} />
        </View>
      </Pressable>

      <View style={styles.postActions}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 20 }}>
          <TouchableOpacity onPress={() => onTogglePostLike(post.id)} style={styles.actionBtn} activeOpacity={0.75}>
            <IconHeart size={21} color={post.liked ? theme.danger : theme.text} filled={post.liked} />
            <Text style={[styles.actionText, { color: theme.text }]}>{formatCount(post.likes)}</Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={onOpenComments} style={styles.actionBtn} activeOpacity={0.75}>
            <IconComment size={20} color={theme.text} />
            <Text style={[styles.actionText, { color: theme.text }]}>{formatCount(count)}</Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={onOpenShare} style={styles.actionBtn} activeOpacity={0.75}>
            <IconRepost size={20} color={theme.text} />
            <Text style={[styles.actionText, { color: theme.text }]}>{formatCount(post.shares || count)}</Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={onOpenShare} style={styles.actionBtn} activeOpacity={0.75}>
            <IconSend size={20} color={theme.text} />
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          onPress={() => onToggleSavePost && onToggleSavePost(post.id)}
          activeOpacity={0.75}
          hitSlop={8}
        >
          <IconBookmark size={20} color={isSaved ? theme.primary : theme.text} filled={isSaved} />
        </TouchableOpacity>
      </View>

      <ReactionBadges theme={theme} reactions={post.reactions} />

      {pickerOpen ? (
        <View style={[styles.reactionPicker, { backgroundColor: theme.card }]}>
          {QUICK_EMOJIS.map((e) => (
            <TouchableOpacity
              key={e}
              onPress={() => { onTogglePostReaction(post.id, e); setPickerOpen(false); }}
              style={{ padding: 6 }}
            >
              <Text style={{ fontSize: 22 }}>{e}</Text>
            </TouchableOpacity>
          ))}
        </View>
      ) : null}
    </View>
  );
}

function ReelCard({
  theme, reel, count, height,
  onToggleReelLike, onToggleReelReaction,
  onOpenComments, onOpenShare, onOpenUser, onOpenReport, onHideReel,
  savedPosts = [], onToggleSavePost, onToggleSubscribe, subscribedAuthors = [],
}) {
  const [pickerOpen, setPickerOpen] = useState(false);
  const [burstKey, setBurstKey] = useState(0);

  const handleDouble = useCallback(() => {
    if (!reel.liked) onToggleReelLike(reel.id);
    setBurstKey((k) => k + 1);
  }, [reel.id, reel.liked, onToggleReelLike]);

  const handleTap = useDoubleTap(handleDouble);
  const isSaved = savedPosts.includes(reel.id);
  const cleanAuthor = String(reel.author || '').replace('@', '');
  const isFollowed = subscribedAuthors.includes(cleanAuthor);

  return (
    <View style={{ width: '100%', height, backgroundColor: '#000' }}>
      <Pressable onPress={handleTap} onLongPress={() => setPickerOpen(true)} delayLongPress={280} style={{ flex: 1 }}>
        {reel.mediaUri ? (
          (reel.mediaType === 'video') ? (
            <VideoPlayer
              uri={reel.mediaUri}
              style={[StyleSheet.absoluteFill, { width: '100%', height: '100%' }]}
              contentFit="cover"
              autoPlay
              loop
              muted
            />
          ) : (
            <Image
              source={{ uri: reel.mediaUri }}
              style={[StyleSheet.absoluteFill, { width: '100%', height: '100%' }]}
              resizeMode="cover"
            />
          )
        ) : (
          <View style={[StyleSheet.absoluteFill, { backgroundColor: '#0b1220', justifyContent: 'center', alignItems: 'center' }]}>
            <Text style={{ color: 'rgba(255,255,255,0.6)', fontWeight: '700', fontSize: 16 }}>[РИЛС]</Text>
          </View>
        )}

        <View style={[StyleSheet.absoluteFill, styles.reelShade]} />

        <HeartBurst trigger={burstKey} />

        {/* Правая панель действий */}
        <View style={styles.reelActions}>
          <TouchableOpacity onPress={() => onToggleReelLike(reel.id)} style={styles.reelAction} activeOpacity={0.8}>
            <IconHeart size={30} color={reel.liked ? '#FF3B5C' : '#FFFFFF'} filled={reel.liked} />
            <Text style={styles.reelActionCount}>{formatCount(reel.likes || 0)}</Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={onOpenComments} style={styles.reelAction} activeOpacity={0.8}>
            <IconComment size={28} color="#FFFFFF" />
            <Text style={styles.reelActionCount}>{formatCount(count)}</Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={onOpenShare} style={styles.reelAction} activeOpacity={0.8}>
            <IconRepost size={28} color="#FFFFFF" />
            <Text style={styles.reelActionCount}>{formatCount(reel.shares || count)}</Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={onOpenShare} style={styles.reelAction} activeOpacity={0.8}>
            <IconSend size={28} color="#FFFFFF" />
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => onToggleSavePost && onToggleSavePost(reel.id)}
            style={styles.reelAction}
            activeOpacity={0.8}
          >
            <IconBookmark size={28} color={isSaved ? theme.primary : '#FFFFFF'} filled={isSaved} />
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() =>
              Alert.alert('Рилс', 'Выберите действие', [
                { text: 'Больше не показывать', onPress: () => onHideReel && onHideReel(reel.id) },
                { text: 'Пожаловаться', onPress: () => onOpenReport && onOpenReport('reel', reel) },
                { text: 'Отмена', style: 'cancel' },
              ])
            }
            style={styles.reelAction}
            activeOpacity={0.8}
          >
            <IconMore size={24} color="#FFFFFF" />
          </TouchableOpacity>
        </View>

        {/* Низ: автор, подпись, аудио */}
        <View style={styles.reelBottom}>
          <View style={styles.reelAuthorRow}>
            <TouchableOpacity onPress={onOpenUser} activeOpacity={0.85} style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <View style={styles.reelAvatar}>
                <Text style={{ color: '#FFF', fontWeight: '900', fontSize: 15 }}>{cleanAuthor[0]?.toUpperCase()}</Text>
              </View>
              <Text style={styles.reelAuthor}>{cleanAuthor}</Text>
              <View style={styles.reelVerified}>
                <IconCheck size={9} color="#FFF" />
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => onToggleSubscribe && onToggleSubscribe(cleanAuthor)}
              style={[styles.reelFollowBtn, isFollowed && { backgroundColor: 'rgba(255,255,255,0.2)' }]}
              activeOpacity={0.8}
            >
              <Text style={styles.reelFollowText}>{isFollowed ? 'Вы подписаны' : 'Подписаться'}</Text>
            </TouchableOpacity>
          </View>

          {reel.title ? (
            <Text style={styles.reelCaption} numberOfLines={2}>
              {filterText(reel.title)}
            </Text>
          ) : null}

          <View style={styles.audioPill}>
            <View style={styles.audioIcon}>
              <Text style={{ fontSize: 10 }}>♪</Text>
            </View>
            <Text style={styles.audioText}>Original Audio · Vest</Text>
          </View>
        </View>

        {pickerOpen ? (
          <View style={styles.reelReactionPicker}>
            {QUICK_EMOJIS.map((e) => (
              <TouchableOpacity key={e} onPress={() => { onToggleReelReaction(reel.id, e); setPickerOpen(false); }} style={{ padding: 6 }}>
                <Text style={{ fontSize: 22 }}>{e}</Text>
              </TouchableOpacity>
            ))}
          </View>
        ) : null}
      </Pressable>
    </View>
  );
}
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
      <View key={title} style={{ marginBottom: 18 }}>
        <Text style={styles.notifGroupTitle}>{title}</Text>
        {items.map((n) => (
          <TouchableOpacity
            key={n.id}
            onPress={() => onOpenItem && onOpenItem(n)}
            style={styles.notifRow}
          >
            <View style={[styles.notifAvatar, { backgroundColor: theme.card }]}>
              <Text style={{ color: theme.primary, fontWeight: '700', fontSize: 14 }}>
                {(n.author || '?')[0].toUpperCase()}
              </Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ color: theme.text, fontSize: 14, lineHeight: 19 }}>
                <Text style={{ fontWeight: '700' }}>@{n.author}</Text>
                {' '}
                <Text style={{ color: theme.textSec }}>
                  {n.type === 'post' ? 'выложил новый пост' : n.type === 'reel' ? 'выложил новый рилс' : 'упомянул вас'}
                </Text>
              </Text>
              <Text style={{ color: theme.textSec, fontSize: 11, marginTop: 2, fontWeight: '500' }}>{n.time}</Text>
            </View>
            {n.unread ? <View style={[styles.notifDot, { backgroundColor: theme.primary }]} /> : null}
          </TouchableOpacity>
        ))}
      </View>
    );
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'flex-end' }}>
        <TouchableOpacity style={{ flex: 1 }} activeOpacity={1} onPress={onClose} />
        <View style={[styles.sheetBase, { backgroundColor: theme.surface, height: '80%' }]}>
          <View style={styles.sheetHandleWrap}>
            <View style={[styles.sheetHandle, { backgroundColor: theme.muted }]} />
          </View>

          <View style={styles.sheetHeaderRow}>
            <Text style={{ color: theme.text, fontWeight: '900', fontSize: 22, letterSpacing: -0.3 }}>Уведомления</Text>
            <TouchableOpacity onPress={onMarkAllRead}>
              <Text style={{ color: theme.primary, fontWeight: '700', fontSize: 12 }}>Прочитать все</Text>
            </TouchableOpacity>
          </View>

          <View style={{ flexDirection: 'row', gap: 6, paddingHorizontal: 20, paddingBottom: 8 }}>
            {[
              { k: 'all', l: 'Все' },
              { k: 'subscriptions', l: 'Подписки' },
              { k: 'mentions', l: 'Упоминания' },
            ].map((t) => (
              <TouchableOpacity
                key={t.k}
                onPress={() => setTab(t.k)}
                style={[
                  styles.segmentTab,
                  { backgroundColor: tab === t.k ? theme.card : 'transparent' },
                ]}
              >
                <Text style={{ color: tab === t.k ? theme.text : theme.textSec, fontWeight: '600', fontSize: 12 }}>
                  {t.l}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <ScrollView style={{ paddingHorizontal: 20 }} contentContainerStyle={{ paddingBottom: 30 }}>
            {filtered.length === 0 ? (
              <Text style={{ color: theme.textSec, textAlign: 'center', marginTop: 50, fontSize: 14 }}>Пока тихо.</Text>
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
      (c.username || '').toLowerCase().includes(search.toLowerCase())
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
      <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'flex-end' }}>
        <TouchableOpacity style={{ flex: 1 }} activeOpacity={1} onPress={onClose} />
        <View style={[styles.sheetBase, { backgroundColor: theme.surface, paddingHorizontal: 20, paddingBottom: 30, maxHeight: '85%' }]}>
          <View style={styles.sheetHandleWrap}>
            <View style={[styles.sheetHandle, { backgroundColor: theme.muted }]} />
          </View>

          <View style={styles.sheetHeaderRow}>
            <TouchableOpacity onPress={onClose} hitSlop={10}>
              <IconClose size={20} color={theme.textSec} />
            </TouchableOpacity>
            <Text style={{ color: theme.text, fontWeight: '800', fontSize: 16 }}>Отправить</Text>
            <View style={{ width: 20 }} />
          </View>

          <View style={[styles.shareItemRow, { borderBottomColor: theme.border }]}>
            <View style={[styles.shareItemIcon, { backgroundColor: theme.card }]}>
              {item.type === 'Рилс' ? (
                <IconFilm size={18} color={theme.text} />
              ) : (
                <IconImage size={18} color={theme.text} />
              )}
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ color: theme.text, fontWeight: '600', fontSize: 13 }} numberOfLines={1}>{item.title}</Text>
              <Text style={{ color: theme.textSec, fontSize: 11, fontWeight: '500' }}>{item.type}</Text>
            </View>
          </View>

          <View style={[styles.searchInputWrap, { backgroundColor: theme.card }]}>
            <IconSearch size={14} color={theme.textSec} />
            <TextInput
              value={search}
              onChangeText={setSearch}
              placeholder="Поиск"
              placeholderTextColor={theme.textSec}
              style={{ flex: 1, color: theme.text, fontSize: 14, marginLeft: 8, paddingVertical: 0 }}
            />
          </View>

          {search.length === 0 ? (
            <View style={{ marginBottom: 16 }}>
              <Text style={styles.sectionMiniTitle}>Быстрая отправка</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 14 }}>
                {chats.slice(0, 6).map((c) => {
                  const isSelected = selected.includes(c.id);
                  return (
                    <TouchableOpacity key={c.id} onPress={() => toggleChat(c.id)} style={{ alignItems: 'center', width: 60 }}>
                      <View style={[styles.quickChatAvatar, {
                        backgroundColor: isSelected ? theme.primary : theme.card,
                        borderColor: theme.border,
                      }]}>
                        <Text style={{ color: isSelected ? '#FFF' : theme.text, fontWeight: '800', fontSize: 18 }}>
                          {c.name[0].toUpperCase()}
                        </Text>
                      </View>
                      <Text style={{ color: theme.textSec, fontSize: 10, marginTop: 6, fontWeight: '500' }} numberOfLines={1}>{c.name}</Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            </View>
          ) : null}

          <ScrollView style={{ maxHeight: 280 }} showsVerticalScrollIndicator={false}>
            {filteredChats.length === 0 ? (
              <Text style={{ color: theme.textSec, textAlign: 'center', padding: 20, fontSize: 13 }}>Никого не найдено</Text>
            ) : (
              filteredChats.map((c) => {
                const isSelected = selected.includes(c.id);
                return (
                  <TouchableOpacity
                    key={c.id}
                    onPress={() => toggleChat(c.id)}
                    style={[styles.shareChatRow, { borderBottomColor: theme.border }]}
                  >
                    <View style={[styles.shareChatAvatar, { backgroundColor: theme.card }]}>
                      <Text style={{ color: theme.primary, fontWeight: '800', fontSize: 14 }}>{c.name[0].toUpperCase()}</Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={{ color: theme.text, fontWeight: '700', fontSize: 14 }}>{c.name}</Text>
                      <Text style={{ color: theme.textSec, fontSize: 11 }}>{c.username}</Text>
                    </View>
                    <View style={[styles.shareCheck, {
                      borderColor: isSelected ? theme.primary : theme.muted,
                      backgroundColor: isSelected ? theme.primary : 'transparent',
                    }]}>
                      {isSelected ? <IconCheck size={12} color="#FFF" /> : null}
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
            <Text style={{ color: selected.length > 0 ? '#FFF' : theme.textSec, fontWeight: '800', fontSize: 14 }}>
              {selected.length > 0 ? `Отправить ${selected.length}` : 'Выберите чат'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}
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
        <View style={[styles.sheetBase, { backgroundColor: theme.surface, paddingHorizontal: 20, paddingBottom: 30, maxHeight: '85%' }]}>
          <View style={styles.sheetHandleWrap}>
            <View style={[styles.sheetHandle, { backgroundColor: theme.muted }]} />
          </View>

          <View style={styles.sheetHeaderRow}>
            <TouchableOpacity onPress={onClose} hitSlop={10}>
              <IconClose size={20} color={theme.textSec} />
            </TouchableOpacity>
            <Text style={{ color: theme.text, fontWeight: '800', fontSize: 16 }}>Поиск</Text>
            <View style={{ width: 20 }} />
          </View>

          <View style={[styles.searchInputWrap, { backgroundColor: theme.card, marginBottom: 16 }]}>
            <IconSearch size={14} color={theme.textSec} />
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder="Посты, рилсы, #хештеги..."
              placeholderTextColor={theme.textSec}
              style={{ flex: 1, color: theme.text, fontSize: 14, marginLeft: 10, paddingVertical: 0 }}
              autoFocus
            />
            {query.length > 0 ? (
              <TouchableOpacity onPress={() => setQuery('')}>
                <IconClose size={16} color={theme.textSec} />
              </TouchableOpacity>
            ) : null}
          </View>

          <View style={{ flexDirection: 'row', gap: 6, marginBottom: 18 }}>
            {[
              { k: 'all', l: 'Все' },
              { k: 'posts', l: 'Посты' },
              { k: 'reels', l: 'Рилсы' },
              { k: 'tags', l: 'Хештеги' },
            ].map((t) => (
              <TouchableOpacity
                key={t.k}
                onPress={() => setTab(t.k)}
                style={[styles.searchTabBtn, {
                  backgroundColor: tab === t.k ? theme.primary : 'transparent',
                  borderColor: tab === t.k ? theme.primary : theme.border,
                }]}
              >
                <Text style={{ color: tab === t.k ? '#FFF' : theme.text, fontWeight: '700', fontSize: 12 }}>{t.l}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <ScrollView style={{ maxHeight: 450 }} showsVerticalScrollIndicator={false}>
            {showTags && matchedTags.length > 0 ? (
              <View style={{ marginBottom: 22 }}>
                <Text style={styles.sectionMiniTitle}>
                  {hasQuery ? 'Хештеги' : 'Популярные хештеги'}
                </Text>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                  {matchedTags.map((t) => (
                    <TouchableOpacity
                      key={t.tag}
                      onPress={() => setQuery(t.tag)}
                      style={[styles.tagChip, { backgroundColor: theme.card }]}
                    >
                      <Text style={{ color: theme.primary, fontWeight: '700', fontSize: 13 }}>{t.tag}</Text>
                      <Text style={{ color: theme.textSec, fontSize: 11, fontWeight: '500' }}>{t.count}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            ) : null}

            {showPosts && matchedPosts.length > 0 ? (
              <View style={{ marginBottom: 22 }}>
                <Text style={styles.sectionMiniTitle}>Посты</Text>
                {matchedPosts.map((p) => (
                  <View key={p.id} style={[styles.searchResultRow, { borderBottomColor: theme.border }]}>
                    <View style={[styles.searchResultIcon, { backgroundColor: theme.card }]}>
                      <IconImage size={16} color={theme.text} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={{ color: theme.text, fontWeight: '700', fontSize: 13 }} numberOfLines={1}>
                        @{p.author}
                      </Text>
                      <Text style={{ color: theme.textSec, fontSize: 12 }} numberOfLines={1}>
                        {filterText(p.caption)}
                      </Text>
                    </View>
                  </View>
                ))}
              </View>
            ) : null}

            {showReels && matchedReels.length > 0 ? (
              <View style={{ marginBottom: 22 }}>
                <Text style={styles.sectionMiniTitle}>Рилсы</Text>
                {matchedReels.map((r) => (
                  <View key={r.id} style={[styles.searchResultRow, { borderBottomColor: theme.border }]}>
                    <View style={[styles.searchResultIcon, { backgroundColor: theme.card }]}>
                      <IconFilm size={16} color={theme.text} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={{ color: theme.text, fontWeight: '700', fontSize: 13 }} numberOfLines={1}>
                        {r.author.replace('@', '')}
                      </Text>
                      <Text style={{ color: theme.textSec, fontSize: 12 }} numberOfLines={1}>
                        {filterText(r.title)}
                      </Text>
                    </View>
                  </View>
                ))}
              </View>
            ) : null}

            {hasQuery && matchedPosts.length === 0 && matchedReels.length === 0 && matchedTags.length === 0 ? (
              <Text style={{ color: theme.textSec, textAlign: 'center', padding: 30, fontSize: 13 }}>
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
  subscribedAuthors = [],
  onToggleSubscribe,
  onOpenReport, onHidePost, onHideReel,
  savedPosts = [], onToggleSavePost,
}) {
  const { height: SCREEN_HEIGHT } = useWindowDimensions();

  useEffect(() => {
    if (onReelsModeChange) {
      onReelsModeChange(feedMode === 'reels');
    }
  }, [feedMode, onReelsModeChange]);

  const DEFAULT_COMMENTS = {
    '1': [
      { id: 'c1', author: 'anna_ton', text: 'Очень стильный дизайн, лучше чем в инсте!', time: '5 мин', likes: 4, liked: true },
      { id: 'c2', author: 'alex_design', text: 'Плавающая панель снизу просто топ 🔥', time: '2 мин', likes: 1, liked: false },
    ],
    r1: [
      { id: 'c3', author: 'maria_style', text: 'Жду когда можно будет залить свои рилсы 😍', time: '12 мин', likes: 7, liked: false },
    ],
  };

  const [commentsMap, setCommentsMap] = useState(DEFAULT_COMMENTS);
  const [commentsLoaded, setCommentsLoaded] = useState(false);

  useEffect(() => {
    (async () => {
      const saved = await loadState('commentsMap', DEFAULT_COMMENTS);
      setCommentsMap(saved || DEFAULT_COMMENTS);
      setCommentsLoaded(true);
    })();
  }, []);

  useEffect(() => {
    if (commentsLoaded) {
      saveState('commentsMap', commentsMap);
    }
  }, [commentsMap, commentsLoaded]);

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
  const reelListRef = useRef(null);
  const closeStory = useCallback(() => setActiveStory(null), []);

  const reelData = reelTab === 'foryou'
    ? reels
    : reelTab === 'friends'
    ? reels.filter((r) => subscribedAuthors.includes(r.author.replace('@', '')))
    : reels.filter((r) => subscribedAuthors.includes(r.author.replace('@', '')));

  const generatedNotifications = React.useMemo(() => {
    const now = Date.now();
    const result = [];

    posts.forEach((p, idx) => {
      if (subscribedAuthors.includes(p.author)) {
        result.push({
          id: `notif_post_${p.id}`,
          type: 'post',
          author: p.author,
          time: idx === 0 ? '5 мин' : idx === 1 ? '2 ч' : 'Вчера',
          date: new Date(now - idx * 3600 * 1000),
          fromSubscribed: true,
          postId: p.id,
        });
      }
    });

    reels.forEach((r, idx) => {
      const cleanAuthor = r.author.replace('@', '');
      if (subscribedAuthors.includes(cleanAuthor)) {
        result.push({
          id: `notif_reel_${r.id}`,
          type: 'reel',
          author: cleanAuthor,
          time: idx === 0 ? '10 мин' : idx === 1 ? '3 ч' : 'Вчера',
          date: new Date(now - (idx + 1) * 3600 * 1000),
          fromSubscribed: true,
          reelId: r.id,
        });
      }
    });

    return result.sort((a, b) => b.date - a.date);
  }, [posts, reels, subscribedAuthors]);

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
    if (n.type === 'reel') {
      setFeedMode('reels');
      if (n.reelId) setCommentItemId(n.reelId);
    } else if (n.type === 'post') {
      setFeedMode('posts');
      if (n.postId) setCommentItemId(n.postId);
    }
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
    <View style={{ flex: 1, backgroundColor: '#000' }}>
      {feedMode === 'reels' ? (
        <View style={{ flex: 1 }}>
          {/* Верхняя шапка как на скрине: гамбургер, Vest по центру, поиск */}
          <View style={styles.reelsTopHeader}>
            <TouchableOpacity hitSlop={8} style={{ zIndex: 2 }}>
              <View style={{ width: 22, gap: 5 }}>
                <View style={{ height: 2, backgroundColor: '#FFF', borderRadius: 1 }} />
                <View style={{ height: 2, width: 14, backgroundColor: '#FFF', borderRadius: 1 }} />
                <View style={{ height: 2, backgroundColor: '#FFF', borderRadius: 1 }} />
              </View>
            </TouchableOpacity>

            <Text style={styles.reelsHeaderTitle}>Vest</Text>

            <TouchableOpacity style={{ zIndex: 2 }} onPress={() => setSearchVisible(true)} hitSlop={8}>
              <IconSearch size={22} color="#FFF" />
            </TouchableOpacity>
          </View>

          {/* Табы Рилсы / Друзья / Подписки */}
          <View style={styles.reelsTabsRow}>
            {[
              { key: 'foryou', label: 'Рилсы' },
              { key: 'friends', label: 'Друзья' },
              { key: 'following', label: 'Подписки' },
            ].map((t) => {
              const active = reelTab === t.key;
              return (
                <TouchableOpacity
                  key={t.key}
                  onPress={() => setReelTab(t.key)}
                  activeOpacity={0.75}
                  style={styles.reelsTabBtn}
                >
                  <Text style={[styles.reelsTabText, active && { color: '#FFF', fontWeight: '800' }]}>
                    {t.label}
                  </Text>
                  {active ? <View style={styles.reelsTabLine} /> : null}
                </TouchableOpacity>
              );
            })}
          </View>

          {reelData.length === 0 ? (
            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: 30 }}>
              <Text style={{ color: '#FFF', fontSize: 16, fontWeight: '700', marginBottom: 6 }}>Пока тихо.</Text>
              <Text style={{ color: 'rgba(255,255,255,0.55)', fontSize: 13, textAlign: 'center' }}>
                Подпишитесь на авторов, чтобы видеть их рилсы здесь.
              </Text>
            </View>
          ) : (
            <FlatList
              key={reelTab}
              ref={reelListRef}
              data={reelData}
              keyExtractor={(item) => item.id}
              removeClippedSubviews={false}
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
                    onOpenReport={onOpenReport}
                    onHideReel={onHideReel}
                    savedPosts={savedPosts}
                    onToggleSavePost={onToggleSavePost}
                    onToggleSubscribe={onToggleSubscribe}
                    subscribedAuthors={subscribedAuthors}
                  />
                );
              }}
              disableIntervalMomentum={true}
              showsVerticalScrollIndicator={false}
              snapToInterval={SCREEN_HEIGHT}
              snapToAlignment="start"
              decelerationRate="fast"
              scrollEventThrottle={16}
              onViewableItemsChanged={onViewableItemsChanged}
              viewabilityConfig={viewabilityConfig}
              getItemLayout={(data, index) => ({
                length: SCREEN_HEIGHT,
                offset: SCREEN_HEIGHT * index,
                index,
              })}
            />
          )}
        </View>
      ) : (
        <View style={{ flex: 1 }}>
          <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: 110 }} showsVerticalScrollIndicator={false}>
            <View style={styles.feedHeader}>
              <TouchableOpacity hitSlop={8} style={{ zIndex: 2 }}>
                <View style={{ width: 22, gap: 5 }}>
                  <View style={{ height: 2, backgroundColor: theme.text, borderRadius: 1 }} />
                  <View style={{ height: 2, width: 14, backgroundColor: theme.text, borderRadius: 1 }} />
                  <View style={{ height: 2, backgroundColor: theme.text, borderRadius: 1 }} />
                </View>
              </TouchableOpacity>

              <Text style={[styles.feedTitle, { color: theme.text }]}>Vest</Text>

              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14, zIndex: 2 }}>
                <TouchableOpacity onPress={() => setSearchVisible(true)} hitSlop={8}>
                  <IconSearch size={22} color={theme.text} />
                </TouchableOpacity>
                <TouchableOpacity onPress={() => setNotifVisible(true)} hitSlop={8} style={{ position: 'relative' }}>
                  <IconBell size={22} color={theme.text} />
                  {unreadCount > 0 ? (
                    <View style={[styles.headerBadge, { backgroundColor: theme.danger, borderColor: theme.bg }]}>
                      <Text style={{ color: '#FFF', fontSize: 8, fontWeight: '900' }}>
                        {unreadCount > 9 ? '9+' : unreadCount}
                      </Text>
                    </View>
                  ) : null}
                </TouchableOpacity>
                <TouchableOpacity hitSlop={8} onPress={() => setViewingUser('vest_creator')}>
                  <View style={[styles.headerAvatar, { backgroundColor: theme.card, borderColor: theme.border }]}>
                    <Text style={{ color: theme.primary, fontWeight: '900', fontSize: 13 }}>V</Text>
                  </View>
                </TouchableOpacity>
              </View>
            </View>

            <StoriesRow theme={theme} stories={stories} onAddStory={onAddStory} onOpenStory={setActiveStory} />

            {posts.map((p, idx) => {
              const count = (commentsMap[p.id] || []).length;
              return (
                <React.Fragment key={p.id}>
                  {idx > 0 ? <View style={{ height: 1, backgroundColor: 'rgba(255,255,255,0.08)', marginHorizontal: 16, marginVertical: 6 }} /> : null}
                  <PostCard
                    theme={theme}
                    post={p}
                    count={count}
                    onTogglePostLike={onTogglePostLike}
                    onTogglePostReaction={onTogglePostReaction}
                    onOpenComments={() => setCommentItemId(p.id)}
                    onOpenShare={() => setShareItem({ id: p.id, title: p.caption, type: p.type, author: p.author, color: p.color })}
                    onOpenUser={() => setViewingUser(p.author)}
                    onOpenReport={onOpenReport}
                    onHidePost={onHidePost}
                    savedPosts={savedPosts}
                    onToggleSavePost={onToggleSavePost}
                  />
                </React.Fragment>
              );
            })}
          </ScrollView>
        </View>
      )}
      <StoryViewer story={activeStory} onClose={closeStory} />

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

      {/* Модалка комментариев */}
      <Modal visible={commentItemId !== null} transparent animationType="slide" onRequestClose={() => setCommentItemId(null)}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'flex-end' }}>
          <TouchableOpacity style={{ flex: 1 }} activeOpacity={1} onPress={() => setCommentItemId(null)} />
          <View style={[styles.sheetBase, { backgroundColor: theme.surface, height: '76%' }]}>
            <View style={styles.sheetHandleWrap}>
              <View style={[styles.sheetHandle, { backgroundColor: theme.muted }]} />
            </View>

            <View style={styles.commentsHeader}>
              <View style={{ width: 50 }} />
              <Text style={{ color: theme.text, fontWeight: '800', fontSize: 16 }}>Комментарии</Text>
              <TouchableOpacity onPress={() => setCommentItemId(null)} style={{ width: 50, alignItems: 'flex-end' }}>
                <Text style={{ color: theme.primary, fontWeight: '700', fontSize: 13 }}>Готово</Text>
              </TouchableOpacity>
            </View>

            <ScrollView style={{ flex: 1, paddingHorizontal: 20 }} contentContainerStyle={{ paddingVertical: 12 }}>
              {activeComments.length === 0 ? (
                <Text style={{ color: theme.textSec, textAlign: 'center', marginTop: 30, fontSize: 13 }}>Пока тихо.</Text>
              ) : null}

              {activeComments.map((c) => (
                <View key={c.id} style={styles.commentRow}>
                  <TouchableOpacity
                    onPress={() => { setCommentItemId(null); setViewingUser(c.author); }}
                    style={[styles.commentAvatar, { backgroundColor: theme.card }]}
                  >
                    <Text style={{ color: theme.primary, fontWeight: '800', fontSize: 12 }}>
                      {c.author[0].toUpperCase()}
                    </Text>
                  </TouchableOpacity>
                  <View style={{ flex: 1 }}>
                    <TouchableOpacity onPress={() => { setCommentItemId(null); setViewingUser(c.author); }}>
                      <Text style={{ color: theme.text, fontWeight: '700', fontSize: 13 }}>
                        @{c.author}{' '}
                        <Text style={{ color: theme.textSec, fontWeight: '400', fontSize: 11 }}>{c.time}</Text>
                      </Text>
                    </TouchableOpacity>
                    <Text style={{ color: theme.text, fontSize: 14, marginTop: 3, lineHeight: 20 }}>{c.text}</Text>
                    <TouchableOpacity onPress={() => setCommentText(`@${c.author} `)} style={{ marginTop: 6 }}>
                      <Text style={{ color: theme.textSec, fontSize: 11, fontWeight: '600' }}>Ответить</Text>
                    </TouchableOpacity>
                  </View>
                  <TouchableOpacity onPress={() => toggleCommentLike(c.id)} style={{ alignItems: 'center', paddingLeft: 8 }}>
                    <IconHeart size={14} color={c.liked ? theme.danger : theme.textSec} filled={c.liked} />
                    {c.likes > 0 ? (
                      <Text style={{ color: theme.textSec, fontSize: 10, fontWeight: '600' }}>{c.likes}</Text>
                    ) : null}
                  </TouchableOpacity>
                </View>
              ))}
            </ScrollView>

            <View style={[styles.quickEmojiRow, { borderTopColor: theme.border }]}>
              {QUICK_EMOJIS.map((em) => (
                <TouchableOpacity key={em} onPress={() => setCommentText(commentText + em)}>
                  <Text style={{ fontSize: 20 }}>{em}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <View style={[styles.commentInputRow, { borderTopColor: theme.border }]}>
              <View style={[styles.commentInputAvatar, { backgroundColor: theme.primary }]}>
                <Text style={{ color: '#FFF', fontWeight: '900', fontSize: 12 }}>V</Text>
              </View>
              <TextInput
                value={commentText}
                onChangeText={setCommentText}
                placeholder="Добавьте комментарий..."
                placeholderTextColor={theme.textSec}
                style={[styles.commentInput, { backgroundColor: theme.card, color: theme.text }]}
              />
              {commentText.trim().length > 0 ? (
                <TouchableOpacity
                  style={[styles.commentSendBtn, { backgroundColor: theme.primary }]}
                  onPress={sendComment}
                >
                  <IconArrowUp size={16} color="#FFF" />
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
        subscribedAuthors={subscribedAuthors}
        onToggleSubscribe={onToggleSubscribe}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  burstWrap: {
    position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
    justifyContent: 'center', alignItems: 'center',
  },

  storyItem: { alignItems: 'center', width: 68 },
  storyRing: {
    width: 66, height: 66, borderRadius: 33,
    borderWidth: 2, padding: 2,
    justifyContent: 'center', alignItems: 'center',
  },
  storyInner: {
    width: '100%', height: '100%', borderRadius: 30,
    justifyContent: 'center', alignItems: 'center',
  },
  storyImage: { width: '100%', height: '100%', borderRadius: 30 },
  storyName: { fontSize: 10.5, marginTop: 7, fontWeight: '500', maxWidth: 68 },

  storyProgressWrap: {
    position: 'absolute', top: 50, left: 16, right: 16,
    height: 2, backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 1, zIndex: 5, overflow: 'hidden',
  },
  storyTopBar: {
    position: 'absolute', top: 64, left: 16, right: 16,
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', zIndex: 5,
  },
  storyVideoBadge: {
    position: 'absolute', bottom: 50, alignSelf: 'center',
    backgroundColor: 'rgba(0,0,0,0.6)',
    paddingHorizontal: 14, paddingVertical: 6, borderRadius: 12,
    flexDirection: 'row', alignItems: 'center', gap: 6,
  },

  reactionBadge: {
    paddingHorizontal: 10, paddingVertical: 5, borderRadius: 10,
  },

  postWrap: { marginBottom: 18 },
  postHeader: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 16, paddingVertical: 8,
  },
  postAvatar: {
    width: 40, height: 40, borderRadius: 20,
    borderWidth: 1,
    justifyContent: 'center', alignItems: 'center',
  },
  postAuthor: { fontSize: 13.5, fontWeight: '800' },
  postVerified: {
    width: 14, height: 14, borderRadius: 7,
    backgroundColor: '#3B82F6',
    justifyContent: 'center', alignItems: 'center',
  },
  postMeta: { fontSize: 11, marginTop: 2 },
  postCaption: {
    fontSize: 14, lineHeight: 19,
    paddingHorizontal: 16, paddingBottom: 8,
  },
  postMedia: {
    width: '100%',
    aspectRatio: 4 / 5,
    overflow: 'hidden',
    position: 'relative',
  },
  postMediaFallback: {
    flex: 1, justifyContent: 'center', alignItems: 'center',
  },
  postCounter: {
    position: 'absolute', top: 12, right: 12,
    backgroundColor: 'rgba(0,0,0,0.6)',
    paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12,
  },

  postActions: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 16, paddingTop: 10,
  },
  actionBtn: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  actionText: { fontSize: 13, fontWeight: '600' },

  reactionPicker: {
    flexDirection: 'row', justifyContent: 'space-around',
    marginHorizontal: 12, marginTop: 10, paddingVertical: 10, borderRadius: 14,
  },

  /* ===== РИЛСЫ (1-в-1) ===== */
  reelsTopHeader: {
    position: 'absolute', top: 48, left: 0, right: 0, zIndex: 20,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 16, height: 40,
  },
  reelsHeaderTitle: {
    position: 'absolute', left: 0, right: 0,
    textAlign: 'center',
    fontSize: 26, fontWeight: '900', color: '#FFF', letterSpacing: -1,
  },
  reelsTabsRow: {
    position: 'absolute', top: 94, left: 0, right: 0, zIndex: 20,
    flexDirection: 'row', justifyContent: 'center', gap: 26,
  },
  reelsTabBtn: { alignItems: 'center', paddingBottom: 8 },
  reelsTabText: { fontSize: 14, fontWeight: '600', color: 'rgba(255,255,255,0.55)' },
  reelsTabLine: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    height: 2, backgroundColor: '#FFF', borderRadius: 1,
  },

  reelShade: {
    backgroundColor: 'rgba(0,0,0,0.25)',
  },
  reelActions: {
    position: 'absolute', right: 12, bottom: 150,
    alignItems: 'center', gap: 20,
  },
  reelAction: { alignItems: 'center' },
  reelActionCount: {
    color: '#FFF', fontSize: 12, fontWeight: '700', marginTop: 4,
  },
  reelBottom: {
    position: 'absolute', left: 16, right: 76, bottom: 88,
  },
  reelAuthorRow: {
    flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 10,
  },
  reelAvatar: {
    width: 34, height: 34, borderRadius: 17,
    backgroundColor: '#111',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.25)',
    justifyContent: 'center', alignItems: 'center',
  },
  reelAuthor: { color: '#FFF', fontSize: 15, fontWeight: '800' },
  reelVerified: {
    width: 15, height: 15, borderRadius: 8,
    backgroundColor: '#3B82F6',
    justifyContent: 'center', alignItems: 'center',
  },
  reelFollowBtn: {
    marginLeft: 4,
    paddingHorizontal: 12, paddingVertical: 5,
    borderRadius: 10,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.35)',
  },
  reelFollowText: { color: '#FFF', fontSize: 12, fontWeight: '700' },
  reelCaption: {
    color: '#FFF', fontSize: 15, fontWeight: '500', marginBottom: 10,
  },
  audioPill: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(0,0,0,0.45)',
    paddingHorizontal: 12, paddingVertical: 6, borderRadius: 14,
  },
  audioIcon: {
    width: 20, height: 20, borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.15)',
    justifyContent: 'center', alignItems: 'center',
  },
  audioText: { color: '#FFF', fontSize: 12, fontWeight: '600' },

  reelReactionPicker: {
    position: 'absolute', bottom: 140, left: 16, right: 16,
    flexDirection: 'row', justifyContent: 'space-around',
    backgroundColor: 'rgba(10,10,10,0.9)',
    paddingVertical: 10, borderRadius: 16,
  },

  /* ===== ЛЕНТА ===== */
  feedHeader: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 16, paddingTop: 54, paddingBottom: 10,
    position: 'relative',
  },
  feedTitle: {
    position: 'absolute', left: 0, right: 0,
    textAlign: 'center',
    fontSize: 28, fontWeight: '900', letterSpacing: -1,
  },
  headerBadge: {
    position: 'absolute', top: -4, right: -6,
    minWidth: 16, height: 16, borderRadius: 8,
    borderWidth: 1.5,
    justifyContent: 'center', alignItems: 'center',
    paddingHorizontal: 3,
  },
  headerAvatar: {
    width: 34, height: 34, borderRadius: 17,
    borderWidth: 1,
    justifyContent: 'center', alignItems: 'center',
  },

  sheetBase: {
    borderTopLeftRadius: 24, borderTopRightRadius: 24,
    paddingTop: 12,
    overflow: 'hidden',
  },
  sheetHandleWrap: { alignItems: 'center', paddingBottom: 12 },
  sheetHandle: { width: 40, height: 4, borderRadius: 2 },
  sheetHeaderRow: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 20, paddingBottom: 12,
  },
  segmentTab: {
    paddingHorizontal: 14, paddingVertical: 6, borderRadius: 14,
  },

  notifGroupTitle: {
    fontSize: 11, fontWeight: '700',
    letterSpacing: 1.2, textTransform: 'uppercase',
    color: 'rgba(255,255,255,0.5)',
    marginBottom: 10, marginLeft: 4,
  },
  notifRow: {
    flexDirection: 'row', alignItems: 'center',
    paddingVertical: 12, gap: 12,
  },
  notifAvatar: {
    width: 38, height: 38, borderRadius: 19,
    justifyContent: 'center', alignItems: 'center',
  },
  notifDot: { width: 6, height: 6, borderRadius: 3 },

  shareItemRow: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    paddingVertical: 10, marginBottom: 14,
    borderBottomWidth: 0.5,
  },
  shareItemIcon: {
    width: 38, height: 38, borderRadius: 10,
    justifyContent: 'center', alignItems: 'center',
  },
  searchInputWrap: {
    flexDirection: 'row', alignItems: 'center',
    borderRadius: 12, paddingHorizontal: 12, paddingVertical: 10,
    marginBottom: 16,
  },
  sectionMiniTitle: {
    fontSize: 11, fontWeight: '800', letterSpacing: 1.2,
    textTransform: 'uppercase', marginBottom: 10,
    color: 'rgba(255,255,255,0.5)',
  },
  quickChatAvatar: {
    width: 52, height: 52, borderRadius: 26,
    borderWidth: 1,
    justifyContent: 'center', alignItems: 'center',
  },
  shareChatRow: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    paddingVertical: 12, borderBottomWidth: 0.5,
  },
  shareChatAvatar: {
    width: 40, height: 40, borderRadius: 20,
    justifyContent: 'center', alignItems: 'center',
  },
  shareCheck: {
    width: 22, height: 22, borderRadius: 11,
    borderWidth: 1.5,
    justifyContent: 'center', alignItems: 'center',
  },
  shareSendBtn: {
    marginTop: 16, paddingVertical: 14, borderRadius: 12,
    alignItems: 'center',
  },

  searchTabBtn: {
    paddingHorizontal: 14, paddingVertical: 6, borderRadius: 14, borderWidth: 1,
  },
  tagChip: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10,
  },
  searchResultRow: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    paddingVertical: 12, borderBottomWidth: 0.5,
  },
  searchResultIcon: {
    width: 36, height: 36, borderRadius: 10,
    justifyContent: 'center', alignItems: 'center',
  },

  commentsHeader: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 20, paddingBottom: 14,
  },
  commentRow: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 20 },
  commentAvatar: {
    width: 32, height: 32, borderRadius: 16,
    justifyContent: 'center', alignItems: 'center', marginRight: 12,
  },
  quickEmojiRow: {
    flexDirection: 'row', justifyContent: 'space-around',
    paddingVertical: 8, borderTopWidth: 0.5,
  },
  commentInputRow: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 20, paddingVertical: 12, borderTopWidth: 0.5,
  },
  commentInputAvatar: {
    width: 30, height: 30, borderRadius: 15,
    justifyContent: 'center', alignItems: 'center', marginRight: 10,
  },
  commentInput: {
    flex: 1, borderRadius: 20,
    paddingHorizontal: 14, paddingVertical: 8, fontSize: 14,
  },
  commentSendBtn: {
    width: 32, height: 32, borderRadius: 16,
    justifyContent: 'center', alignItems: 'center', marginLeft: 8,
  },
});
