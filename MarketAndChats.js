import React, { useState, useRef, useCallback, useEffect } from 'react';
import {
  View, Text, TouchableOpacity, ScrollView, TextInput, Modal,
  KeyboardAvoidingView, Platform, StyleSheet, Pressable, Alert, Animated
} from 'react-native';
import UserProfileModal from './UserProfileModal';
import MessageMenu from './MessageMenu';
import {
  IconSearch, IconVideo, IconPlay, IconSend, IconArrowUp,
  IconMore, IconClose, IconCheck, IconBack,
  IconPin, IconBell, IconBellOff, IconArchive, IconUnarchive, IconTrash,
  IconImage, IconFilm, IconChevronRight, IconPlus, IconLock,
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
      borderColor: hasStory ? theme.primary : theme.border,
      justifyContent: 'center', alignItems: 'center',
    }}>
      <View style={{
        width: inner, height: inner, borderRadius: inner / 2,
        backgroundColor: color || theme.primary,
        justifyContent: 'center', alignItems: 'center',
        borderWidth: 2, borderColor: theme.bg,
      }}>
        <Text style={{ color: '#FFF', fontWeight: '800', fontSize: inner * 0.38 }}>
          {(name || '?')[0].toUpperCase()}
        </Text>
      </View>
    </View>
  );
}

function VideoNote({ theme, message, size = 150 }) {
  return (
    <View style={{ alignItems: 'center' }}>
      <View style={{
        width: size, height: size, borderRadius: size / 2,
        backgroundColor: message.noteColor || theme.primary,
        borderWidth: 3, borderColor: theme.primary,
        justifyContent: 'center', alignItems: 'center',
        overflow: 'hidden',
      }}>
        <IconPlay size={42} color="#FFF" />
        <Text style={{
          color: '#FFF', fontSize: 11, fontWeight: '700',
          marginTop: 4, textAlign: 'center', paddingHorizontal: 12,
        }} numberOfLines={2}>
          {message.videoTitle || 'Кружок'}
        </Text>
      </View>
      <Text style={{
        color: message.me ? 'rgba(255,255,255,0.7)' : theme.textSec,
        fontSize: 10, marginTop: 6,
      }}>
        {message.time}
      </Text>
    </View>
  );
}

function ReactionPicker({ theme, message, onPick, onClose }) {
  if (!message) return null;
  return (
    <View style={[
      styles.reactionPanel,
      {
        backgroundColor: theme.surface,
        borderColor: theme.border,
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
      <View style={{ marginBottom: 12, alignItems: message.me ? 'flex-end' : 'flex-start' }}>
        <Pressable
          onPress={handleTap}
          onLongPress={() => onOpenPicker && onOpenPicker(message)}
          delayLongPress={280}
        >
          <VideoNote theme={theme} message={message} />
        </Pressable>

        {reactionsEntries.length > 0 ? (
          <View style={{
            flexDirection: 'row', gap: 4, marginTop: 4,
            alignSelf: message.me ? 'flex-end' : 'flex-start',
          }}>
            {reactionsEntries.map(([emoji, count]) => (
              <View key={emoji} style={{
                backgroundColor: theme.card,
                paddingHorizontal: 8, paddingVertical: 3, borderRadius: 12,
              }}>
                <Text style={{ color: theme.text, fontSize: 11 }}>{emoji} {count}</Text>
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

  return (
    <View style={{ marginBottom: 10 }}>
      <Pressable
        onPress={handleTap}
        onLongPress={() => onOpenPicker && onOpenPicker(message)}
        delayLongPress={280}
        style={[{ alignSelf: message.me ? 'flex-end' : 'flex-start', maxWidth: '78%' }]}
      >
        <View style={[
          styles.bubble,
          message.me
            ? { backgroundColor: theme.primary, borderBottomRightRadius: 6 }
            : { backgroundColor: theme.card, borderBottomLeftRadius: 6 },
        ]}>
          {message.forwarded ? (
            <Text style={{
              color: message.me ? 'rgba(255,255,255,0.7)' : theme.textSec,
              fontSize: 10, fontWeight: '700', marginBottom: 4,
            }}>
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
              <Text style={{ color: 'rgba(255,255,255,0.7)', fontSize: 10 }}>HD</Text>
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
            <Text style={{ color: message.me ? '#FFF' : theme.text, fontSize: 14, lineHeight: 20 }}>
              {message.text}
            </Text>
          ) : null}
          <Text style={{
            color: message.me ? 'rgba(255,255,255,0.7)' : theme.textSec,
            fontSize: 10, alignSelf: 'flex-end', marginTop: 4,
          }}>
            {message.time}
          </Text>
        </View>
      </Pressable>

      {reactionsEntries.length > 0 ? (
        <View style={{
          flexDirection: 'row', flexWrap: 'wrap', gap: 4, marginTop: 4,
          alignSelf: message.me ? 'flex-end' : 'flex-start',
        }}>
          {reactionsEntries.map(([emoji, count]) => (
            <View key={emoji} style={styles.reactionBadge}>
              <Text style={{ color: theme.text, fontSize: 11, fontWeight: '600' }}>{emoji} {count}</Text>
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

  const sendVideo = (presetTitle) => {
    if (!activeId) return;
    const chat = chats.find((c) => c.id === activeId);
    const chatHandle = String(chat?.username || chat?.name || '').replace('@', '');
    if (blockedUsers.includes(chatHandle)) return;
    const title = presetTitle || videoCaption.trim() || 'Видеоролик с планшета (0:15)';
    const prev = msgs[activeId] || [];
    setMsgs({
      ...msgs,
      [activeId]: [...prev, { id: Date.now().toString(), isVideo: true, videoTitle: title, time: getTime(), me: true }],
    });
    setVideoCaption('');
    setVideoModal(false);
  };

  const renderList = () => (
    <View style={{ flex: isTablet ? 0.42 : 1 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingTop: 54, paddingBottom: 14 }}>
        <Text style={{ fontSize: 28, fontWeight: '900', color: theme.text, letterSpacing: -0.5 }}>Чаты</Text>
        <TouchableOpacity style={{
          width: 38, height: 38, borderRadius: 19,
          backgroundColor: theme.card,
          justifyContent: 'center', alignItems: 'center',
        }}>
          <IconPlus size={16} color={theme.text} />
        </TouchableOpacity>
      </View>

      <View style={{ paddingHorizontal: 16, marginBottom: 10 }}>
        <View style={{
          flexDirection: 'row', alignItems: 'center',
          backgroundColor: theme.card,
          borderRadius: 12, paddingHorizontal: 12, paddingVertical: 10,
        }}>
          <IconSearch size={14} color={theme.textSec} />
          <TextInput
            value={search}
            onChangeText={setSearch}
            autoCapitalize="none"
            placeholder="Поиск по имени или @юзернейму"
            placeholderTextColor={theme.textSec}
            style={{ flex: 1, color: theme.text, fontSize: 14, marginLeft: 8, paddingVertical: 0 }}
          />
          {search.length > 0 ? (
            <TouchableOpacity onPress={() => setSearch('')}>
              <IconClose size={14} color={theme.textSec} />
            </TouchableOpacity>
          ) : null}
        </View>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ maxHeight: 40, marginBottom: 10 }} contentContainerStyle={{ paddingHorizontal: 16, gap: 8 }}>
        {[
          { k: 'all', l: 'Все' },
          { k: 'personal', l: 'Личные' },
          { k: 'archive', l: `Архив (${archivedCount})` },
        ].map((f) => (
          <TouchableOpacity
            key={f.k}
            onPress={() => setFolder(f.k)}
            style={{
              paddingHorizontal: 14, paddingVertical: 8, borderRadius: 16,
              backgroundColor: folder === f.k ? theme.primary : theme.card,
            }}
          >
            <Text style={{ color: folder === f.k ? '#FFF' : theme.text, fontWeight: '600', fontSize: 13 }}>{f.l}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <ScrollView contentContainerStyle={{ paddingHorizontal: 12, paddingBottom: 100 }}>
        {foundUsers.map((u) => (
          <TouchableOpacity
            key={u.id}
            onPress={() => openUserChat(u)}
            style={{
              flexDirection: 'row', alignItems: 'center', gap: 12,
              padding: 10, borderRadius: 14, marginBottom: 6,
              backgroundColor: theme.card,
            }}
          >
            <StoryAvatar name={u.name} color={theme.primary} size={46} theme={theme} />
            <View style={{ flex: 1 }}>
              <Text style={{ color: theme.text, fontWeight: '700', fontSize: 15 }}>{u.name}</Text>
              <Text style={{ color: theme.primary, fontSize: 12, marginTop: 2 }}>{u.username}</Text>
            </View>
            <IconChevronRight size={16} color={theme.textSec} />
          </TouchableOpacity>
        ))}

        {list.length === 0 ? (
          <View style={{ alignItems: 'center', paddingVertical: 40 }}>
            <Text style={{ color: theme.textSec, fontSize: 14, textAlign: 'center' }}>
              {folder === 'archive'
                ? 'В архиве пока пусто.\nЗажмите чат, чтобы убрать его сюда.'
                : 'Чатов не найдено'}
            </Text>
          </View>
        ) : (
          list.map((c) => {
            const last = msgs[c.id] && msgs[c.id][msgs[c.id].length - 1];
            const preview = last
              ? (last.isVideo ? 'Видео' : last.sharedPost ? 'Вложение' : last.text)
              : c.lastMsg;
            const isActive = c.id === activeId;
            return (
              <TouchableOpacity
                key={c.id}
                onPress={() => {
                  setChats(chats.map((item) => (item.id === c.id ? { ...item, unread: false } : item)));
                  setActiveId(c.id);
                }}
                onLongPress={() => setMenuChat(c)}
                delayLongPress={250}
                style={{
                  flexDirection: 'row', alignItems: 'center', gap: 12,
                  padding: 10, borderRadius: 14, marginBottom: 6,
                  backgroundColor: isActive ? theme.card : 'transparent',
                  borderWidth: 1,
                  borderColor: isActive ? theme.border : 'transparent',
                }}
              >
                <StoryAvatar
                  name={c.name}
                  color={theme.primary}
                  size={48}
                  theme={theme}
                  hasStory={c.unread}
                />
                <View style={{ flex: 1 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                    {c.pinned ? <IconPin size={11} color={theme.textSec} /> : null}
                    <Text style={{ color: theme.text, fontWeight: '700', fontSize: 15, flex: 1 }} numberOfLines={1}>
                      {c.name}
                    </Text>
                    {c.muted ? <IconBellOff size={11} color={theme.textSec} /> : null}
                    <Text style={{ color: theme.textSec, fontSize: 11 }}>{c.time}</Text>
                  </View>
                  <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 3 }}>
                    <Text style={{ color: theme.textSec, fontSize: 13, flex: 1 }} numberOfLines={1}>
                      {preview}
                    </Text>
                    {c.unread ? (
                      <View style={{
                        minWidth: 18, height: 18, borderRadius: 9,
                        backgroundColor: theme.primary,
                        justifyContent: 'center', alignItems: 'center',
                        paddingHorizontal: 5, marginLeft: 6,
                      }}>
                        <Text style={{ color: '#FFF', fontSize: 10, fontWeight: '800' }}>1</Text>
                      </View>
                    ) : null}
                  </View>
                </View>
              </TouchableOpacity>
            );
          })
        )}
      </ScrollView>
    </View>
  );

  const renderDialog = () => {
    if (!currentChat) return null;

    const chatHandle = String(currentChat.username || currentChat.name || '').replace('@', '');
    const isBlocked = blockedUsers.includes(chatHandle);

    return (
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{
          flex: isTablet ? 0.58 : 1,
          backgroundColor: theme.surface,
          borderRadius: 20,
          borderWidth: 0.5,
          borderColor: theme.border,
          overflow: 'hidden',
          marginBottom: isTablet ? 0 : 82,
        }}
      >
        <View style={{
          flexDirection: 'row', alignItems: 'center', gap: 10,
          paddingHorizontal: 14, paddingVertical: 12,
          borderBottomWidth: 0.5, borderBottomColor: theme.border,
        }}>
          {!isTablet ? (
            <TouchableOpacity onPress={() => setActiveId(null)} hitSlop={10} style={{ marginRight: 4 }}>
              <IconBack size={22} color={theme.primary} />
            </TouchableOpacity>
          ) : null}

          <TouchableOpacity
            style={{ flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 }}
            onPress={() => setViewingUser(currentChat.username || currentChat.name)}
          >
            <StoryAvatar
              name={currentChat.name}
              color={theme.primary}
              size={38}
              theme={theme}
              hasStory={false}
            />
            <View style={{ flex: 1 }}>
              <Text style={{ color: theme.text, fontWeight: '700', fontSize: 15 }} numberOfLines={1}>
                {currentChat.name}
              </Text>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 1 }}>
                <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: theme.success }} />
                <Text style={{ color: theme.success, fontSize: 11, fontWeight: '500' }}>в сети</Text>
              </View>
            </View>
          </TouchableOpacity>

          <TouchableOpacity hitSlop={8} style={{ padding: 4 }} onPress={() => setVideoModal(true)}>
            <IconVideo size={18} color={theme.text} />
          </TouchableOpacity>
          <TouchableOpacity hitSlop={8} style={{ padding: 4 }}>
            <IconMore size={18} color={theme.textSec} />
          </TouchableOpacity>
        </View>

        <ScrollView style={{ flex: 1, paddingHorizontal: 14, paddingTop: 10 }} contentContainerStyle={{ paddingBottom: 10 }}>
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
            style={{
              flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
              paddingVertical: 16, paddingHorizontal: 14,
              borderTopWidth: 0.5, borderTopColor: theme.border,
              backgroundColor: theme.surface,
            }}
          >
            <IconLock size={16} color={theme.textSec} />
            <Text style={{ color: theme.textSec, fontWeight: '700', fontSize: 13 }}>
              Вы заблокировали пользователя
            </Text>
            <Text style={{ color: theme.primary, fontWeight: '800', fontSize: 13 }}>
              Разблокировать
            </Text>
          </TouchableOpacity>
        ) : (
          <View style={{
            flexDirection: 'row', alignItems: 'center', gap: 8,
            paddingHorizontal: 10, paddingVertical: 8,
            borderTopWidth: 0.5, borderTopColor: theme.border,
          }}>
            <TouchableOpacity
              style={{
                width: 38, height: 38, borderRadius: 19,
                backgroundColor: theme.card,
                justifyContent: 'center', alignItems: 'center',
              }}
              onPress={() => setVideoModal(true)}
            >
              <IconVideo size={16} color={theme.text} />
            </TouchableOpacity>
            <View style={{
              flex: 1, backgroundColor: theme.card,
              borderRadius: 20, paddingHorizontal: 14, paddingVertical: 8,
            }}>
              <TextInput
                value={input}
                onChangeText={setInput}
                placeholder="Сообщение..."
                placeholderTextColor={theme.textSec}
                style={{ color: theme.text, fontSize: 14, paddingVertical: 0 }}
              />
            </View>
            <TouchableOpacity
              style={{
                width: 38, height: 38, borderRadius: 19,
                backgroundColor: theme.primary,
                justifyContent: 'center', alignItems: 'center',
              }}
              onPress={send}
            >
              <IconArrowUp size={16} color="#FFF" />
            </TouchableOpacity>
          </View>
        )}

        <Modal visible={videoModal} transparent animationType="fade">
          <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'center', padding: 20 }}>
            <View style={{
              backgroundColor: theme.surface, borderRadius: 20, padding: 20,
              borderWidth: 0.5, borderColor: theme.border,
            }}>
              <Text style={{ color: theme.text, fontSize: 17, fontWeight: '800', marginBottom: 12 }}>Отправить видео</Text>
              <TextInput
                value={videoCaption}
                onChangeText={setVideoCaption}
                placeholder="Название или подпись..."
                placeholderTextColor={theme.textSec}
                style={{
                  backgroundColor: theme.card, color: theme.text,
                  borderRadius: 12, paddingHorizontal: 14, paddingVertical: 10,
                  fontSize: 14, marginBottom: 10,
                }}
              />
              <TouchableOpacity
                style={{
                  flexDirection: 'row', alignItems: 'center', gap: 8,
                  padding: 12, borderRadius: 12, backgroundColor: theme.card, marginBottom: 10,
                }}
                onPress={() => sendVideo('Видеокружок (0:12)')}
              >
                <View style={{
                  width: 16, height: 16, borderRadius: 8,
                  borderWidth: 2, borderColor: theme.primary,
                }} />
                <Text style={{ color: theme.text, fontWeight: '600', fontSize: 13 }}>Быстрый видеокружок (0:12)</Text>
              </TouchableOpacity>
              <View style={{ flexDirection: 'row', gap: 10 }}>
                <TouchableOpacity
                  style={{ flex: 1, backgroundColor: theme.card, paddingVertical: 12, borderRadius: 12, alignItems: 'center' }}
                  onPress={() => setVideoModal(false)}
                >
                  <Text style={{ color: theme.text, fontWeight: '600' }}>Отмена</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={{ flex: 1, backgroundColor: theme.primary, paddingVertical: 12, borderRadius: 12, alignItems: 'center' }}
                  onPress={() => sendVideo()}
                >
                  <Text style={{ color: '#FFF', fontWeight: '700' }}>Отправить</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      </KeyboardAvoidingView>
    );
  };

  return (
    <View style={{
      flex: 1,
      backgroundColor: theme.bg,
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
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' }}>
          <TouchableOpacity style={{ flex: 1 }} activeOpacity={1} onPress={() => setForwardMessage(null)} />
          <View style={{
            backgroundColor: theme.surface,
            borderTopLeftRadius: 24, borderTopRightRadius: 24,
            paddingHorizontal: 20, paddingBottom: 30, paddingTop: 12,
            maxHeight: '70%',
          }}>
            <View style={{ alignItems: 'center', paddingBottom: 14 }}>
              <View style={{ width: 36, height: 3, borderRadius: 2, backgroundColor: theme.muted }} />
            </View>
            <Text style={{ color: theme.text, fontWeight: '800', fontSize: 17, marginBottom: 14 }}>
              Переслать в чат
            </Text>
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
                    style={{
                      flexDirection: 'row', alignItems: 'center', gap: 12,
                      paddingVertical: 12,
                      borderBottomWidth: 0.5, borderBottomColor: theme.border,
                    }}
                  >
                    <StoryAvatar name={c.name} color={theme.primary} size={40} theme={theme} hasStory={false} />
                    <View style={{ flex: 1 }}>
                      <Text style={{ color: theme.text, fontWeight: '700', fontSize: 15 }}>{c.name}</Text>
                                            <Text style={{ color: theme.textSec, fontSize: 12 }}>{c.username}</Text>
                    </View>
                    <IconChevronRight size={16} color={theme.textSec} />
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
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' }}>
          <TouchableOpacity style={{ flex: 1 }} activeOpacity={1} onPress={() => setMenuChat(null)} />
          {menuChat ? (
            <View style={{
              backgroundColor: theme.surface,
              borderTopLeftRadius: 24, borderTopRightRadius: 24,
              paddingHorizontal: 20, paddingBottom: 30, paddingTop: 12,
            }}>
              <View style={{ alignItems: 'center', paddingBottom: 14 }}>
                <View style={{ width: 36, height: 3, borderRadius: 2, backgroundColor: theme.muted }} />
              </View>

              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 18 }}>
                <StoryAvatar
                  name={menuChat.name}
                  color={theme.primary}
                  size={44}
                  theme={theme}
                  hasStory={false}
                />
                <Text style={{ color: theme.text, fontWeight: '800', fontSize: 17, flex: 1 }} numberOfLines={1}>
                  {menuChat.name}
                </Text>
              </View>

              <TouchableOpacity
                style={{
                  flexDirection: 'row', alignItems: 'center', gap: 12,
                  paddingVertical: 14,
                  borderBottomWidth: 0.5, borderBottomColor: theme.border,
                }}
                onPress={() => toggleChatFlag(menuChat.id, 'pinned')}
              >
                <View style={{ width: 24, alignItems: 'center' }}>
                  <IconPin size={18} color={theme.text} />
                </View>
                <Text style={{ color: theme.text, fontWeight: '600', fontSize: 15, flex: 1 }}>
                  {menuChat.pinned ? 'Открепить чат' : 'Закрепить сверху'}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={{
                  flexDirection: 'row', alignItems: 'center', gap: 12,
                  paddingVertical: 14,
                  borderBottomWidth: 0.5, borderBottomColor: theme.border,
                }}
                onPress={() => toggleChatFlag(menuChat.id, 'muted')}
              >
                <View style={{ width: 24, alignItems: 'center' }}>
                  {menuChat.muted
                    ? <IconBell size={18} color={theme.text} />
                    : <IconBellOff size={18} color={theme.text} />
                  }
                </View>
                <Text style={{ color: theme.text, fontWeight: '600', fontSize: 15, flex: 1 }}>
                  {menuChat.muted ? 'Включить звук' : 'Отключить звук'}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={{
                  flexDirection: 'row', alignItems: 'center', gap: 12,
                  paddingVertical: 14,
                  borderBottomWidth: 0.5, borderBottomColor: theme.border,
                }}
                onPress={() => toggleChatFlag(menuChat.id, 'archived')}
              >
                <View style={{ width: 24, alignItems: 'center' }}>
                  {menuChat.archived
                    ? <IconUnarchive size={18} color={theme.text} />
                    : <IconArchive size={18} color={theme.text} />
                  }
                </View>
                <Text style={{ color: theme.text, fontWeight: '600', fontSize: 15, flex: 1 }}>
                  {menuChat.archived ? 'Вернуть из архива' : 'Убрать в архив'}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={{
                  flexDirection: 'row', alignItems: 'center', gap: 12,
                  paddingVertical: 14,
                  borderBottomWidth: 0.5, borderBottomColor: theme.border,
                }}
                onPress={() => toggleChatFlag(menuChat.id, 'unread')}
              >
                <View style={{ width: 24, alignItems: 'center' }}>
                  {menuChat.unread ? (
                    <IconCheck size={18} color={theme.text} />
                  ) : (
                    <View style={{ width: 14, height: 14, borderRadius: 7, backgroundColor: theme.primary }} />
                  )}
                </View>
                <Text style={{ color: theme.text, fontWeight: '600', fontSize: 15, flex: 1 }}>
                  {menuChat.unread ? 'Пометить прочитанным' : 'Пометить непрочитанным'}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={{
                  flexDirection: 'row', alignItems: 'center', gap: 12,
                  paddingVertical: 14,
                  borderBottomWidth: 0.5, borderBottomColor: theme.border,
                }}
                onPress={() => {
                  if (onBlockUser) onBlockUser(menuChat.username || menuChat.name);
                  setMenuChat(null);
                }}
              >
                <View style={{ width: 24, alignItems: 'center' }}>
                  <IconLock size={18} color={theme.text} />
                </View>
                <Text style={{ color: theme.text, fontWeight: '600', fontSize: 15, flex: 1 }}>
                  {blockedUsers.includes(String(menuChat.username || menuChat.name || '').replace('@', ''))
                    ? 'Разблокировать пользователя'
                    : 'Заблокировать пользователя'}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={{
                  flexDirection: 'row', alignItems: 'center', gap: 12,
                  paddingVertical: 14,
                }}
                onPress={() => deleteChat(menuChat.id)}
              >
                <View style={{ width: 24, alignItems: 'center' }}>
                  <IconTrash size={18} color={theme.danger} />
                </View>
                <Text style={{ color: theme.danger, fontWeight: '700', fontSize: 15, flex: 1 }}>
                  Удалить чат
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={{ alignItems: 'center', paddingTop: 14 }}
                onPress={() => setMenuChat(null)}
              >
                <Text style={{ color: theme.textSec, fontWeight: '600', fontSize: 14 }}>Отмена</Text>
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
  bubble: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 18,
  },
  videoMsgBox: {
    width: 200,
    height: 110,
    backgroundColor: '#0F172A',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 8,
    marginBottom: 4,
  },
  sharedBox: {
    backgroundColor: 'rgba(0,0,0,0.22)',
    borderRadius: 12,
    padding: 10,
    marginBottom: 6,
    minWidth: 180,
  },
  reactionBadge: {
    backgroundColor: '#1C1C1F',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
  },
  reactionPanel: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 6,
    padding: 6,
    borderRadius: 16,
    borderWidth: 1,
  },
});
