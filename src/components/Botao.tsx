import { Pressable, Text, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { font, motion, radius, size, space, touch, useCompact, useTheme } from '@/theme';

const AnimatedView = Animated.createAnimatedComponent(View);

/**
 * Botão da direção D. `cheio` é a ação principal (tinta com âmbar no claro, âmbar com tinta no escuro);
 * `tonal` é a secundária. `placa` = placa de estrada na cor do jogo, com filete branco interno (Distâncias).
 */
export function Botao({ rotulo, detalhe, onPress, variante = 'cheio', placa, desabilitado }: {
  rotulo: string; onPress?: () => void; /** Dado curto à direita, em Mono (ex.: "10 rodadas"). O rótulo vai para a esquerda. */ detalhe?: string; variante?: 'cheio' | 'tonal'; placa?: boolean; desabilitado?: boolean;
}) {
  const t = useTheme();
  const compact = useCompact();
  const y = useSharedValue(0);
  const anim = useAnimatedStyle(() => ({ transform: [{ translateY: y.value }] }));
  const cheio = variante === 'cheio';
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={detalhe ? `${rotulo}, ${detalhe}` : rotulo}
      accessibilityState={{ disabled: !!desabilitado }}
      disabled={desabilitado}
      onPressIn={() => { y.set(withSpring(2, motion.interaction)); Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {}); }}
      onPressOut={() => { y.set(withSpring(0, motion.interaction)); }}
      onPress={onPress}>
      <AnimatedView style={[anim, {
        minHeight: compact ? touch.min : touch.min + space.s2, borderRadius: radius.sm, flexDirection: 'row', alignItems: 'center', justifyContent: placa ? 'flex-start' : detalhe ? 'space-between' : 'center', gap: space.s3, paddingHorizontal: space.s4,
        backgroundColor: desabilitado ? t.rule : cheio ? (placa ? t.accent : t.action) : t.tonal,
      }]}>
        {cheio && placa ? (
          <View pointerEvents="none" style={{ position: 'absolute', inset: space.s1, borderWidth: 2, borderColor: t.onAccent, borderRadius: radius.sm }} />
        ) : null}
        <Text style={{ fontFamily: font.sansBold, fontSize: size.s16, color: desabilitado ? t.inkMuted : cheio ? (placa ? t.onAccent : t.onAction) : t.ink }}>
          {rotulo}
        </Text>
        {detalhe ? <Text style={{ fontFamily: font.mono, fontSize: size.s14, color: cheio ? t.onAction : t.inkMuted }}>{detalhe}</Text> : null}
      </AnimatedView>
    </Pressable>
  );
}
