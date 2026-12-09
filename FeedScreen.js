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

// ===== Взрыв сердечек при двойном тапе =====
function HeartBurst({ trigger }) {
  const scale = useRef(new Animated.Value(0)).current;
  const opacity = useRef(new Animated.Value(0)).current;
  const y1 = useRef(new Animated.Value(0)).current;
  const y2 = useRef(new Animated.Value(0)).current;
  const y3 = useRef(new Animated.Value(0)).current;

  React.useEffect(() => {
    if (!trigger) return;

    scale.setValue(0);
    opacity.setValue(1);
    y1.setValue(0);
    y2.setValue(0);
    y3.setValue(0);

    Animated.parallel([
      Animated.spring(scale, { toValue: 1.3, friction: 4, useNativeDriver: true }),
      Animated.timing(y1, { toValue: -60, duration: 700, useNativeDriver: true }),
      Animated.timing(y2, { toValue: -90, duration: 800, useNativeDriver: true }),
      Animated.timing(y3, { toValue: -40, duration: 650, useNativeDriver: true }),
      Animated.timing(opacity, { toValue: 0, duration: 800, delay: 200, useNativeDriver: true }),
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
      }}
    >
      <Animated.Text style={{ position: 'absolute', fontSize: 90, transform: [{ scale }] }}>❤️</Animated.Text>
      <Animated.Text style={{ position: 'absolute', fontSize: 30, transform: [{ translateY: y1 }, { translateX: -40 }] }}>❤️</Animated.Text>
      <Animated.Text style={{ position: 'absolute', fontSize: 24, transform: [{ translateY: y2 }, { translateX: 50 }] }}>❤️</Animated.Text>
      <Animated.Text style={{ position: 'absolute', fontSize: 20, transform: [{ translateY: y3 }, { translateX: 20 }] }}>❤️</Animated.Text>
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
    <View style={{ paddingTop: 14, paddingBottom: 10 }}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 16, gap: 16 }}>
        {/* Ваша история — пунктирное кольцо */}
        <TouchableOpacity onPress={pickFromGallery} style={{ alignItems: 'center', width: 76 }} activeOpacity={0.8}>
          <View style={{
            width: 72, height: 72, borderRadius: 36,
            borderWidth: 2, borderStyle: 'dashed',
            borderColor: theme.muted,
            justifyContent: 'center', alignItems: 'center',
          }}>
            <View style={{
              width: 60, height: 60, borderRadius: 30,
              backgroundColor: theme.card,
              justifyContent: 'center', alignItems: 'center',
            }}>
              <Text style={{ fontSize: 24, color: theme.primary, fontWeight: '300' }}>+</Text>
            </View>
          </View>
          <Text style={{ color: theme.textSec, fontSize: 11, marginTop: 8 }} numberOfLines={1}>Ваша</Text>
        </TouchableOpacity>

        {/* Чужие истории — сплошное тёплое кольцо */}
        {stories.map((s) => (
          <TouchableOpacity key={s.id} onPress={() => onOpenStory(s)} style={{ alignItems: 'center', width: 76 }} activeOpacity={0.8}>
            <View style={{
              width: 72, height: 72, borderRadius: 36,
              padding: 3, justifyContent: 'center', alignItems: 'center',
              borderWidth: 2, borderColor: theme.primary,
            }}>
              <Image
                source={{ uri: s.uri }}
                style={{ width: 62, height: 62, borderRadius: 31, borderWidth: 2, borderColor: theme.bg }}
              />
            </View>
            <Text style={{ color: theme.textSec, fontSize: 11, marginTop: 8 }} numberOfLines={1}>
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
        {/* Прогресс-бар — тонкий, тёплый */}
        <View style={{
          position: 'absolute', top: 50, left: 12, right: 12,
          height: 2, backgroundColor: 'rgba(255,255,255,0.25)',
          borderRadius: 1, zIndex: 5, overflow: 'hidden',
        }}>
          <View style={{ height: 2, backgroundColor: '#F5F5F0', width: `${progress * 100}%` }} />
        </View>

        <View style={{
          position: 'absolute', top: 60, left: 12, right: 12,
          flexDirection: 'row', justifyContent: 'space-between',
          alignItems: 'center', zIndex: 5,
        }}>
          <Text style={{ color: '#FFF', fontWeight: '700', fontSize: 15 }}>
            {story.author || 'История'}
          </Text>
          <TouchableOpacity onPress={onClose} hitSlop={12}>
            <Text style={{ color: '#FFF', fontSize: 24, fontWeight: '300' }}>✕</Text>
          </TouchableOpacity>
        </View>

        <Image source={{ uri: story.uri }} style={{ width: '100%', height: '100%' }} resizeMode="contain" />

        {story.mediaType === 'video' ? (
          <View style={{
            position: 'absolute', bottom: 50, alignSelf: 'center',
            backgroundColor: 'rgba(0,0,0,0.6)',
            paddingHorizontal: 14, paddingVertical: 6, borderRadius: 14,
          }}>
            <Text style={{ color: '#FFF', fontWeight: '600', fontSize: 12 }}>🎬 Видео</Text>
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
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 8, paddingHorizontal: 14 }}>
      {entries.map(([emoji, count]) => (
        <View key={emoji} style={{
          backgroundColor: theme.card,
          paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10,
        }}>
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
    <View style={{
      backgroundColor: theme.bg,
      paddingHorizontal: 16,
      paddingTop: 16,
      paddingBottom: 14,
      borderBottomWidth: 0.5,
      borderBottomColor: theme.border,
    }}>
      {/* Шапка поста */}
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 12 }}>
        <TouchableOpacity onPress={onOpenUser} activeOpacity={0.7}>
          <View style={{
            width: 36, height: 36, borderRadius: 18,
            backgroundColor: theme.card,
            justifyContent: 'center', alignItems: 'center',
            borderWidth: 1, borderColor: theme.border,
          }}>
            <Text style={{ color: theme.primary, fontWeight: '800', fontSize: 14 }}>
              {post.author[0].toUpperCase()}
            </Text>
          </View>
        </TouchableOpacity>
        <TouchableOpacity onPress={onOpenUser} activeOpacity={0.7} style={{ flex: 1 }}>
          <Text style={{ color: theme.text, fontWeight: '700', fontSize: 15 }}>{post.author}</Text>
          <Text style={{ color: theme.textSec, fontSize: 11, marginTop: 1 }}>{post.type} • сейчас</Text>
        </TouchableOpacity>
        <TouchableOpacity hitSlop={10}>
          <Text style={{ color: theme.textSec, fontSize: 18, fontWeight: '700' }}>⋯</Text>
        </TouchableOpacity>
      </View>

      {/* Медиа — со скруглением, лёгкой тенью (не на всю ширину — живой дизайн) */}
      <Pressable onPress={handleTap} onLongPress={() => setPickerOpen(true)} delayLongPress={280}>
        <View style={{
          width: '100%', height: 360,
          backgroundColor: theme.card,
          borderRadius: 16,
          overflow: 'hidden',
        }}>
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
              <Text style={{ color: '#FFF', fontSize: 18 }}>▶</Text>
            </View>
          ) : null}
          <HeartBurst trigger={burstKey} />
        </View>
      </Pressable>

      {/* Действия — снизу слева, крупные иконки, тонкие */}
      <View style={{ flexDirection: 'row', alignItems: 'center', paddingTop: 12, gap: 20 }}>
        <TouchableOpacity onPress={() => onTogglePostLike(post.id)} hitSlop={8}>
          <Text style={{ fontSize: 24 }}>{post.liked ? '❤️' : '🤍'}</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={onOpenComments} hitSlop={8}>
          <Text style={{ fontSize: 22 }}>💬</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={onOpenShare} hitSlop={8}>
          <Text style={{ fontSize: 22 }}>➤</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => setPickerOpen((v) => !v)} hitSlop={8} style={{ marginLeft: 'auto' }}>
          <Text style={{ fontSize: 20 }}>😊</Text>
        </TouchableOpacity>
      </View>

      {/* Лайки — крупно, акцент */}
      <Text style={{ color: theme.text, fontWeight: '800', fontSize: 15, marginTop: 10 }}>
        {post.likes} <Text style={{ color: theme.textSec, fontWeight: '400', fontSize: 13 }}>отметок «Нравится»</Text>
      </Text>

      {/* Подпись */}
      <View style={{ marginTop: 6 }}>
        <Text style={{ color: theme.text, fontSize: 14, lineHeight: 20 }}>
          <Text style={{ fontWeight: '800', color: theme.primary }}>{post.author} </Text>
          {post.caption}
        </Text>
      </View>

      {/* Комментарии */}
      {count > 0 ? (
        <TouchableOpacity onPress={onOpenComments} style={{ marginTop: 6 }}>
          <Text style={{ color: theme.textSec, fontSize: 13 }}>
            Посмотреть все комментарии ({count})
          </Text>
        </TouchableOpacity>
      ) : null}

      <ReactionBadges theme={theme} reactions={post.reactions} />

      {pickerOpen ? (
        <View style={{
          flexDirection: 'row', justifyContent: 'space-around',
          marginTop: 12, padding: 10,
          borderRadius: 14, borderWidth: 1,
          backgroundColor: theme.card, borderColor: theme.border,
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

        {/* Мягкий тёплый оверлей */}
        <View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(14,14,16,0.35)' }]} />

        {(reel.mediaType === 'video' || reel.mediaUri) ? (
          <View style={{
            position: 'absolute',
            top: '45%',
            left: '50%',
            marginLeft: -32,
            marginTop: -32,
            width: 64,
            height: 64,
            borderRadius: 32,
            backgroundColor: 'rgba(14,14,16,0.55)',
            justifyContent: 'center',
            alignItems: 'center',
            borderWidth: 1,
            borderColor: 'rgba(245,245,240,0.2)',
          }}>
            <Text style={{ color: '#F5F5F0', fontSize: 26 }}>▶</Text>
          </View>
        ) : null}

        <HeartBurst trigger={burstKey} />

        {/* Инфо снизу слева */}
        <View style={{ position: 'absolute', left: 16, right: 80, bottom: 50 }}>
          <TouchableOpacity onPress={onOpenUser} style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 }}>
            <View style={{
              width: 40, height: 40, borderRadius: 20,
              backgroundColor: theme.primary,
              justifyContent: 'center', alignItems: 'center',
            }}>
              <Text style={{ color: theme.bg, fontWeight: '900', fontSize: 16 }}>
                {reel.author.replace('@', '')[0].toUpperCase()}
              </Text>
            </View>
            <Text style={{ color: '#F5F5F0', fontWeight: '800', fontSize: 16 }}>{reel.author}</Text>
          </TouchableOpacity>
          <Text style={{ color: '#F5F5F0', fontSize: 15, fontWeight: '600', marginBottom: 8, lineHeight: 20 }}>
            {reel.title}
          </Text>
          <Text style={{ color: 'rgba(245,245,240,0.7)', fontSize: 12 }}>
            👁 {reel.views} просмотров
          </Text>
        </View>

        {/* Кнопки справа — без кружков, тонкие, с числами */}
        <View style={{ position: 'absolute', right: 14, bottom: 50, alignItems: 'center', gap: 22 }}>
          <TouchableOpacity onPress={() => onToggleReelLike(reel.id)} style={{ alignItems: 'center', gap: 4 }}>
            <Text style={{ fontSize: 30 }}>{reel.liked ? '❤️' : '🤍'}</Text>
            <Text style={{ color: '#F5F5F0', fontSize: 12, fontWeight: '700' }}>{reel.likes}</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={onOpenComments} style={{ alignItems: 'center', gap: 4 }}>
            <Text style={{ fontSize: 26 }}>💬</Text>
            <Text style={{ color: '#F5F5F0', fontSize: 12, fontWeight: '700' }}>{count}</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={onOpenShare} style={{ alignItems: 'center', gap: 4 }}>
            <Text style={{ fontSize: 26 }}>➤</Text>
            <Text style={{ color: '#F5F5F0', fontSize: 12, fontWeight: '700' }}>Отпр.</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => setPickerOpen((v) => !v)} style={{ alignItems: 'center', gap: 4 }}>
            <Text style={{ fontSize: 24 }}>😊</Text>
          </TouchableOpacity>
        </View>

        {/* Панель эмодзи */}
        {pickerOpen ? (
          <View style={{
            position: 'absolute', bottom: 110, left: 16, right: 16,
            flexDirection: 'row', justifyContent: 'space-around',
            backgroundColor: 'rgba(14,14,16,0.9)',
            borderColor: theme.border, borderWidth: 1,
            padding: 10, borderRadius: 16,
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
      <View key={title} style={{ marginBottom: 14 }}>
        <Text style={{ color: theme.textSec, fontWeight: '700', fontSize: 11, letterSpacing: 1.2, marginBottom: 10, marginLeft: 2 }}>
          {title.toUpperCase()}
        </Text>
        {items.map((n) => (
          <TouchableOpacity
            key={n.id}
            onPress={() => onOpenItem && onOpenItem(n)}
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              padding: 12,
              borderRadius: 12,
              marginBottom: 6,
              backgroundColor: n.unread ? theme.card : 'transparent',
              gap: 12,
            }}
          >
            <View style={{
              width: 42, height: 42, borderRadius: 21,
              backgroundColor: theme.card,
              borderWidth: 1, borderColor: theme.border,
              justifyContent: 'center', alignItems: 'center',
            }}>
              <Text style={{ color: theme.primary, fontWeight: '800', fontSize: 15 }}>
                {(n.author || '?')[0].toUpperCase()}
              </Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ color: theme.text, fontSize: 14, lineHeight: 19 }}>
                <Text style={{ fontWeight: '800' }}>@{n.author}</Text>
                {' '}
                {n.type === 'post' ? 'выложил новый пост' : n.type === 'reel' ? 'выложил новый рилс' : 'упомянул вас'}
              </Text>
              <Text style={{ color: theme.textSec, fontSize: 12, marginTop: 2 }}>{n.time}</Text>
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
        <View style={[styles.notifSheet, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <View style={styles.dragHandleWrap}>
            <View style={[styles.dragHandle, { backgroundColor: theme.muted }]} />
          </View>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingBottom: 12 }}>
            <Text style={{ color: theme.text, fontWeight: '800', fontSize: 22, letterSpacing: -0.3 }}>Уведомления</Text>
            <TouchableOpacity onPress={onMarkAllRead}>
              <Text style={{ color: theme.primary, fontWeight: '700', fontSize: 13 }}>Прочитать</Text>
            </TouchableOpacity>
          </View>

          <View style={{ flexDirection: 'row', gap: 8, paddingHorizontal: 20, paddingVertical: 8 }}>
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
                  backgroundColor: tab === t.k ? theme.primary : theme.card,
                }}
              >
                <Text style={{ color: tab === t.k ? theme.bg : theme.text, fontWeight: '700', fontSize: 12 }}>{t.l}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <ScrollView style={{ paddingHorizontal: 20 }} contentContainerStyle={{ paddingBottom: 30 }}>
            {filtered.length === 0 ? (
              <Text style={{ color: theme.textSec, textAlign: 'center', marginTop: 40, fontSize: 14 }}>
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
            <View style={[styles.sharePreviewIcon, { backgroundColor: theme.bg }]}>
              <Text style={{ fontSize: 18 }}>{item.type === 'Рилс' ? '🎞' : '🖼'}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ color: theme.text, fontWeight: '700', fontSize: 13 }} numberOfLines={1}>{item.title}</Text>
              <Text style={{ color: theme.textSec, fontSize: 11 }}>{item.type} • @{item.author}</Text>
            </View>
          </View>

          <View style={[styles.shareSearchWrap, { backgroundColor: theme.card, borderColor: theme.border }]}>
            <Text style={{ fontSize: 14 }}>🔍</Text>
            <TextInput
              value={search}
              onChangeText={setSearch}
              placeholder="Поиск"
              placeholderTextColor={theme.textSec}
              style={{ flex: 1, color: theme.text, fontSize: 14, marginLeft: 8, paddingVertical: 0 }}
            />
          </View>

          {search.length === 0 ? (
            <View style={{ marginBottom: 14 }}>
              <Text style={{ color: theme.textSec, fontWeight: '700', fontSize: 11, letterSpacing: 1, marginBottom: 10, marginLeft: 2 }}>БЫСТРАЯ ОТПРАВКА</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 14, paddingHorizontal: 2 }}>
                {chats.slice(0, 6).map((c) => {
                  const isSelected = selected.includes(c.id);
                  return (
                    <TouchableOpacity key={c.id} onPress={() => toggleChat(c.id)} style={{ alignItems: 'center', width: 64 }}>
                      <View style={{
                        width: 56, height: 56, borderRadius: 28,
                        backgroundColor: theme.card,
                        borderWidth: 2,
                        borderColor: isSelected ? theme.primary : theme.border,
                        justifyContent: 'center', alignItems: 'center',
                      }}>
                        <Text style={{ color: isSelected ? theme.primary : theme.text, fontWeight: '800', fontSize: 20 }}>
                          {c.name[0].toUpperCase()}
                        </Text>
                      </View>
                      <Text style={{ color: theme.textSec, fontSize: 11, marginTop: 6 }} numberOfLines={1}>{c.name}</Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            </View>
          ) : null}

          <ScrollView style={{ maxHeight: 320 }} showsVerticalScrollIndicator={false}>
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
                      padding: 12, borderRadius: 12, marginBottom: 6,
                      backgroundColor: isSelected ? theme.card : 'transparent',
                      borderWidth: 1,
                      borderColor: isSelected ? theme.primary : theme.border,
                    }}
                  >
                    <View style={[styles.shareChatAvatar, { backgroundColor: theme.card, borderWidth: 1, borderColor: theme.border }]}>
                      <Text style={{ color: theme.primary, fontWeight: '800', fontSize: 15 }}>{c.name[0].toUpperCase()}</Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={{ color: theme.text, fontWeight: '700', fontSize: 14 }}>{c.name}</Text>
                      <Text style={{ color: theme.textSec, fontSize: 12 }}>{c.username}</Text>
                    </View>
                    <View style={{
                      width: 22, height: 22, borderRadius: 11,
                      borderWidth: 2,
                      borderColor: isSelected ? theme.primary : theme.border,
                      backgroundColor: isSelected ? theme.primary : 'transparent',
                      justifyContent: 'center', alignItems: 'center',
                    }}>
                      {isSelected ? <Text style={{ color: theme.bg, fontSize: 13, fontWeight: '900' }}>✓</Text> : null}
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
            <Text style={{ color: selected.length > 0 ? theme.bg : theme.textSec, fontWeight: '800', fontSize: 15 }}>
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
      <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' }}>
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
            <Text style={{ fontSize: 14 }}>🔍</Text>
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
                <Text style={{ color: theme.textSec, fontSize: 15 }}>✕</Text>
              </TouchableOpacity>
            ) : null}
          </View>

          <View style={{ flexDirection: 'row', gap: 8, marginBottom: 14 }}>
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
                  backgroundColor: tab === t.k ? theme.primary : theme.card,
                }}
              >
                <Text style={{ color: tab === t.k ? theme.bg : theme.text, fontWeight: '700', fontSize: 12 }}>{t.l}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <ScrollView style={{ maxHeight: 450 }} showsVerticalScrollIndicator={false}>
            {showTags && matchedTags.length > 0 ? (
              <View style={{ marginBottom: 18 }}>
                <Text style={{ color: theme.textSec, fontWeight: '700', fontSize: 11, letterSpacing: 1.2, marginBottom: 10 }}>
                  {hasQuery ? 'ХЕШТЕГИ' : 'ПОПУЛЯРНЫЕ ХЕШТЕГИ'}
                </Text>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                  {matchedTags.map((t) => (
                    <TouchableOpacity
                      key={t.tag}
                      onPress={() => setQuery(t.tag)}
                      style={{
                        flexDirection: 'row', alignItems: 'center', gap: 6,
                        paddingHorizontal: 12, paddingVertical: 8,
                        borderRadius: 12, borderWidth: 1,
                        backgroundColor: theme.card, borderColor: theme.border,
                      }}
                    >
                      <Text style={{ color: theme.primary, fontWeight: '700', fontSize: 13 }}>{t.tag}</Text>
                      <Text style={{ color: theme.textSec, fontSize: 11 }}>{t.count}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            ) : null}

            {showPosts && matchedPosts.length > 0 ? (
              <View style={{ marginBottom: 18 }}>
                <Text style={{ color: theme.textSec, fontWeight: '700', fontSize: 11, letterSpacing: 1.2, marginBottom: 10 }}>ПОСТЫ</Text>
                {matchedPosts.map((p) => (
                  <View
                    key={p.id}
                    style={{
                      flexDirection: 'row', alignItems: 'center', gap: 12,
                      padding: 12, borderRadius: 12, borderWidth: 1, marginBottom: 6,
                      backgroundColor: theme.card, borderColor: theme.border,
                    }}
                  >
                    <View style={{
                      width: 40, height: 40, borderRadius: 10,
                      backgroundColor: theme.bg,
                      justifyContent: 'center', alignItems: 'center',
                    }}>
                      <Text style={{ fontSize: 16 }}>🖼</Text>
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
              <View style={{ marginBottom: 18 }}>
                <Text style={{ color: theme.textSec, fontWeight: '700', fontSize: 11, letterSpacing: 1.2, marginBottom: 10 }}>РИЛСЫ</Text>
                {matchedReels.map((r) => (
                  <View
                    key={r.id}
                    style={{
                      flexDirection: 'row', alignItems: 'center', gap: 12,
                      padding: 12, borderRadius: 12, borderWidth: 1, marginBottom: 6,
                      backgroundColor: theme.card, borderColor: theme.border,
                    }}
                  >
                    <View style={{
                      width: 40, height: 40, borderRadius: 10,
                      backgroundColor: theme.bg,
                      justifyContent: 'center', alignItems: 'center',
                    }}>
                      <Text style={{ fontSize: 16 }}>🎞</Text>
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
              <Text style={{ color: theme.textSec, textAlign: 'center', padding: 20, fontSize: 13 }}>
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
        <View style={{ flex: 1, backgroundColor: theme.bg }}>
          <View style={{ position: 'absolute', top: 50, left: 0, right: 0, zIndex: 10, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16 }}>
            <TouchableOpacity onPress={() => setFeedMode('posts')} style={{ padding: 8 }}>
              <Text style={{ color: '#F5F5F0', fontSize: 22, fontWeight: '300' }}>‹</Text>
            </TouchableOpacity>
            <View style={{ flexDirection: 'row', gap: 18 }}>
              <TouchableOpacity onPress={() => setReelTab('foryou')}>
                <Text style={{ color: reelTab === 'foryou' ? '#F5F5F0' : 'rgba(245,245,240,0.5)', fontSize: 15, fontWeight: '800' }}>Для вас</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => setReelTab('friends')}>
                <Text style={{ color: reelTab === 'friends' ? '#F5F5F0' : 'rgba(245,245,240,0.5)', fontSize: 15, fontWeight: '800' }}>Друзья</Text>
              </TouchableOpacity>
            </View>
            <TouchableOpacity style={{ padding: 8 }} onPress={() => setSearchVisible(true)}>
              <Text style={{ color: '#F5F5F0', fontSize: 18 }}>🔍</Text>
            </TouchableOpacity>
          </View>

          {reelData.length === 0 ? (
            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 }}>
              <Text style={{ color: theme.text, fontSize: 16, fontWeight: '700', marginBottom: 8 }}>Пока нет рилсов от друзей</Text>
              <Text style={{ color: theme.textSec, fontSize: 13, textAlign: 'center' }}>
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
                  width: i === activeReelIndex ? 18 : 6,
                  height: 6,
                  borderRadius: 3,
                  backgroundColor: i === activeReelIndex ? theme.primary : 'rgba(245,245,240,0.3)',
                }}
              />
            ))}
          </View>
        </View>
      ) : (
        // ===== РЕЖИМ ПОСТОВ =====
        <View style={{ flex: 1 }}>
          {/* Табы — закреплены сверху */}
          <View style={{ flexDirection: 'row', gap: 8, paddingHorizontal: 16, paddingTop: 54, paddingBottom: 8, backgroundColor: theme.bg, zIndex: 10 }}>
            <TouchableOpacity
              onPress={() => setFeedMode('posts')}
              style={[styles.modePill, { backgroundColor: feedMode === 'posts' ? theme.primary : theme.card }]}
            >
              <Text style={{ fontSize: 12 }}>▦</Text>
              <Text style={{ color: feedMode === 'posts' ? theme.bg : theme.text, fontWeight: '700', fontSize: 13 }}>Посты</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => setFeedMode('reels')}
              style={[styles.modePill, { backgroundColor: feedMode === 'reels' ? theme.primary : theme.card }]}
            >
              <Text style={{ fontSize: 12 }}>🎞</Text>
              <Text style={{ color: feedMode === 'reels' ? theme.bg : theme.text, fontWeight: '700', fontSize: 13 }}>Рилсы</Text>
            </TouchableOpacity>
          </View>

          {/* Всё остальное — скроллится */}
          <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: 110 }}>
            {/* Шапка — уезжает вверх при скролле */}
            <View style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'center',
              paddingHorizontal: 16,
              paddingTop: 6,
              paddingBottom: 12,
            }}>
              <TouchableOpacity onPress={() => setSearchVisible(true)} hitSlop={8}>
                <Text style={{ fontSize: 20 }}>🔍</Text>
              </TouchableOpacity>

              <Text style={{ fontSize: 28, fontWeight: '900', letterSpacing: -0.5, color: theme.text }}>
                Vest<Text style={{ color: theme.primary }}>.</Text>
              </Text>

              <TouchableOpacity onPress={() => setNotifVisible(true)} hitSlop={8} style={{ position: 'relative' }}>
                <Text style={{ fontSize: 20 }}>🔔</Text>
                {unreadCount > 0 ? (
                  <View style={{
                    position: 'absolute',
                    top: -3,
                    right: -5,
                    minWidth: 16,
                    height: 16,
                    borderRadius: 8,
                    backgroundColor: theme.danger,
                    justifyContent: 'center',
                    alignItems: 'center',
                    paddingHorizontal: 4,
                    borderWidth: 1.5,
                    borderColor: theme.bg,
                  }}>
                    <Text style={{ color: '#FFF', fontSize: 9, fontWeight: '900' }}>
                      {unreadCount > 9 ? '9+' : unreadCount}
                    </Text>
                  </View>
                ) : null}
              </TouchableOpacity>
            </View>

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
              <View style={[styles.dragHandle, { backgroundColor: theme.muted }]} />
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
                    style={[styles.igAvatar, { backgroundColor: theme.card, borderWidth: 1, borderColor: theme.border }]}
                  >
                    <Text style={{ color: theme.primary, fontWeight: '800', fontSize: 14 }}>{c.author[0].toUpperCase()}</Text>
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
              <View style={[styles.igAvatarSmall, { backgroundColor: theme.primary }]}>
                <Text style={{ color: theme.bg, fontWeight: '800', fontSize: 13 }}>V</Text>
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
                  <Text style={{ color: theme.bg, fontSize: 18, fontWeight: '800' }}>↑</Text>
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
  modePill: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    paddingHorizontal: 14, paddingVertical: 7, borderRadius: 16,
  },
  notifSheet: { height: '80%', borderTopLeftRadius: 24, borderTopRightRadius: 24, borderTopWidth: 0.5 },
  dragHandleWrap: { alignItems: 'center', paddingTop: 12, paddingBottom: 6 },
  dragHandle: { width: 36, height: 3, borderRadius: 2, opacity: 0.6 },

  searchSheet: {
    borderTopLeftRadius: 24, borderTopRightRadius: 24, borderTopWidth: 0.5,
    paddingHorizontal: 20, paddingBottom: 30, paddingTop: 8,
    maxHeight: '85%',
  },

  shareOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  shareSheet: {
    borderTopLeftRadius: 24, borderTopRightRadius: 24, borderTopWidth: 0.5,
    paddingHorizontal: 20, paddingBottom: 30, paddingTop: 8,
    maxHeight: '85%',
  },
  shareHandle: {
    width: 36, height: 3, borderRadius: 2,
    backgroundColor: 'rgba(150,150,150,0.4)',
    alignSelf: 'center', marginBottom: 14,
  },
  shareHeader: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    marginBottom: 16,
  },
  sharePreview: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    borderWidth: 1, borderRadius: 14, padding: 12, marginBottom: 16,
  },
  sharePreviewIcon: {
    width: 42, height: 42, borderRadius: 12,
    justifyContent: 'center', alignItems: 'center',
  },
  shareSearchWrap: {
    flexDirection: 'row', alignItems: 'center',
    borderWidth: 1, borderRadius: 14, paddingHorizontal: 14, paddingVertical: 10,
    marginBottom: 16,
  },
  shareChatAvatar: {
    width: 44, height: 44, borderRadius: 22,
    justifyContent: 'center', alignItems: 'center',
  },
  shareSendBtn: {
    marginTop: 16, paddingVertical: 14, borderRadius: 14,
    alignItems: 'center',
  },

  sheetOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  igSheet: { height: '76%', borderTopLeftRadius: 24, borderTopRightRadius: 24, borderTopWidth: 0.5 },
  igHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, paddingBottom: 12, borderBottomWidth: 0.5 },
  igList: { flex: 1, paddingHorizontal: 16 },
    igCommentRow: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 18 },
  igAvatar: { width: 36, height: 36, borderRadius: 18, justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  igAvatarSmall: { width: 32, height: 32, borderRadius: 16, justifyContent: 'center', alignItems: 'center', marginRight: 10 },
  emojiBar: { flexDirection: 'row', justifyContent: 'space-around', paddingVertical: 8, borderTopWidth: 0.5 },
  igInputBar: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, paddingVertical: 10, borderTopWidth: 0.5 },
  igInput: { flex: 1, borderWidth: 1, borderRadius: 20, paddingHorizontal: 14, paddingVertical: 8, fontSize: 14 },
  igSendBtn: { width: 36, height: 36, borderRadius: 18, justifyContent: 'center', alignItems: 'center', marginLeft: 8 },
});
