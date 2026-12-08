import React, { useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, Modal, Animated, StyleSheet, ScrollView } from 'react-native';

export default function NftDetailModal({
  visible,
  item,
  theme,
  currentUser = '@vest_creator',
  onClose,
  onBuy,
  onListForSale,
  onRemoveFromSale,
}) {
  const animValue = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!visible || !item) return;
    animValue.setValue(0);
    const anim = item.animation || 'pulse';
    let loop;

    if (anim === 'pulse') {
      loop = Animated.loop(
        Animated.sequence([
          Animated.timing(animValue, { toValue: 1, duration: 900, useNativeDriver: true }),
          Animated.timing(animValue, { toValue: 0, duration: 900, useNativeDriver: true }),
        ])
      );
    } else if (anim === 'float') {
      loop = Animated.loop(
        Animated.sequence([
          Animated.timing(animValue, { toValue: 1, duration: 1200, useNativeDriver: true }),
          Animated.timing(animValue, { toValue: 0, duration: 1200, useNativeDriver: true }),
        ])
      );
    } else if (anim === 'glow') {
      loop = Animated.loop(
        Animated.sequence([
          Animated.timing(animValue, { toValue: 1, duration: 1400, useNativeDriver: true }),
          Animated.timing(animValue, { toValue: 0, duration: 1400, useNativeDriver: true }),
        ])
      );
    } else if (anim === 'spin') {
      loop = Animated.loop(
        Animated.timing(animValue, { toValue: 1, duration: 6000, useNativeDriver: true })
      );
    } else if (anim === 'shake') {
      loop = Animated.loop(
        Animated.sequence([
          Animated.timing(animValue, { toValue: 1, duration: 120, useNativeDriver: true }),
          Animated.timing(animValue, { toValue: -1, duration: 120, useNativeDriver: true }),
          Animated.timing(animValue, { toValue: 0, duration: 120, useNativeDriver: true }),
        ])
      );
    }

    if (loop) loop.start();
    return () => { if (loop) loop.stop(); };
  }, [visible, item]);

  if (!visible || !item) return null;

  const animStyle = (() => {
    const anim = item.animation || 'pulse';
    if (anim === 'pulse') {
      return {
        transform: [{
          scale: animValue.interpolate({ inputRange: [0, 1], outputRange: [1, 1.15] }),
        }],
      };
    }
    if (anim === 'float') {
      return {
        transform: [{
          translateY: animValue.interpolate({ inputRange: [0, 1], outputRange: [0, -12] }),
        }],
      };
    }
    if (anim === 'glow') {
      return {
        opacity: animValue.interpolate({ inputRange: [0, 1], outputRange: [0.75, 1] }),
      };
    }
    if (anim === 'spin') {
      return {
        transform: [{
          rotate: animValue.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] }),
        }],
      };
    }
    if (anim === 'shake') {
      return {
        transform: [{
          translateX: animValue.interpolate({ inputRange: [-1, 1], outputRange: [-6, 6] }),
        }],
      };
    }
    return {};
  })();

  const isMine = item.owner === currentUser;
  const isCreator = item.creator === currentUser;
  const canBuy = item.forSale && !isMine;
  const canList = isMine && !item.forSale;
  const canRemove = isMine && item.forSale;

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <TouchableOpacity style={{ flex: 1 }} activeOpacity={1} onPress={onClose} />
        <View style={[styles.sheet, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <View style={styles.handle} />

          <ScrollView contentContainerStyle={{ paddingBottom: 20 }}>
            {/* Большая анимированная карточка */}
            <View style={[styles.heroBox, { backgroundColor: (item.isGift ? '#F59E0B' : theme.accent) + '22' }]}>
              <Animated.Text style={[styles.heroEmoji, animStyle]}>
                {item.emoji || '💎'}
              </Animated.Text>
              <View style={styles.heroBadges}>
                {item.isGift ? (
                  <View style={[styles.badge, { backgroundColor: '#F59E0B' }]}>
                    <Text style={styles.badgeText}>🎁 ПОДАРОК</Text>
                  </View>
                ) : (
                  <View style={[styles.badge, { backgroundColor: theme.accent }]}>
                    <Text style={styles.badgeText}>🎨 NFT</Text>
                  </View>
                )}
                {item.forSale ? (
                  <View style={[styles.badge, { backgroundColor: theme.success }]}>
                    <Text style={styles.badgeText}>НА ПРОДАЖЕ</Text>
                  </View>
                ) : null}
              </View>
            </View>

            <Text style={[styles.title, { color: theme.text }]}>{item.title}</Text>
            <Text style={[styles.desc, { color: theme.textSec }]}>{item.desc}</Text>

            <View style={[styles.infoBox, { backgroundColor: theme.card }]}>
              <View style={styles.infoRow}>
                <Text style={{ color: theme.textSec, fontSize: 12 }}>Цена</Text>
                <Text style={{ color: '#F59E0B', fontWeight: '900', fontSize: 18 }}>⭐ {item.priceVsd} VSD</Text>
              </View>
              <View style={styles.infoRow}>
                <Text style={{ color: theme.textSec, fontSize: 12 }}>Тираж</Text>
                <Text style={{ color: theme.text, fontWeight: '700', fontSize: 13 }}>{item.supply}</Text>
              </View>
              <View style={styles.infoRow}>
                <Text style={{ color: theme.textSec, fontSize: 12 }}>Создатель</Text>
                <Text style={{ color: theme.text, fontWeight: '700', fontSize: 13 }}>{item.creator}</Text>
              </View>
              <View style={styles.infoRow}>
                <Text style={{ color: theme.textSec, fontSize: 12 }}>Владелец</Text>
                <Text style={{ color: isMine ? theme.success : theme.text, fontWeight: '700', fontSize: 13 }}>
                  {item.owner}{isMine ? ' (вы)' : ''}
                </Text>
              </View>
            </View>

            {/* Кнопки */}
            {canBuy ? (
              <TouchableOpacity
                style={[styles.btn, { backgroundColor: '#F59E0B' }]}
                onPress={() => { onBuy && onBuy(item); onClose(); }}
              >
                <Text style={styles.btnText}>Купить за ⭐ {item.priceVsd} VSD</Text>
              </TouchableOpacity>
            ) : null}

            {canList ? (
              <TouchableOpacity
                style={[styles.btn, { backgroundColor: theme.primary }]}
                onPress={() => { onListForSale && onListForSale(item); onClose(); }}
              >
                <Text style={styles.btnText}>Выставить на продажу</Text>
              </TouchableOpacity>
            ) : null}

            {canRemove ? (
              <TouchableOpacity
                style={[styles.btn, { backgroundColor: theme.card }]}
                onPress={() => { onRemoveFromSale && onRemoveFromSale(item); onClose(); }}
              >
                <Text style={[styles.btnText, { color: theme.text }]}>Снять с продажи</Text>
              </TouchableOpacity>
            ) : null}

            {isMine && !canRemove && !canList ? (
              <View style={[styles.btn, { backgroundColor: theme.card }]}>
                <Text style={[styles.btnText, { color: theme.text }]}>
                  {isCreator ? '👑 Ваш NFT (вы создатель)' : '✅ Это ваш NFT'}
                </Text>
              </View>
            ) : null}

            {!isMine && !item.forSale ? (
              <View style={[styles.btn, { backgroundColor: theme.card }]}>
                <Text style={[styles.btnText, { color: theme.textSec }]}>Не выставлен на продажу</Text>
              </View>
            ) : null}

            <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
              <Text style={{ color: theme.textSec, fontWeight: '600' }}>Закрыть</Text>
            </TouchableOpacity>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'flex-end',
  },
  sheet: {
    maxHeight: '88%',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderTopWidth: 1,
    padding: 20,
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(150,150,150,0.4)',
    alignSelf: 'center',
    marginBottom: 16,
  },
  heroBox: {
    height: 200,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
    overflow: 'hidden',
  },
  heroEmoji: {
    fontSize: 110,
  },
  heroBadges: {
    position: 'absolute',
    top: 12,
    left: 12,
    flexDirection: 'row',
    gap: 6,
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  badgeText: {
    color: '#FFF',
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 0.3,
  },
  title: {
    fontSize: 22,
    fontWeight: '900',
    marginBottom: 4,
  },
  desc: {
    fontSize: 14,
    marginBottom: 16,
  },
  infoBox: {
    borderRadius: 16,
    padding: 14,
    marginBottom: 16,
    gap: 10,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  btn: {
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: 'center',
    marginBottom: 10,
  },
  btnText: {
    color: '#FFF',
    fontWeight: '800',
    fontSize: 15,
  },
  closeBtn: {
    alignItems: 'center',
    paddingVertical: 12,
    marginTop: 4,
  },
});
