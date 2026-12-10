import { Text, type TextStyle } from 'react-native';
import { font, size, useTheme } from '@/theme';
import { formatBRL, formatDuration, formatNumber, THIN_SPACE, type Unit } from '@/units/format';

type Step = keyof typeof size;
const unitStep: Record<Step, Step> = { s12: 's12', s14: 's12', s16: 's14', s20: 's16', s28: 's20', s40: 's28', s64: 's40' };

/** Número em Mono tabular + unidade em inkMuted um degrau abaixo. */
export function Quantidade({ value, unit, step = 's20', decimals = 1, color, style }: {
  value: number; unit: Unit; step?: Step; decimals?: number; color?: string; style?: TextStyle;
}) {
  const t = useTheme();
  const base = { fontFamily: font.mono, fontSize: size[step], color: color ?? t.ink, fontVariant: ['tabular-nums' as const] };
  if (unit === 'R$') return <Text style={[base, style]}>{formatBRL(value)}</Text>;
  // Minutos grandes viram "2 h 15 min".
  if (unit === 'min' && Math.round(value) >= 60) return <Text style={[base, style]}>{formatDuration(value)}</Text>;
  return (
    <Text style={[{ fontFamily: font.mono, fontSize: size[step], color: color ?? t.ink, fontVariant: ['tabular-nums'] }, style]}>
      {formatNumber(value, decimals)}
      <Text style={{ fontSize: size[unitStep[step]], color: t.inkMuted }}>{THIN_SPACE + unit}</Text>
    </Text>
  );
}
