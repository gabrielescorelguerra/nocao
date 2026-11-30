import { Text, View } from 'react-native';
import Svg, { Defs, G, Line, Pattern, Rect } from 'react-native-svg';
import { border, font, size, space, useTheme } from '@/theme';
import { formatNumber, formatPercent, THIN_SPACE, type Unit } from '@/units/format';

/** Barra horizontal: palpite (vazado, ink) × real (cheio, mark), trecho entre eles hachurado a 45°. */
export function ReguaDeErro({ palpite, real, unit, width }: { palpite: number; real: number; unit: Unit; width: number }) {
  const t = useTheme();
  const max = Math.max(palpite, real) * 1.15;
  const x = (v: number) => (v / max) * (width - 2 * space.s3) + space.s3;
  const [a, b] = [x(palpite), x(real)].sort((p, q) => p - q);
  const diff = palpite - real;
  const h = 48;
  const cota = `${diff < 0 ? '−' : '+'}${formatNumber(Math.abs(diff), 0)}${THIN_SPACE}${unit} (${formatPercent(Math.abs(diff) / real)})`;
  return (
    <View style={{ width }}>
      <Text style={{ fontFamily: font.mono, fontSize: size.s14, color: t.inkMuted, marginBottom: space.s2 }}>{cota}</Text>
      <Svg width={width} height={h}>
        <Defs>
          <Pattern id="hachura" patternUnits="userSpaceOnUse" width="6" height="6" patternTransform="rotate(45)">
            <Line x1="0" y1="0" x2="0" y2="6" stroke={t.ink} strokeWidth="1.5" />
          </Pattern>
        </Defs>
        <Rect x={a} y={14} width={Math.max(b - a, 1)} height={20} fill="url(#hachura)" />
        <Line x1={0} y1={24} x2={width} y2={24} stroke={t.ink} strokeWidth={1} />
        <G>
          <Rect x={x(palpite) - 7} y={10} width={14} height={28} fill={t.paper} stroke={t.ink} strokeWidth={border.ink} />
          <Rect x={x(real) - 7} y={10} width={14} height={28} fill={t.mark} stroke={t.ink} strokeWidth={border.ink} />
        </G>
      </Svg>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        <Text style={{ fontFamily: font.sans, fontSize: size.s12, color: t.inkMuted }}>PALPITE (VAZADO)</Text>
        <Text style={{ fontFamily: font.sans, fontSize: size.s12, color: t.inkMuted }}>REAL (CHEIO)</Text>
      </View>
    </View>
  );
}
