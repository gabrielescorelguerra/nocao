import type { ReactNode } from 'react';
import Animated, { useAnimatedStyle, useReducedMotion, withTiming } from 'react-native-reanimated';
import { motion } from '@/theme';

/** Mostra o conteúdo com fade, sem alterar o layout: o espaço fica reservado para a tela não pular. */
export function Fade({ show, children }: { show: boolean; children: ReactNode }) {
  const reduced = useReducedMotion();
  const style = useAnimatedStyle(() => ({ opacity: withTiming(show ? 1 : 0, { duration: reduced ? motion.reducedFadeMs : 250 }) }), [show, reduced]);
  return <Animated.View style={style} pointerEvents={show ? 'auto' : 'none'}>{children}</Animated.View>;
}
