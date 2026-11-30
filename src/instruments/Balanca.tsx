import Svg, { Line, Path, Rect } from 'react-native-svg';
import { border, useTheme } from '@/theme';
import { toFraction, type Scale } from './scale';

/** Prato com ponteiro: mostrador semicircular acima do prato. */
export function Balanca({ width, scale, value }: { width: number; scale: Scale; value: number }) {
  const t = useTheme();
  const c = width / 2, r = width / 2 - 16;
  const a = Math.PI + toFraction(value, scale) * Math.PI;
  return (
    <Svg width={width} height={r + 72}>
      <Path d={`M${c - r} ${r + 8} A${r} ${r} 0 0 1 ${c + r} ${r + 8}`} fill="none" stroke={t.ink} strokeWidth={border.ink} />
      <Line x1={c} y1={r + 8} x2={c + (r - 12) * Math.cos(a)} y2={r + 8 + (r - 12) * Math.sin(a)} stroke={t.ink} strokeWidth={3} />
      <Rect x={c - 48} y={r + 8} width={96} height={12} fill={t.accentLine} stroke={t.ink} strokeWidth={border.ink} />
      <Path d={`M${c - 20} ${r + 20} L${c - 32} ${r + 56} H${c + 32} L${c + 20} ${r + 20}`} fill={t.paperRaised} stroke={t.ink} strokeWidth={border.ink} />
    </Svg>
  );
}
