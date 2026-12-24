import React from 'react';
import { View, Text, TouchableOpacity, Modal, StyleSheet } from 'react-native';
import {
  IconMore, IconSend, IconLock, IconClose, IconComment, IconHeart,
} from './Icons';

export default function MessageMenu({
  visible,
  onClose,
  theme,
  onReport,
  onForward,
  onReactions,
}) {
  if (!visible) return null;

  const rows = [
    { icon: <IconComment size={18} color={theme.text} />, label: 'Реакции', onPress: onReactions },
    { icon: <IconSend size={18} color={theme.text} />, label: 'Переслать в другой чат', onPress: onForward },
    { icon: <IconClose size={18} color={theme.danger} />, label: 'Пожаловаться на сообщение', onPress: onReport, danger: true },
  ];

  return (
    <Modal visible transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <TouchableOpacity style={{ flex: 1 }} activeOpacity={1} onPress={onClose} />
        <View style={[styles.sheet, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <View style={[styles.handle, { backgroundColor: theme.muted }]} />
          <Text style={[styles.title, { color: theme.text }]}>Сообщение</Text>

          {rows.map((r, i) => (
            <TouchableOpacity
              key={i}
              onPress={() => {
                onClose();
                r.onPress && r.onPress();
              }}
              style={[
                styles.row,
                i < rows.length - 1 && { borderBottomWidth: 0.5, borderBottomColor: theme.border },
              ]}
            >
              <View style={styles.iconWrap}>{r.icon}</View>
              <Text style={[styles.rowText, { color: r.danger ? theme.danger : theme.text }]}>
                {r.label}
              </Text>
            </TouchableOpacity>
          ))}

          <TouchableOpacity onPress={onClose} style={[styles.cancelBtn, { backgroundColor: theme.card }]}>
            <Text style={[styles.cancelText, { color: theme.text }]}>Отмена</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.55)',
    justifyContent: 'flex-end',
    padding: 12,
  },
  sheet: {
    borderRadius: 22,
    borderWidth: 1,
    paddingHorizontal: 8,
    paddingBottom: 10,
    paddingTop: 10,
  },
  handle: {
    width: 40, height: 4, borderRadius: 2,
    alignSelf: 'center', marginBottom: 10,
  },
  title: {
    fontSize: 15, fontWeight: '800',
    textAlign: 'center', marginBottom: 6,
  },
  row: {
    flexDirection: 'row', alignItems: 'center',
    paddingVertical: 14, paddingHorizontal: 12, gap: 12,
  },
  iconWrap: { width: 26, alignItems: 'center' },
  rowText: { fontSize: 15, fontWeight: '600', flex: 1 },
  cancelBtn: {
    marginTop: 8, paddingVertical: 14,
    borderRadius: 14, alignItems: 'center',
  },
  cancelText: { fontSize: 15, fontWeight: '700' },
});
