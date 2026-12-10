import { View } from 'react-native';
import Svg, { Line } from 'react-native-svg';
import { grid, useTheme } from '@/theme';

/** Grade técnica (rule a cada 24dp, 40%). Só atrás de instrumentos. */
export function GradeTecnica({ width, height }: { width: number; height: number }) {
  const t = useTheme();
  const xs = Array.from({ length: Math.floor(width / grid.cell) + 1 }, (_, i) => i * grid.cell);
  const ys = Array.from({ length: Math.floor(height / grid.cell) + 1 }, (_, i) => i * grid.cell);
  return (
    <View pointerEvents="none" style={{ position: 'absolute', left: 0, top: 0 }}>
      <Svg width={width} height={height} opacity={grid.opacity}>
        {xs.map((x) => <Line key={`x${x}`} x1={x} y1={0} x2={x} y2={height} stroke={t.rule} strokeWidth={1} />)}
        {ys.map((y) => <Line key={`y${y}`} x1={0} y1={y} x2={width} y2={y} stroke={t.rule} strokeWidth={1} />)}
      </Svg>
    </View>
  );
}
