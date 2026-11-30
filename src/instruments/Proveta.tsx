import Svg, { Line, Rect, Text as SvgText } from 'react-native-svg';
import { border, font, svgFont, useTheme } from '@/theme';
import { GradeTecnica } from '@/components/GradeTecnica';
import { View } from 'react-native';
import { formatNumber } from '@/units/format';
import { toFraction, type Scale } from './scale';

/** Coluna graduada que enche. Nível preenchido em acento. */
export function Proveta({ width, height, scale, ticks, value }: { width: number; height: number; scale: Scale; ticks: number[]; value: number }) {
  const t = useTheme();
  const colX = 56, colW = width - colX - 16, top = 12, bottom = height - 12;
  const y = (v: number) => bottom - toFraction(v, scale) * (bottom - top);
  return (
    <View style={{ width, height, backgroundColor: t.paperRaised, borderWidth: border.ink, borderColor: t.ink }}>
      <GradeTecnica width={width} height={height} />
      <Svg width={width} height={height} style={{ position: 'absolute' }}>
        <Rect x={colX} y={y(value)} width={colW} height={bottom - y(value)} fill={t.accentLine} />
        <Rect x={colX} y={top} width={colW} height={bottom - top} fill="none" stroke={t.ink} strokeWidth={border.ink} />
        {ticks.map((v) => (
          <Graduacao key={v} y={y(v)} v={v} colX={colX} color={t.ink} muted={t.inkMuted} />
        ))}
      </Svg>
    </View>
  );
}

function Graduacao({ y, v, colX, color, muted }: { y: number; v: number; colX: number; color: string; muted: string }) {
  return (
    <>
      <Line x1={colX - 10} y1={y} x2={colX} y2={y} stroke={color} strokeWidth={border.ink} />
      <SvgText x={colX - 14} y={y + 4} fontSize={svgFont} fontFamily={font.mono} fill={muted} textAnchor="end">{formatNumber(v, 0)}</SvgText>
    </>
  );
}
