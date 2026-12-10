import { useMemo, useRef, type ComponentRef } from 'react';
import { PanResponder, View, type AccessibilityActionEvent } from 'react-native';
import * as Haptics from 'expo-haptics';
import Svg, { G, Line, Rect, Text as SvgText } from 'react-native-svg';
import { border, font, svgFont, space, useTheme } from '@/theme';
import { GradeTecnica } from '@/components/GradeTecnica';
import { formatNumber } from '@/units/format';
import { fromFraction, toFraction, type Scale } from './scale';

const H = 96;
const AXIS = 56;

/** Arredonda o valor arrastado para algo legível: 10 em 10 acima de 1.000, 5 em 5 acima de 100. */
export const snap = (v: number) => (v >= 1000 ? Math.round(v / 10) * 10 : v >= 100 ? Math.round(v / 5) * 5 : Math.round(v));

/**
 * Régua horizontal. Marcador vazado = palpite (arrastável quando há `onChange`); marcador cheio `mark` = valor real.
 * Haptic leve a cada marca principal (`ticks`) cruzada.
 */
export function Regua({ width, scale, ticks, value = null, real, onChange, tickLabel = (v: number) => formatNumber(v, 0) }: {
  width: number; scale: Scale; ticks: number[]; value?: number | null; real?: number; onChange?: (v: number) => void; tickLabel?: (v: number) => string;
}) {
  const t = useTheme();
  const pad = space.s6;
  const x = (v: number) => pad + toFraction(v, scale) * (width - 2 * pad);
  const left = useRef(0);
  const box = useRef<ComponentRef<typeof View>>(null);
  const lastBand = useRef(-1);

  const set = (pageX: number) => {
    if (!onChange) return;
    const v = snap(fromFraction((pageX - left.current - pad) / (width - 2 * pad), scale));
    const band = ticks.filter((k) => k <= v).length;
    if (band !== lastBand.current) { if (lastBand.current !== -1) Haptics.selectionAsync().catch(() => {}); lastBand.current = band; }
    onChange(v);
  };

  // Os handlers só leem os refs em eventos, nunca no render; a regra de refs do React Compiler não enxerga isso.
  // eslint-disable-next-line react-hooks/refs
  const responder = useMemo(() => PanResponder.create({
    onStartShouldSetPanResponder: () => !!onChange,
    onMoveShouldSetPanResponder: () => !!onChange,
    onPanResponderTerminationRequest: () => false,
    onPanResponderGrant: (e) => {
      const pageX = e.nativeEvent.pageX;
      box.current?.measureInWindow((wx) => { left.current = wx; set(pageX); });
    },
    onPanResponderMove: (_, g) => set(g.moveX),
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }), [onChange, width]);

  const nudge = (e: AccessibilityActionEvent) => {
    if (!onChange) return;
    const cur = value ?? fromFraction(0.5, scale);
    onChange(snap(Math.min(scale.max, Math.max(scale.min, e.nativeEvent.actionName === 'increment' ? cur * 1.1 : cur / 1.1))));
  };

  return (
    <View ref={box} {...responder.panHandlers} collapsable={false}
      accessible={!!onChange} accessibilityRole={onChange ? 'adjustable' : undefined}
      accessibilityLabel="Régua"
      accessibilityValue={value != null ? { text: `${formatNumber(value, 0)}` } : undefined}
      accessibilityActions={onChange ? [{ name: 'increment' }, { name: 'decrement' }] : undefined}
      onAccessibilityAction={nudge}
      style={{ width, height: H, backgroundColor: t.paperRaised, borderWidth: border.ink, borderColor: t.ink }}>
      <GradeTecnica width={width} height={H} />
      <Svg width={width} height={H} style={{ position: 'absolute' }} pointerEvents="none">
        <Line x1={pad} y1={AXIS} x2={width - pad} y2={AXIS} stroke={t.ink} strokeWidth={border.ink} />
        {ticks.map((v, i) => (
          <G key={v}>
            <Line x1={x(v)} y1={AXIS} x2={x(v)} y2={AXIS - 12} stroke={t.ink} strokeWidth={border.ink} />
            <SvgText x={x(v)} y={78} fontSize={svgFont} fontFamily={font.mono} fill={t.inkMuted} textAnchor={i === 0 && x(v) < 24 ? 'start' : i === ticks.length - 1 && x(v) > width - 24 ? 'end' : 'middle'}>{tickLabel(v)}</SvgText>
          </G>
        ))}
        {value != null ? <Rect x={x(value) - 7} y={14} width={14} height={30} fill={t.paperRaised} stroke={t.ink} strokeWidth={border.ink} /> : null}
        {real != null ? <Rect x={x(real) - 7} y={14} width={14} height={30} fill={t.mark} stroke={t.ink} strokeWidth={border.ink} /> : null}
      </Svg>
    </View>
  );
}
