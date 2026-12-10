import { ScrollView, Text, View } from 'react-native';
import { border, font, screenMargin, size, space, useTheme } from '@/theme';
import { Botao } from './Botao';
import { Marco } from './Marco';
import { Quantidade } from './Quantidade';
import { Sequencia } from './Sequencia';
import { Texto } from './Texto';
import { progressionText, signedPercent, type SessionResult } from '@/engine/result';
import { formatNumber, formatPercent, formatUnit, type Unit } from '@/units/format';

type Worst = { label: string; guess: number; real: number; signedRel: number };

/** Célula da tabela de números (mesma forma da ficha do jogo). */
function Numero({ rotulo, valor, first }: { rotulo: string; valor: string; first?: boolean }) {
  const t = useTheme();
  return (
    <View style={{ flex: 1, gap: space.s1, paddingLeft: first ? 0 : space.s3, borderLeftWidth: first ? 0 : border.hairline, borderColor: t.rule }}>
      <Texto variant="rotulo" muted>{rotulo}</Texto>
      <Text style={{ fontFamily: font.mono, fontSize: size.s20, color: t.ink, fontVariant: ['tabular-nums'] }}>{valor}</Text>
    </View>
  );
}

/**
 * Fim de sessão, em ordem de importância: o total, o que isso significa para a progressão,
 * o ritmo das rodadas, os números, a tendência e os itens que voltam. Ações fixas embaixo.
 */
export function Resultado({ result, scores, worst, insight, unit, placa, nextLevel, onNextLevel, onAgain, onExit }: {
  result: SessionResult; scores: readonly number[]; worst: Worst[]; insight?: string; unit: Unit; placa?: boolean;
  nextLevel?: number; onNextLevel: () => void; onAgain: () => void; onExit: () => void;
}) {
  const t = useTheme();
  const prog = progressionText(result.progression);
  return (
    <View style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={{ padding: screenMargin, gap: space.s6 }}>
        <Marco rotulo="Total da sessão">
          <View style={{ flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', flexWrap: 'wrap', columnGap: space.s3 }}>
            <Quantidade value={result.total} unit="pts" step="s64" decimals={0} />
            <Text style={{ fontFamily: font.mono, fontSize: size.s14, color: t.inkMuted }}>{`de ${formatNumber(result.max, 0)}`}</Text>
          </View>
          {prog ? <Texto variant="pergunta" style={{ marginTop: space.s2 }}>{prog}</Texto> : null}
        </Marco>

        <View style={{ gap: space.s2 }}>
          <Texto variant="rotulo" muted>Rodadas</Texto>
          <Sequencia scores={scores} />
        </View>

        <View style={{ flexDirection: 'row', paddingVertical: space.s3, borderTopWidth: border.hairline, borderBottomWidth: border.hairline, borderColor: t.rule }}>
          <Numero first rotulo="Erro médio" valor={formatPercent(result.summary.meanError)} />
          <Numero rotulo="Na mosca" valor={`${result.mosca}/${result.rounds}`} />
        </View>

        <View style={{ gap: space.s1 }}>
          <Texto variant="pergunta" style={{ fontSize: size.s16, lineHeight: Math.round(size.s16 * 1.35) }}>{result.bias}</Texto>
          {insight ? <Texto variant="corpo" muted>{insight}</Texto> : null}
        </View>

        {worst.length ? (
          <View>
            <Texto variant="rotulo" muted style={{ paddingBottom: space.s2, borderBottomWidth: border.ink, borderColor: t.ink }}>Mais errados · voltam antes</Texto>
            {worst.map((w) => (
              <View key={w.label} style={{ paddingVertical: space.s3, gap: space.s1, borderBottomWidth: border.hairline, borderColor: t.rule }}>
                <Texto variant="destaque" style={{ fontSize: size.s16 }}>{w.label}</Texto>
                <Text style={{ fontFamily: font.mono, fontSize: size.s14, color: t.inkMuted }}>
                  {`${formatUnit(w.guess, unit)} → ${formatUnit(w.real, unit)}  (${signedPercent(w.signedRel)})`}
                </Text>
              </View>
            ))}
          </View>
        ) : null}
      </ScrollView>

      {/* Uma ação principal; as outras duas lado a lado, menores. */}
      <View style={{ paddingHorizontal: screenMargin, paddingTop: space.s3, paddingBottom: space.s4, gap: space.s2, borderTopWidth: border.hairline, borderColor: t.rule }}>
        <Botao rotulo={nextLevel ? 'Próximo nível' : 'Jogar de novo'} placa={placa} onPress={nextLevel ? onNextLevel : onAgain} />
        <View style={{ flexDirection: 'row', gap: space.s2 }}>
          {nextLevel ? <View style={{ flex: 1 }}><Botao rotulo="De novo" variante="contorno" onPress={onAgain} /></View> : null}
          <View style={{ flex: 1 }}><Botao rotulo="Caderno" variante="contorno" onPress={onExit} /></View>
        </View>
      </View>
    </View>
  );
}
