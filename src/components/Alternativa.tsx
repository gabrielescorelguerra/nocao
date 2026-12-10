import { Pressable, Text } from 'react-native';
import * as Haptics from 'expo-haptics';
import { border, font, radius, size, space, touch, useCompact, useTheme } from '@/theme';

/**
 * Alternativa de resposta: linha com letra e valor em Mono (número com unidade é sempre Mono).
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
        borderWidth: border.ink, borderColor: pressed ? t.accent : t.ink, borderRadius: radius.sm,
        backgroundColor: pressed ? t.accent : t.paperRaised,
      })}>
      {({ pressed }) => (
        <>
          <Text style={{ fontFamily: font.mono, fontSize: size.s14, color: pressed ? t.onAccent : t.inkMuted }}>{letra}</Text>
          <Text style={{ fontFamily: font.mono, fontSize: size.s20, color: pressed ? t.onAccent : t.ink, fontVariant: ['tabular-nums'] }}>{rotulo}</Text>
        </>
      )}
    </Pressable>
  );
}
