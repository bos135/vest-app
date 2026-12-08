import React, { useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, Animated, StyleSheet } from 'react-native';

export default function NftCard({ item, theme, currentUser = '@vest_creator', onOpen, onBuy }) {
  const animValue = useRef(new Animated.Value(0)).current;

  useEffect(() => {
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
  }, [item.animation]);

  // Трансформации в зависимости от анимации
  const animStyle = (() => {
    const anim = item.animation || 'pulse';
    if (anim === 'pulse') {
      return {
        transform: [{
          scale: animValue.interpolate({ inputRange: [0, 1], outputRange: [1, 1.08] }),
        }],
      };
    }
    if (anim === 'float') {
      return {
        transform: [{
          translateY: animValue.interpolate({ inputRange: [0, 1], outputRange: [0, -6] }),
        }],
      };
    }
    if (anim === 'glow') {
      return {
        opacity: animValue.interpolate({ inputRange: [0, 1], outputRange: [0.85, 1] }),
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
          translateX: animValue.interpolate({ inputRange: [-1, 1], outputRange: [-3, 3] }),
        }],
      };
    }
    return {};
  })();

  const isMine = item.owner === currentUser;
  const isCreator = item.creator === currentUser;

  return (
    <TouchableOpacity
      activeOpacity={0.85}
      onPress={() => onOpen && onOpen(item)}
      style={[
        styles.card,
        {
          backgroundColor: theme.surface,
          borderColor: item.isGift ? '#F59E0B' : theme.border,
        },
      ]}
    >
      {/* Бейджи сверху */}
      <View style={styles.badgeRow}>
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
        ) : isMine ? (
          <View style={[styles.badge, { backgroundColor: theme.card }]}>
            <Text style={[styles.badgeText, { color: theme.text }]}>МОЙ</Text>
          </View>
        ) : null}
      </View>

      {/* Анимированное «искусство» */}
      <View style={[styles.artBox, { backgroundColor: (item.isGift ? '#F59E0B' : theme.accent) + '22' }]}>
        <Animated.Text style={[styles.emoji, animStyle]}>
          {item.emoji || '💎'}
        </Animated.Text>
        <Text style={[styles.artTitle, { color: theme.text }]} numberOfLines={1}>
          {item.title}
        </Text>
      </View>

      {/* Название и цена */}
      <Text style={[styles.title, { color: theme.text }]} numberOfLines={1}>{item.title}</Text>
      <Text style={[styles.desc, { color: theme.textSec }]} numberOfLines={1}>{item.desc}</Text>

      <View style={styles.priceRow}>
        <Text style={{ color: '#F59E0B', fontWeight: '900', fontSize: 14 }}>
          ⭐ {item.priceVsd} VSD
        </Text>
        <Text style={{ color: theme.textSec, fontSize: 11 }}>{item.supply}</Text>
      </View>

      {/* Кнопки */}
      {isMine ? (
        <View style={[styles.ownerBtn, { backgroundColor: theme.card }]}>
          <Text style={{ color: theme.text, fontWeight: '700', fontSize: 12 }}>
            {isCreator ? '👑 Ваш NFT' : '✅ Ваш NFT'}
          </Text>
        </View>
      ) : item.forSale ? (
        <TouchableOpacity
          style={[styles.buyBtn, { backgroundColor: '#F59E0B' }]}
          onPress={() => onBuy && onBuy(item)}
        >
          <Text style={{ color: '#FFF', fontWeight: '800', fontSize: 13 }}>Купить</Text>
        </TouchableOpacity>
      ) : (
        <View style={[styles.ownerBtn, { backgroundColor: theme.card }]}>
          <Text style={{ color: theme.textSec, fontWeight: '700', fontSize: 12 }}>Не на продаже</Text>
        </View>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '48%',
    padding: 10,
    borderRadius: 18,
    borderWidth: 1.5,
    marginBottom: 14,
  },
  badgeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
    flexWrap: 'wrap',
    gap: 4,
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
  artBox: {
    height: 110,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
    overflow: 'hidden',
  },
  emoji: {
    fontSize: 56,
  },
  artTitle: {
    fontSize: 12,
    fontWeight: '800',
    marginTop: 4,
    textAlign: 'center',
  },
  title: {
    fontSize: 14,
    fontWeight: '800',
    marginBottom: 2,
  },
  desc: {
    fontSize: 11,
    marginBottom: 8,
  },
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  buyBtn: {
    paddingVertical: 9,
    borderRadius: 10,
    alignItems: 'center',
  },
  ownerBtn: {
    paddingVertical: 9,
    borderRadius: 10,
    alignItems: 'center',
  },
});
