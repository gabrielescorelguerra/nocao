import { useEffect, useRef, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import Svg, { Path } from 'react-native-svg';
import { font, radius, size, space, touch, useCompact, useTheme } from '@/theme';
import { ajusta, arredonda, duracaoCurta, notaDoPasso, partes, valorCurto } from '@/engine/entrada';
import { formatTyped, parseTyped, typeKey } from '@/engine/typing';
import type { EntryMode } from '@/engine/profile';
import { Regua } from '@/instruments/Regua';
import { fromFraction, type Scale } from '@/instruments/scale';
import { NBSP, type Unit } from '@/units/format';
import { Botao } from './Botao';
import { Teclado } from './Teclado';

const REPETE_MS = 90;

/** − ou +. Um toque anda um passo; segurar repete. */
function Passo({ sinal, onStep }: { sinal: '−' | '+'; onStep: () => void }) {
  const t = useTheme();
  const timer = useRef<ReturnType<typeof setInterval> | undefined>(undefined);
  const step = useRef(onStep);
  useEffect(() => { step.current = onStep; });
  const para = () => { clearInterval(timer.current); timer.current = undefined; };
  useEffect(() => para, []);
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={sinal === '+' ? 'Aumentar' : 'Diminuir'}
      onPress={() => { Haptics.selectionAsync().catch(() => {}); step.current(); }}
      onLongPress={() => { para(); timer.current = setInterval(() => step.current(), REPETE_MS); }} delayLongPress={350}
      onPressOut={para}
      style={({ pressed }) => ({ width: touch.key, height: touch.key, borderRadius: radius.sm, alignItems: 'center', justifyContent: 'center', backgroundColor: pressed ? t.rule : t.tonal })}>
      <Svg width={24} height={24} viewBox="0 0 24 24"><Path d={sinal === '+' ? 'M4 12h16M12 4v16' : 'M4 12h16'} stroke={t.ink} strokeWidth={3} /></Svg>
    </Pressable>
  );
}

/** O maior corpo em que o número cabe na largura: "3 h 20" sai grande; "12.500.000 m²", menor, na mesma linha. */
function corpo(chars: number, largura: number, compact: boolean) {
  const opcoes = compact ? [size.s40, size.s28, size.s20] : [size.s52, size.s40, size.s28, size.s20];
  return opcoes.find((f) => chars * f * 0.61 <= largura) ?? size.s16;
}

function Leitura({ antes, numero, depois, nota, largura, falado }: { antes?: string; numero?: string; depois?: string; nota: string; largura: number; falado?: string }) {
  const t = useTheme();
  const compact = useCompact();
  const f = corpo((numero?.length ?? 1) + ((antes?.length ?? 0) + (depois?.length ?? 0)) * 0.5 + 0.5, largura, compact);
  const menor = { fontFamily: font.mono, fontSize: Math.max(size.s14, Math.round(f * 0.4)), color: t.inkMuted };
  return (
    <View style={{ flex: 1, alignItems: 'center' }} accessible accessibilityLiveRegion="polite" accessibilityLabel={falado ? `Sua estimativa: ${falado}` : nota}>
      {/* Altura fixa: a resposta não pode mudar de lugar quando o valor aparece. */}
      <View style={{ height: Math.round((compact ? size.s40 : size.s52) * 1.32), justifyContent: 'center' }}>
      <Text maxFontSizeMultiplier={1.1} numberOfLines={1} style={{ fontFamily: font.monoBold, fontSize: f, lineHeight: Math.round((compact ? size.s40 : size.s52) * 1.1), letterSpacing: -1, color: numero ? t.summit : t.rule }}>
        {antes && numero ? <Text style={menor}>{`${antes} `}</Text> : null}{(numero ?? '?').split(/(\s?[a-z]+\s?)/).map((s, i) => (i % 2 ? <Text key={i} style={menor}>{s}</Text> : s))}{depois && numero ? <Text style={menor}>{` ${depois}`}</Text> : null}
      </Text>
      </View>
      <Text numberOfLines={1} style={{ fontFamily: font.sans, fontSize: size.s14, color: t.inkMuted }}>{nota}</Text>
    </View>
  );
}

/**
 * Resposta numérica (teste 1B): número grande, − e +, e a régua log. Nos níveis com `teclado`, um botão troca para o teclado
 * e volta com o mesmo valor. Começa sem valor de propósito: um número na tela puxaria o palpite para perto dele.
 */
export function Entrada({ scale, ticks, unit, width, modo, onModo, onAnswer }: {
  scale: Scale; ticks: readonly number[]; unit: Unit; width: number; modo: EntryMode; /** Ausente = nível só de régua. */ onModo?: (m: EntryMode) => void; onAnswer: (v: number) => void;
}) {
  const compact = useCompact();
  const [valor, setValor] = useState<number | null>(null);
  const [txt, setTxt] = useState('');
  const teclado = modo === 'teclado' && !!onModo;
  const digitado = parseTyped(txt);
  const atual = teclado ? (digitado > 0 ? digitado : null) : valor;

  const anda = (dir: 1 | -1) => setValor((v) => (v == null ? arredonda(fromFraction(0.5, scale), unit, scale) : ajusta(v, dir, unit, scale)));
  const troca = () => {
    if (teclado) { if (digitado > 0) setValor(Math.min(scale.max, Math.max(scale.min, digitado))); } else setTxt(valor != null ? String(valor).replace('.', ',') : '');
    onModo?.(teclado ? 'regua' : 'teclado');
  };

  const p = atual != null ? partes(atual, unit) : undefined;
  const nomeUnidade = unit === 'un' ? 'unidades' : unit === 'R$' ? 'reais' : unit === 'min' ? 'minutos' : unit;
  return (
    <View style={{ gap: compact ? space.s2 : space.s3 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.s2 }}>
        {teclado ? (
          <Leitura largura={width} antes={unit === 'R$' ? 'R$' : undefined} numero={txt ? formatTyped(txt) : undefined} depois={unit === 'R$' ? undefined : unit}
            nota={atual != null && unit === 'min' && atual >= 60 ? `= ${duracaoCurta(atual, NBSP)}` : `Digite em ${nomeUnidade}`} falado={atual != null ? valorCurto(atual, unit) : undefined} />
        ) : (
          <>
            <Passo sinal="−" onStep={() => anda(-1)} />
            <Leitura largura={width - 2 * (touch.key + space.s2)} {...p} nota={atual != null ? notaDoPasso(atual, unit) : 'Arraste a régua'} falado={atual != null ? valorCurto(atual, unit) : undefined} />
            <Passo sinal="+" onStep={() => anda(1)} />
          </>
        )}
      </View>
      {teclado ? <Teclado decimal={unit === 'R$'} onKey={(k) => setTxt((s) => typeKey(s, k))} />
        : <Regua width={width} scale={scale} ticks={ticks} unit={unit} value={valor} onChange={setValor} />}
      <View style={{ flexDirection: 'row', gap: space.s2 }}>
        {onModo ? <View style={{ flex: 2 }}><Botao rotulo={teclado ? 'Régua' : 'Teclado'} variante="tonal" onPress={troca} /></View> : null}
        <View style={{ flex: 3 }}><Botao rotulo="Confirmar" desabilitado={atual == null} onPress={() => atual != null && onAnswer(atual)} /></View>
      </View>
    </View>
  );
}
