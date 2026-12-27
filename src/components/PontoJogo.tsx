import { View } from 'react-native';
import { accents, radius, space, useTheme, type AccentId } from '@/theme';

/** O jogo como um ponto da cor dele: a mesma marca dos palpites no mapa. */
export function PontoJogo({ jogo }: { jogo: string }) {
  const t = useTheme();
  return <View style={{ width: space.s2, height: space.s2, borderRadius: radius.sm, backgroundColor: accents[jogo as AccentId][t.scheme] }} />;
}
