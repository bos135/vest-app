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

const SHARE_CHATS = [
  { id: 'c1', name: 'Избранное', username: '@vest_creator' },
  { id: 'c2', name: 'VIP Клуб Vest', username: '@vip_club' },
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
    <Animated.View
      pointerEvents="none"
      style={{
        position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
        justifyContent: 'center', alignItems: 'center',
        opacity,
      }}
    >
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
    <View style={{ paddingVertical: 14 }}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, gap: 14 }}>
        <TouchableOpacity onPress={pickFromGallery} style={{ alignItems: 'center', width: 64 }} activeOpacity={0.85}>
          <View style={{
            width: 64, height: 64, borderRadius: 32,
            borderWidth: 1.5, borderStyle: 'dashed',
            borderColor: theme.muted,
            justifyContent: 'center', alignItems: 'center',
            backgroundColor: theme.surface,
          }}>
            <Text style={{ fontSize: 24, color: theme.primary, fontWeight: '300' }}>+</Text>
          </View>
          <Text style={{ color: theme.textSec, fontSize: 11, marginTop: 6, fontWeight: '500' }} numberOfLines={1}>
            Ваша
          </Text>
        </TouchableOpacity>

        {stories.map((s) => (
          <TouchableOpacity key={s.id} onPress={() => onOpenStory(s)} style={{ alignItems: 'center', width: 64 }} activeOpacity={0.85}>
            <View style={{
              width: 64, height: 64, borderRadius: 32,
              padding: 2,
              borderWidth: 1.5, borderColor: theme.primary,
              justifyContent: 'center', alignItems: 'center',
            }}>
              <Image source={{ uri: s.uri }} style={{ width: 56, height: 56, borderRadius: 28 }} />
            </View>
            <Text style={{ color: theme.textSec, fontSize: 11, marginTop: 6, fontWeight: '500' }} numberOfLines={1}>
              {s.author ? s.author.replace('@', '').replace('vest_', '') : 'Вы'}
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
        <View style={{
          position: 'absolute', top: 50, left: 16, right: 16,
          height: 2, backgroundColor: 'rgba(255,255,255,0.2)',
          borderRadius: 1, zIndex: 5, overflow: 'hidden',
        }}>
          <View style={{ height: 2, backgroundColor: '#FFFFFF', width: `${progress * 100}%` }} />
        </View>

        <View style={{
          position: 'absolute', top: 64, left: 16, right: 16,
          flexDirection: 'row', justifyContent: 'space-between',
          alignItems: 'center', zIndex: 5,
        }}>
          <Text style={{ color: '#FFFFFF', fontWeight: '600', fontSize: 14 }}>
            {story.author ? story.author.replace('@', '') : 'История'}
          </Text>
          <TouchableOpacity onPress={onClose} hitSlop={12}>
            <Text style={{ color: '#FFFFFF', fontSize: 22, fontWeight: '300' }}>✕</Text>
          </TouchableOpacity>
        </View>

        <Image source={{ uri: story.uri }} style={{ width: '100%', height: '100%' }} resizeMode="contain" />

        {story.mediaType === 'video' ? (
          <View style={{
            position: 'absolute', bottom: 50, alignSelf: 'center',
            backgroundColor: 'rgba(0,0,0,0.6)',
            paddingHorizontal: 14, paddingVertical: 6, borderRadius: 12,
          }}>
            <Text style={{ color: '#FFFFFF', fontWeight: '500', fontSize: 11, letterSpacing: 0.5 }}>🎬 ВИДЕО</Text>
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
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 10, paddingHorizontal: 20 }}>
      {entries.map(([emoji, count]) => (
        <View key={emoji} style={{
          backgroundColor: theme.card,
          paddingHorizontal: 10, paddingVertical: 5, borderRadius: 10,
        }}>
          <Text style={{ color: theme.text, fontSize: 12, fontWeight: '500' }}>{emoji} {count}</Text>
        </View>
      ))}
    </View>
  );
}
function PostCard({ theme, post, count, onTogglePostLike, onTogglePostReaction, onOpenComments, onOpenShare, onOpenUser, isSaved, onToggleSave }) {
  const [pickerOpen, setPickerOpen] = useState(false);
  const [burstKey, setBurstKey] = useState(0);

  const handleDouble = useCallback(() => {
    if (!post.liked) onTogglePostLike(post.id);
    setBurstKey((k) => k + 1);
  }, [post.id, post.liked, onTogglePostLike]);

  const handleTap = useDoubleTap(handleDouble);

  return (
    <View style={{ paddingBottom: 20 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 12, gap: 10 }}>
        <TouchableOpacity onPress={onOpenUser} activeOpacity={0.7}>
          <View style={{
            width: 36, height: 36, borderRadius: 18,
            backgroundColor: theme.card,
            justifyContent: 'center', alignItems: 'center',
            borderWidth: 1, borderColor: theme.border,
          }}>
            <Text style={{ color: theme.primary, fontWeight: '800', fontSize: 14 }}>{post.author[0].toUpperCase()}</Text>
          </View>
        </TouchableOpacity>
        <TouchableOpacity onPress={onOpenUser} activeOpacity={0.7} style={{ flex: 1 }}>
          <Text style={{ color: theme.text, fontWeight: '700', fontSize: 14 }}>{post.author}</Text>
          <Text style={{ color: theme.textSec, fontSize: 11, marginTop: 1 }}>{post.type}</Text>
        </TouchableOpacity>
        <TouchableOpacity hitSlop={10} onPress={() => setPickerOpen((v) => !v)}>
          <Text style={{ color: theme.textSec, fontSize: 18, fontWeight: '700' }}>⋯</Text>
        </TouchableOpacity>
      </View>

      <Pressable onPress={handleTap} onLongPress={() => setPickerOpen(true)} delayLongPress={280}>
        <View style={{ width: '100%', height: 400, backgroundColor: theme.card, overflow: 'hidden' }}>
          {post.mediaUri ? (
            <Image source={{ uri: post.mediaUri }} style={{ width: '100%', height: '100%' }} resizeMode="cover" />
          ) : (
            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
              <Text style={{ color: theme.textSec, fontWeight: '700', fontSize: 14 }}>[{post.type}]</Text>
            </View>
          )}
          {(post.mediaType === 'video' || post.type === 'Видео') ? (
            <View style={{
              position: 'absolute', top: '50%', left: '50%',
              marginLeft: -24, marginTop: -24,
              width: 48, height: 48, borderRadius: 24,
              backgroundColor: 'rgba(0,0,0,0.5)',
              justifyContent: 'center', alignItems: 'center',
            }}>
              <Text style={{ color: '#FFF', fontSize: 22 }}>▶</Text>
            </View>
          ) : null}
          <HeartBurst trigger={burstKey} />
        </View>
      </Pressable>

      <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingTop: 14, gap: 8 }}>
        <TouchableOpacity
          onPress={() => onTogglePostLike(post.id)}
          style={{
            flexDirection: 'row', alignItems: 'center', gap: 6,
            backgroundColor: theme.card,
            paddingHorizontal: 12, paddingVertical: 8, borderRadius: 12,
          }}
        >
          <Text style={{ fontSize: 16 }}>{post.liked ? '❤️' : '🤍'}</Text>
          <Text style={{ color: post.liked ? theme.danger : theme.text, fontWeight: '600', fontSize: 13 }}>{post.likes}</Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={onOpenComments}
          style={{
            flexDirection: 'row', alignItems: 'center', gap: 6,
            backgroundColor: theme.card,
            paddingHorizontal: 12, paddingVertical: 8, borderRadius: 12,
          }}
        >
          <Text style={{ fontSize: 15 }}>💬</Text>
          <Text style={{ color: theme.text, fontWeight: '600', fontSize: 13 }}>{count}</Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={onOpenShare}
          style={{
            flexDirection: 'row', alignItems: 'center', gap: 6,
            backgroundColor: theme.card,
            paddingHorizontal: 12, paddingVertical: 8, borderRadius: 12,
          }}
        >
          <Text style={{ fontSize: 15 }}>➤</Text>
          <Text style={{ color: theme.text, fontWeight: '600', fontSize: 13 }}>Отпр.</Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => onToggleSave && onToggleSave(post.id)}
          style={{
            marginLeft: 'auto',
            width: 36, height: 36, borderRadius: 18,
            backgroundColor: isSaved ? theme.primary : theme.card,
            justifyContent: 'center', alignItems: 'center',
          }}
        >
          <Text style={{ fontSize: 16, opacity: isSaved ? 1 : 0.6 }}>🔖</Text>
        </TouchableOpacity>
      </View>

      <View style={{ paddingHorizontal: 20, marginTop: 10 }}>
        <Text style={{ color: theme.text, fontSize: 14, lineHeight: 20 }}>
          <Text style={{ fontWeight: '700', color: theme.text }}>{post.author} </Text>
          {post.caption}
        </Text>
      </View>

      {count > 0 ? (
        <TouchableOpacity onPress={onOpenComments} style={{ paddingHorizontal: 20, marginTop: 6 }}>
          <Text style={{ color: theme.textSec, fontSize: 13 }}>
            Посмотреть все комментарии ({count})
          </Text>
        </TouchableOpacity>
      ) : null}

      <ReactionBadges theme={theme} reactions={post.reactions} />

      {pickerOpen ? (
        <View style={{
          flexDirection: 'row', justifyContent: 'space-around',
          marginHorizontal: 20, marginTop: 14, paddingVertical: 10,
          borderRadius: 14,
          backgroundColor: theme.card,
        }}>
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
    <View style={{ width: '100%', height, backgroundColor: theme.bg }}>
      <Pressable onPress={handleTap} onLongPress={() => setPickerOpen(true)} delayLongPress={280} style={{ flex: 1 }}>
        {reel.mediaUri ? (
          <Image
            source={{ uri: reel.mediaUri }}
            style={[StyleSheet.absoluteFill, { width: '100%', height: '100%' }]}
            resizeMode="cover"
          />
        ) : null}

        <View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(10,10,10,0.4)' }]} />

        {(reel.mediaType === 'video' || reel.mediaUri) ? (
          <View style={{
            position: 'absolute', top: '45%', left: '50%',
            marginLeft: -28, marginTop: -28,
            width: 56, height: 56, borderRadius: 28,
            backgroundColor: 'rgba(10,10,10,0.5)',
            justifyContent: 'center', alignItems: 'center',
          }}>
            <Text style={{ color: '#FFFFFF', fontSize: 24 }}>▶</Text>
          </View>
        ) : null}

        <HeartBurst trigger={burstKey} />

        <View style={{ position: 'absolute', left: 20, right: 80, bottom: 50 }}>
          <TouchableOpacity onPress={onOpenUser} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 12 }}>
            <View style={{
              width: 34, height: 34, borderRadius: 17,
              backgroundColor: theme.primary,
              justifyContent: 'center', alignItems: 'center',
            }}>
              <Text style={{ color: '#FFF', fontWeight: '800', fontSize: 14 }}>
                {reel.author.replace('@', '')[0].toUpperCase()}
              </Text>
            </View>
            <Text style={{ color: '#FFFFFF', fontWeight: '700', fontSize: 15 }}>
              {reel.author.replace('@', '')}
            </Text>
          </TouchableOpacity>
          <Text style={{ color: '#FFFFFF', fontSize: 14, fontWeight: '500', lineHeight: 20, marginBottom: 6 }}>
            {reel.title}
          </Text>
          <Text style={{ color: 'rgba(255,255,255,0.6)', fontSize: 11, fontWeight: '500', letterSpacing: 0.3 }}>
            {reel.views} просмотров
          </Text>
        </View>

        <View style={{ position: 'absolute', right: 16, bottom: 50, alignItems: 'center', gap: 24 }}>
          <TouchableOpacity onPress={() => onToggleReelLike(reel.id)} style={{ alignItems: 'center' }}>
            <Text style={{ fontSize: 28 }}>{reel.liked ? '❤️' : '🤍'}</Text>
            <Text style={{ color: '#FFFFFF', fontSize: 11, fontWeight: '700', marginTop: 4 }}>{reel.likes}</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={onOpenComments} style={{ alignItems: 'center' }}>
            <Text style={{ fontSize: 24 }}>💬</Text>
            <Text style={{ color: '#FFFFFF', fontSize: 11, fontWeight: '700', marginTop: 4 }}>{count}</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={onOpenShare} style={{ alignItems: 'center' }}>
            <Text style={{ fontSize: 24 }}>➤</Text>
            <Text style={{ color: '#FFFFFF', fontSize: 11, fontWeight: '700', marginTop: 4 }}>Отпр.</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => setPickerOpen((v) => !v)} style={{ alignItems: 'center' }}>
            <Text style={{ fontSize: 22, color: '#FFFFFF' }}>⋯</Text>
          </TouchableOpacity>
        </View>

        {pickerOpen ? (
          <View style={{
            position: 'absolute', bottom: 110, left: 16, right: 16,
            flexDirection: 'row', justifyContent: 'space-around',
            backgroundColor: 'rgba(10,10,10,0.9)',
            paddingVertical: 10, borderRadius: 16,
          }}>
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
        <Text style={{
          color: theme.textSec, fontWeight: '700', fontSize: 11,
          letterSpacing: 1.2, textTransform: 'uppercase',
          marginBottom: 10, marginLeft: 4,
        }}>
          {title}
        </Text>
        {items.map((n) => (
          <TouchableOpacity
            key={n.id}
            onPress={() => onOpenItem && onOpenItem(n)}
            style={{
              flexDirection: 'row', alignItems: 'center',
              paddingVertical: 12, paddingHorizontal: 4, gap: 12,
            }}
          >
            <View style={{
              width: 38, height: 38, borderRadius: 19,
              backgroundColor: theme.card,
              justifyContent: 'center', alignItems: 'center',
            }}>
              <Text style={{ color: theme.primary, fontWeight: '800', fontSize: 14 }}>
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
            {n.unread ? <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: theme.primary }} /> : null}
          </TouchableOpacity>
        ))}
      </View>
    );
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' }}>
        <TouchableOpacity style={{ flex: 1 }} activeOpacity={1} onPress={onClose} />
        <View style={{
          backgroundColor: theme.surface,
          borderTopLeftRadius: 24, borderTopRightRadius: 24,
          height: '80%',
        }}>
          <View style={{ alignItems: 'center', paddingTop: 12, paddingBottom: 6 }}>
            <View style={{ width: 36, height: 3, borderRadius: 2, backgroundColor: theme.muted }} />
          </View>

          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingBottom: 12 }}>
            <Text style={{ color: theme.text, fontWeight: '800', fontSize: 22, letterSpacing: -0.3 }}>Уведомления</Text>
            <TouchableOpacity onPress={onMarkAllRead}>
              <Text style={{ color: theme.primary, fontWeight: '700', fontSize: 12, letterSpacing: 0.3 }}>Прочитать все</Text>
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
                style={{
                  paddingHorizontal: 14, paddingVertical: 6, borderRadius: 14,
                  backgroundColor: tab === t.k ? theme.card : 'transparent',
                }}
              >
                <Text style={{ color: tab === t.k ? theme.text : theme.textSec, fontWeight: '600', fontSize: 12 }}>{t.l}</Text>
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
      <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' }}>
        <TouchableOpacity style={{ flex: 1 }} activeOpacity={1} onPress={onClose} />
        <View style={{
          backgroundColor: theme.surface,
          borderTopLeftRadius: 24, borderTopRightRadius: 24,
          paddingHorizontal: 20, paddingBottom: 30,
          maxHeight: '85%',
        }}>
          <View style={{ alignItems: 'center', paddingTop: 12, paddingBottom: 14 }}>
            <View style={{ width: 36, height: 3, borderRadius: 2, backgroundColor: theme.muted }} />
          </View>

          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
            <TouchableOpacity onPress={onClose} hitSlop={10}>
              <Text style={{ color: theme.textSec, fontSize: 20, fontWeight: '300' }}>✕</Text>
            </TouchableOpacity>
            <Text style={{ color: theme.text, fontWeight: '700', fontSize: 16 }}>Отправить</Text>
            <View style={{ width: 20 }} />
          </View>

          <View style={{
            flexDirection: 'row', alignItems: 'center', gap: 12,
            paddingVertical: 10, marginBottom: 16,
            borderBottomWidth: 0.5, borderBottomColor: theme.border,
          }}>
            <View style={{
              width: 38, height: 38, borderRadius: 10,
              backgroundColor: theme.card,
              justifyContent: 'center', alignItems: 'center',
            }}>
              <Text style={{ fontSize: 18 }}>{item.type === 'Рилс' ? '🎞' : '🖼'}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ color: theme.text, fontWeight: '600', fontSize: 13 }} numberOfLines={1}>{item.title}</Text>
              <Text style={{ color: theme.textSec, fontSize: 11, fontWeight: '500' }}>{item.type}</Text>
            </View>
          </View>

          <View style={{
            flexDirection: 'row', alignItems: 'center',
            backgroundColor: theme.card,
            borderRadius: 12, paddingHorizontal: 12, paddingVertical: 10,
            marginBottom: 16,
          }}>
            <Text style={{ fontSize: 13, color: theme.textSec }}>🔍</Text>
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
              <Text style={{
                color: theme.textSec, fontWeight: '700', fontSize: 11,
                letterSpacing: 1.2, textTransform: 'uppercase', marginBottom: 10,
              }}>
                Быстрая отправка
              </Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 14 }}>
                {chats.slice(0, 6).map((c) => {
                  const isSelected = selected.includes(c.id);
                  return (
                    <TouchableOpacity key={c.id} onPress={() => toggleChat(c.id)} style={{ alignItems: 'center', width: 60 }}>
                      <View style={{
                        width: 52, height: 52, borderRadius: 26,
                        backgroundColor: isSelected ? theme.primary : theme.card,
                        justifyContent: 'center', alignItems: 'center',
                        borderWidth: isSelected ? 0 : 1,
                        borderColor: theme.border,
                      }}>
                        <Text style={{ color: isSelected ? '#FFF' : theme.text, fontWeight: '700', fontSize: 18 }}>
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
                    style={{
                      flexDirection: 'row', alignItems: 'center', gap: 12,
                      paddingVertical: 12, paddingHorizontal: 4,
                      borderBottomWidth: 0.5, borderBottomColor: theme.border,
                    }}
                  >
                    <View style={{
                      width: 40, height: 40, borderRadius: 20,
                      backgroundColor: theme.card,
                      justifyContent: 'center', alignItems: 'center',
                    }}>
                      <Text style={{ color: theme.primary, fontWeight: '700', fontSize: 14 }}>{c.name[0].toUpperCase()}</Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={{ color: theme.text, fontWeight: '600', fontSize: 14 }}>{c.name}</Text>
                      <Text style={{ color: theme.textSec, fontSize: 11, fontWeight: '500' }}>{c.username}</Text>
                    </View>
                    <View style={{
                      width: 22, height: 22, borderRadius: 11,
                      borderWidth: 1.5,
                      borderColor: isSelected ? theme.primary : theme.muted,
                      backgroundColor: isSelected ? theme.primary : 'transparent',
                      justifyContent: 'center', alignItems: 'center',
                    }}>
                      {isSelected ? <Text style={{ color: '#FFF', fontSize: 12, fontWeight: '900' }}>✓</Text> : null}
                    </View>
                  </TouchableOpacity>
                );
              })
            )}
          </ScrollView>

          <TouchableOpacity
            style={{
              marginTop: 16, paddingVertical: 14, borderRadius: 12,
              alignItems: 'center',
              backgroundColor: selected.length > 0 ? theme.primary : theme.card,
            }}
            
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
      <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' }}>
        <TouchableOpacity style={{ flex: 1 }} activeOpacity={1} onPress={onClose} />
        <View style={{
          backgroundColor: theme.surface,
          borderTopLeftRadius: 24, borderTopRightRadius: 24,
          paddingHorizontal: 20, paddingBottom: 30,
          maxHeight: '85%',
        }}>
          <View style={{ alignItems: 'center', paddingTop: 12, paddingBottom: 14 }}>
            <View style={{ width: 36, height: 3, borderRadius: 2, backgroundColor: theme.muted }} />
          </View>

          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
            <TouchableOpacity onPress={onClose} hitSlop={10}>
              <Text style={{ color: theme.textSec, fontSize: 20, fontWeight: '300' }}>✕</Text>
            </TouchableOpacity>
            <Text style={{ color: theme.text, fontWeight: '700', fontSize: 16 }}>Отправить</Text>
            <View style={{ width: 20 }} />
          </View>

          <View style={{
            flexDirection: 'row', alignItems: 'center', gap: 12,
            paddingVertical: 10, marginBottom: 16,
            borderBottomWidth: 0.5, borderBottomColor: theme.border,
          }}>
            <View style={{
              width: 38, height: 38, borderRadius: 10,
              backgroundColor: theme.card,
              justifyContent: 'center', alignItems: 'center',
            }}>
              <Text style={{ fontSize: 18 }}>{item.type === 'Рилс' ? '🎞' : '🖼'}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ color: theme.text, fontWeight: '600', fontSize: 13 }} numberOfLines={1}>{item.title}</Text>
              <Text style={{ color: theme.textSec, fontSize: 11, fontWeight: '500' }}>{item.type}</Text>
            </View>
          </View>

          <View style={{
            flexDirection: 'row', alignItems: 'center',
            backgroundColor: theme.card,
            borderRadius: 12, paddingHorizontal: 12, paddingVertical: 10,
            marginBottom: 16,
          }}>
            <Text style={{ fontSize: 13, color: theme.textSec }}>🔍</Text>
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
              <Text style={{
                color: theme.textSec, fontWeight: '700', fontSize: 11,
                letterSpacing: 1.2, textTransform: 'uppercase', marginBottom: 10,
              }}>
                Быстрая отправка
              </Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 14 }}>
                {chats.slice(0, 6).map((c) => {
                  const isSelected = selected.includes(c.id);
                  return (
                    <TouchableOpacity key={c.id} onPress={() => toggleChat(c.id)} style={{ alignItems: 'center', width: 60 }}>
                      <View style={{
                        width: 52, height: 52, borderRadius: 26,
                        backgroundColor: isSelected ? theme.primary : theme.card,
                        justifyContent: 'center', alignItems: 'center',
                        borderWidth: isSelected ? 0 : 1,
                        borderColor: theme.border,
                      }}>
                        <Text style={{ color: isSelected ? '#FFF' : theme.text, fontWeight: '700', fontSize: 18 }}>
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
                    style={{
                      flexDirection: 'row', alignItems: 'center', gap: 12,
                      paddingVertical: 12, paddingHorizontal: 4,
                      borderBottomWidth: 0.5, borderBottomColor: theme.border,
                    }}
                  >
                    <View style={{
                      width: 40, height: 40, borderRadius: 20,
                      backgroundColor: theme.card,
                      justifyContent: 'center', alignItems: 'center',
                    }}>
                      <Text style={{ color: theme.primary, fontWeight: '700', fontSize: 14 }}>{c.name[0].toUpperCase()}</Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={{ color: theme.text, fontWeight: '600', fontSize: 14 }}>{c.name}</Text>
                      <Text style={{ color: theme.textSec, fontSize: 11, fontWeight: '500' }}>{c.username}</Text>
                    </View>
                    <View style={{
                      width: 22, height: 22, borderRadius: 11,
                      borderWidth: 1.5,
                      borderColor: isSelected ? theme.primary : theme.muted,
                      backgroundColor: isSelected ? theme.primary : 'transparent',
                      justifyContent: 'center', alignItems: 'center',
                    }}>
                      {isSelected ? <Text style={{ color: '#FFF', fontSize: 12, fontWeight: '900' }}>✓</Text> : null}
                    </View>
                  </TouchableOpacity>
                );
              })
            )}
          </ScrollView>

          <TouchableOpacity
            style={{
              marginTop: 16, paddingVertical: 14, borderRadius: 12,
              alignItems: 'center',
              backgroundColor: selected.length > 0 ? theme.primary : theme.card,
            }}
            onPress={handleSend}
            disabled={selected.length === 0}
          >
            <Text style={{
              color: selected.length > 0 ? '#FFF' : theme.textSec,
              fontWeight: '700', fontSize: 14,
            }}>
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
      <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' }}>
        <TouchableOpacity style={{ flex: 1 }} activeOpacity={1} onPress={onClose} />
        <View style={{
          backgroundColor: theme.surface,
          borderTopLeftRadius: 24, borderTopRightRadius: 24,
          paddingHorizontal: 20, paddingBottom: 30, paddingTop: 12,
          maxHeight: '85%',
        }}>
          <View style={{ alignItems: 'center', paddingBottom: 14 }}>
            <View style={{ width: 36, height: 3, borderRadius: 2, backgroundColor: theme.muted }} />
          </View>

          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
            <TouchableOpacity onPress={onClose} hitSlop={10}>
              <Text style={{ color: theme.textSec, fontSize: 20, fontWeight: '300' }}>✕</Text>
            </TouchableOpacity>
            <Text style={{ color: theme.text, fontWeight: '700', fontSize: 16 }}>Поиск</Text>
            <View style={{ width: 20 }} />
          </View>

          <View style={{
            flexDirection: 'row', alignItems: 'center',
            backgroundColor: theme.card,
            borderRadius: 12, paddingHorizontal: 12, paddingVertical: 12,
            marginBottom: 16,
          }}>
            <Text style={{ fontSize: 14, color: theme.textSec }}>🔍</Text>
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
                <Text style={{ color: theme.textSec, fontSize: 16 }}>✕</Text>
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
                style={{
                  paddingHorizontal: 14, paddingVertical: 6, borderRadius: 14,
                  backgroundColor: tab === t.k ? theme.primary : 'transparent',
                  borderWidth: 1,
                  borderColor: tab === t.k ? theme.primary : theme.border,
                }}
              >
                <Text style={{ color: tab === t.k ? '#FFF' : theme.text, fontWeight: '600', fontSize: 12 }}>{t.l}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <ScrollView style={{ maxHeight: 450 }} showsVerticalScrollIndicator={false}>
            {showTags && matchedTags.length > 0 ? (
              <View style={{ marginBottom: 22 }}>
                <Text style={{
                  color: theme.textSec, fontWeight: '700', fontSize: 11,
                  letterSpacing: 1.2, textTransform: 'uppercase', marginBottom: 10,
                }}>
                  {hasQuery ? 'Хештеги' : 'Популярные хештеги'}
                </Text>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                  {matchedTags.map((t) => (
                    <TouchableOpacity
                      key={t.tag}
                      onPress={() => setQuery(t.tag)}
                      style={{
                        flexDirection: 'row', alignItems: 'center', gap: 6,
                        paddingHorizontal: 12, paddingVertical: 8,
                        borderRadius: 10,
                        backgroundColor: theme.card,
                      }}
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
                <Text style={{
                  color: theme.textSec, fontWeight: '700', fontSize: 11,
                  letterSpacing: 1.2, textTransform: 'uppercase', marginBottom: 10,
                }}>
                  Посты
                </Text>
                {matchedPosts.map((p) => (
                  <View
                    key={p.id}
                    style={{
                      flexDirection: 'row', alignItems: 'center', gap: 12,
                      paddingVertical: 12,
                      borderBottomWidth: 0.5, borderBottomColor: theme.border,
                    }}
                  >
                    <View style={{
                      width: 36, height: 36, borderRadius: 10,
                      backgroundColor: theme.card,
                      justifyContent: 'center', alignItems: 'center',
                    }}>
                      <Text style={{ fontSize: 15 }}>🖼</Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={{ color: theme.text, fontWeight: '600', fontSize: 13 }} numberOfLines={1}>
                        @{p.author}
                      </Text>
                      <Text style={{ color: theme.textSec, fontSize: 12, fontWeight: '500' }} numberOfLines={1}>
                        {p.caption}
                      </Text>
                    </View>
                  </View>
                ))}
              </View>
            ) : null}

            {showReels && matchedReels.length > 0 ? (
              <View style={{ marginBottom: 22 }}>
                <Text style={{
                  color: theme.textSec, fontWeight: '700', fontSize: 11,
                  letterSpacing: 1.2, textTransform: 'uppercase', marginBottom: 10,
                }}>
                  Рилсы
                </Text>
                {matchedReels.map((r) => (
                  <View
                    key={r.id}
                    style={{
                      flexDirection: 'row', alignItems: 'center', gap: 12,
                      paddingVertical: 12,
                      borderBottomWidth: 0.5, borderBottomColor: theme.border,
                    }}
                  >
                    <View style={{
                      width: 36, height: 36, borderRadius: 10,
                      backgroundColor: theme.card,
                      justifyContent: 'center', alignItems: 'center',
                    }}>
                      <Text style={{ fontSize: 15 }}>🎞</Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={{ color: theme.text, fontWeight: '600', fontSize: 13 }} numberOfLines={1}>
                        {r.author.replace('@', '')}
                      </Text>
                      <Text style={{ color: theme.textSec, fontSize: 12, fontWeight: '500' }} numberOfLines={1}>
                        {r.title}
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
  savedPostIds = [],
  onToggleSave,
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
  const [feedFilter, setFeedFilter] = useState('all');
  const reelListRef = useRef(null);

  const reelData = reelTab === 'friends'
    ? reels.filter((r) => subscribedAuthors.includes(r.author.replace('@', '')))
    : reels;

  const visiblePosts = posts.filter((p) => {
    if (feedFilter === 'saved') return savedPostIds.includes(p.id);
    if (feedFilter === 'subscribed') {
      const clean = String(p.author || '').replace('@', '');
      return subscribedAuthors.includes(clean);
    }
    return true;
  });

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
        <View style={{ flex: 1 }}>
          <View style={{
            position: 'absolute', top: 50, left: 0, right: 0, zIndex: 10,
            flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
            paddingHorizontal: 20,
          }}>
            <TouchableOpacity onPress={() => setFeedMode('posts')} style={{ padding: 8 }}>
              <Text style={{ color: theme.text, fontSize: 22, fontWeight: '300' }}>‹</Text>
            </TouchableOpacity>
            <View style={{ flexDirection: 'row', gap: 20 }}>
              <TouchableOpacity onPress={() => setReelTab('foryou')}>
                <Text style={{
                  color: reelTab === 'foryou' ? theme.text : theme.textSec,
                  fontSize: 14, fontWeight: '700', letterSpacing: 0.3,
                }}>Для вас</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => setReelTab('friends')}>
                <Text style={{
                  color: reelTab === 'friends' ? theme.text : theme.textSec,
                  fontSize: 14, fontWeight: '700', letterSpacing: 0.3,
                }}>Друзья</Text>
              </TouchableOpacity>
            </View>
            <TouchableOpacity style={{ padding: 8 }} onPress={() => setSearchVisible(true)}>
              <Text style={{ color: theme.text, fontSize: 18 }}>🔍</Text>
            </TouchableOpacity>
          </View>

          {reelData.length === 0 ? (
            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: 30 }}>
              <Text style={{ color: theme.text, fontSize: 16, fontWeight: '700', marginBottom: 6 }}>Пока тихо.</Text>
              <Text style={{ color: theme.textSec, fontSize: 13, textAlign: 'center' }}>
                Подпишитесь на авторов, чтобы видеть их рилсы здесь.
              </Text>
            </View>
          ) : (
            <FlatList
              ref={reelListRef}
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
              onMomentumScrollEnd={(e) => {
                const offsetY = e.nativeEvent.contentOffset.y;
                const index = Math.round(offsetY / SCREEN_HEIGHT);
                const clamped = Math.max(0, Math.min(index, reelData.length - 1));
                if (Math.abs(offsetY - clamped * SCREEN_HEIGHT) > 5 && reelListRef.current) {
                  reelListRef.current.scrollToOffset({
                    offset: clamped * SCREEN_HEIGHT,
                    animated: true,
                  });
                }
              }}
            />
          )}

          <View style={{
            position: 'absolute', top: 92, left: 0, right: 0,
            flexDirection: 'row', justifyContent: 'center', gap: 4, zIndex: 10,
          }}>
            {reelData.map((r, i) => (
              <View
                key={r.id}
                style={{
                  width: i === activeReelIndex ? 20 : 6,
                  height: 3,
                  borderRadius: 2,
                  backgroundColor: i === activeReelIndex ? theme.primary : theme.muted,
                }}
              />
            ))}
          </View>
        </View>
      ) : (
        <View style={{ flex: 1 }}>
          <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: 110 }}>
            <View style={{
              flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
              paddingHorizontal: 20, paddingTop: 54, paddingBottom: 16,
            }}>
              <TouchableOpacity onPress={() => setSearchVisible(true)} hitSlop={8}>
                <Text style={{ fontSize: 22 }}>🔍</Text>
              </TouchableOpacity>

              <Text style={{
                fontSize: 30, fontWeight: '900',
                letterSpacing: -1, color: theme.text,
              }}>
                Vest
              </Text>

              <TouchableOpacity onPress={() => setNotifVisible(true)} hitSlop={8} style={{ position: 'relative' }}>
                <Text style={{ fontSize: 22 }}>🔔</Text>
                {unreadCount > 0 ? (
                  <View style={{
                    position: 'absolute', top: -2, right: -4,
                    minWidth: 14, height: 14, borderRadius: 7,
                    backgroundColor: theme.primary,
                    justifyContent: 'center', alignItems: 'center',
                    paddingHorizontal: 3,
                    borderWidth: 1.5, borderColor: theme.bg,
                  }}>
                    <Text style={{ color: '#FFF', fontSize: 8, fontWeight: '900' }}>
                      {unreadCount > 9 ? '9+' : unreadCount}
                    </Text>
                  </View>
                ) : null}
              </TouchableOpacity>
            </View>

            <StoriesRow theme={theme} stories={stories} onAddStory={onAddStory} onOpenStory={setActiveStory} />

            <TouchableOpacity style={{
              flexDirection: 'row', alignItems: 'center', gap: 12,
              marginHorizontal: 20, marginTop: 4, marginBottom: 16,
              backgroundColor: theme.surface, padding: 14, borderRadius: 16,
              borderWidth: 1, borderColor: theme.border,
            }}>
              <View style={{ width: 32, height: 32, borderRadius: 16, backgroundColor: theme.primary, justifyContent: 'center', alignItems: 'center' }}>
                <Text style={{ color: '#FFF', fontWeight: '800', fontSize: 14 }}>V</Text>
              </View>
              <Text style={{ color: theme.textSec, fontSize: 14, flex: 1 }}>Что у вас нового?</Text>
              <Text style={{ fontSize: 20 }}>🖼</Text>
            </TouchableOpacity>

            <View style={{ flexDirection: 'row', gap: 8, paddingHorizontal: 20, marginBottom: 14 }}>
              {[
                { key: 'all', label: 'Все' },
                { key: 'subscribed', label: 'Подписки' },
                { key: 'saved', label: 'Сохранённые' },
              ].map((f) => (
                <TouchableOpacity
                  key={f.key}
                  onPress={() => setFeedFilter(f.key)}
                  style={{
                    paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20,
                    backgroundColor: feedFilter === f.key ? theme.primary : theme.card,
                    borderWidth: 1, borderColor: theme.border,
                  }}
                >
                  <Text style={{ color: feedFilter === f.key ? '#FFF' : theme.text, fontWeight: '700', fontSize: 12 }}>
                    {f.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {visiblePosts.length === 0 ? (
              <View style={{ alignItems: 'center', paddingVertical: 60 }}>
                <Text style={{ fontSize: 40 }}>{feedFilter === 'saved' ? '🔖' : '📭'}</Text>
                <Text style={{ color: theme.textSec, marginTop: 10, fontSize: 13, textAlign: 'center' }}>
                  {feedFilter === 'saved' ? 'Нет сохранённых постов' : 'Пока пусто'}
                </Text>
              </View>
            ) : (
              visiblePosts.map((p) => {
                const count = (commentsMap[p.id] || []).length;
                return (
                  <PostCard
                    key={p.id}
                    theme={theme}
                    post={p}
                    count={count}
                    isSaved={savedPostIds.includes(p.id)}
                    onToggleSave={onToggleSave}
                    onTogglePostLike={onTogglePostLike}
                    onTogglePostReaction={onTogglePostReaction}
                    onOpenComments={() => setCommentItemId(p.id)}
                    onOpenShare={() => setShareItem({ id: p.id, title: p.caption, type: p.type, author: p.author, color: p.color })}
                    onOpenUser={() => setViewingUser(p.author)}
                  />
                );
              })
            )}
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
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' }}>
          <TouchableOpacity style={{ flex: 1 }} activeOpacity={1} onPress={() => setCommentItemId(null)} />
          <View style={{
            backgroundColor: theme.surface,
            borderTopLeftRadius: 24, borderTopRightRadius: 24,
            height: '76%',
          }}>
            <View style={{ alignItems: 'center', paddingTop: 12, paddingBottom: 6 }}>
              <View style={{ width: 36, height: 3, borderRadius: 2, backgroundColor: theme.muted }} />
            </View>
            <View style={{
              flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
              paddingHorizontal: 20, paddingBottom: 14,
            }}>
              <View style={{ width: 50 }} />
              <Text style={{ color: theme.text, fontWeight: '700', fontSize: 16 }}>Комментарии</Text>
              <TouchableOpacity onPress={() => setCommentItemId(null)} style={{ width: 50, alignItems: 'flex-end' }}>
                <Text style={{ color: theme.primary, fontWeight: '600', fontSize: 13 }}>Готово</Text>
              </TouchableOpacity>
            </View>

            <ScrollView style={{ flex: 1, paddingHorizontal: 20 }} contentContainerStyle={{ paddingVertical: 12 }}>
              {activeComments.length === 0 ? (
                <Text style={{ color: theme.textSec, textAlign: 'center', marginTop: 30, fontSize: 13 }}>Пока тихо.</Text>
              ) : null}
              {activeComments.map((c) => (
                <View key={c.id} style={{ flexDirection: 'row', alignItems: 'flex-start', marginBottom: 20 }}>
                  <TouchableOpacity
                    onPress={() => { setCommentItemId(null); setViewingUser(c.author); }}
                    style={{
                      width: 32, height: 32, borderRadius: 16,
                      backgroundColor: theme.card,
                      justifyContent: 'center', alignItems: 'center',
                      marginRight: 12,
                    }}
                  >
                    <Text style={{ color: theme.primary, fontWeight: '700', fontSize: 12 }}>{c.author[0].toUpperCase()}</Text>
                  </TouchableOpacity>
                  <View style={{ flex: 1 }}>
                    <TouchableOpacity onPress={() => { setCommentItemId(null); setViewingUser(c.author); }}>
                      <Text style={{ color: theme.text, fontWeight: '700', fontSize: 13 }}>
                        @{c.author} <Text style={{ color: theme.textSec, fontWeight: '400', fontSize: 11 }}>{c.time}</Text>
                      </Text>
                    </TouchableOpacity>
                    <Text style={{ color: theme.text, fontSize: 14, marginTop: 3, lineHeight: 20 }}>{c.text}</Text>
                    <TouchableOpacity onPress={() => setCommentText(`@${c.author} `)} style={{ marginTop: 6 }}>
                      <Text style={{ color: theme.textSec, fontSize: 11, fontWeight: '600' }}>Ответить</Text>
                    </TouchableOpacity>
                  </View>
                  <TouchableOpacity onPress={() => toggleCommentLike(c.id)} style={{ alignItems: 'center', paddingLeft: 8 }}>
                    <Text style={{ fontSize: 14 }}>{c.liked ? '❤️' : '🤍'}</Text>
                    {c.likes > 0 ? <Text style={{ color: theme.textSec, fontSize: 10, fontWeight: '600' }}>{c.likes}</Text> : null}
                  </TouchableOpacity>
                </View>
              ))}
            </ScrollView>

            <View style={{ flexDirection: 'row', justifyContent: 'space-around', paddingVertical: 8, borderTopWidth: 0.5, borderTopColor: theme.border }}>
              {QUICK_EMOJIS.map((em) => (
                <TouchableOpacity key={em} onPress={() => setCommentText(commentText + em)}>
                  <Text style={{ fontSize: 20 }}>{em}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 12, borderTopWidth: 0.5, borderTopColor: theme.border }}>
              <View style={{ width: 30, height: 30, borderRadius: 15, backgroundColor: theme.primary, justifyContent: 'center', alignItems: 'center', marginRight: 10 }}>
                <Text style={{ color: '#FFF', fontWeight: '800', fontSize: 12 }}>V</Text>
              </View>
              <TextInput
                value={commentText}
                onChangeText={setCommentText}
                placeholder="Добавьте комментарий..."
                placeholderTextColor={theme.textSec}
                style={{
                  flex: 1, backgroundColor: theme.card, color: theme.text,
                  borderRadius: 20, paddingHorizontal: 14, paddingVertical: 8,
                  fontSize: 14,
                }}
              />
              {commentText.trim().length > 0 ? (
                <TouchableOpacity
                  style={{ width: 32, height: 32, borderRadius: 16, backgroundColor: theme.primary, justifyContent: 'center', alignItems: 'center', marginLeft: 8 }}
                  onPress={sendComment}
                >
                  <Text style={{ color: '#FFF', fontSize: 16, fontWeight: '800' }}>↑</Text>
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

const styles = StyleSheet.create({});
