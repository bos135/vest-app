import React, { useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, Animated, StyleSheet } from 'react-native';

export default function NftCard({ item, theme, onBuy }) {
  const pulse = useRef(new Animated.Value(0)).current;
  const shimmer = useRef(new Animated.Value(-150)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1, duration: 1800, useNativeDriver: false }),
        Animated.timing(pulse, { toValue: 0, duration: 1800, useNativeDriver: false }),
      ])
    ).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(shimmer, { toValue: 350, duration: 2400, useNativeDriver: true }),
        Animated.delay(900),
      ])
    ).start();
  }, []);

  const glowColor =
    item.styleType === 'gold' ? '#F59E0B' : item.styleType === 'cyber' ? '#10B981' : '#8B5CF6';

  const borderColor = pulse.interpolate({
    inputRange: [ 0, 1 ],
    outputRange: [theme.border, glowColor],
  });

  return (
    <Animated.View style={[styles.card, { backgroundColor: theme.surface, borderColor }]}>
      <View style={[styles.artBox, { backgroundColor: glowColor + '22' }]}>
        <Animated.View
          style={[
            styles.glare,
            { transform: [{ translateX: shimmer }, { rotate: '20deg' }] },
          ]}
        />
        <Text style={[styles.badge, { backgroundColor: glowColor }]}>
          {item.styleType === 'gold' ? 'GOLD NFT' : item.styleType === 'cyber' ? 'CYBER NFT' : 'GENESIS NFT'}
        </Text>
        <Text style={[styles.artTitle, { color: theme.text }]}>{item.title}</Text>
        <Text style={{ color: glowColor, fontWeight: '800', fontSize: 16 }}>{item.price}</Text>
      </View>

      <Text style={{ color: theme.textSec, marginVertical: 10, fontSize: 13 }}>{item.desc}</Text>

      <TouchableOpacity style={[styles.buyBtn, { backgroundColor: glowColor }]} onPress={onBuy}>
        <Text style={{ color: '#FFF', fontWeight: '800' }}>Купить эксклюзивный NFT</Text>
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: { padding: 14, borderRadius: 20, borderWidth: 2, marginBottom: 14, overflow: 'hidden' },
  artBox: {
    height: 140,
    borderRadius: 14,
    padding: 16,
    justifyContent: 'space-between',
    overflow: 'hidden',
  },
  glare: {
    position: 'absolute',
    top: -40,
    bottom: -40,
    width: 45,
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
  },
  badge: {
    alignSelf: 'flex-start',
    color: '#FFF',
    fontSize: 10,
    fontWeight: '900',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  artTitle: { fontSize: 19, fontWeight: '900' },
  buyBtn: { padding: 13, borderRadius: 12, alignItems: 'center' },
});
