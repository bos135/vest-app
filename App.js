import React, { useState } from 'react';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity, TextInput, SafeAreaView, StatusBar } from 'react-native';

export default function App() {
  const [tab, setTab] = useState('feed');
  const [posts, setPosts] = useState([
    { id: '1', author: 'Vest_Official', text: 'Добро пожаловать в Vest для iOS и Android! Работает везде без VPN 🚀', likes: 24, liked: false }
  ]);
  const [postText, setPostText] = useState('');
  const [msgs, setMsgs] = useState([
    { id: '1', side: 'in', text: 'Привет! Это нативный мессенджер Vest 🔥' }
  ]);
  const [msgText, setMsgText] = useState('');

  const addPost = () => {
    if (!postText.trim()) return;
    setPosts([{ id: String(Date.now()), author: 'Мой_Профиль', text: postText, likes: 0, liked: false }, ...posts]);
    setPostText('');
    setTab('feed');
  };

  const sendMsg = () => {
    if (!msgText.trim()) return;
    setMsgs([...msgs, { id: String(Date.now()), side: 'out', text: msgText }]);
    setMsgText('');
    setTimeout(() => {
      setMsgs(prev => [...prev, { id: String(Date.now() + 1), side: 'in', text: 'Принято! Vest работает ⚡' }]);
    }, 800);
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#09090b" />
      <View style={styles.header}>
        <Text style={styles.logo}>Vest</Text>
        <Text style={styles.tag}>v1.0</Text>
      </View>

      {tab === 'feed' && (
        <ScrollView style={styles.body}>
          {posts.map(p => (
            <View key={p.id} style={styles.card}>
              <Text style={styles.author}>{p.author} ✦</Text>
              <View style={styles.media}><Text style={{ fontSize: 44 }}>🌌◈</Text></View>
              <Text style={styles.text}>{p.text}</Text>
              <TouchableOpacity onPress={() => setPosts(posts.map(x => x.id === p.id ? { ...x, liked: !x.liked, likes: x.liked ? x.likes - 1 : x.likes + 1 } : x))}>
                <Text style={styles.like}>{p.liked ? '❤️' : '🤍'} {p.likes}</Text>
              </TouchableOpacity>
            </View>
          ))}
        </ScrollView>
      )}

      {tab === 'create' && (
        <View style={styles.body}>
          <TextInput style={styles.input} placeholder="Что нового в Vest?" placeholderTextColor="#777" value={postText} onChangeText={setPostText} />
          <TouchableOpacity style={styles.btn} onPress={addPost}><Text style={styles.btnText}>Опубликовать бесплатно</Text></TouchableOpacity>
        </View>
      )}

      {tab === 'chats' && (
        <View style={styles.body}>
          <ScrollView style={{ flex: 1 }}>
            {msgs.map(m => (
              <View key={m.id} style={[styles.msg, m.side === 'out' ? styles.out : styles.in]}>
                <Text style={styles.text}>{m.text}</Text>
              </View>
            ))}
          </ScrollView>
          <View style={styles.row}>
            <TextInput style={[styles.input, { flex: 1, marginBottom: 0 }]} placeholder="Сообщение..." placeholderTextColor="#777" value={msgText} onChangeText={setMsgText} />
            <TouchableOpacity style={styles.send} onPress={sendMsg}><Text style={styles.btnText}>➤</Text></TouchableOpacity>
          </View>
        </View>
      )}

      {tab === 'profile' && (
        <View style={styles.body}>
          <View style={styles.card}>
            <Text style={styles.author}>Мой Профиль (@vest_creator)</Text>
            <Text style={styles.vsd}>Остаток: 0 VSD</Text>
          </View>
        </View>
      )}

      <View style={styles.nav}>
        <TouchableOpacity onPress={() => setTab('feed')}><Text style={styles.navTxt}>🏠 Лента</Text></TouchableOpacity>
        <TouchableOpacity onPress={() => setTab('create')}><Text style={styles.navTxt}>➕</Text></TouchableOpacity>
        <TouchableOpacity onPress={() => setTab('chats')}><Text style={styles.navTxt}>✈️ Чаты</Text></TouchableOpacity>
        <TouchableOpacity onPress={() => setTab('profile')}><Text style={styles.navTxt}>👤 Профиль</Text></TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#09090b' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16, borderBottomWidth: 1, borderColor: '#222' },
  logo: { color: '#fff', fontSize: 24, fontWeight: 'bold' },
  tag: { color: '#a78bfa', fontSize: 12, fontWeight: 'bold' },
  body: { flex: 1, padding: 16 },
  card: { backgroundColor: '#121216', padding: 16, borderRadius: 18, marginBottom: 14, borderWidth: 1, borderColor: '#27272a' },
  author: { color: '#fff', fontWeight: 'bold', marginBottom: 10, fontSize: 15 },
  media: { height: 180, backgroundColor: '#1e1b4b', borderRadius: 14, alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  text: { color: '#eee', fontSize: 14, lineHeight: 20 },
  like: { color: '#aaa', marginTop: 12, fontSize: 14 },
  input: { backgroundColor: '#18181b', color: '#fff', padding: 14, borderRadius: 14, marginBottom: 12 },
  btn: { backgroundColor: '#8b5cf6', padding: 15, borderRadius: 14, alignItems: 'center' },
  btnText: { color: '#fff', fontWeight: 'bold', fontSize: 15 },
  row: { flexDirection: 'row', gap: 8 },
  send: { backgroundColor: '#8b5cf6', width: 48, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  msg: { padding: 12, borderRadius: 16, marginBottom: 8, maxWidth: '80%' },
  in: { backgroundColor: '#18181b', alignSelf: 'flex-start' },
  out: { backgroundColor: '#7c3aed', alignSelf: 'flex-end' },
  vsd: { color: '#fcd34d', fontSize: 22, fontWeight: 'bold', marginTop: 10 },
  nav: { flexDirection: 'row', justifyContent: 'space-around', padding: 16, backgroundColor: '#121216', borderTopWidth: 1, borderColor: '#222' },
  navTxt: { color: '#fff', fontWeight: 'bold', fontSize: 13 }
});
  
