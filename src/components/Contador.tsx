import { useEffect } from 'react';
import { Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { font, motion, size, useTheme } from '@/theme';
import { formatNumber, THIN_SPACE, type Unit } from '@/units/format';

const LINE = size.s40 * 1.25;

function Digito({ d, delay }: { d: number; delay: number }) {
  const t = useTheme();
  const y = useSharedValue(0);
  useEffect(() => {
    const id = setTimeout(() => { y.value = withSpring(-d * LINE, motion.reveal); }, delay);
    return () => clearTimeout(id);
  }, [d, delay, y]);
  const style = useAnimatedStyle(() => ({ transform: [{ translateY: y.value }] }));
  return (
    <View style={{ height: LINE, overflow: 'hidden' }}>
      <Animated.View style={style}>
        {Array.from({ length: 10 }, (_, i) => (
          <Text key={i} style={{ height: LINE, lineHeight: LINE, fontFamily: font.mono, fontSize: size.s40, color: t.ink }}>{i}</Text>
        ))}
      </Animated.View>
    </View>
  );
}

/** Odômetro: cada dígito rola de forma independente. Separadores de milhar/decimal são fixos. */
export function Contador({ value, unit, decimals = 0 }: { value: number; unit: Unit; decimals?: number }) {
  const t = useTheme();
  const chars = formatNumber(value, decimals).split('');
  return (
    <View style={{ flexDirection: 'row', alignItems: 'flex-end' }} accessible accessibilityLabel={`${formatNumber(value, decimals)} ${unit}`}>
      {chars.map((c, i) => /\d/.test(c)
        ? <Digito key={i} d={Number(c)} delay={i * 60} />
        : <Text key={i} style={{ fontFamily: font.mono, fontSize: size.s40, lineHeight: LINE, color: t.ink }}>{c}</Text>)}
      <Text style={{ fontFamily: font.mono, fontSize: size.s20, lineHeight: LINE, color: t.inkMuted }}>{THIN_SPACE + unit}</Text>
    </View>
  );
}
