import type { ReactNode } from 'react';
import { View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { useTheme } from '@/theme';
import { blob, encosta } from './blob';

/** Textura de curvas de nível atrás de um cabeçalho. Decorativa: não recebe toque nem é lida em voz alta. */
export function Curvas({ width, height, cx, cy, raios, cor, forca = 1, inclina, children }: {
  width: number; height: number; cx: number; cy: number; raios: readonly number[]; cor?: string; forca?: number; /** Desenha uma encosta em vez de anéis concêntricos. */ inclina?: boolean; children?: ReactNode;
}) {
  const t = useTheme();
  // O claro precisa de mais tinta que o escuro para a curva aparecer com a mesma presença.
  const [de, ate] = t.scheme === 'dark' ? [0.1, 0.45] : [0.22, 0.7];
  const menor = Math.min(...raios);
  return (
    <View pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{ position: 'absolute', top: 0, left: 0, width, height, overflow: 'hidden' }}>
      <Svg width={width} height={height}>
        {raios.map((r, i) => (
          <Path key={r} d={inclina ? blob(r, r, cx + encosta(r, menor).dx, cy + encosta(r, menor).dy) : blob(r, r, cx, cy)} fill="none" stroke={cor ?? t.curvas.textura} strokeWidth={1.5}
            strokeOpacity={forca * (de + ((ate - de) * i) / Math.max(1, raios.length - 1))} />
        ))}
        {children}
      </Svg>
    </View>
  );
}
