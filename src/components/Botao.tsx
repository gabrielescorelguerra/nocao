import { Pressable, Text, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { border, font, motion, radius, size, space, touch, useCompact, useTheme } from '@/theme';

const AnimatedView = Animated.createAnimatedComponent(View);

/** Botão e alternativa: mesmo componente. `placa` = filete branco interno (ficha Distâncias). */
export function Botao({ rotulo, onPress, variante = 'cheio', placa, selecionado, desabilitado }: {
  rotulo: string; onPress?: () => void; variante?: 'cheio' | 'contorno'; placa?: boolean; selecionado?: boolean; desabilitado?: boolean;
}) {
  const t = useTheme();
  const compact = useCompact();
  const y = useSharedValue(0);
  const anim = useAnimatedStyle(() => ({ transform: [{ translateY: y.value }] }));
  const cheio = variante === 'cheio';
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={rotulo}
      accessibilityState={{ disabled: !!desabilitado }}
      disabled={desabilitado}
      onPressIn={() => { y.set(withSpring(2, motion.interaction)); Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {}); }}
      onPressOut={() => { y.set(withSpring(0, motion.interaction)); }}
      onPress={onPress}>
      <AnimatedView style={[anim, {
        minHeight: compact ? touch.min : touch.min + space.s2, borderRadius: radius.sm, justifyContent: 'center', paddingHorizontal: space.s4,
        backgroundColor: desabilitado ? t.rule : cheio ? t.accent : 'transparent', borderWidth: cheio ? 0 : border.ink, borderColor: t.ink,
      }]}>
        {cheio && placa ? (
          <View pointerEvents="none" style={{ position: 'absolute', inset: space.s1, borderWidth: 2, borderColor: t.onAccent, borderRadius: radius.sm }} />
        ) : null}
        <Text style={{ fontFamily: font.sansBold, fontSize: size.s20, color: desabilitado ? t.inkMuted : cheio ? t.onAccent : t.ink, textDecorationLine: selecionado ? 'underline' : 'none' }}>
          {rotulo}
        </Text>
      </AnimatedView>
    </Pressable>
  );
}
