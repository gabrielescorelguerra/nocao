import { Text, View } from 'react-native';
import Svg, { Defs, Line, Pattern, Rect, Text as SvgText } from 'react-native-svg';
import { border, font, size, space, svgFont, useTheme } from '@/theme';

/**
 * Barra horizontal: palpite (vazado, ink) × real (cheio, mark), trecho entre eles hachurado a 45°.
 * Cada marcador leva o próprio rótulo ("real" acima, "você" abaixo): nada de legenda para decifrar.
 */
export function ReguaDeErro({ palpite, real, cota, width }: { palpite: number; real: number; cota: string; width: number }) {
  const t = useTheme();
  const max = Math.max(palpite, real) * 1.15;
  const pad = space.s4;
  const x = (v: number) => (v / max) * (width - 2 * pad) + pad;
  const [a, b] = [x(palpite), x(real)].sort((p, q) => p - q);
  const clamp = (v: number) => Math.min(Math.max(v, 18), width - 18);
  const h = 72, top = 20;
  return (
    <View style={{ width, gap: space.s1 }}>
      <Text style={{ fontFamily: font.mono, fontSize: size.s14, color: t.ink }}>{cota}</Text>
      <Svg width={width} height={h} accessibilityLabel={cota}>
        <Defs>
          <Pattern id="hachura" patternUnits="userSpaceOnUse" width="6" height="6" patternTransform="rotate(45)">
            <Line x1="0" y1="0" x2="0" y2="6" stroke={t.ink} strokeWidth="1.5" />
          </Pattern>
        </Defs>
        <Rect x={a} y={top + 4} width={Math.max(b - a, 1)} height={20} fill="url(#hachura)" />
        <Line x1={0} y1={top + 14} x2={width} y2={top + 14} stroke={t.ink} strokeWidth={1} />
        <Rect x={x(palpite) - 7} y={top} width={14} height={28} fill={t.paper} stroke={t.ink} strokeWidth={border.ink} />
        <Rect x={x(real) - 7} y={top} width={14} height={28} fill={t.mark} stroke={t.ink} strokeWidth={border.ink} />
        <SvgText x={clamp(x(real))} y={top - 6} fontSize={svgFont} fontFamily={font.sans} fill={t.ink} textAnchor="middle" letterSpacing={1}>REAL</SvgText>
        <SvgText x={clamp(x(palpite))} y={top + 28 + 16} fontSize={svgFont} fontFamily={font.sans} fill={t.inkMuted} textAnchor="middle" letterSpacing={1}>VOCÊ</SvgText>
      </Svg>
    </View>
  );
}
