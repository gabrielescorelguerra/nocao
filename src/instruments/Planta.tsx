import { View } from 'react-native';
import Svg, { Rect } from 'react-native-svg';
import { border, grid, useTheme } from '@/theme';
import { GradeTecnica } from '@/components/GradeTecnica';

/** Grade em que se arrasta um retângulo (em células) para estimar área. */
export function Planta({ cols, rows, w, h }: { cols: number; rows: number; w: number; h: number }) {
  const t = useTheme();
  const W = cols * grid.cell, H = rows * grid.cell;
  return (
    <View style={{ width: W, height: H, backgroundColor: t.paperRaised, borderWidth: border.ink, borderColor: t.ink }}>
      <GradeTecnica width={W} height={H} />
      <Svg width={W} height={H} style={{ position: 'absolute' }}>
        <Rect x={grid.cell} y={grid.cell} width={w * grid.cell} height={h * grid.cell} fill={t.accentLine} fillOpacity={0.85} stroke={t.ink} strokeWidth={border.ink} />
      </Svg>
    </View>
  );
}
