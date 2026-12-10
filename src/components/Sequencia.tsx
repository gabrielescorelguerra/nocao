import { View } from 'react-native';
import { border, space, useTheme } from '@/theme';

/**
 * As rodadas da sessão como colunas: altura = pontos (0 a 100). 100 ganha o topo em mark.
 * Mostra o ritmo da sessão de relance (começou mal? caiu no fim?) sem virar gráfico de dashboard.
 */
export function Sequencia({ scores, height = 56 }: { scores: readonly number[]; height?: number }) {
  const t = useTheme();
  return (
    <View accessible accessibilityLabel={`Pontos por rodada: ${scores.join(', ')}`}
      style={{ flexDirection: 'row', alignItems: 'flex-end', gap: space.s1, height, borderBottomWidth: border.ink, borderColor: t.ink }}>
      {scores.map((s, i) => (
        <View key={i} style={{ flex: 1, height: Math.max(2, (s / 100) * height), backgroundColor: s > 0 ? t.accentLine : t.rule }}>
          {s >= 100 ? <View style={{ height: 4, backgroundColor: t.mark }} /> : null}
        </View>
      ))}
    </View>
  );
}
