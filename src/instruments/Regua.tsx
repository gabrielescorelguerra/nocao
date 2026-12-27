import { useMemo, useRef, type ComponentRef } from 'react';
import { PanResponder, View, type AccessibilityActionEvent } from 'react-native';
import * as Haptics from 'expo-haptics';
import Svg, { G, Line, Rect, Text as SvgText } from 'react-native-svg';
import { font, radius, svgFont, useTheme } from '@/theme';
import { ajusta, arredonda, graduacao, valorCurto } from '@/engine/entrada';
import type { Unit } from '@/units/format';
import { fromFraction, toFraction, type Scale } from './scale';

const H = 64, EIXO = 24, PUXADOR = { w: 20, h: 32 };

/**
 * Régua log de arrastar: trilho, parte percorrida na cor do jogo e um puxador. Tocar em qualquer ponto leva o puxador até lá.
 * Sem valor, o puxador fica vazado no meio: mostra o gesto sem sugerir um número. Vibra de leve a cada graduação cruzada.
 */
export function Regua({ width, scale, ticks, unit, value, onChange }: {
  width: number; scale: Scale; ticks: readonly number[]; unit: Unit; value: number | null; onChange: (v: number) => void;
}) {
  const t = useTheme();
  const pad = PUXADOR.w / 2;
  const util = width - 2 * pad;
  const x = (v: number) => pad + toFraction(v, scale) * util;
  const left = useRef(0);
  const box = useRef<ComponentRef<typeof View>>(null);
  const faixa = useRef(-1);

  const set = (pageX: number) => {
    const v = arredonda(fromFraction((pageX - left.current - pad) / util, scale), unit, scale);
    const f = ticks.filter((k) => k <= v).length;
    if (f !== faixa.current) { if (faixa.current !== -1) Haptics.selectionAsync().catch(() => {}); faixa.current = f; }
    onChange(v);
  };

  // Os handlers só leem os refs em eventos, nunca no render; a regra de refs do React Compiler não enxerga isso.
  // eslint-disable-next-line react-hooks/refs
  const responder = useMemo(() => PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onMoveShouldSetPanResponder: () => true,
    onPanResponderTerminationRequest: () => false,
    onPanResponderGrant: (e) => {
      const pageX = e.nativeEvent.pageX;
      box.current?.measureInWindow((wx) => { left.current = wx; set(pageX); });
    },
    onPanResponderMove: (_, g) => set(g.moveX),
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }), [onChange, width, unit, scale]);

  const meio = fromFraction(0.5, scale);
  const nudge = (e: AccessibilityActionEvent) =>
    onChange(value == null ? arredonda(meio, unit, scale) : ajusta(value, e.nativeEvent.actionName === 'increment' ? 1 : -1, unit, scale));
  const px = x(value ?? meio);

  return (
    <View ref={box} {...responder.panHandlers} collapsable={false}
      accessible accessibilityRole="adjustable" accessibilityLabel="Régua"
      accessibilityValue={{ text: value != null ? valorCurto(value, unit) : 'sem valor' }}
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]} onAccessibilityAction={nudge}
      style={{ width, height: H }}>
      <Svg width={width} height={H} pointerEvents="none">
        <Line x1={pad} y1={EIXO} x2={width - pad} y2={EIXO} stroke={t.rule} strokeWidth={3} />
        {value != null ? <Line x1={pad} y1={EIXO} x2={px} y2={EIXO} stroke={t.accentLine} strokeWidth={3} /> : null}
        {ticks.map((v, i) => (
          <G key={v}>
            <Line x1={x(v)} y1={EIXO - 8} x2={x(v)} y2={EIXO + 8} stroke={t.inkMuted} strokeWidth={1.5} />
            <SvgText x={i === 0 && x(v) < 24 ? 0 : i === ticks.length - 1 && x(v) > width - 32 ? width : x(v)} y={58} fontSize={svgFont} fontFamily={font.mono} fill={t.inkMuted}
              textAnchor={i === 0 && x(v) < 24 ? 'start' : i === ticks.length - 1 && x(v) > width - 32 ? 'end' : 'middle'}>{graduacao(v, unit)}</SvgText>
          </G>
        ))}
        <Rect x={px - PUXADOR.w / 2} y={EIXO - PUXADOR.h / 2} width={PUXADOR.w} height={PUXADOR.h} rx={radius.sm}
          fill={value != null ? t.accentLine : t.paper} stroke={value != null ? t.paper : t.accentLine} strokeWidth={2} />
      </Svg>
    </View>
  );
}
