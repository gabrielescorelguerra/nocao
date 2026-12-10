import { View } from 'react-native';
import { border, space, useTheme } from '@/theme';

/**
 * Progresso nos níveis de um jogo, como uma régua de 5 casas.
 * Concluído = cheio no acento; atual = contorno ink; bloqueado = contorno rule.
 */
export function Medidor({ total, unlocked, color, cell = 18 }: { total: number; unlocked: number; color: string; cell?: number }) {
  const t = useTheme();
  return (
    <View accessible accessibilityLabel={`Nível ${unlocked} de ${total}`} style={{ flexDirection: 'row', gap: space.s1 }}>
      {Array.from({ length: total }, (_, i) => {
        const n = i + 1;
        const done = n < unlocked;
        const current = n === unlocked;
        return (
          <View key={n} style={{
            width: cell, height: Math.round(cell / 3), backgroundColor: done ? color : 'transparent',
            borderWidth: done ? 0 : border.ink, borderColor: current ? t.ink : t.rule,
          }} />
        );
      })}
    </View>
  );
}
