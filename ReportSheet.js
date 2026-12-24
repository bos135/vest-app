import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, Modal, ScrollView, TextInput, StyleSheet } from 'react-native';
import { IconClose, IconCheck } from './Icons';

const REASONS = [
  { key: 'spam', label: 'Спам или реклама' },
  { key: 'nudity', label: 'Нагота или сексуальный контент' },
  { key: 'hate', label: 'Язык вражды или оскорбления' },
  { key: 'violence', label: 'Насилие или угрозы' },
  { key: 'fake', label: 'Фейковая информация' },
  { key: 'scam', label: 'Мошенничество' },
  { key: 'other', label: 'Другое' },
];

export default function ReportSheet({ visible, onClose, onSubmit, theme, targetType, targetTitle }) {
  const [selected, setSelected] = useState('spam');
  const [comment, setComment] = useState('');

  useEffect(() => {
    if (visible) {
      setSelected('spam');
      setComment('');
    }
  }, [visible]);

  const typeLabel =
    targetType === 'post' ? 'пост' :
    targetType === 'reel' ? 'рилс' :
    targetType === 'message' ? 'сообщение' : 'контент';

  const handleSubmit = () => {
    const reason = REASONS.find((r) => r.key === selected)?.label || 'Другое';
    const fullReason = comment.trim() ? `${reason}: ${comment.trim()}` : reason;
    onSubmit(fullReason);
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <TouchableOpacity style={{ flex: 1 }} activeOpacity={1} onPress={onClose} />
        <View style={[styles.sheet, { backgroundColor: theme.surface }]}>
          <View style={styles.handleWrap}>
            <View style={[styles.handle, { backgroundColor: theme.muted }]} />
          </View>

          <View style={styles.header}>
            <TouchableOpacity onPress={onClose} hitSlop={10}>
              <IconClose size={20} color={theme.textSec} />
            </TouchableOpacity>
            <Text style={[styles.headerTitle, { color: theme.text }]}>Пожаловаться</Text>
            <View style={{ width: 20 }} />
          </View>

          <ScrollView style={{ paddingHorizontal: 20 }} contentContainerStyle={{ paddingBottom: 10 }}>
            <Text style={[styles.lead, { color: theme.textSec }]}>
              Что не так с этим {typeLabel === 'контент' ? 'контентом' : typeLabel + 'ом'}?
              {targetTitle ? `\n«${targetTitle.slice(0, 60)}${targetTitle.length > 60 ? '…' : ''}»` : ''}
            </Text>

            <View style={{ marginTop: 14 }}>
              {REASONS.map((r) => {
                const active = selected === r.key;
                return (
                  <TouchableOpacity
                    key={r.key}
                    onPress={() => setSelected(r.key)}
                    style={[
                      styles.reasonRow,
                      {
                        backgroundColor: active ? theme.card : 'transparent',
                        borderColor: active ? theme.primary : theme.border,
                      },
                    ]}
                  >
                    <View style={[
                      styles.radio,
                      {
                        borderColor: active ? theme.primary : theme.muted,
                        backgroundColor: active ? theme.primary : 'transparent',
                      },
                    ]}>
                      {active ? <IconCheck size={11} color="#FFF" /> : null}
                    </View>
                    <Text style={[styles.reasonText, { color: theme.text }]}>{r.label}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            {selected === 'other' ? (
              <TextInput
                value={comment}
                onChangeText={setComment}
                placeholder="Опишите проблему..."
                placeholderTextColor={theme.textSec}
                multiline
                style={[
                  styles.input,
                  { backgroundColor: theme.card, color: theme.text, borderColor: theme.border },
                ]}
              />
            ) : null}
          </ScrollView>

          <View style={{ paddingHorizontal: 20, paddingBottom: 30, paddingTop: 10 }}>
            <TouchableOpacity
              style={[styles.submitBtn, { backgroundColor: theme.primary }]}
              onPress={handleSubmit}
            >
              <Text style={styles.submitText}>Отправить жалобу</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'flex-end' },
  sheet: { borderTopLeftRadius: 24, borderTopRightRadius: 24, maxHeight: '88%' },
  handleWrap: { alignItems: 'center', paddingTop: 12, paddingBottom: 8 },
  handle: { width: 36, height: 3, borderRadius: 2 },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 20, paddingBottom: 10,
  },
  headerTitle: { fontWeight: '800', fontSize: 17 },
  lead: { fontSize: 13, lineHeight: 19 },
  reasonRow: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    paddingVertical: 12, paddingHorizontal: 12,
    borderRadius: 12, borderWidth: 1, marginBottom: 8,
  },
  radio: {
    width: 20, height: 20, borderRadius: 10,
    borderWidth: 1.5, justifyContent: 'center', alignItems: 'center',
  },
  reasonText: { fontSize: 14, fontWeight: '600' },
  input: {
    borderWidth: 1, borderRadius: 12, padding: 12,
    minHeight: 80, textAlignVertical: 'top', marginTop: 6, fontSize: 14,
  },
  submitBtn: { paddingVertical: 14, borderRadius: 12, alignItems: 'center' },
  submitText: { color: '#FFF', fontWeight: '800', fontSize: 15 },
});
