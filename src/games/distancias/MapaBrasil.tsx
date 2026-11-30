import { useEffect } from 'react';
import { View } from 'react-native';
import Animated, { Easing, useAnimatedProps, useSharedValue, withTiming } from 'react-native-reanimated';
import Svg, { G, Circle, Line, Path, Text as SvgText } from 'react-native-svg';
import { border, font, svgFont, useTheme } from '@/theme';
import { formatQuantity } from '@/units/format';
import { states, viewBox, label, type City } from './data';
import { KM_PER_UNIT, pathLength } from './geo';
import { pickLabelPlacement } from './labels';

const AnimatedPath = Animated.createAnimatedComponent(Path);
const ROUTE_MS = 600;
const [VW, VH] = [viewBox[2], viewBox[3]];

/** Rota desenhada progressivamente (strokeDashoffset). Timing e não spring: spring estouraria o comprimento do traço. */
function Rota({ d, stroke, widthUnits, animate }: { d: string; stroke: string; widthUnits: number; animate: boolean }) {
  const len = pathLength(d);
  const offset = useSharedValue(animate ? len : 0);
  useEffect(() => {
    if (animate) offset.set(withTiming(0, { duration: ROUTE_MS, easing: Easing.out(Easing.cubic) }));
    else offset.set(0);
  }, [animate, offset]);
  const props = useAnimatedProps(() => ({ strokeDashoffset: offset.value }));
  return <AnimatedPath d={d} fill="none" stroke={stroke} strokeWidth={widthUnits} strokeLinecap="butt" strokeLinejoin="miter" strokeDasharray={[len, len]} animatedProps={props} />;
}

/**
 * Mapa do Brasil com estados (rule sobre paperRaised), as duas cidades e, opcionalmente, a rota.
 * Tudo em unidades do viewBox; larguras de traço e fontes são convertidas para dp pela escala.
 */
export function MapaBrasil({ width, height, from, to, route, scaleBarKm, animate = true }: {
  width: number; height: number; from: City; to: City; route?: string; scaleBarKm?: number; animate?: boolean;
}) {
  const t = useTheme();
  const s = Math.min(width / VW, height / VH);
  const u = (dp: number) => dp / s; // dp -> unidades do viewBox
  // Área visível em unidades do viewBox: o mapa fica centrado e os rótulos podem usar a folga lateral.
  const vb = { x: -(width / s - VW) / 2, y: -(height / s - VH) / 2, w: width / s, h: height / s };

  const placed = pickLabelPlacement(from, to, u, vb);
  const tag = (c: City) => {
    const { side, y } = placed.get(c.id)!;
    const x = c.x + (side === 'start' ? u(8) : -u(8));
    return (
      <G key={c.id}>
        <Circle cx={c.x} cy={c.y} r={u(4)} fill={t.ink} stroke={t.paper} strokeWidth={u(1)} />
        {/* Halo de papel atrás do texto: o SVG do RN não tem paint-order. */}
        {[true, false].map((halo) => (
          <SvgText key={String(halo)} x={x} y={c.y + y} fontSize={u(svgFont)} fontFamily={font.sans}
            fill={halo ? t.paper : t.ink} stroke={halo ? t.paper : undefined} strokeWidth={halo ? u(3) : undefined} strokeLinejoin="round" textAnchor={side}>
            {label(c).toUpperCase()}
          </SvgText>
        ))}
      </G>
    );
  };
  const barLen = scaleBarKm ? scaleBarKm / KM_PER_UNIT : 0;

  return (
    <View style={{ width, height }} accessibilityLabel={`Mapa: ${label(from)} e ${label(to)}`}>
      <Svg width={width} height={height} viewBox={`${vb.x} ${vb.y} ${vb.w} ${vb.h}`}>
        {states.map((st) => <Path key={st.uf} d={st.d} fill={t.paperRaised} stroke={t.rule} strokeWidth={u(border.hairline)} strokeLinejoin="miter" />)}
        {route ? (
          <G>
            <Path d={route} fill="none" stroke={t.paper} strokeWidth={u(5)} />
            <Rota key={route} d={route} stroke={t.accentLine} widthUnits={u(3)} animate={animate} />
          </G>
        ) : null}
        {tag(from)}
        {tag(to)}
        {scaleBarKm ? (
          <G>
            <Line x1={40} y1={VH - 60} x2={40 + barLen} y2={VH - 60} stroke={t.ink} strokeWidth={u(border.ink)} />
            <Line x1={40} y1={VH - 60 - u(6)} x2={40} y2={VH - 60 + u(6)} stroke={t.ink} strokeWidth={u(border.ink)} />
            <Line x1={40 + barLen} y1={VH - 60 - u(6)} x2={40 + barLen} y2={VH - 60 + u(6)} stroke={t.ink} strokeWidth={u(border.ink)} />
            <SvgText x={40} y={VH - 60 - u(10)} fontSize={u(svgFont)} fontFamily={font.mono} fill={t.inkMuted}>{formatQuantity(scaleBarKm, 'km', 0)}</SvgText>
          </G>
        ) : null}
      </Svg>
    </View>
  );
}
