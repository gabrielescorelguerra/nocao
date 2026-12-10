import { useState } from 'react';
import { Text, View } from 'react-native';
import { font, size, space, useTheme } from '@/theme';
import { Botao } from './Botao';
import { Quantidade } from './Quantidade';
import { Teclado } from './Teclado';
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
        {(choices ?? []).map((c) => <Botao key={c} rotulo={formatUnit(c, unit)} placa={placa} onPress={() => onAnswer(c)} />)}
      </View>
    );
  }

  if (spec.kind === 'instrument') {
    return (
      <View style={{ gap: space.s3 }}>
        <View style={{ alignItems: 'center', minHeight: size.s28 * 1.3 }}>
          {ruler != null ? <Quantidade value={ruler} unit={unit} step="s28" decimals={0} /> : <Text style={{ fontFamily: font.sans, fontSize: size.s14, color: t.inkMuted }}>Arraste o marcador na régua.</Text>}
        </View>
        <Regua width={width} scale={spec.scale} ticks={spec.ticks} value={ruler} onChange={setRuler} tickLabel={unit === 'min' ? formatMinuteTick : unit === 'R$' ? formatMoneyTick : undefined} />
        <Botao rotulo="Responder" placa={placa} desabilitado={ruler == null} onPress={() => ruler != null && onAnswer(ruler)} />
      </View>
    );
  }

  const value = parseTyped(txt);
  return (
    <View style={{ gap: space.s3 }}>
      <View style={{ flexDirection: 'row', alignItems: 'baseline', minHeight: size.s40 * 1.3 }} accessible accessibilityLabel={txt ? `${formatTyped(txt)} ${unit}` : 'Digite a distância'}>
        {txt ? (
          <Text style={{ fontFamily: font.mono, fontSize: size.s40, color: t.ink, fontVariant: ['tabular-nums'] }}>
            {unit === 'R$' ? <Text style={{ fontSize: size.s20, color: t.inkMuted }}>{'R$ '}</Text> : null}{formatTyped(txt)}{unit === 'R$' ? null : <Text style={{ fontSize: size.s20, color: t.inkMuted }}>{` ${unit}`}</Text>}
          </Text>
        ) : <Text style={{ fontFamily: font.sans, fontSize: size.s14, color: t.inkMuted }}>{`Digite o valor em ${unit}.`}</Text>}
      </View>
      <Teclado unidade={unit} onKey={(k) => setTxt((p) => typeKey(p, k))} canSubmit={value > 0} onSubmit={() => value > 0 && onAnswer(value)} />
    </View>
  );
}

