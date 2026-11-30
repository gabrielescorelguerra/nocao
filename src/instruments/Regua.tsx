import Svg, { G, Line, Rect, Text as SvgText } from 'react-native-svg';
import { border, font, size, space, useTheme } from '@/theme';
import { GradeTecnica } from '@/components/GradeTecnica';
import { View } from 'react-native';
import { formatNumber } from '@/units/format';
import { toFraction, type Scale } from './scale';

const H = 96;

/** Régua horizontal. `ticks` são as marcas principais (haptic a cada uma quando for interativa). */
export function Regua({ width, scale, ticks, value }: { width: number; scale: Scale; ticks: number[]; value: number }) {
  const t = useTheme();
  const pad = space.s6;
  const x = (v: number) => pad + toFraction(v, scale) * (width - 2 * pad);
  return (
    <View style={{ width, height: H, backgroundColor: t.paperRaised, borderWidth: border.ink, borderColor: t.ink }}>
      <GradeTecnica width={width} height={H} />
      <Svg width={width} height={H} style={{ position: 'absolute' }}>
        <Line x1={pad} y1={56} x2={width - pad} y2={56} stroke={t.ink} strokeWidth={border.ink} />
        {ticks.map((v) => (
          <G key={v}>
            <Line x1={x(v)} y1={56} x2={x(v)} y2={44} stroke={t.ink} strokeWidth={border.ink} />
            <SvgText x={x(v)} y={78} fontSize={size.s12} fontFamily={font.mono} fill={t.inkMuted} textAnchor="middle">{formatNumber(v, 0)}</SvgText>
          </G>
        ))}
        <Rect x={x(value) - 7} y={14} width={14} height={30} fill={t.mark} stroke={t.ink} strokeWidth={border.ink} />
      </Svg>
    </View>
  );
}
