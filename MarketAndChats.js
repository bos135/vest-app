import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, TextInput, StyleSheet } from 'react-native';
import { INITIAL_CHATS } from './data';

const GLOBAL_USERS = [
  { id: 'u1', name: 'Алексей Дизайнер', username: '@alex_design', folder: 'personal', lastMsg: 'Нажмите, чтобы написать', time: 'онлайн', isNft: false },
  { id: 'u2', name: 'Анна Крипто', username: '@anna_ton', folder: 'personal', lastMsg: 'Нажмите, чтобы написать', time: 'онлайн', isNft: false },
  { id: 'u3', name: 'Мария Мода', username: '@maria_style', folder: 'personal', lastMsg: 'Нажмите, чтобы написать', time: 'был(а) недавно', isNft: false },
];

export function ChatsScreen({ theme, isTablet, myHandle }) {
  const [folder, setFolder] = useState('all');
  const [search, setSearch] = useState('');
  const [chats, setChats] = useState(INITIAL_CHATS);
  const [activeId, setActiveId] = useState(isTablet ? 'c1' : null);
  const [input, setInput] = useState('');
  const [msgs, setMsgs] = useState({
    c1: [{ id: '1', text: 'Добро пожаловать в Vest!', time: '12:00', me: true }],
    c2: [{ id: '2', text: 'Закрытый чат держателей NFT Vest', time: '11:45', me: false }],
    c3: [{ id: '3', text: 'Привет! Как дела с приложением?', time: 'Вчера', me: false }],
  });

  const q = search.trim().toLowerCase();
  const list = chats.filter(
    (c) => (folder === 'all' || c.folder === folder) && (c.name.toLowerCase().includes(q) || (c.username && c.username.includes(q)))
  );

  // Глобальный поиск пользователей по @username
  const foundUsers = q.length > 0
    ? GLOBAL_USERS.filter((u) => u.username.includes(q) || u.name.toLowerCase().includes(q))
    : [];

  const openUserChat = (user) => {
    if (!chats.find((c) => c.id === user.id)) {
      setChats([user, ...chats]);
    }
    setActiveId(user.id);
    setSearch('');
  };

  const currentChat = chats.find((c) => c.id === activeId);

  const send = () => {
    if (!input.trim() || !activeId) return;
    const prev = msgs[activeId] || [];
    const now = new Date();
    const time = `${now.getHours()}:${String(now.getMinutes()).padStart(2, '0')}`;
    setMsgs({ ...msgs, [activeId]: [...prev, { id: Date.now().toString(), text: input, time, me: true }] });
    setInput('');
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
          <TouchableOpacity
            key={f}
            onPress={() => setFolder(f)}
            style={[styles.pill, { backgroundColor: folder === f ? theme.primary : theme.card }]}
          >
            <Text style={{ color: folder === f ? '#FFF' : theme.text, fontWeight: '600', fontSize: 13 }}>
              {f === 'all' ? 'Все' : f === 'personal' ? 'Личные' : 'NFT-чаты'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView contentContainerStyle={{ paddingBottom: 100 }}>
        {foundUsers.length > 0 ? (
          <View style={{ marginBottom: 12 }}>
            <Text style={{ color: theme.primary, fontSize: 12, fontWeight: '800', marginBottom: 6 }}>ГЛОБАЛЬНЫЙ ПОИСК ПО ЮЗУ</Text>
            {foundUsers.map((u) => (
              <TouchableOpacity
                key={u.id}
                onPress={() => openUserChat(u)}
                style={[styles.chatRow, { backgroundColor: theme.surface, borderColor: theme.primary }]}
              >
                <View style={[styles.avatar, { backgroundColor: theme.accent }]}>
                  <Text style={{ color: '#FFF', fontWeight: '800' }}>{u.name[0]}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ color: theme.text, fontWeight: '700' }}>{u.name}</Text>
                  <Text style={{ color: theme.primary, fontSize: 13 }}>{u.username}</Text>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        ) : null}

        {list.map((c) => (
          <TouchableOpacity
            key={c.id}
            onPress={() => setActiveId(c.id)}
            style={[
              styles.chatRow,
              { backgroundColor: c.id === activeId ? theme.card : theme.surface, borderColor: c.isNft ? theme.accent : theme.border },
            ]}
          >
            <View style={[styles.avatar, { backgroundColor: c.isNft ? theme.accent : theme.primary }]}>
              <Text style={{ color: '#FFF', fontWeight: '800', fontSize: 16 }}>{c.name[0]}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <View style={styles.rowBetween}>
                <Text style={{ color: theme.text, fontWeight: '700', fontSize: 15 }}>{c.name}</Text>
                <Text style={{ color: theme.textSec, fontSize: 12 }}>{c.time}</Text>
              </View>
              <Text style={{ color: theme.textSec, fontSize: 13, marginTop: 2 }} numberOfLines={1}>
                {(msgs[c.id] && msgs[c.id][msgs[c.id].length - 1]?.text) || c.lastMsg}
              </Text>
            </View>
          </TouchableOpacity>
        ))}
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
            <Text style={{ color: '#10B981', fontSize: 12 }}>{currentChat.username || 'в сети'}</Text>
          </View>
        </View>

        <ScrollView style={{ flex: 1, paddingVertical: 10 }}>
          {(msgs[activeId] || []).map((m) => (
            <View
              key={m.id}
              style={[styles.bubble, { alignSelf: m.me ? 'flex-end' : 'flex-start', backgroundColor: m.me ? theme.primary : theme.card }]}
            >
              <Text style={{ color: m.me ? '#FFF' : theme.text, fontSize: 14 }}>{m.text}</Text>
              <Text style={{ color: m.me ? '#DBEAFE' : theme.textSec, fontSize: 10, alignSelf: 'flex-end', marginTop: 2 }}>{m.time}</Text>
            </View>
          ))}
        </ScrollView>

        <View style={styles.inputRow}>
          <TextInput
            value={input}
            onChangeText={setInput}
            placeholder="Написать сообщение..."
            placeholderTextColor={theme.textSec}
            style={[styles.input, { flex: 1, backgroundColor: theme.card, color: theme.text, borderColor: theme.border }]}
          />
          <TouchableOpacity style={[styles.sendBtn, { backgroundColor: theme.primary }]} onPress={send}>
            <Text style={{ color: '#FFF', fontWeight: '800' }}>OK</Text>
          </TouchableOpacity>
        </View>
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
  searchInput: { borderWidth: 1, borderRadius: 12, padding: 10, marginBottom: 10, fontSize: 14 },
  pill: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 16 },
  chatRow: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, borderRadius: 14, borderWidth: 1, marginBottom: 8 },
  avatar: { width: 46, height: 46, borderRadius: 23, justifyContent: 'center', alignItems: 'center' },
  avatarSmall: { width: 36, height: 36, borderRadius: 18, justifyContent: 'center', alignItems: 'center' },
  chatBox: { padding: 12, borderRadius: 18, borderWidth: 1, marginBottom: 82 },
  dialogHeader: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingBottom: 10, borderBottomWidth: 1 },
  bubble: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 16, marginBottom: 6, maxWidth: '80%' },
  inputRow: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  input: { borderWidth: 1, borderRadius: 14, padding: 11, fontSize: 14 },
  sendBtn: { paddingHorizontal: 16, paddingVertical: 11, borderRadius: 14, justifyContent: 'center' },
});
              
