import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, TextInput, Alert, StyleSheet } from 'react-native';
import { INITIAL_CHATS } from './data';

export function ChatsScreen({ theme, isTablet }) {
  const [folder, setFolder] = useState('all');
  const [activeId, setActiveId] = useState('c1');
  const [input, setInput] = useState('');
  const [msgs, setMsgs] = useState({
    c1: [{ id: '1', text: 'Добро пожаловать в Vest!', me: true }],
    c2: [{ id: '2', text: 'Закрытый чат держателей NFT', me: false }],
    c3: [{ id: '3', text: 'Привет! Как дела?', me: false }],
  });

  const list = INITIAL_CHATS.filter((c) => folder === 'all' || c.folder === folder);

  const send = () => {
    if (!input.trim()) return;
    const prev = msgs[activeId] || [];
    setMsgs({ ...msgs, [activeId]: [...prev, { id: Date.now().toString(), text: input, me: true }] });
    setInput('');
  };

  return (
    <View style={[styles.screen, { backgroundColor: theme.bg, flexDirection: isTablet ? 'row' : 'column', gap: 12 }]}>
      <View style={{ flex: isTablet ? 0.45 : 1 }}>
        <Text style={[styles.title, { color: theme.text }]}>Чаты</Text>
        <View style={{ flexDirection: 'row', gap: 8, marginVertical: 10 }}>
          {['all', 'personal', 'nft'].map((f) => (
            <TouchableOpacity
              key={f}
              onPress={() => setFolder(f)}
              style={[styles.pill, { backgroundColor: folder === f ? theme.primary : theme.card }]}
            >
              <Text style={{ color: folder === f ? '#FFF' : theme.text, fontWeight: '600' }}>
                {f === 'all' ? 'Все' : f === 'personal' ? 'Личные' : 'NFT'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
        {list.map((c) => (
          <TouchableOpacity
            key={c.id}
            onPress={() => setActiveId(c.id)}
            style={[styles.chatRow, { backgroundColor: c.id === activeId ? theme.card : theme.surface, borderColor: theme.border }]}
          >
            <Text style={{ color: theme.text, fontWeight: '700' }}>{c.name}</Text>
            <Text style={{ color: theme.textSec, fontSize: 12 }}>{c.lastMsg}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={[styles.chatBox, { backgroundColor: theme.surface, borderColor: theme.border, flex: isTablet ? 0.55 : 1 }]}>
        <ScrollView style={{ flex: 1, marginBottom: 8 }}>
          {(msgs[activeId] || []).map((m) => (
            <View
              key={m.id}
              style={[styles.bubble, { alignSelf: m.me ? 'flex-end' : 'flex-start', backgroundColor: m.me ? theme.primary : theme.card }]}
            >
              <Text style={{ color: m.me ? '#FFF' : theme.text }}>{m.text}</Text>
            </View>
          ))}
        </ScrollView>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <TextInput
            value={input}
            onChangeText={setInput}
            placeholder="Сообщение..."
            placeholderTextColor={theme.textSec}
            style={[styles.input, { flex: 1, backgroundColor: theme.card, color: theme.text, borderColor: theme.border }]}
          />
          <TouchableOpacity style={[styles.sendBtn, { backgroundColor: theme.primary }]} onPress={send}>
            <Text style={{ color: '#FFF', fontWeight: '700' }}>OK</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

export function MarketScreen({ theme, nfts, onOpenNftModal }) {
  const [vip, setVip] = useState(false);

  return (
    <ScrollView style={[styles.screen, { backgroundColor: theme.bg }]}>
      <View style={styles.rowBetween}>
        <Text style={[styles.title, { color: theme.text }]}>NFT и Подписки</Text>
        <TouchableOpacity style={[styles.sendBtn, { backgroundColor: theme.accent }]} onPress={onOpenNftModal}>
          <Text style={{ color: '#FFF', fontWeight: '700' }}>+ NFT</Text>
        </TouchableOpacity>
      </View>

      <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.accent, marginTop: 12 }]}>
        <Text style={[styles.cardTitle, { color: theme.text }]}>Vest VIP Подписка (299 руб/мес)</Text>
        <Text style={{ color: theme.textSec, marginVertical: 6 }}>Доступ к закрытым чатам и эксклюзивным рилсам</Text>
        <TouchableOpacity
          style={[styles.primaryBtn, { backgroundColor: vip ? '#10B981' : theme.accent }]}
          onPress={() => setVip(!vip)}
        >
          <Text style={{ color: '#FFF', fontWeight: '700' }}>{vip ? 'Подписка активна' : 'Оформить подписку'}</Text>
        </TouchableOpacity>
      </View>

      {nfts.map((n) => (
        <View key={n.id} style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <View style={styles.rowBetween}>
            <Text style={[styles.cardTitle, { color: theme.text }]}>{n.title}</Text>
            <Text style={{ color: theme.primary, fontWeight: '700' }}>{n.price}</Text>
          </View>
          <Text style={{ color: theme.textSec, marginVertical: 8 }}>{n.desc}</Text>
          <TouchableOpacity
            style={[styles.outlineBtn, { borderColor: theme.primary }]}
            onPress={() => Alert.alert('Покупка NFT', `Заявка на покупку "${n.title}" отправлена.`)}
          >
            <Text style={{ color: theme.primary, fontWeight: '700' }}>Купить NFT</Text>
          </TouchableOpacity>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, padding: 16 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { fontSize: 20, fontWeight: '800' },
  pill: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 16 },
  chatRow: { padding: 12, borderRadius: 12, borderWidth: 1, marginBottom: 8 },
  chatBox: { padding: 12, borderRadius: 16, borderWidth: 1, minHeight: 200 },
  bubble: { padding: 10, borderRadius: 12, marginBottom: 6, maxWidth: '80%' },
  input: { borderWidth: 1, borderRadius: 10, padding: 10 },
  sendBtn: { paddingHorizontal: 14, paddingVertical: 10, borderRadius: 10, justifyContent: 'center' },
  card: { padding: 16, borderRadius: 16, borderWidth: 1, marginBottom: 12 },
  cardTitle: { fontSize: 16, fontWeight: '700' },
  primaryBtn: { padding: 12, borderRadius: 12, alignItems: 'center' },
  outlineBtn: { padding: 12, borderRadius: 12, borderWidth: 1, alignItems: 'center' },
});
              
