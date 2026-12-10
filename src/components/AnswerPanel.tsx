import { useState } from 'react';
import { Text, View } from 'react-native';
import { border, font, size, space, useTheme } from '@/theme';
import { Alternativa } from './Alternativa';
import { Botao } from './Botao';
import { Quantidade } from './Quantidade';
import { Teclado } from './Teclado';
import { Texto } from './Texto';
import { Regua } from '@/instruments/Regua';
import { formatMinuteTick, formatMoneyTick, formatUnit, type Unit } from '@/units/format';
import type { AnswerSpec } from '@/games/types';
import { formatTyped, parseTyped, typeKey } from '@/engine/typing';

/** Área de resposta, escolhida pelo `AnswerSpec` do nível. */
export function AnswerPanel({ spec, unit, choices, placa, width, onAnswer }: {
  spec: AnswerSpec; unit: Unit; choices?: number[]; placa?: boolean; width: number; onAnswer: (v: number) => void;
}) {
  const t = useTheme();
  const [txt, setTxt] = useState('');
  const [ruler, setRuler] = useState<number | null>(null);

  if (spec.kind === 'choices') {
    return (
      <View style={{ gap: space.s2 }}>
        {/* Distâncias mantém a placa de estrada (identidade do jogo); os demais usam a linha de tabela. */}
        {(choices ?? []).map((c, i) => placa
          ? <Botao key={c} rotulo={formatUnit(c, unit)} placa onPress={() => onAnswer(c)} />
          : <Alternativa key={c} letra={'ABCD'[i]} rotulo={formatUnit(c, unit)} onPress={() => onAnswer(c)} />)}
      </View>
    );
  }

  if (spec.kind === 'instrument') {
    return (
      <View style={{ gap: space.s3 }}>
        <Leitura vazio="Arraste o marcador">{ruler != null ? <Quantidade value={ruler} unit={unit} step="s40" decimals={0} /> : null}</Leitura>
        <Regua width={width} scale={spec.scale} ticks={spec.ticks} value={ruler} onChange={setRuler} tickLabel={unit === 'min' ? formatMinuteTick : unit === 'R$' ? formatMoneyTick : undefined} />
        <Botao rotulo="Responder" placa={placa} desabilitado={ruler == null} onPress={() => ruler != null && onAnswer(ruler)} />
      </View>
    );
  }

  const value = parseTyped(txt);
  const muted = { fontSize: size.s20, color: t.inkMuted };
  return (
    <View style={{ gap: space.s3 }}>
      <Leitura vazio={`Digite em ${unit}`} nota={unit === 'min' ? (value >= 60 ? `= ${formatUnit(value, 'min')}` : ' ') : undefined}>
        {txt ? (
          <Text accessibilityLabel={`${formatTyped(txt)} ${unit}`} style={{ fontFamily: font.mono, fontSize: size.s40, color: t.ink, fontVariant: ['tabular-nums'] }}>
            {unit === 'R$' ? <Text style={muted}>{'R$\u202f'}</Text> : null}{formatTyped(txt)}{unit === 'R$' ? null : <Text style={muted}>{`\u202f${unit}`}</Text>}
          </Text>
        ) : null}
      </Leitura>
      <Teclado unidade={unit} onKey={(k) => setTxt((p) => typeKey(p, k))} canSubmit={value > 0} onSubmit={() => value > 0 && onAnswer(value)} />
    </View>
  );
}

/**
 * Leitura da estimativa: legenda à esquerda e o valor grande à direita, sobre um filete ink,
 * como a linha de resposta de um formulário. Vazia, diz o que fazer.
 */
function Leitura({ vazio, nota, children }: { vazio: string; nota?: string; children: React.ReactNode }) {
  const t = useTheme();
  return (
    <View>
      <View style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', gap: space.s3, minHeight: Math.round(size.s40 * 1.35), borderBottomWidth: border.ink, borderColor: t.ink, paddingBottom: space.s1 }}>
        <Texto variant="rotulo" muted style={{ marginBottom: space.s2 }}>{children ? 'Sua estimativa' : vazio}</Texto>
        {children}
      </View>
      {nota ? <Text style={{ fontFamily: font.mono, fontSize: size.s14, color: t.inkMuted, textAlign: 'right', marginTop: space.s1 }}>{nota}</Text> : null}
    </View>
  );
}
