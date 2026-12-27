import React, { useState, useEffect } from 'react';
import {
  View, Text, TouchableOpacity, Modal, ScrollView, TextInput,
  Image, StyleSheet, KeyboardAvoidingView, Platform, Alert,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import * as FileSystem from 'expo-file-system';
import VideoPlayer from './VideoPlayer';
import {
  IconClose, IconImage, IconVideo, IconFilm, IconPlay, IconCheck,
} from './Icons';

const TYPES = [
  { key: 'Фото', Icon: IconImage, label: 'Фото' },
  { key: 'Видео', Icon: IconVideo, label: 'Видео' },
  { key: 'Рилс', Icon: IconFilm, label: 'Рилс' },
];

export default function CreatePostSheet({
  visible, onClose, theme, onCreate,
}) {
  const [postType, setPostType] = useState('Фото');
  const [postText, setPostText] = useState('');
  const [mediaUri, setMediaUri] = useState(null);
  const [mediaType, setMediaType] = useState(null);

  useEffect(() => {
    if (visible) {
      setPostType('Фото');
      setPostText('');
      setMediaUri(null);
      setMediaType(null);
    }
  }, [visible]);

  const copyToCache = async (uri, ext) => {
    try {
      const dest = FileSystem.cacheDirectory + `vest_${Date.now()}.${ext}`;
      await FileSystem.copyAsync({ from: uri, to: dest });
      return dest;
    } catch (e) {
      return uri;
    }
  };

  const pickMedia = async () => {
    try {
      const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!perm.granted) {
        Alert.alert('Нет доступа', 'Разрешите доступ к галерее в настройках устройства.');
        return;
      }

      const isVideoType = postType === 'Видео' || postType === 'Рилс';
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: isVideoType ? ['videos'] : ['images'],
        quality: 1,
        videoMaxDuration: 120,
        allowsEditing: false,
        exif: false,
      });

      if (result.canceled) return;

      const asset = result.assets && result.assets[0];
      if (!asset || !asset.uri) {
        Alert.alert('Ошибка', 'Не удалось получить файл из галереи.');
        return;
      }

      const detectedType =
        asset.type === 'video' ||
        (asset.mimeType || '').startsWith('video') ||
        isVideoType
          ? 'video'
          : 'image';

      const ext = detectedType === 'video' ? 'mp4' : 'jpg';
      const localUri = await copyToCache(asset.uri, ext);

      setMediaUri(localUri);
      setMediaType(detectedType);
    } catch (e) {
      Alert.alert('Ошибка', 'Не удалось открыть галерею: ' + (e.message || ''));
    }
  };

  const canPublish = postText.trim().length > 0 || mediaUri;

  const handlePublish = () => {
    if (!canPublish) {
      Alert.alert('Пусто', 'Добавьте текст или выберите фото/видео.');
      return;
    }
    try {
      onCreate({
        type: postType,
        text: postText.trim(),
        mediaUri,
        mediaType,
      });
    } catch (e) {
      Alert.alert('Ошибка', 'Не удалось опубликовать: ' + (e.message || ''));
    }
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.overlay}
      >
        <TouchableOpacity style={{ flex: 1 }} activeOpacity={1} onPress={onClose} />
        <View style={[styles.sheet, { backgroundColor: theme.surface }]}>
          <View style={styles.handleWrap}>
            <View style={[styles.handle, { backgroundColor: theme.muted }]} />
          </View>

          <View style={styles.header}>
            <TouchableOpacity onPress={onClose} hitSlop={10}>
              <IconClose size={20} color={theme.textSec} />
            </TouchableOpacity>
            <Text style={[styles.headerTitle, { color: theme.text }]}>Новая публикация</Text>
            <View style={{ width: 20 }} />
          </View>

          <ScrollView
            style={{ paddingHorizontal: 20 }}
            contentContainerStyle={{ paddingBottom: 10 }}
            keyboardShouldPersistTaps="handled"
          >
            <View style={[styles.segment, { backgroundColor: theme.card }]}>
              {TYPES.map((t) => {
                const active = postType === t.key;
                const Icon = t.Icon;
                return (
                  <TouchableOpacity
                    key={t.key}
                    onPress={() => {
                      setPostType(t.key);
                      setMediaUri(null);
                      setMediaType(null);
                    }}
                    style={[
                      styles.segmentItem,
                      active && { backgroundColor: theme.primary },
                    ]}
                  >
                    <Icon size={15} color={active ? '#FFF' : theme.text} />
                    <Text style={{
                      color: active ? '#FFF' : theme.text,
                      fontWeight: '700', fontSize: 13,
                    }}>
                      {t.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <TouchableOpacity
              onPress={pickMedia}
              activeOpacity={0.85}
              style={[
                styles.mediaBox,
                {
                  backgroundColor: theme.card,
                  borderColor: mediaUri ? theme.primary : theme.border,
                },
              ]}
            >
              {mediaUri ? (
                <View style={{ width: '100%' }}>
                  {(mediaType === 'video' || postType === 'Видео' || postType === 'Рилс') ? (
                    <VideoPlayer
                      uri={mediaUri}
                      style={styles.mediaPreview}
                      contentFit="cover"
                      autoPlay
                      loop
                      muted
                    />
                  ) : (
                    <Image
                      source={{ uri: mediaUri }}
                      style={styles.mediaPreview}
                      resizeMode="cover"
                    />
                  )}
                  <View style={styles.changeBadge}>
                    <Text style={{ color: '#FFF', fontWeight: '700', fontSize: 12 }}>Изменить</Text>
                  </View>
                </View>
              ) : (
                <View style={{ alignItems: 'center', paddingVertical: 28 }}>
                  {postType === 'Фото' ? (
                    <IconImage size={42} color={theme.textSec} />
                  ) : postType === 'Рилс' ? (
                    <IconFilm size={42} color={theme.textSec} />
                  ) : (
                    <IconVideo size={42} color={theme.textSec} />
                  )}
                  <Text style={{ color: theme.text, fontWeight: '700', fontSize: 15, marginTop: 12 }}>
                    {postType === 'Фото'
                      ? 'Выбрать фото из галереи'
                      : postType === 'Рилс'
                      ? 'Выбрать вертикальное видео'
                      : 'Выбрать видео из галереи'}
                  </Text>
                  <Text style={{ color: theme.textSec, fontSize: 12, marginTop: 4 }}>
                    {postType === 'Рилс'
                      ? 'До 120 секунд • 9:16'
                      : 'Нажмите, чтобы открыть галерею'}
                  </Text>
                </View>
              )}
            </TouchableOpacity>

            <View style={{ marginTop: 14 }}>
              <TextInput
                value={postText}
                onChangeText={setPostText}
                placeholder={`Опишите ваш ${postType.toLowerCase()}...`}
                placeholderTextColor={theme.textSec}
                multiline
                maxLength={2200}
                style={[
                  styles.input,
                  {
                    backgroundColor: theme.card,
                    color: theme.text,
                    borderColor: theme.border,
                  },
                ]}
              />
              <Text style={{
                color: theme.textSec,
                fontSize: 11,
                textAlign: 'right',
                marginTop: 4,
              }}>
                {postText.length}/2200
              </Text>
            </View>
          </ScrollView>

          <View style={[styles.footer, { borderTopColor: theme.border }]}>
            <TouchableOpacity
              onPress={onClose}
              style={[styles.footerBtn, { backgroundColor: theme.card }]}
            >
              <Text style={{ color: theme.text, fontWeight: '700', fontSize: 14 }}>Отмена</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={handlePublish}
              disabled={!canPublish}
              style={[
                styles.footerBtn,
                { backgroundColor: canPublish ? theme.primary : theme.card },
              ]}
            >
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <IconCheck size={15} color={canPublish ? '#FFF' : theme.textSec} />
                <Text style={{
                  color: canPublish ? '#FFF' : theme.textSec,
                  fontWeight: '800', fontSize: 14,
                }}>
                  Опубликовать
                </Text>
              </View>
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.65)',
    justifyContent: 'flex-end',
  },
  sheet: {
    borderTopLeftRadius: 26,
    borderTopRightRadius: 26,
    maxHeight: '92%',
  },
  handleWrap: { alignItems: 'center', paddingTop: 12, paddingBottom: 8 },
  handle: { width: 40, height: 4, borderRadius: 2 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingBottom: 12,
  },
  headerTitle: { fontSize: 17, fontWeight: '800' },
  segment: {
    flexDirection: 'row',
    padding: 4,
    borderRadius: 14,
    marginBottom: 14,
  },
  segmentItem: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 9,
    borderRadius: 10,
  },
  mediaBox: {
    borderWidth: 2,
    borderStyle: 'dashed',
    borderRadius: 18,
    overflow: 'hidden',
    minHeight: 200,
    justifyContent: 'center',
    alignItems: 'center',
  },
  mediaPreview: {
    width: '100%',
    height: 220,
  },
  changeBadge: {
    position: 'absolute',
    bottom: 10,
    right: 10,
    backgroundColor: 'rgba(0,0,0,0.6)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
  },
  input: {
    borderWidth: 1,
    borderRadius: 14,
    padding: 14,
    minHeight: 90,
    textAlignVertical: 'top',
    fontSize: 15,
  },
  footer: {
    flexDirection: 'row',
    gap: 10,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderTopWidth: 0.5,
  },
  footerBtn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
