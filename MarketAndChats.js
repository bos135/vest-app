import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, TextInput, Modal, Alert, StyleSheet } from 'react-native';
import { INITIAL_CHATS } from './data';

const GLOBAL_USERS = [
  { id: 'u1', name: 'Алексей Дизайнер', username: '@alex_design', folder: 'personal', lastMsg: 'Нажмите, чтобы написать', time: 'онлайн', isNft: false },
  { id: 'u2', name: 'Анна Крипто', username: '@anna_ton', folder: 'personal', lastMsg: 'Нажмите, чтобы написать', time: 'онлайн', isNft: false },
];

export function ChatsScreen({ theme, isTablet }) {
  const [folder, setFolder] = useState('all');
  const [search, setSearch] = useState('');
  const [chats, setChats] = useState(INITIAL_CHATS);
  const [activeId, setActiveId] = useState(isTablet ? 'c1' : null);
  const [input, setInput] = useState('');
  const [videoModal, setVideoModal] = useState(false);
  const [videoCaption, setVideoCaption] = useState('');

  const [msgs, setMsgs] = useState({
    c1: [{ id: '1', text: 'Добро пожаловать в Vest!', time: '12:00', me: true }],
    c2: [{ id: '2', text: 'Закрытый чат держателей NFT Vest', time: '11:45', me: false }],
  });

  const q = search.trim().toLowerCase();
  const list = chats.filter(
    (c) => (folder === 'all' || c.folder === folder) && (c.name.toLowerCase().includes(q) || (c.username && c.username.includes(q)))
  );
  const foundUsers = q.length > 0 ? GLOBAL_USERS.filter((u) => u.username.includes(q) || u.name.toLowerCase().includes(q)) : [];

  const openUserChat = (user) => {
    if (!chats.find((c) => c.id === user.id)) setChats([user, ...chats]);
    setActiveId(user.id);
    setSearch('');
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
      <View style={{ flexDirection: 'row', gap: 8, marginBottom: 12 }}>
        {['all', 'personal', 'nft'].map((f) => (
          <TouchableOpacity key={f} onPress={() => setFolder(f)} style={[styles.pill, { backgroundColor: folder === f ? theme.primary : theme.card }]}>
            <Text style={{ color: folder === f ? '#FFF' : theme.text, fontWeight: '600', fontSize: 13 }}>
              {f === 'all' ? 'Все' : f === 'personal' ? 'Личные' : 'NFT-чаты'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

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

        {list.map((c) => {
          const last = msgs[c.id] && msgs[c.id][msgs[c.id].length - 1];
          const preview = last ? (last.isVideo ? '🎬 Видеосообщение' : last.text) : c.lastMsg;
          return (
            <TouchableOpacity
              key={c.id}
              onPress={() => setActiveId(c.id)}
              style={[styles.chatRow, { backgroundColor: c.id === activeId ? theme.card : theme.surface, borderColor: c.isNft ? theme.accent : theme.border }]}
            >
              <View style={[styles.avatar, { backgroundColor: c.isNft ? theme.accent : theme.primary }]}>
                <Text style={{ color: '#FFF', fontWeight: '800', fontSize: 16 }}>{c.name[0]}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <View style={styles.rowBetween}>
                  <Text style={{ color: theme.text, fontWeight: '700', fontSize: 15 }}>{c.name}</Text>
                  <Text style={{ color: theme.textSec, fontSize: 12 }}>{c.time}</Text>
                </View>
                <Text style={{ color: theme.textSec, fontSize: 13, marginTop: 2 }} numberOfLines={1}>{preview}</Text>
              </View>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
         const renderDialog = () => {
    if (!currentChat) return null;
    return (
      <View style={[styles.chatBox, { backgroundColor: theme.surface, borderColor: theme.border, flex: isTablet ? 0.58 : 1 }]}>
        <View style={[styles.dialogHeader, { borderBottomColor: theme.border }]}>
          {!isTablet ? (
            <TouchableOpacity onPress={() => setActiveId(null)} style={{ marginRight: 10 }}>
              <Text style={{ color: theme.primary, fontWeight: '700', fontSize: 16 }}>Назад</Text>
            </TouchableOpacity>
          ) : null}
          <View style={[styles.avatarSmall, { backgroundColor: currentChat.isNft ? theme.accent : theme.primary }]}>
            <Text style={{ color: '#FFF', fontWeight: '700' }}>{currentChat.name[0]}</Text>
          </View>
          <View>
            <Text style={{ color: theme.text, fontWeight: '700', fontSize: 15 }}>{currentChat.name}</Text>
            <Text style={{ color: '#10B981', fontSize: 12 }}>в сети</Text>
          </View>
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
  chatBox: { padding: 12, borderRadius: 18, borderWidth: 1, marginBottom: 82 },
  dialogHeader: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingBottom: 10, borderBottomWidth: 1 },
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
});
            
