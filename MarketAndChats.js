import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, TextInput, Modal, Alert, StyleSheet } from 'react-native';
import { INITIAL_CHATS } from './data';
import UserProfileModal from './UserProfileModal';

const GLOBAL_USERS = [
  { id: 'u1', name: 'Алексей Дизайнер', username: '@alex_design', folder: 'personal', lastMsg: 'Нажмите, чтобы написать', time: 'онлайн', isNft: false },
  { id: 'u2', name: 'Анна Крипто', username: '@anna_ton', folder: 'personal', lastMsg: 'Нажмите, чтобы написать', time: 'онлайн', isNft: false },
  { id: 'u3', name: 'Мария Мода', username: '@maria_style', folder: 'personal', lastMsg: 'Нажмите, чтобы написать', time: 'был(а) недавно', isNft: false },
];

export function ChatsScreen({ theme, isTablet, posts = [] }) {
  const [folder, setFolder] = useState('all');
  const [search, setSearch] = useState('');
  const [chats, setChats] = useState(
    INITIAL_CHATS.map((c, idx) => ({
      ...c,
      username: idx === 0 ? '@vest_creator' : idx === 1 ? '@vip_club' : '@alex_design',
      pinned: false,
      muted: false,
      archived: false,
      unread: false,
    }))
  );
  const [activeId, setActiveId] = useState(isTablet ? 'c1' : null);
  const [input, setInput] = useState('');
  const [videoModal, setVideoModal] = useState(false);
  const [videoCaption, setVideoCaption] = useState('');

  // Меню долгого нажатия (как в Telegram) и просмотр профиля из чата
  const [menuChat, setMenuChat] = useState(null);
  const [viewingUser, setViewingUser] = useState(null);

  const [msgs, setMsgs] = useState({
    c1: [{ id: '1', text: 'Добро пожаловать в Vest!', time: '12:00', me: true }],
    c2: [{ id: '2', text: 'Закрытый чат держателей NFT Vest', time: '11:45', me: false }],
    c3: [{ id: '3', text: 'Привет! Как дела с приложением?', time: 'Вчера', me: false }],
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
      <Text style={[styles.title, { color: theme.text }]}>Чаты</Text>
      <TextInput
        value={search}
        onChangeText={setSearch}
        autoCapitalize="none"
        placeholder="Поиск по @юзернейму или имени..."
        placeholderTextColor={theme.textSec}
        style={[styles.searchInput, { backgroundColor: theme.card, color: theme.text, borderColor: theme.border }]}
      />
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
            <View style={[styles.avatar, { backgroundColor: theme.accent }]}>
              <Text style={{ color: '#FFF', fontWeight: '800' }}>{u.name[0]}</Text>
            </View>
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
            const preview = last ? (last.isVideo ? '🎬 Видеосообщение' : last.text) : c.lastMsg;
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
                <View style={[styles.avatar, { backgroundColor: c.isNft ? theme.accent : theme.primary }]}>
                  <Text style={{ color: '#FFF', fontWeight: '800', fontSize: 16 }}>{c.name[0]}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <View style={styles.rowBetween}>
                    <Text style={{ color: theme.text, fontWeight: '700', fontSize: 15 }}>
                      {c.pinned ? '📌 ' : ''}{c.name}{c.muted ? ' 🔕' : ''}
                    </Text>
                    <Text style={{ color: theme.textSec, fontSize: 12 }}>{c.time}</Text>
                  </View>
                  <View style={styles.rowBetween}>
                    <Text style={{ color: theme.textSec, fontSize: 13, marginTop: 2, flex: 1 }} numberOfLines={1}>{preview}</Text>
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
              <Text style={{ color: theme.primary, fontWeight: '700', fontSize: 16 }}>Назад</Text>
            </TouchableOpacity>
          ) : null}

          {/* Нажатие на профиль в шапке чата открывает страницу пользователя */}
          <TouchableOpacity
            style={{ flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 }}
            onPress={() => setViewingUser(currentChat.username || currentChat.name)}
          >
            <View style={[styles.avatarSmall, { backgroundColor: currentChat.isNft ? theme.accent : theme.primary }]}>
              <Text style={{ color: '#FFF', fontWeight: '700' }}>{currentChat.name[0]}</Text>
            </View>
            <View>
              <Text style={{ color: theme.text, fontWeight: '700', fontSize: 15 }}>
                {currentChat.name} {currentChat.muted ? '🔕' : ''} ›
              </Text>
              <Text style={{ color: '#10B981', fontSize: 12 }}>в сети • нажмите для профиля</Text>
            </View>
          </TouchableOpacity>
        </View>

        <ScrollView style={{ flex: 1, paddingVertical: 10 }}>
          {(msgs[activeId] || []).map((m) => (
            <View
              key={m.id}
              style={[styles.bubble, { alignSelf: m.me ? 'flex-end' : 'flex-start', backgroundColor: m.me ? theme.primary : theme.card }]}
            >
              {m.isVideo ? (
                <TouchableOpacity
                  style={styles.videoMsgBox}
                  onPress={() => Alert.alert('Видеоплеер Vest', `Воспроизведение: ${m.videoTitle}`)}
                >
                  <Text style={{ color: '#FFF', fontSize: 22, fontWeight: '900' }}>▶</Text>
                  <Text style={{ color: '#FFF', fontWeight: '700', fontSize: 13, marginTop: 4 }}>{m.videoTitle}</Text>
                  <Text style={{ color: '#DBEAFE', fontSize: 11 }}>HD • Нажмите для просмотра</Text>
                </TouchableOpacity>
              ) : (
                <Text style={{ color: m.me ? '#FFF' : theme.text, fontSize: 14 }}>{m.text}</Text>
              )}
              <Text style={{ color: m.me ? '#DBEAFE' : theme.textSec, fontSize: 10, alignSelf: 'flex-end', marginTop: 4 }}>{m.time}</Text>
            </View>
          ))}
        </ScrollView>

        <View style={styles.inputRow}>
          <TouchableOpacity style={[styles.videoBtn, { backgroundColor: theme.accent }]} onPress={() => setVideoModal(true)}>
            <Text style={{ color: '#FFF', fontWeight: '800', fontSize: 12 }}>🎬 Видео</Text>
          </TouchableOpacity>
          <TextInput
            value={input}
            onChangeText={setInput}
            placeholder="Сообщение..."
            placeholderTextColor={theme.textSec}
            style={[styles.input, { flex: 1, backgroundColor: theme.card, color: theme.text, borderColor: theme.border }]}
          />
          <TouchableOpacity style={[styles.sendBtn, { backgroundColor: theme.primary }]} onPress={send}>
            <Text style={{ color: '#FFF', fontWeight: '800' }}>OK</Text>
          </TouchableOpacity>
        </View>

        <Modal visible={videoModal} transparent animationType="fade">
          <View style={styles.modalBg}>
            <View style={[styles.modalCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
              <Text style={{ color: theme.text, fontSize: 18, fontWeight: '800', marginBottom: 10 }}>Отправить видео в чат</Text>
              <TextInput
                value={videoCaption}
                onChangeText={setVideoCaption}
                placeholder="Название или подпись к видео..."
                placeholderTextColor={theme.textSec}
                style={[styles.searchInput, { backgroundColor: theme.card, color: theme.text, borderColor: theme.border }]}
              />
              <TouchableOpacity style={[styles.presetBtn, { backgroundColor: theme.card }]} onPress={() => sendVideo('Видеокружок (0:12)')}>
                <Text style={{ color: theme.text, fontWeight: '700' }}>⭕ Быстрый видеокружок (0:12)</Text>
              </TouchableOpacity>
              <View style={{ flexDirection: 'row', gap: 10, marginTop: 10 }}>
                <TouchableOpacity style={[styles.actionBtn, { flex: 1, backgroundColor: theme.card }]} onPress={() => setVideoModal(false)}>
                  <Text style={{ color: theme.text }}>Отмена</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.actionBtn, { flex: 1, backgroundColor: theme.primary }]} onPress={() => sendVideo()}>
                  <Text style={{ color: '#FFF', fontWeight: '700' }}>Отправить</Text>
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

      {/* ШТОРКА ДЕЙСТВИЙ ПО ДОЛГОМУ НАЖАТИЮ НА ЧАТ (КАК В TELEGRAM) */}
      <Modal visible={menuChat !== null} transparent animationType="slide" onRequestClose={() => setMenuChat(null)}>
        <View style={styles.sheetOverlay}>
          <TouchableOpacity style={{ flex: 1 }} onPress={() => setMenuChat(null)} />
                    {menuChat ? (
            <View style={[styles.tgSheet, { backgroundColor: theme.surface, borderColor: theme.border }]}>
              <Text style={{ color: theme.text, fontWeight: '800', fontSize: 17, marginBottom: 12 }}>{menuChat.name}</Text>

              <TouchableOpacity style={[styles.tgAction, { backgroundColor: theme.card }]} onPress={() => toggleChatFlag(menuChat.id, 'pinned')}>
                <Text style={{ color: theme.text, fontWeight: '700' }}>
                  {menuChat.pinned ? '📌 Открепить чат' : '📌 Закрепить сверху'}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.tgAction, { backgroundColor: theme.card }]} onPress={() => toggleChatFlag(menuChat.id, 'muted')}>
                <Text style={{ color: theme.text, fontWeight: '700' }}>
                  {menuChat.muted ? '🔔 Включить звук уведомлений' : '🔕 Отключить звук'}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.tgAction, { backgroundColor: theme.card }]} onPress={() => toggleChatFlag(menuChat.id, 'archived')}>
                <Text style={{ color: theme.text, fontWeight: '700' }}>
                  {menuChat.archived ? '📤 Вернуть из архива' : '📥 Убрать в архив'}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.tgAction, { backgroundColor: theme.card }]} onPress={() => toggleChatFlag(menuChat.id, 'unread')}>
                <Text style={{ color: theme.text, fontWeight: '700' }}>
                  {menuChat.unread ? '✓ Пометить прочитанным' : '🔵 Пометить непрочитанным'}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.tgAction, { backgroundColor: '#EF444422' }]} onPress={() => deleteChat(menuChat.id)}>
                <Text style={{ color: '#EF4444', fontWeight: '800' }}>🗑 Удалить чат</Text>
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
  title: { fontSize: 22, fontWeight: '800', marginBottom: 10 },
  searchInput: { borderWidth: 1, borderRadius: 12, padding: 11, marginBottom: 10, fontSize: 14 },
  pill: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 16 },
  chatRow: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, borderRadius: 14, borderWidth: 1, marginBottom: 8 },
  avatar: { width: 46, height: 46, borderRadius: 23, justifyContent: 'center', alignItems: 'center' },
  avatarSmall: { width: 36, height: 36, borderRadius: 18, justifyContent: 'center', alignItems: 'center' },
  unreadDot: { width: 10, height: 10, borderRadius: 5, marginLeft: 8 },
  chatBox: { padding: 12, borderRadius: 18, borderWidth: 1, marginBottom: 82 },
  dialogHeader: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingBottom: 10, borderBottomWidth: 1 },
  bubble: { paddingHorizontal: 14, paddingVertical: 10, borderRadius: 16, marginBottom: 8, maxWidth: '82%' },
  videoMsgBox: { width: 200, height: 110, backgroundColor: '#0F172A', borderRadius: 12, justifyContent: 'center', alignItems: 'center', padding: 8 },
  inputRow: { flexDirection: 'row', gap: 6, alignItems: 'center' },
  videoBtn: { paddingHorizontal: 10, paddingVertical: 11, borderRadius: 14 },
  input: { borderWidth: 1, borderRadius: 14, padding: 11, fontSize: 14 },
  sendBtn: { paddingHorizontal: 14, paddingVertical: 11, borderRadius: 14, justifyContent: 'center' },
  modalBg: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'center', padding: 20 },
  modalCard: { padding: 20, borderRadius: 18, borderWidth: 1 },
  presetBtn: { padding: 12, borderRadius: 12, alignItems: 'center', marginBottom: 6 },
  actionBtn: { padding: 13, borderRadius: 12, alignItems: 'center' },
  sheetOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.55)', justifyContent: 'flex-end' },
  tgSheet: { padding: 20, borderTopLeftRadius: 24, borderTopRightRadius: 24, borderTopWidth: 1 },
  tgAction: { padding: 14, borderRadius: 14, marginBottom: 8 },
});
