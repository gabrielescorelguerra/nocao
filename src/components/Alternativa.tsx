import { Pressable, Text } from 'react-native';
import * as Haptics from 'expo-haptics';
import { font, radius, size, space, touch, useCompact, useTheme } from '@/theme';

/**
 * Alternativa de resposta: letra na cor do jogo e valor em Mono, sobre a superfície.
 * Pressionada, inverte para o acento: o toque se confirma no próprio alvo.
 */
export function Alternativa({ letra, rotulo, onPress }: { letra: string; rotulo: string; onPress: () => void }) {
  const t = useTheme();
  const compact = useCompact();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={rotulo}
      onPressIn={() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {})}
      onPress={onPress}
      style={({ pressed }) => ({
        minHeight: compact ? touch.min : touch.key, flexDirection: 'row', alignItems: 'center', gap: space.s4, paddingHorizontal: space.s4,
        borderRadius: radius.sm, backgroundColor: pressed ? t.accent : t.paperRaised,
      })}>
      {({ pressed }) => (
        <>
          <Text style={{ fontFamily: font.monoBold, fontSize: size.s14, color: pressed ? t.onAccent : t.accentLine }}>{letra}</Text>
          <Text style={{ fontFamily: font.mono, fontSize: size.s20, color: pressed ? t.onAccent : t.ink, fontVariant: ['tabular-nums'] }}>{rotulo}</Text>
        </>
      )}
    </Pressable>
  );
}
