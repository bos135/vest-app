import React, { useState, useRef, useCallback } from 'react';
import { View, Text, TouchableOpacity, ScrollView, TextInput, Modal, Alert, StyleSheet, Pressable } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import UserProfileModal from './UserProfileModal';

const GLOBAL_USERS = [
  { id: 'u1', name: 'Алексей Дизайнер', username: '@alex_design', folder: 'personal', lastMsg: 'Нажмите, чтобы написать', time: 'онлайн', isNft: false },
  { id: 'u2', name: 'Анна Крипто', username: '@anna_ton', folder: 'personal', lastMsg: 'Нажмите, чтобы написать', time: 'онлайн', isNft: false },
  { id: 'u3', name: 'Мария Мода', username: '@maria_style', folder: 'personal', lastMsg: 'Нажмите, чтобы написать', time: 'был(а) недавно', isNft: false },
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

// ---------- Карточка пересланного поста в чате ----------
function SharedPostCard({ theme, sharedPost }) {
  if (!sharedPost) return null;
  return (
    <TouchableOpacity
      activeOpacity={0.85}
      onPress={() => Alert.alert(sharedPost.type || 'Пост', sharedPost.title || '')}
      style={{ backgroundColor: 'rgba(0,0,0,0.22)', borderRadius: 14, padding: 10, marginBottom: 6, minWidth: 190 }}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 6 }}>
        <Ionicons name="attach" size={14} color="#FFF" />
        <Text style={{ color: '#FFF', fontSize: 11, fontWeight: '800', opacity: 0.9 }}>
          {sharedPost.type || 'Публикация'}
        </Text>
      </View>
      <Text style={{ color: '#FFF', fontWeight: '700', fontSize: 13 }} numberOfLines={2}>
        {sharedPost.title || 'Без названия'}
      </Text>
      {sharedPost.author ? (
        <Text style={{ color: '#DBEAFE', fontSize: 11, marginTop: 4 }}>@{String(sharedPost.author).replace('@', '')}</Text>
      ) : null}
    </TouchableOpacity>
  );
}

// ---------- Одно сообщение ----------
function MessageBubble({ theme, message, chatId, onToggleMessageReaction }) {
  const [pickerOpen, setPickerOpen] = useState(false);
  const handleTap = useDoubleTap(() => onToggleMessageReaction(chatId, message.id, '❤️'));

  const reactionsEntries = message.reactions
    ? Object.entries(message.reactions).filter(([k, v]) => k !== 'me' && v > 0)
    : [];

  const BubbleWrap = message.me ? LinearGradient : View;
  const bubbleWrapProps = message.me
    ? { colors: theme.gradient, start: { x: 0, y: 0 }, end: { x: 1, y: 1 } }
    : {};

  return (
    <View style={{ marginBottom: 8 }}>
      <Pressable
        onPress={handleTap}
        onLongPress={() => setPickerOpen((v) => !v)}
        delayLongPress={280}
        style={[{ alignSelf: message.me ? 'flex-end' : 'flex-start', maxWidth: '82%' }]}
      >
        <BubbleWrap
          {...bubbleWrapProps}
          style={[
            styles.bubble,
            message.me
              ? { borderTopRightRadius: 6 }
              : { backgroundColor: theme.card, borderTopLeftRadius: 6 },
          ]}
        >
          {message.sharedPost ? <SharedPostCard theme={theme} sharedPost={message.sharedPost} /> : null}
          {message.isVideo ? (
            <TouchableOpacity
              style={styles.videoMsgBox}
              onPress={() => Alert.alert('Видеоплеер Vest', `Воспроизведение: ${message.videoTitle}`)}
            >
              <Ionicons name="play-circle" size={28} color="#FFF" />
              <Text style={{ color: '#FFF', fontWeight: '700', fontSize: 13, marginTop: 4 }}>{message.videoTitle}</Text>
              <Text style={{ color: '#DBEAFE', fontSize: 11 }}>HD • Нажмите для просмотра</Text>
            </TouchableOpacity>
          ) : null}
          {message.text ? (
            <Text style={{ color: message.me ? '#FFF' : theme.text, fontSize: 14 }}>{message.text}</Text>
          ) : null}
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end', gap: 3, marginTop: 4 }}>
            <Text style={{ color: message.me ? 'rgba(255,255,255,0.75)' : theme.textSec, fontSize: 10 }}>{message.time}</Text>
            {message.me ? <Ionicons name="checkmark-done" size={12} color="rgba(255,255,255,0.8)" /> : null}
          </View>
        </BubbleWrap>
      </Pressable>

      {reactionsEntries.length > 0 ? (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 4, marginTop: 4, alignSelf: message.me ? 'flex-end' : 'flex-start' }}>
          {reactionsEntries.map(([emoji, count]) => (
            <View key={emoji} style={{ backgroundColor: theme.card, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 12 }}>
              <Text style={{ color: theme.text, fontSize: 12 }}>{emoji} {count}</Text>
            </View>
          ))}
        </View>
      ) : null}

      {pickerOpen ? (
        <View
          style={[
            styles.reactionPanel,
            { backgroundColor: theme.surface, borderColor: theme.border, alignSelf: message.me ? 'flex-end' : 'flex-start' },
          ]}
        >
          {QUICK_EMOJIS.map((e) => (
            <TouchableOpacity
              key={e}
              onPress={() => { onToggleMessageReaction(chatId, message.id, e); setPickerOpen(false); }}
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
export function ChatsScreen({
  theme, isTablet, posts = [],
  chats, setChats,
  msgs, setMsgs,
  onToggleMessageReaction,
}) {
  const [folder, setFolder] = useState('all');
  const [search, setSearch] = useState('');
  const [activeId, setActiveId] = useState(isTablet ? 'c1' : null);
  const [input, setInput] = useState('');
  const [videoModal, setVideoModal] = useState(false);
  const [videoCaption, setVideoCaption] = useState('');

  const [menuChat, setMenuChat] = useState(null);
  const [viewingUser, setViewingUser] = useState(null);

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

  const foundUsers = q.length > 0 ? GLOBAL_USERS.filter((u) => u.username.includes(q) || u.name.toLowerCase().includes(q)) : [];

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
    const prev = msgs[activeId] || [];
    setMsgs({ ...msgs, [activeId]: [...prev, { id: Date.now().toString(), text: input, time: getTime(), me: true }] });
    setInput('');
  };

  const sendVideo = (presetTitle) => {
    if (!activeId) return;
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
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
        <Text style={[styles.title, { color: theme.text }]}>Чаты</Text>
        <TouchableOpacity style={[styles.iconBtn, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <Ionicons name="create-outline" size={18} color={theme.text} />
        </TouchableOpacity>
      </View>

      <View style={[styles.searchWrap, { backgroundColor: theme.card, borderColor: theme.border }]}>
        <Ionicons name="search-outline" size={16} color={theme.textSec} />
        <TextInput
          value={search}
          onChangeText={setSearch}
          autoCapitalize="none"
          placeholder="Поиск по @юзернейму или имени..."
          placeholderTextColor={theme.textSec}
          style={{ flex: 1, color: theme.text, fontSize: 14, paddingVertical: 0 }}
        />
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ maxHeight: 40, marginBottom: 10 }}>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {[
            { k: 'all', l: 'Все' },
            { k: 'personal', l: 'Личные' },
            { k: 'nft', l: 'NFT-чаты' },
            { k: 'archive', l: `Архив (${archivedCount})` },
          ].map((f) => (
            <TouchableOpacity key={f.k} onPress={() => setFolder(f.k)} style={[styles.pill, { backgroundColor: folder === f.k ? theme.primary : theme.card }]}>
              <Text style={{ color: folder === f.k ? '#FFF' : theme.text, fontWeight: '600', fontSize: 13 }}>{f.l}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>

      <ScrollView contentContainerStyle={{ paddingBottom: 100 }}>
        {foundUsers.map((u) => (
          <TouchableOpacity key={u.id} onPress={() => openUserChat(u)} style={[styles.chatRow, { backgroundColor: theme.surface, borderColor: theme.primary }]}>
            <LinearGradient colors={theme.gradient} style={styles.avatar}>
              <Text style={{ color: '#FFF', fontWeight: '800' }}>{u.name[0]}</Text>
            </LinearGradient>
            <View style={{ flex: 1 }}>
              <Text style={{ color: theme.text, fontWeight: '700' }}>{u.name}</Text>
              <Text style={{ color: theme.primary, fontSize: 13 }}>{u.username}</Text>
            </View>
          </TouchableOpacity>
        ))}

        {list.length === 0 ? (
          <Text style={{ color: theme.textSec, textAlign: 'center', marginTop: 30 }}>
            {folder === 'archive' ? 'В архиве пока пусто. Зажмите любой чат, чтобы убрать его сюда.' : 'Чатов не найдено'}
          </Text>
        ) : (
          list.map((c) => {
            const last = msgs[c.id] && msgs[c.id][msgs[c.id].length - 1];
            const preview = last
              ? (last.isVideo ? 'Видеосообщение' : last.sharedPost ? 'Вложение' : last.text)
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
                style={[styles.chatRow, { backgroundColor: c.id === activeId ? theme.card : theme.surface, borderColor: c.isNft ? theme.accent : theme.border }]}
              >
                {c.isNft ? (
                  <LinearGradient colors={[theme.accent, theme.primary]} style={styles.avatar}>
                    <Text style={{ color: '#FFF', fontWeight: '800', fontSize: 16 }}>{c.name[0]}</Text>
                  </LinearGradient>
                ) : (
                  <View style={[styles.avatar, { backgroundColor: theme.primary }]}>
                    <Text style={{ color: '#FFF', fontWeight: '800', fontSize: 16 }}>{c.name[0]}</Text>
                  </View>
                )}
                <View style={{ flex: 1 }}>
                  <View style={styles.rowBetween}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, flex: 1 }}>
                      {c.pinned ? <Ionicons name="pin" size={12} color={theme.textSec} /> : null}
                      <Text style={{ color: theme.text, fontWeight: '700', fontSize: 15 }} numberOfLines={1}>{c.name}</Text>
                      {c.muted ? <Ionicons name="notifications-off-outline" size={12} color={theme.textSec} /> : null}
                    </View>
                    <Text style={{ color: theme.textSec, fontSize: 12 }}>{c.time}</Text>
                  </View>
                  <View style={styles.rowBetween}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, flex: 1, marginTop: 2 }}>
                      {last && last.isVideo ? <Ionicons name="videocam" size={12} color={theme.textSec} /> : null}
                      {last && last.sharedPost ? <Ionicons name="attach" size={12} color={theme.textSec} /> : null}
                      <Text style={{ color: theme.textSec, fontSize: 13, flex: 1 }} numberOfLines={1}>{preview}</Text>
                    </View>
                    {c.unread ? <View style={[styles.unreadDot, { backgroundColor: theme.primary }]} /> : null}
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
    return (
      <View style={[styles.chatBox, { backgroundColor: theme.surface, borderColor: theme.border, flex: isTablet ? 0.58 : 1 }]}>
        <View style={[styles.dialogHeader, { borderBottomColor: theme.border }]}>
          {!isTablet ? (
            <TouchableOpacity onPress={() => setActiveId(null)} style={{ marginRight: 8 }}>
              <Ionicons name="chevron-back" size={22} color={theme.primary} />
            </TouchableOpacity>
          ) : null}

          <TouchableOpacity
            style={{ flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 }}
            onPress={() => setViewingUser(currentChat.username || currentChat.name)}
          >
            <LinearGradient colors={currentChat.isNft ? [theme.accent, theme.primary] : theme.gradient} style={styles.avatarSmall}>
              <Text style={{ color: '#FFF', fontWeight: '700' }}>{currentChat.name[0]}</Text>
            </LinearGradient>
            <View style={{ flex: 1 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                <Text style={{ color: theme.text, fontWeight: '700', fontSize: 15 }}>{currentChat.name}</Text>
                {currentChat.muted ? <Ionicons name="notifications-off-outline" size={13} color={theme.textSec} /> : null}
              </View>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: theme.success }} />
                <Text style={{ color: theme.success, fontSize: 12 }}>в сети</Text>
              </View>
            </View>
          </TouchableOpacity>

          <TouchableOpacity style={{ padding: 6 }}>
            <Ionicons name="videocam-outline" size={20} color={theme.primary} />
          </TouchableOpacity>
          <TouchableOpacity style={{ padding: 6 }}>
            <Ionicons name="ellipsis-vertical" size={18} color={theme.textSec} />
          </TouchableOpacity>
        </View>

        <ScrollView style={{ flex: 1, paddingVertical: 10 }}>
          {(msgs[activeId] || []).map((m) => (
            <MessageBubble
              key={m.id}
              theme={theme}
              message={m}
              chatId={activeId}
              onToggleMessageReaction={onToggleMessageReaction}
            />
          ))}
        </ScrollView>

        <View style={styles.inputRow}>
          <TouchableOpacity style={[styles.attachBtn, { backgroundColor: theme.accent }]} onPress={() => setVideoModal(true)}>
            <Ionicons name="videocam" size={18} color="#FFF" />
          </TouchableOpacity>
          <View style={[styles.inputWrap, { backgroundColor: theme.card, borderColor: theme.border }]}>
            <TextInput
              value={input}
              onChangeText={setInput}
              placeholder="Сообщение..."
              placeholderTextColor={theme.textSec}
              style={{ flex: 1, color: theme.text, fontSize: 14 }}
            />
          </View>
          <TouchableOpacity style={{ borderRadius: 22, overflow: 'hidden' }} onPress={send}>
            <LinearGradient colors={theme.gradient} style={styles.sendBtn}>
              <Ionicons name="send" size={18} color="#FFF" />
            </LinearGradient>
          </TouchableOpacity>
        </View>

        <Modal visible={videoModal} transparent animationType="fade">
          <View style={styles.modalBg}>
            <View style={[styles.modalCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
                <Text style={{ color: theme.text, fontSize: 17, fontWeight: '800' }}>Отправить видео</Text>
                <TouchableOpacity onPress={() => setVideoModal(false)}>
                  <Ionicons name="close" size={22} color={theme.textSec} />
                </TouchableOpacity>
              </View>
              <TextInput
                value={videoCaption}
                onChangeText={setVideoCaption}
                placeholder="Название или подпись к видео..."
                placeholderTextColor={theme.textSec}
                style={[styles.searchInput, { backgroundColor: theme.card, color: theme.text, borderColor: theme.border }]}
              />
              <TouchableOpacity style={[styles.presetBtn, { backgroundColor: theme.card }]} onPress={() => sendVideo('Видеокружок (0:12)')}>
                <Ionicons name="radio-button-on" size={16} color={theme.primary} />
                <Text style={{ color: theme.text, fontWeight: '700' }}>Быстрый видеокружок (0:12)</Text>
              </TouchableOpacity>
              <View style={{ flexDirection: 'row', gap: 10, marginTop: 10 }}>
                <TouchableOpacity style={[styles.actionBtn, { flex: 1, backgroundColor: theme.card }]} onPress={() => setVideoModal(false)}>
                  <Text style={{ color: theme.text }}>Отмена</Text>
                </TouchableOpacity>
                <TouchableOpacity style={{ flex: 1, borderRadius: 12, overflow: 'hidden' }} onPress={() => sendVideo()}>
                  <LinearGradient colors={theme.gradient} style={styles.actionBtn}>
                    <Text style={{ color: '#FFF', fontWeight: '700' }}>Отправить</Text>
                  </LinearGradient>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      </View>
    );
  };

  return (
    <View style={[styles.screen, { backgroundColor: theme.bg, flexDirection: isTablet ? 'row' : 'column', gap: 12 }]}>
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

      <Modal visible={menuChat !== null} transparent animationType="slide" onRequestClose={() => setMenuChat(null)}>
        <View style={styles.sheetOverlay}>
          <TouchableOpacity style={{ flex: 1 }} onPress={() => setMenuChat(null)} />
          {menuChat ? (
            <View style={[styles.tgSheet, { backgroundColor: theme.surface, borderColor: theme.border }]}>
              <View style={{ width: 40, height: 4, borderRadius: 2, backgroundColor: theme.textSec, opacity: 0.4, alignSelf: 'center', marginBottom: 14 }} />
              <Text style={{ color: theme.text, fontWeight: '800', fontSize: 17, marginBottom: 14 }}>{menuChat.name}</Text>

              <TouchableOpacity style={[styles.tgAction, { backgroundColor: theme.card }]} onPress={() => toggleChatFlag(menuChat.id, 'pinned')}>
                <Ionicons name="pin-outline" size={18} color={theme.text} />
                <Text style={{ color: theme.text, fontWeight: '700' }}>
                  {menuChat.pinned ? 'Открепить чат' : 'Закрепить сверху'}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.tgAction, { backgroundColor: theme.card }]} onPress={() => toggleChatFlag(menuChat.id, 'muted')}>
                <Ionicons name={menuChat.muted ? 'notifications-outline' : 'notifications-off-outline'} size={18} color={theme.text} />
                <Text style={{ color: theme.text, fontWeight: '700' }}>
                  {menuChat.muted ? 'Включить звук' : 'Отключить звук'}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.tgAction, { backgroundColor: theme.card }]} onPress={() => toggleChatFlag(menuChat.id, 'archived')}>
                <Ionicons name={menuChat.archived ? 'archive' : 'archive-outline'} size={18} color={theme.text} />
                <Text style={{ color: theme.text, fontWeight: '700' }}>
                  {menuChat.archived ? 'Вернуть из архива' : 'Убрать в архив'}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.tgAction, { backgroundColor: theme.card }]} onPress={() => toggleChatFlag(menuChat.id, 'unread')}>
                <Ionicons name={menuChat.unread ? 'checkmark-circle-outline' : 'ellipse-outline'} size={18} color={theme.text} />
                <Text style={{ color: theme.text, fontWeight: '700' }}>
                  {menuChat.unread ? 'Пометить прочитанным' : 'Пометить непрочитанным'}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.tgAction, { backgroundColor: 'rgba(239,68,68,0.12)' }]} onPress={() => deleteChat(menuChat.id)}>
                <Ionicons name="trash-outline" size={18} color={theme.danger} />
                <Text style={{ color: theme.danger, fontWeight: '800' }}>Удалить чат</Text>
              </TouchableOpacity>
              <TouchableOpacity style={{ alignItems: 'center', paddingTop: 8 }} onPress={() => setMenuChat(null)}>
                <Text style={{ color: theme.textSec, fontWeight: '600' }}>Отмена</Text>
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
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, padding: 16 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { fontSize: 26, fontWeight: '900', letterSpacing: 0.5 },
  iconBtn: { width: 38, height: 38, borderRadius: 19, borderWidth: 1, justifyContent: 'center', alignItems: 'center' },
  searchWrap: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    borderWidth: 1, borderRadius: 14, paddingHorizontal: 12, paddingVertical: 10, marginBottom: 10,
  },
  searchInput: { borderWidth: 1, borderRadius: 12, padding: 11, marginBottom: 10, fontSize: 14 },
  pill: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 16 },
  chatRow: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, borderRadius: 16, borderWidth: 1, marginBottom: 8 },
  avatar: { width: 46, height: 46, borderRadius: 23, justifyContent: 'center', alignItems: 'center' },
  avatarSmall: { width: 38, height: 38, borderRadius: 19, justifyContent: 'center', alignItems: 'center' },
  unreadDot: { width: 10, height: 10, borderRadius: 5, marginLeft: 8 },
  chatBox: { padding: 12, borderRadius: 20, borderWidth: 1, marginBottom: 82 },
  dialogHeader: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingBottom: 10, borderBottomWidth: 1 },
  bubble: { paddingHorizontal: 14, paddingVertical: 10, borderRadius: 18 },
  videoMsgBox: { width: 200, height: 110, backgroundColor: 'rgba(0,0,0,0.4)', borderRadius: 14, justifyContent: 'center', alignItems: 'center', padding: 8, marginBottom: 4 },
  inputRow: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  attachBtn: { width: 40, height: 40, borderRadius: 20, justifyContent: 'center', alignItems: 'center' },
  inputWrap: { flex: 1, borderWidth: 1, borderRadius: 20, paddingHorizontal: 14, paddingVertical: 10 },
  sendBtn: { width: 40, height: 40, borderRadius: 20, justifyContent: 'center', alignItems: 'center' },
  modalBg: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'center', padding: 20 },
  modalCard: { padding: 20, borderRadius: 20, borderWidth: 1 },
  presetBtn: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 12, borderRadius: 12, marginBottom: 6 },
  actionBtn: { padding: 13, borderRadius: 12, alignItems: 'center' },
  reactionPanel: { flexDirection: 'row', justifyContent: 'space-around', marginTop: 6, padding: 6, borderRadius: 16, borderWidth: 1 },
  sheetOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.55)', justifyContent: 'flex-end' },
    tgSheet: { padding: 20, borderTopLeftRadius: 24, borderTopRightRadius: 24, borderTopWidth: 1 },
  tgAction: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 14, borderRadius: 14, marginBottom: 8 },
});
