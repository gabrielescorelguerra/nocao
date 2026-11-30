import { ScrollView, Text, View } from 'react-native';
import { border, font, screenMargin, size, space, useTheme } from '@/theme';
import { Botao } from './Botao';
import { Marco } from './Marco';
import { Quantidade } from './Quantidade';
import { Texto } from './Texto';
import { progressionText, signedPercent, type SessionResult } from '@/engine/result';
import { formatNumber, formatPercent, formatUnit, type Unit } from '@/units/format';

type Worst = { label: string; guess: number; real: number; signedRel: number };

/** Fim de sessão: marco com o total, erro médio, viés e os 3 piores, que voltam antes nas próximas sessões. */
export function Resultado({ result, worst, insight, unit, placa, nextLevel, onNextLevel, onAgain, onExit }: {
  result: SessionResult; worst: Worst[]; insight?: string; unit: Unit; placa?: boolean;
  nextLevel?: number; onNextLevel: () => void; onAgain: () => void; onExit: () => void;
}) {
  const t = useTheme();
  const prog = progressionText(result.progression);
  const row = { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', paddingVertical: space.s2, borderBottomWidth: border.hairline, borderColor: t.rule } as const;
  const mono = { fontFamily: font.mono, fontSize: size.s16, color: t.ink, fontVariant: ['tabular-nums' as const] };
  return (
    <View style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={{ padding: screenMargin, gap: space.s6 }}>
        <Marco rotulo="Total da sessão">
          <Quantidade value={result.total} unit="pts" step="s40" decimals={0} />
          <Text style={{ fontFamily: font.mono, fontSize: size.s14, color: t.inkMuted }}>{`de ${formatNumber(result.max, 0)} pts`}</Text>
        </Marco>

        <View>
          <View style={row}>
            <Texto variant="corpo" muted>Erro médio</Texto>
            <Text style={mono}>{formatPercent(result.summary.meanError)}</Text>
          </View>
          <View style={row}>
            <Texto variant="corpo" muted>Na mosca</Texto>
            <Text style={mono}>{`${result.mosca} / ${result.rounds}`}</Text>
          </View>
        </View>

        <View style={{ gap: space.s1 }}>
          <Texto variant="destaque" style={{ fontSize: size.s16 }}>{result.bias}</Texto>
          {insight ? <Texto variant="corpo" muted>{insight}</Texto> : null}
          {prog ? <Texto variant="destaque" style={{ fontSize: size.s16, marginTop: space.s2 }}>{prog}</Texto> : null}
        </View>

        {worst.length ? (
          <View>
            <Texto variant="rotulo" muted>Mais errados</Texto>
            {worst.map((w) => (
              <View key={w.label} style={{ paddingVertical: space.s3, gap: space.s1, borderBottomWidth: border.hairline, borderColor: t.rule }}>
                <Texto variant="destaque" style={{ fontSize: size.s16 }}>{w.label}</Texto>
                <Text style={{ fontFamily: font.mono, fontSize: size.s14, color: t.inkMuted }}>
                  {`${formatUnit(w.guess, unit)} → ${formatUnit(w.real, unit)}  (${signedPercent(w.signedRel)})`}
                </Text>
              </View>
            ))}
            <Texto variant="corpo" muted style={{ fontSize: size.s14, marginTop: space.s2 }}>Voltam antes nas próximas sessões.</Texto>
          </View>
        ) : null}
      </ScrollView>

      <View style={{ paddingHorizontal: screenMargin, paddingBottom: space.s4, gap: space.s2 }}>
        {nextLevel ? <Botao rotulo="Próximo nível" placa={placa} onPress={onNextLevel} /> : null}
        <Botao rotulo="Jogar de novo" placa={placa && !nextLevel} variante={nextLevel ? 'contorno' : 'cheio'} onPress={onAgain} />
        <Botao rotulo="Caderno" variante="contorno" onPress={onExit} />
      </View>
    </View>
  );
}
