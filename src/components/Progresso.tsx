import { View } from 'react-native';
import { space, useTheme } from '@/theme';

/**
 * Faixa de rodadas da sessão: um segmento por rodada.
 * Respondida = acento (100 pontos, com o traço inferior em mark); atual = ink; por vir = rule.
 */
export function Progresso({ total, scores, current }: { total: number; scores: readonly number[]; current: number }) {
  const t = useTheme();
  return (
    <View accessible accessibilityLabel={`Rodada ${Math.min(current + 1, total)} de ${total}`} style={{ flexDirection: 'row', gap: space.s1, height: 6 }}>
      {Array.from({ length: total }, (_, i) => {
        const done = i < scores.length;
        const bg = done ? t.accentLine : i === current ? t.ink : t.rule;
        return (
          <View key={i} style={{ flex: 1, backgroundColor: bg }}>
            {done && scores[i] >= 100 ? <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 2, backgroundColor: t.mark }} /> : null}
          </View>
        );
      })}
    </View>
  );
}
