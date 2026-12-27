import { router } from 'expo-router';
import { Pressable, View } from 'react-native';
import { size, space, touch, useTheme } from '@/theme';
import { Seta } from '@/pictograms';
import { Texto } from './Texto';

/** Voltar ao início: seta para a esquerda + nome do destino. Sem histórico (link direto), vai à raiz. */
export function Voltar({ rotulo = 'Noção' }: { rotulo?: string }) {
  const t = useTheme();
  return (
    <Pressable accessibilityRole="link" accessibilityLabel={`Voltar: ${rotulo}`}
      onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
      style={({ pressed }) => ({ minHeight: touch.min, flexDirection: 'row', alignItems: 'center', gap: space.s2, alignSelf: 'flex-start', opacity: pressed ? 0.6 : 1 })}>
      <View style={{ transform: [{ scaleX: -1 }] }}><Seta size={20} color={t.inkMuted} /></View>
      <Texto variant="destaque" muted style={{ fontSize: size.s16 }}>{rotulo}</Texto>
    </Pressable>
  );
}
