import { useEffect } from 'react';
import { Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { font, motion, size, useTheme } from '@/theme';
import { formatMoneyNumber, formatNumber, THIN_SPACE, type Unit } from '@/units/format';

const LINE = size.s40 * 1.25;

function Digito({ d, delay, play, instant }: { d: number; delay: number; play: boolean; instant: boolean }) {
  const t = useTheme();
  const y = useSharedValue(0);
  useEffect(() => {
    if (!play) return;
    if (instant) { y.set(-d * LINE); return; }
    const id = setTimeout(() => y.set(withSpring(-d * LINE, motion.counter)), delay);
    return () => clearTimeout(id);
  }, [d, delay, y, play, instant]);
  const style = useAnimatedStyle(() => ({ transform: [{ translateY: y.value }] }));
  return (
    <View style={{ height: LINE, overflow: 'hidden' }}>
      <Animated.View style={style}>
        {Array.from({ length: 10 }, (_, i) => (
          <Text key={i} allowFontScaling={false} style={{ height: LINE, lineHeight: LINE, fontFamily: font.mono, fontSize: size.s40, color: t.ink }}>{i}</Text>
        ))}
      </Animated.View>
    </View>
  );
}

/** Odômetro: cada dígito rola de forma independente. Separadores de milhar/decimal são fixos. */
export function Contador({ value, unit, decimals = 0, play = true, instant = false }: { value: number; unit: Unit; decimals?: number; play?: boolean; instant?: boolean }) {
  const t = useTheme();
  const money = unit === 'R$';
  const text = money ? formatMoneyNumber(value) : formatNumber(value, decimals);
  const chars = text.split('');
  return (
    <View style={{ flexDirection: 'row', alignItems: 'flex-end' }} accessible accessibilityLabel={money ? `${text} reais` : `${text} ${unit}`}>
      {money ? <Text allowFontScaling={false} style={{ fontFamily: font.mono, fontSize: size.s20, lineHeight: LINE, color: t.inkMuted }}>{`R$${THIN_SPACE}`}</Text> : null}
      {chars.map((c, i) => /\d/.test(c)
        ? <Digito key={i} d={Number(c)} delay={i * 40} play={play} instant={instant} />
        : <Text key={i} allowFontScaling={false} style={{ fontFamily: font.mono, fontSize: size.s40, lineHeight: LINE, color: t.ink }}>{c}</Text>)}
      {money ? null : <Text allowFontScaling={false} style={{ fontFamily: font.mono, fontSize: size.s20, lineHeight: LINE, color: t.inkMuted }}>{THIN_SPACE + unit}</Text>}
    </View>
  );
}
