import React, { useState, useRef, useCallback, useEffect } from 'react';
import {
  View, Text, TouchableOpacity, ScrollView, TextInput, Modal,
  KeyboardAvoidingView, Platform, StyleSheet, Pressable, Alert, Animated
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { CameraView, useCameraPermissions, useMicrophonePermissions } from 'expo-camera';
import UserProfileModal from './UserProfileModal';
import MessageMenu from './MessageMenu';
import VideoPlayer from './VideoPlayer';
import {
  IconSearch, IconVideo, IconPlay, IconSend, IconArrowUp,
  IconMore, IconClose, IconCheck, IconBack,
  IconPin, IconBell, IconBellOff, IconArchive, IconUnarchive, IconTrash,
  IconImage, IconFilm, IconChevronRight, IconPlus, IconLock, IconRepost,
} from './Icons';

const GLOBAL_USERS = [
  { id: 'u1', name: 'Алексей Дизайнер', username: '@alex_design', folder: 'personal', lastMsg: 'Нажмите, чтобы написать', time: 'онлайн' },
  { id: 'u2', name: 'Анна Крипто', username: '@anna_ton', folder: 'personal', lastMsg: 'Нажмите, чтобы написать', time: 'онлайн' },
  { id: 'u3', name: 'Мария Мода', username: '@maria_style', folder: 'personal', lastMsg: 'Нажмите, чтобы написать', time: 'был(а) недавно' },
];

const QUICK_EMOJIS = ['❤️', '🔥', '👏', '😂', '😍', '💎', '🚀'];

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

function StoryAvatar({ name, color, size = 52, hasStory = true, theme }) {
  const inner = size - 8;
  return (
    <View style={{
      width: size, height: size, borderRadius: size / 2,
      padding: 2,
      borderWidth: 2,
      borderColor: hasStory ? theme.primary : 'rgba(255,255,255,0.12)',
      justifyContent: 'center', alignItems: 'center',
    }}>
      <View style={{
        width: inner, height: inner, borderRadius: inner / 2,
        backgroundColor: color || '#1a1a1a',
        justifyContent: 'center', alignItems: 'center',
        borderWidth: 2, borderColor: '#000',
      }}>
        <Text style={{ color: '#FFF', fontWeight: '800', fontSize: inner * 0.38 }}>
          {(name || '?')[0].toUpperCase()}
        </Text>
      </View>
    </View>
  );
}

function VideoNote({ theme, message, size = 150 }) {
  if (message.mediaUri) {
    return (
      <View style={{ alignItems: 'center' }}>
        <View style={{
          width: size, height: size, borderRadius: size / 2,
          borderWidth: 2, borderColor: 'rgba(255,255,255,0.2)',
          overflow: 'hidden',
          backgroundColor: '#0b1220',
        }}>
          <VideoPlayer
            uri={message.mediaUri}
            style={{ width: '100%', height: '100%' }}
            contentFit="cover"
            autoPlay
            loop
            muted
          />
        </View>
        <Text style={{
          color: 'rgba(255,255,255,0.5)',
          fontSize: 10, marginTop: 4, alignSelf: 'flex-end',
        }}>
          {message.time}
        </Text>
      </View>
    );
  }

  return (
    <View style={{ alignItems: 'center' }}>
      <View style={{
        width: size, height: size, borderRadius: size / 2,
        backgroundColor: message.noteColor || '#0b1220',
        borderWidth: 2, borderColor: 'rgba(255,255,255,0.2)',
        justifyContent: 'center', alignItems: 'center',
        overflow: 'hidden',
      }}>
        <View style={{
          width: 44, height: 44, borderRadius: 22,
          backgroundColor: 'rgba(0,0,0,0.55)',
          justifyContent: 'center', alignItems: 'center',
        }}>
          <IconPlay size={20} color="#FFF" />
        </View>
        <Text style={{
          position: 'absolute', bottom: 16,
          color: 'rgba(255,255,255,0.85)', fontSize: 11, fontWeight: '700',
          backgroundColor: 'rgba(0,0,0,0.4)',
          paddingHorizontal: 8, paddingVertical: 2, borderRadius: 10,
        }}>
          {message.videoTitle || '0:08'}
        </Text>
      </View>
      <Text style={{
        color: 'rgba(255,255,255,0.5)',
        fontSize: 10, marginTop: 4, alignSelf: 'flex-end',
      }}>
        {message.time}
      </Text>
    </View>
  );
}

function VoiceMessage({ theme, message }) {
  const bars = [8, 14, 20, 10, 16, 22, 12, 18, 8, 14, 20, 10, 16, 6];
  return (
    <View style={styles.voiceRow}>
      <View style={styles.voicePlay}>
        <IconPlay size={14} color="#FFF" />
      </View>
      <View style={styles.voiceWave}>
        {bars.map((h, i) => (
          <View key={i} style={[styles.voiceBar, { height: h }]} />
        ))}
      </View>
      <Text style={styles.voiceTime}>{message.time}</Text>
    </View>
  );
}

function ReactionPicker({ theme, message, onPick, onClose }) {
  if (!message) return null;
  return (
    <View style={[
      styles.reactionPanel,
      {
        backgroundColor: '#151517',
        borderColor: 'rgba(255,255,255,0.1)',
        alignSelf: message.me ? 'flex-end' : 'flex-start',
        marginHorizontal: 14,
        marginBottom: 6,
      },
    ]}>
      {QUICK_EMOJIS.map((e) => (
        <TouchableOpacity
          key={e}
          onPress={() => onPick(e)}
          style={{ paddingHorizontal: 6, paddingVertical: 4 }}
        >
          <Text style={{ fontSize: 22 }}>{e}</Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

function MessageBubble({ theme, message, chatId, onToggleMessageReaction, onOpenReport, onForward, onOpenMenu, pickerOpen, onOpenPicker, onClosePicker }) {
  const handleTap = useDoubleTap(() => onToggleMessageReaction(chatId, message.id, '❤️'));

  const reactionsEntries = message.reactions
    ? Object.entries(message.reactions).filter(([k, v]) => k !== 'me' && v > 0)
    : [];

  if (message.isVideoNote) {
    return (
      <View style={{ marginBottom: 12, alignItems: 'flex-end' }}>
        <Pressable
          onPress={handleTap}
          onLongPress={() => onOpenMenu && onOpenMenu(message)}
          delayLongPress={280}
        >
          <VideoNote theme={theme} message={message} />
        </Pressable>

        {reactionsEntries.length > 0 ? (
          <View style={{ flexDirection: 'row', gap: 4, marginTop: 4, alignSelf: 'flex-end' }}>
            {reactionsEntries.map(([emoji, count]) => (
              <View key={emoji} style={styles.reactionBadge}>
                <Text style={{ color: '#FFF', fontSize: 11 }}>{emoji} {count}</Text>
              </View>
            ))}
          </View>
        ) : null}
      </View>
    );
  }

  if (message.isVoice) {
    return (
      <View style={{ marginBottom: 12, alignItems: 'flex-start', flexDirection: 'row', gap: 8 }}>
        <View style={styles.msgAvatar}><Text style={{ color: '#FFF', fontWeight: '900', fontSize: 12 }}>D</Text></View>
        <View style={{ maxWidth: '78%' }}>
          <VoiceMessage theme={theme} message={message} />
        </View>
      </View>
    );
  }

  return (
    <View style={{ marginBottom: 10 }}>
      <Pressable
        onPress={handleTap}
        onLongPress={() => onOpenMenu && onOpenMenu(message)}
        delayLongPress={280}
        style={[{ alignSelf: message.me ? 'flex-end' : 'flex-start', maxWidth: '78%' }]}
      >
        {message.isPhoto ? (
          <View style={styles.photoMsg}>
            <View style={styles.mockPhoto}>
              <View style={styles.skyline} />
            </View>
            <Text style={styles.photoMeta}>{message.time} ✓✓</Text>
          </View>
        ) : (
          <View style={[
            styles.bubble,
            message.me ? styles.bubbleMe : styles.bubbleThem,
          ]}>
            {message.forwarded ? (
              <Text style={{ color: 'rgba(255,255,255,0.6)', fontSize: 10, fontWeight: '700', marginBottom: 4 }}>
                Переслано
              </Text>
            ) : null}
            {message.isVideo ? (
              <TouchableOpacity
                style={styles.videoMsgBox}
                onPress={() => Alert.alert('Видеоплеер Vest', `Воспроизведение: ${message.videoTitle}`)}
              >
                <IconPlay size={22} color="#FFF" />
                <Text style={{ color: '#FFF', fontWeight: '700', fontSize: 12, marginTop: 4 }}>{message.videoTitle}</Text>
              </TouchableOpacity>
            ) : null}
            {message.sharedPost ? (
              <TouchableOpacity
                style={styles.sharedBox}
                onPress={() => Alert.alert(message.sharedPost.type || 'Пост', message.sharedPost.title || '')}
              >
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                  {message.sharedPost.type === 'Рилс' ? (
                    <IconFilm size={12} color="#FFF" />
                  ) : (
                    <IconImage size={12} color="#FFF" />
                  )}
                  <Text style={{ color: '#FFF', fontSize: 11, fontWeight: '800', opacity: 0.9 }}>
                    {message.sharedPost.type || 'Публикация'}
                  </Text>
                </View>
                <Text style={{ color: '#FFF', fontWeight: '700', fontSize: 13, marginTop: 4 }} numberOfLines={2}>
                  {message.sharedPost.title || 'Без названия'}
                </Text>
              </TouchableOpacity>
            ) : null}
            {message.text ? (
              <Text style={{ color: '#FFF', fontSize: 14, lineHeight: 20 }}>
                {message.text}
              </Text>
            ) : null}
            <View style={styles.bubbleMetaRow}>
              <Text style={{ color: 'rgba(255,255,255,0.45)', fontSize: 10 }}>{message.time}</Text>
              {message.me ? <Text style={{ color: 'rgba(255,255,255,0.7)', fontSize: 11 }}>✓✓</Text> : null}
            </View>
          </View>
        )}
      </Pressable>

      {reactionsEntries.length > 0 ? (
        <View style={{
          flexDirection: 'row', flexWrap: 'wrap', gap: 4, marginTop: 4,
          alignSelf: message.me ? 'flex-end' : 'flex-start',
        }}>
          {reactionsEntries.map(([emoji, count]) => (
            <View key={emoji} style={styles.reactionBadge}>
              <Text style={{ color: '#FFF', fontSize: 11, fontWeight: '600' }}>{emoji} {count}</Text>
            </View>
          ))}
        </View>
      ) : null}

      {pickerOpen ? (
        <ReactionPicker
          theme={theme}
          message={message}
          onPick={(e) => { onToggleMessageReaction(chatId, message.id, e); onClosePicker && onClosePicker(); }}
          onClose={onClosePicker}
        />
      ) : null}
    </View>
  );
}
export function ChatsScreen({
  theme, isTablet, posts = [],
  chats, setChats,
  msgs, setMsgs,
  onToggleMessageReaction,
  onOpenReport,
  onForwardMessage,
  subscribedAuthors = [],
  onToggleSubscribe,
  blockedUsers = [],
  onBlockUser,
}) {
  const [folder, setFolder] = useState('all');
  const [search, setSearch] = useState('');
  const [activeId, setActiveId] = useState(isTablet ? 'c1' : null);
  const [input, setInput] = useState('');
  const [videoModal, setVideoModal] = useState(false);
  const [videoCaption, setVideoCaption] = useState('');

  const [menuChat, setMenuChat] = useState(null);
  const [viewingUser, setViewingUser] = useState(null);
  const [forwardMessage, setForwardMessage] = useState(null);
  const [menuMessage, setMenuMessage] = useState(null);
  const [pickerMessage, setPickerMessage] = useState(null);

  /* ===== Реальная запись кружка ===== */
  const [cameraOpen, setCameraOpen] = useState(false);
  const [cameraPerm, requestCameraPerm] = useCameraPermissions();
  const [micPerm, requestMicPerm] = useMicrophonePermissions();
  const [facing, setFacing] = useState('front');
  const [recording, setRecording] = useState(false);
  const [recordSec, setRecordSec] = useState(0);
  const cameraRef = useRef(null);
  const recordTimer = useRef(null);
  const recordStart = useRef(0);

  const scrollY = useRef(new Animated.Value(0)).current;
  const STORIES_HEIGHT = 190;

  const storiesTranslateY = scrollY.interpolate({
    inputRange: [0, STORIES_HEIGHT],
    outputRange: [0, -STORIES_HEIGHT],
    extrapolate: 'clamp',
  });
  const storiesOpacity = scrollY.interpolate({
    inputRange: [0, STORIES_HEIGHT * 0.9],
    outputRange: [1, 0],
    extrapolate: 'clamp',
  });

  const q = search.trim().toLowerCase();
  const archivedCount = chats.filter((c) => c.archived).length;

  const list = chats
    .filter((c) => {
      if (folder === 'archive') return c.archived;
      if (c.archived) return false;
      const folderOk = folder === 'all' || c.folder === folder;
      const searchOk = c.name.toLowerCase().includes(q) || (c.username && c.username.includes(q));
      return folderOk && searchOk;
    })
    .sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0));

  const foundUsers = q.length > 0
    ? GLOBAL_USERS.filter((u) => u.username.includes(q) || u.name.toLowerCase().includes(q))
    : [];

  const openUserChat = (user) => {
    if (!chats.find((c) => c.id === user.id)) {
      setChats([{ ...user, pinned: false, muted: false, archived: false, unread: false }, ...chats]);
    }
    setActiveId(user.id);
    setSearch('');
  };

  const toggleChatFlag = (id, key) => {
    setChats(chats.map((c) => (c.id === id ? { ...c, [key]: !c[key] } : c)));
    setMenuChat(null);
  };

  const deleteChat = (id) => {
    setChats(chats.filter((c) => c.id !== id));
    if (activeId === id) setActiveId(null);
    setMenuChat(null);
  };

  const currentChat = chats.find((c) => c.id === activeId);

  const getTime = () => {
    const now = new Date();
    return `${now.getHours()}:${String(now.getMinutes()).padStart(2, '0')}`;
  };

  const send = () => {
    if (!input.trim() || !activeId) return;
    const chat = chats.find((c) => c.id === activeId);
    const chatHandle = String(chat?.username || chat?.name || '').replace('@', '');
    if (blockedUsers.includes(chatHandle)) return;
    const prev = msgs[activeId] || [];
    setMsgs({ ...msgs, [activeId]: [...prev, { id: Date.now().toString(), text: input, time: getTime(), me: true }] });
    setInput('');
  };

  /* ===== Открытие камеры с проверкой разрешений ===== */
  const openCamera = async () => {
    try {
      const cam = await requestCameraPerm();
      const mic = await requestMicPerm();
      if (!cam.granted || !mic.granted) {
        Alert.alert('Нет доступа', 'Разрешите доступ к камере и микрофону в настройках устройства.');
        return;
      }
      setCameraOpen(true);
      setRecordSec(0);
    } catch (e) {
      Alert.alert('Ошибка', 'Не удалось запросить разрешения: ' + (e.message || ''));
    }
  };

  const startRecording = async () => {
    if (!cameraRef.current) return;
    try {
      setRecording(true);
      setRecordSec(0);
      recordStart.current = Date.now();
      if (recordTimer.current) clearInterval(recordTimer.current);
      recordTimer.current = setInterval(() => {
        setRecordSec(Math.floor((Date.now() - recordStart.current) / 1000));
      }, 250);

      const video = await cameraRef.current.recordAsync({
        maxDuration: 60,
      });

      setRecording(false);
      if (recordTimer.current) {
        clearInterval(recordTimer.current);
        recordTimer.current = null;
      }

      if (video && video.uri && activeId) {
        const chat = chats.find((c) => c.id === activeId);
        const chatHandle = String(chat?.username || chat?.name || '').replace('@', '');
        if (!blockedUsers.includes(chatHandle)) {
          const sec = Math.max(1, Math.floor((Date.now() - recordStart.current) / 1000));
          const prev = msgs[activeId] || [];
          setMsgs({
            ...msgs,
            [activeId]: [
              ...prev,
              {
                id: Date.now().toString(),
                isVideoNote: true,
                mediaUri: video.uri,
                videoTitle: `0:${String(sec).padStart(2, '0')}`,
                time: getTime(),
                me: true,
              },
            ],
          });
        }
      }
      setCameraOpen(false);
      setRecordSec(0);
    } catch (e) {
      setRecording(false);
      if (recordTimer.current) {
        clearInterval(recordTimer.current);
        recordTimer.current = null;
      }
      Alert.alert('Ошибка записи', e?.message || 'Не удалось записать видео');
      setCameraOpen(false);
    }
  };

  const stopRecording = (sendNote = true) => {
    if (!recording) return;
    if (cameraRef.current) {
      cameraRef.current.stopRecording();
    }
    if (!sendNote) {
      setRecording(false);
      if (recordTimer.current) {
        clearInterval(recordTimer.current);
        recordTimer.current = null;
      }
      setRecordSec(0);
      setCameraOpen(false);
    }
  };

  const onSendPress = () => {
    if (recording) {
      stopRecording(true);
      return;
    }
    const hasText = input.trim().length > 0;
    if (hasText) {
      send();
    } else {
      openCamera();
    }
  };

  /* ===== СПИСОК ЧАТОВ ===== */
  const renderList = () => (
    <View style={{ flex: isTablet ? 0.42 : 1, backgroundColor: '#000' }}>
      <View style={styles.chatsHeader}>
        <TouchableOpacity hitSlop={10}>
          <View style={{ width: 20, height: 20, flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', alignContent: 'space-between' }}>
            <View style={styles.dot2} />
            <View style={styles.dot2} />
            <View style={styles.dot2} />
            <View style={styles.dot2} />
          </View>
        </TouchableOpacity>
        <Text style={styles.chatsTitle}>Vest</Text>
        <TouchableOpacity hitSlop={10}>
          <IconPlus size={22} color="#FFF" />
        </TouchableOpacity>
      </View>

      <View style={{ paddingHorizontal: 16, marginBottom: 10 }}>
        <View style={styles.searchBox}>
          <IconSearch size={16} color="rgba(255,255,255,0.6)" />
          <TextInput
            value={search}
            onChangeText={setSearch}
            autoCapitalize="none"
            placeholder="Поиск по чатам..."
            placeholderTextColor="rgba(255,255,255,0.45)"
            style={styles.searchInput}
          />
        </View>
      </View>

      <Animated.View
        style={{
          position: 'absolute',
          top: 150,
          left: 0,
          right: 0,
          zIndex: 20,
          backgroundColor: '#000',
          transform: [{ translateY: storiesTranslateY }],
          opacity: storiesOpacity,
        }}
      >
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 16, gap: 14, paddingBottom: 10 }}
        >
          <TouchableOpacity style={styles.storyItem} activeOpacity={0.85}>
            <View style={styles.storyPlusRing}>
              <Text style={{ fontSize: 26, color: '#FFF', fontWeight: '300' }}>+</Text>
            </View>
            <Text style={styles.storyLabel} numberOfLines={2}>Добавить{'\n'}историю</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.storyItem} activeOpacity={0.85}>
            <View style={styles.storyRing}>
              <View style={styles.storyInner}><Text style={styles.storyLetter}>В</Text></View>
              <View style={styles.storyPlusBadge}><Text style={{ color: '#000', fontSize: 13, fontWeight: '900' }}>+</Text></View>
            </View>
            <Text style={styles.storyLabel} numberOfLines={1}>Вы</Text>
          </TouchableOpacity>

          {['diana.kk', 'misha.vest', 'katerina.s', 'moscow.offi...'].map((name) => (
            <TouchableOpacity key={name} style={styles.storyItem} activeOpacity={0.85}>
              <View style={styles.storyRing}>
                <View style={styles.storyInner}>
                  <Text style={styles.storyLetter}>{name[0].toUpperCase()}</Text>
                </View>
              </View>
              <Text style={styles.storyLabel} numberOfLines={1}>{name}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <View style={styles.filtersRow}>
          {[
            { k: 'all', l: 'Все' },
            { k: 'personal', l: 'Друзья' },
            { k: 'archive', l: 'Группы' },
          ].map((f) => (
            <TouchableOpacity
              key={f.k}
              onPress={() => setFolder(f.k)}
              style={[styles.filterChip, folder === f.k && styles.filterChipActive]}
            >
              <Text style={[styles.filterChipText, folder === f.k && { color: '#FFF' }]}>{f.l}</Text>
            </TouchableOpacity>
          ))}
          <TouchableOpacity style={styles.filterIconBtn}>
            <View style={{ width: 18, gap: 4 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                <View style={{ width: 12, height: 2, backgroundColor: '#FFF' }} />
                <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: '#FFF' }} />
              </View>
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: '#FFF' }} />
                <View style={{ width: 12, height: 2, backgroundColor: '#FFF' }} />
              </View>
            </View>
          </TouchableOpacity>
        </View>
      </Animated.View>

      <Animated.ScrollView
        contentContainerStyle={{ paddingTop: 280, paddingBottom: 100 }}
        showsVerticalScrollIndicator={false}
        scrollEventThrottle={16}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { y: scrollY } } }],
          { useNativeDriver: true }
        )}
      >
        {foundUsers.map((u) => (
          <TouchableOpacity key={u.id} onPress={() => openUserChat(u)} style={styles.chatRow}>
            <StoryAvatar name={u.name} color="#1a1a1a" size={52} theme={theme} hasStory={false} />
            <View style={{ flex: 1 }}>
              <Text style={styles.chatName}>{u.name}</Text>
              <Text style={{ color: theme.primary, fontSize: 12, marginTop: 2 }}>{u.username}</Text>
            </View>
            <IconChevronRight size={16} color="rgba(255,255,255,0.4)" />
          </TouchableOpacity>
        ))}

        {list.length === 0 ? (
          <View style={{ alignItems: 'center', paddingVertical: 40 }}>
            <Text style={{ color: 'rgba(255,255,255,0.5)', fontSize: 14, textAlign: 'center' }}>
              {folder === 'archive' ? 'В архиве пока пусто.' : 'Чатов не найдено'}
            </Text>
          </View>
        ) : (
          list.map((c) => {
            const last = msgs[c.id] && msgs[c.id][msgs[c.id].length - 1];
            const preview = last
              ? (last.isVideoNote ? 'Видеосообщение' : last.isVideo ? 'Видео' : last.sharedPost ? 'Вложение' : last.text)
              : c.lastMsg;

            return (
              <TouchableOpacity
                key={c.id}
                onPress={() => {
                  setChats(chats.map((item) => (item.id === c.id ? { ...item, unread: false } : item)));
                  setActiveId(c.id);
                }}
                onLongPress={() => setMenuChat(c)}
                delayLongPress={250}
                style={styles.chatRow}
                activeOpacity={0.75}
              >
                <StoryAvatar
                  name={c.name}
                  color={c.id === 'c1' ? '#0f172a' : '#1a1a1a'}
                  size={52}
                  theme={theme}
                  hasStory={c.unread}
                />
                <View style={{ flex: 1, minWidth: 0 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5, flex: 1 }}>
                      {c.pinned ? <IconPin size={11} color="#8E8E93" /> : null}
                      <Text style={styles.chatName} numberOfLines={1}>{c.name}</Text>
                      {c.muted ? <IconBellOff size={11} color="#8E8E93" /> : null}
                    </View>
                    <Text style={styles.chatTime}>{c.time}</Text>
                  </View>
                  <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 3 }}>
                    <Text style={styles.chatPreview} numberOfLines={1}>{preview}</Text>
                    {c.unread ? (
                      <View style={styles.chatBadge}>
                        <Text style={styles.chatBadgeText}>1</Text>
                      </View>
                    ) : null}
                  </View>
                </View>
              </TouchableOpacity>
            );
          })
        )}
      </Animated.ScrollView>
    </View>
  );
  /* ===== ДИАЛОГ ===== */
  const renderDialog = () => {
    if (!currentChat) return null;

    const chatHandle = String(currentChat.username || currentChat.name || '').replace('@', '');
    const isBlocked = blockedUsers.includes(chatHandle);

    return (
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{
          flex: isTablet ? 0.58 : 1,
          backgroundColor: '#050507',
          borderRadius: isTablet ? 20 : 0,
          borderWidth: isTablet ? 0.5 : 0,
          borderColor: 'rgba(255,255,255,0.08)',
          overflow: 'hidden',
          marginBottom: isTablet ? 0 : 82,
        }}
      >
        <View style={styles.chatBg} pointerEvents="none">
          <LinearGradient
            colors={['#0b0b12', '#050507', '#020203']}
            style={StyleSheet.absoluteFill}
          />
          <View style={styles.chatBgWave1} />
          <View style={styles.chatBgWave2} />
        </View>

        <View style={styles.dialogHeader}>
          {!isTablet ? (
            <TouchableOpacity onPress={() => setActiveId(null)} hitSlop={10} style={{ marginRight: 4 }}>
              <IconBack size={22} color="#FFF" />
            </TouchableOpacity>
          ) : null}

          <TouchableOpacity
            style={{ flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 }}
            onPress={() => setViewingUser(currentChat.username || currentChat.name)}
          >
            <StoryAvatar name={currentChat.name} color="#1a1a1a" size={42} theme={theme} hasStory={false} />
            <View style={{ flex: 1 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
                <Text style={{ color: '#FFF', fontWeight: '800', fontSize: 16 }} numberOfLines={1}>
                  {currentChat.name}
                </Text>
                <View style={styles.verifiedMini}><IconCheck size={9} color="#FFF" /></View>
              </View>
              <Text style={{ color: 'rgba(255,255,255,0.5)', fontSize: 12, marginTop: 1 }}>
                был(а) 5 мин. назад
              </Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity hitSlop={8} style={{ padding: 4 }}>
            <IconMore size={20} color="#FFF" />
          </TouchableOpacity>
        </View>

        <ScrollView
          style={{ flex: 1, paddingHorizontal: 14, paddingTop: 10 }}
          contentContainerStyle={{ paddingBottom: 16 }}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.datePillWrap}>
            <View style={styles.datePill}>
              <Text style={styles.datePillText}>Сегодня</Text>
            </View>
          </View>

          {(msgs[activeId] || []).map((m) => (
            <MessageBubble
              key={m.id}
              theme={theme}
              message={m}
              chatId={activeId}
              onToggleMessageReaction={onToggleMessageReaction}
              onOpenReport={onOpenReport}
              onForward={(msg) => setForwardMessage(msg)}
              onOpenMenu={(msg) => setMenuMessage(msg)}
              pickerOpen={pickerMessage?.id === m.id}
              onOpenPicker={(msg) => setPickerMessage(msg)}
              onClosePicker={() => setPickerMessage(null)}
            />
          ))}
        </ScrollView>

        {isBlocked ? (
          <TouchableOpacity
            onPress={() => onBlockUser && onBlockUser(chatHandle)}
            style={styles.blockedBar}
          >
            <IconLock size={16} color="rgba(255,255,255,0.6)" />
            <Text style={{ color: 'rgba(255,255,255,0.6)', fontWeight: '700', fontSize: 13 }}>
              Вы заблокировали пользователя
            </Text>
            <Text style={{ color: theme.primary, fontWeight: '800', fontSize: 13 }}>
              Разблокировать
            </Text>
          </TouchableOpacity>
        ) : (
          <View style={styles.inputBar}>
            <TouchableOpacity style={styles.attachBtn}>
              <IconImage size={20} color="#FFF" />
            </TouchableOpacity>

            <View style={styles.inputField}>
              <TextInput
                value={input}
                onChangeText={setInput}
                placeholder="Сообщение..."
                placeholderTextColor="rgba(255,255,255,0.45)"
                style={{ flex: 1, color: '#FFF', fontSize: 15, paddingVertical: 0 }}
              />
              <TouchableOpacity style={{ marginLeft: 8 }}>
                <IconSend size={20} color="rgba(255,255,255,0.6)" />
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              style={[
                styles.sendBtn,
                recording && { backgroundColor: '#FF3B5C' },
                !recording && input.trim().length === 0 && { backgroundColor: '#6C5CE7' },
              ]}
              onPress={onSendPress}
              activeOpacity={0.8}
            >
              {recording ? (
                <View style={styles.stopSquare} />
              ) : input.trim().length > 0 ? (
                <IconSend size={18} color="#FFF" />
              ) : (
                <IconVideo size={18} color="#FFF" />
              )}
            </TouchableOpacity>
          </View>
        )}

        {/* Модалка камеры для записи кружка */}
        <Modal visible={cameraOpen} animationType="slide" onRequestClose={() => stopRecording(false)}>
          <View style={{ flex: 1, backgroundColor: '#000' }}>
            <CameraView
              ref={cameraRef}
              style={StyleSheet.absoluteFill}
              facing={facing}
              mode="video"
              audioEnabled={true}
            />

            <View style={styles.camTopBar}>
              <TouchableOpacity
                onPress={() => stopRecording(false)}
                hitSlop={10}
                style={styles.camRoundBtn}
              >
                <IconClose size={22} color="#FFF" />
              </TouchableOpacity>
              <Text style={styles.camTimer}>
                {recording ? `0:${String(recordSec).padStart(2, '0')}` : 'Кружок'}
              </Text>
              <TouchableOpacity
                onPress={() => setFacing((f) => (f === 'front' ? 'back' : 'front'))}
                hitSlop={10}
                style={styles.camRoundBtn}
              >
                <IconVideo size={20} color="#FFF" />
              </TouchableOpacity>
            </View>

            <View style={styles.camBottomBar}>
              {recording ? (
                <>
                  <TouchableOpacity
                    style={styles.camCancelBtn}
                    onPress={() => stopRecording(false)}
                  >
                    <IconTrash size={20} color="#FFF" />
                    <Text style={styles.camCancelText}>Удалить</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.camStopBtn}
                    onPress={() => stopRecording(true)}
                  >
                    <View style={styles.stopSquare} />
                  </TouchableOpacity>
                </>
              ) : (
                <TouchableOpacity
                  style={styles.camRecordBtn}
                  onPress={startRecording}
                >
                  <View style={styles.camRecordInner} />
                </TouchableOpacity>
              )}
            </View>
          </View>
        </Modal>
      </KeyboardAvoidingView>
    );
  };
  return (
    <View style={{
      flex: 1,
      backgroundColor: '#000',
      flexDirection: isTablet ? 'row' : 'column',
      gap: 12,
      padding: isTablet ? 12 : 0,
    }}>
      {isTablet ? (
        <>
          {renderList()}
          {renderDialog()}
        </>
      ) : activeId ? (
        renderDialog()
      ) : (
        renderList()
      )}

      <Modal visible={forwardMessage !== null} transparent animationType="slide" onRequestClose={() => setForwardMessage(null)}>
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'flex-end' }}>
          <TouchableOpacity style={{ flex: 1 }} activeOpacity={1} onPress={() => setForwardMessage(null)} />
          <View style={styles.sheetDark}>
            <View style={styles.sheetHandleWrap}>
              <View style={styles.sheetHandle} />
            </View>
            <Text style={styles.sheetTitle}>Переслать в чат</Text>
            <ScrollView>
              {chats
                .filter((c) => !blockedUsers.includes(String(c.username || c.name || '').replace('@', '')))
                .map((c) => (
                  <TouchableOpacity
                    key={c.id}
                    onPress={() => {
                      if (onForwardMessage) onForwardMessage(c.id, forwardMessage);
                      setForwardMessage(null);
                      setActiveId(c.id);
                    }}
                    style={styles.forwardRow}
                  >
                    <StoryAvatar name={c.name} color="#1a1a1a" size={40} theme={theme} hasStory={false} />
                    <View style={{ flex: 1 }}>
                      <Text style={{ color: '#FFF', fontWeight: '700', fontSize: 15 }}>{c.name}</Text>
                      <Text style={{ color: 'rgba(255,255,255,0.5)', fontSize: 12 }}>{c.username}</Text>
                    </View>
                    <IconChevronRight size={16} color="rgba(255,255,255,0.4)" />
                  </TouchableOpacity>
                ))}
            </ScrollView>
          </View>
        </View>
      </Modal>

      <MessageMenu
        visible={menuMessage !== null}
        onClose={() => setMenuMessage(null)}
        theme={theme}
        onReport={() => {
          if (menuMessage && onOpenReport) {
            onOpenReport('message', menuMessage);
          }
        }}
        onForward={() => {
          if (menuMessage) {
            setForwardMessage(menuMessage);
          }
        }}
        onReactions={() => {
          if (menuMessage) {
            setPickerMessage(menuMessage);
          }
        }}
      />

      <Modal visible={menuChat !== null} transparent animationType="slide" onRequestClose={() => setMenuChat(null)}>
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'flex-end' }}>
          <TouchableOpacity style={{ flex: 1 }} activeOpacity={1} onPress={() => setMenuChat(null)} />
          {menuChat ? (
            <View style={styles.sheetDark}>
              <View style={styles.sheetHandleWrap}>
                <View style={styles.sheetHandle} />
              </View>

              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 18 }}>
                <StoryAvatar name={menuChat.name} color="#1a1a1a" size={44} theme={theme} hasStory={false} />
                <Text style={{ color: '#FFF', fontWeight: '800', fontSize: 17, flex: 1 }} numberOfLines={1}>
                  {menuChat.name}
                </Text>
              </View>

              <TouchableOpacity style={styles.menuRow} onPress={() => toggleChatFlag(menuChat.id, 'pinned')}>
                <View style={styles.menuIcon}><IconPin size={18} color="#FFF" /></View>
                <Text style={styles.menuText}>{menuChat.pinned ? 'Открепить чат' : 'Закрепить сверху'}</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.menuRow} onPress={() => toggleChatFlag(menuChat.id, 'muted')}>
                <View style={styles.menuIcon}>
                  {menuChat.muted ? <IconBell size={18} color="#FFF" /> : <IconBellOff size={18} color="#FFF" />}
                </View>
                <Text style={styles.menuText}>{menuChat.muted ? 'Включить звук' : 'Отключить звук'}</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.menuRow} onPress={() => toggleChatFlag(menuChat.id, 'archived')}>
                <View style={styles.menuIcon}>
                  {menuChat.archived ? <IconUnarchive size={18} color="#FFF" /> : <IconArchive size={18} color="#FFF" />}
                </View>
                <Text style={styles.menuText}>{menuChat.archived ? 'Вернуть из архива' : 'Убрать в архив'}</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.menuRow} onPress={() => toggleChatFlag(menuChat.id, 'unread')}>
                <View style={styles.menuIcon}>
                  {menuChat.unread ? (
                    <IconCheck size={18} color="#FFF" />
                  ) : (
                    <View style={{ width: 14, height: 14, borderRadius: 7, backgroundColor: theme.primary }} />
                  )}
                </View>
                <Text style={styles.menuText}>{menuChat.unread ? 'Пометить прочитанным' : 'Пометить непрочитанным'}</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.menuRow}
                onPress={() => {
                  if (onBlockUser) onBlockUser(menuChat.username || menuChat.name);
                  setMenuChat(null);
                }}
              >
                <View style={styles.menuIcon}><IconLock size={18} color="#FFF" /></View>
                <Text style={styles.menuText}>
                  {blockedUsers.includes(String(menuChat.username || menuChat.name || '').replace('@', ''))
                    ? 'Разблокировать пользователя'
                    : 'Заблокировать пользователя'}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity style={[styles.menuRow, { borderBottomWidth: 0 }]} onPress={() => deleteChat(menuChat.id)}>
                <View style={styles.menuIcon}><IconTrash size={18} color={theme.danger} /></View>
                <Text style={[styles.menuText, { color: theme.danger }]}>Удалить чат</Text>
              </TouchableOpacity>

              <TouchableOpacity style={{ alignItems: 'center', paddingTop: 14 }} onPress={() => setMenuChat(null)}>
                <Text style={{ color: 'rgba(255,255,255,0.55)', fontWeight: '600', fontSize: 14 }}>Отмена</Text>
              </TouchableOpacity>
            </View>
          ) : null}
        </View>
      </Modal>

      <UserProfileModal
        username={viewingUser}
        theme={theme}
        posts={posts}
        onClose={() => setViewingUser(null)}
        onMessageUser={() => setViewingUser(null)}
        subscribedAuthors={subscribedAuthors}
        onToggleSubscribe={onToggleSubscribe}
        onBlockUser={onBlockUser}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  chatsHeader: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 16, paddingTop: 48, paddingBottom: 12,
    position: 'relative',
  },
  chatsTitle: {
    position: 'absolute', left: 0, right: 0,
    textAlign: 'center',
    fontSize: 28, fontWeight: '900', color: '#FFF', letterSpacing: -1,
  },
  dot2: { width: 4, height: 4, borderRadius: 2, backgroundColor: '#FFF' },
  searchBox: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    backgroundColor: '#111',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)',
    borderRadius: 24,
    paddingHorizontal: 16, paddingVertical: 12,
  },
  searchInput: { flex: 1, color: '#FFF', fontSize: 15, paddingVertical: 0 },

  storyItem: { alignItems: 'center', width: 68 },
  storyPlusRing: {
    width: 66, height: 66, borderRadius: 33,
    borderWidth: 2, borderStyle: 'dashed', borderColor: 'rgba(255,255,255,0.25)',
    justifyContent: 'center', alignItems: 'center',
  },
  storyRing: {
    width: 66, height: 66, borderRadius: 33,
    padding: 2,
    backgroundColor: 'rgba(255,255,255,0.15)',
    justifyContent: 'center', alignItems: 'center',
  },
  storyInner: {
    width: '100%', height: '100%', borderRadius: 30,
    backgroundColor: '#1a1a1a',
    justifyContent: 'center', alignItems: 'center',
  },
  storyLetter: { color: '#FFF', fontSize: 22, fontWeight: '900' },
  storyPlusBadge: {
    position: 'absolute', bottom: 0, right: 0,
    width: 22, height: 22, borderRadius: 11,
    backgroundColor: '#FFF',
    borderWidth: 2, borderColor: '#000',
    justifyContent: 'center', alignItems: 'center',
  },
  storyLabel: { marginTop: 7, fontSize: 10.5, color: 'rgba(255,255,255,0.85)', textAlign: 'center', maxWidth: 68 },

  filtersRow: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    paddingHorizontal: 16, paddingBottom: 12,
  },
  filterChip: {
    paddingHorizontal: 18, paddingVertical: 10, borderRadius: 22,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.12)',
  },
  filterChipActive: { backgroundColor: 'rgba(255,255,255,0.1)', borderColor: 'rgba(255,255,255,0.2)' },
  filterChipText: { color: 'rgba(255,255,255,0.55)', fontSize: 13, fontWeight: '600' },
  filterIconBtn: {
    marginLeft: 'auto',
    width: 40, height: 40, borderRadius: 20,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.12)',
    justifyContent: 'center', alignItems: 'center',
  },

  chatRow: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    paddingHorizontal: 16, paddingVertical: 12,
    borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.06)',
  },
  chatName: { color: '#FFF', fontSize: 15, fontWeight: '800' },
  chatTime: { color: 'rgba(255,255,255,0.5)', fontSize: 11, marginLeft: 8 },
  chatPreview: { color: 'rgba(255,255,255,0.55)', fontSize: 13, flex: 1, marginRight: 8 },
  chatBadge: {
    minWidth: 20, height: 20, borderRadius: 10,
    backgroundColor: '#2a2a2e',
    justifyContent: 'center', alignItems: 'center',
    paddingHorizontal: 6,
  },
  chatBadgeText: { color: '#FFF', fontSize: 11, fontWeight: '800' },

  chatBg: { ...StyleSheet.absoluteFillObject },
  chatBgWave1: {
    position: 'absolute', width: 720, height: 360, borderRadius: 360,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.04)',
    top: '12%', left: '-45%', transform: [{ rotate: '-28deg' }],
  },
  chatBgWave2: {
    position: 'absolute', width: 820, height: 420, borderRadius: 420,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.04)',
    bottom: '2%', right: '-50%', transform: [{ rotate: '-22deg' }],
  },

  dialogHeader: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    paddingHorizontal: 16, paddingVertical: 12,
    backgroundColor: 'rgba(5,5,7,0.85)',
    borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.06)',
    zIndex: 5,
  },
  verifiedMini: {
    width: 15, height: 15, borderRadius: 8,
    backgroundColor: '#3B82F6',
    justifyContent: 'center', alignItems: 'center',
  },

  datePillWrap: { alignItems: 'center', marginBottom: 14 },
  datePill: {
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)',
    paddingHorizontal: 14, paddingVertical: 5, borderRadius: 14,
  },
  datePillText: { color: 'rgba(255,255,255,0.7)', fontSize: 12, fontWeight: '600' },

  bubble: { paddingHorizontal: 14, paddingVertical: 10, borderRadius: 18 },
  bubbleThem: { backgroundColor: '#151517', borderBottomLeftRadius: 6 },
  bubbleMe: { backgroundColor: '#1d1d22', borderBottomRightRadius: 6 },
  bubbleMetaRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end',
    gap: 4, marginTop: 4,
  },

  msgAvatar: {
    width: 30, height: 30, borderRadius: 15,
    backgroundColor: '#1a1a1a',
    justifyContent: 'center', alignItems: 'center',
    marginTop: 4,
  },

  photoMsg: {
    maxWidth: '78%', borderRadius: 16, overflow: 'hidden',
    backgroundColor: '#0b1220',
  },
  mockPhoto: {
    width: 260, height: 210,
    backgroundColor: '#0f172a',
    position: 'relative',
  },
  skyline: {
    position: 'absolute', bottom: 0, left: 0, right: 0, height: '60%',
    backgroundColor: '#020617',
  },
  photoMeta: {
    position: 'absolute', right: 10, bottom: 8,
    color: 'rgba(255,255,255,0.8)', fontSize: 10, fontWeight: '600',
  },

  voiceRow: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    backgroundColor: '#151517',
    borderRadius: 20,
    paddingHorizontal: 14, paddingVertical: 10,
  },
  voicePlay: {
    width: 34, height: 34, borderRadius: 17,
    backgroundColor: 'rgba(255,255,255,0.1)',
    justifyContent: 'center', alignItems: 'center',
  },
  voiceWave: { flexDirection: 'row', alignItems: 'center', gap: 2, height: 22 },
  voiceBar: { width: 2, borderRadius: 1, backgroundColor: 'rgba(255,255,255,0.45)' },
  voiceTime: { color: 'rgba(255,255,255,0.5)', fontSize: 11, marginLeft: 4 },

  videoMsgBox: {
    width: 200, height: 110,
    backgroundColor: '#0F172A',
    borderRadius: 12,
    justifyContent: 'center', alignItems: 'center',
    padding: 8, marginBottom: 4,
  },
  sharedBox: {
    backgroundColor: 'rgba(0,0,0,0.22)',
    borderRadius: 12, padding: 10, marginBottom: 6, minWidth: 180,
  },
  reactionBadge: {
    backgroundColor: '#1C1C1F',
    paddingHorizontal: 8, paddingVertical: 3, borderRadius: 12,
  },
  reactionPanel: {
    flexDirection: 'row', justifyContent: 'space-around',
    marginTop: 6, padding: 6, borderRadius: 16, borderWidth: 1,
  },

  blockedBar: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
    paddingVertical: 16, paddingHorizontal: 14,
    borderTopWidth: 0.5, borderTopColor: 'rgba(255,255,255,0.08)',
  },
  inputBar: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    paddingHorizontal: 12, paddingVertical: 10,
    borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.06)',
    backgroundColor: 'rgba(5,5,7,0.95)',
  },
  attachBtn: {
    width: 42, height: 42, borderRadius: 21,
    backgroundColor: 'rgba(255,255,255,0.08)',
    justifyContent: 'center', alignItems: 'center',
  },
  inputField: {
    flex: 1, flexDirection: 'row', alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: 22,
    paddingHorizontal: 16, paddingVertical: 10,
  },
  sendBtn: {
    width: 42, height: 42, borderRadius: 21,
    backgroundColor: 'rgba(255,255,255,0.12)',
    justifyContent: 'center', alignItems: 'center',
  },
  stopSquare: {
    width: 14, height: 14, borderRadius: 3, backgroundColor: '#FFF',
  },

  camTopBar: {
    position: 'absolute', top: 50, left: 0, right: 0,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 16, zIndex: 10,
  },
  camRoundBtn: {
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center', alignItems: 'center',
  },
  camTimer: {
    color: '#FFF', fontSize: 16, fontWeight: '800',
    backgroundColor: 'rgba(0,0,0,0.5)',
    paddingHorizontal: 14, paddingVertical: 6, borderRadius: 14,
  },
  camBottomBar: {
    position: 'absolute', bottom: 40, left: 0, right: 0,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 24, zIndex: 10,
  },
  camRecordBtn: {
    width: 78, height: 78, borderRadius: 39,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center', alignItems: 'center',
    alignSelf: 'center',
  },
  camRecordInner: {
    width: 64, height: 64, borderRadius: 32,
    backgroundColor: '#FF3B5C',
  },
  camStopBtn: {
    width: 78, height: 78, borderRadius: 39,
    backgroundColor: '#FF3B5C',
    justifyContent: 'center', alignItems: 'center',
  },
  camCancelBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: 'rgba(0,0,0,0.5)',
    paddingHorizontal: 14, paddingVertical: 10, borderRadius: 14,
  },
  camCancelText: { color: '#FFF', fontWeight: '700', fontSize: 13 },

  sheetDark: {
    backgroundColor: '#111',
    borderTopLeftRadius: 24, borderTopRightRadius: 24,
    paddingHorizontal: 20, paddingBottom: 30, paddingTop: 12,
    maxHeight: '80%',
  },
  sheetHandleWrap: { alignItems: 'center', paddingBottom: 14 },
  sheetHandle: { width: 40, height: 4, borderRadius: 2, backgroundColor: 'rgba(255,255,255,0.25)' },
  sheetTitle: { color: '#FFF', fontWeight: '800', fontSize: 17, marginBottom: 14 },

  forwardRow: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    paddingVertical: 12,
    borderBottomWidth: 0.5, borderBottomColor: 'rgba(255,255,255,0.08)',
  },

  menuRow: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    paddingVertical: 14,
    borderBottomWidth: 0.5, borderBottomColor: 'rgba(255,255,255,0.08)',
  },
  menuIcon: { width: 24, alignItems: 'center' },
  menuText: { color: '#FFF', fontWeight: '600', fontSize: 15, flex: 1 },
});
