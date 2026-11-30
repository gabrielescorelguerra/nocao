import Svg, { Circle, G, Line, Path, Text as SvgText } from 'react-native-svg';
import { border, font, svgFont, useTheme } from '@/theme';
import { formatNumber } from '@/units/format';
import { toFraction, type Scale } from './scale';

const SWEEP = 240; // graus de arco

/** Ponteiro em arco de 240°, aberto embaixo. */
export function Mostrador({ diameter, scale, ticks, value }: { diameter: number; scale: Scale; ticks: number[]; value: number }) {
  const t = useTheme();
  const c = diameter / 2;
  const r = c - 12;
  const ang = (f: number) => ((-90 - SWEEP / 2 + f * SWEEP) * Math.PI) / 180; // 0 no topo
  const pt = (f: number, rad: number) => ({ x: c + rad * Math.cos(ang(f)), y: c + rad * Math.sin(ang(f)) });
  const a0 = pt(0, r), a1 = pt(1, r), tip = pt(toFraction(value, scale), r - 8);
  return (
    <Svg width={diameter} height={diameter}>
      <Path d={`M${a0.x} ${a0.y} A${r} ${r} 0 1 1 ${a1.x} ${a1.y}`} fill="none" stroke={t.ink} strokeWidth={border.ink} />
      {ticks.map((v) => {
        const f = toFraction(v, scale), o = pt(f, r), i = pt(f, r - 10), l = pt(f, r - 24);
        return (
          <G key={v}>
            <Line x1={o.x} y1={o.y} x2={i.x} y2={i.y} stroke={t.ink} strokeWidth={border.ink} />
            <SvgText x={l.x} y={l.y + 4} fontSize={svgFont} fontFamily={font.mono} fill={t.inkMuted} textAnchor="middle">{formatNumber(v, 0)}</SvgText>
          </G>
        );
      })}
      <Line x1={c} y1={c} x2={tip.x} y2={tip.y} stroke={t.ink} strokeWidth={3} />
      <Circle cx={c} cy={c} r={8} fill={t.mark} stroke={t.ink} strokeWidth={border.ink} />
    </Svg>
  );
}
