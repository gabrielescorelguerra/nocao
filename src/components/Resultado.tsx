import { ScrollView, Text, useWindowDimensions, View } from 'react-native';
import { accents, border, font, screenMargin, size, space, useColumnWidth, useCompact, useTheme } from '@/theme';
import { gameById } from '@/games/registry';
import { desvio, nocao, tendenciaTexto } from '@/engine/feedback';
import { valorCurto } from '@/engine/entrada';
import { posicao } from '@/engine/mapa';
import { meanBias } from '@/engine/scoring';
import type { Answer } from '@/engine/session';
import type { Item } from '@/engine/treino';
import { formatNumber } from '@/units/format';
import { Botao } from './Botao';
import { MapaNuvem } from './MapaDeErro';
import { PontoJogo } from './PontoJogo';
import { Texto } from './Texto';

export type Acao = { rotulo: string; onPress: () => void };

/**
 * Fim de sessão, em ordem de importância: a noção (±%), a nuvem de palpites com a seta da tendência,
 * o que isso quer dizer, a progressão e as rodadas que voltam. A primeira ação é a principal.
 */
export function Resultado({ kicker, itens, answers, antes, progressao, insight, piores, acoes }: {
  kicker: string; itens: readonly Item[]; answers: readonly Answer[]; /** Revisão: erro médio das mesmas rodadas antes. */ antes?: number;
  progressao?: string; insight?: string; piores: readonly string[]; acoes: readonly Acao[];
}) {
  const t = useTheme();
  const compact = useCompact();
  const w = useColumnWidth();
  const { height } = useWindowDimensions();
  const porKey = new Map(itens.map((i) => [i.key, i]));
  const n = Math.max(1, answers.length);
  const erro = answers.reduce((s, a) => s + a.relError, 0) / n;
  const vies = meanBias(answers.map((a) => a.signedLog));
  const total = answers.reduce((s, a) => s + a.score, 0);
  const tend = tendenciaTexto(vies);
  const cor = (jogo: string) => accents[jogo as keyof typeof accents][t.scheme];
  const misto = new Set(itens.map((i) => i.jogo)).size > 1;
  const pontos = answers.map((a) => ({ ...posicao(a.guess, a.real, a.roundId), cor: cor(porKey.get(a.roundId)!.jogo) }));
  const altura = Math.round(Math.min(340, Math.max(220, height * (compact ? 0.36 : 0.37))));
  const [primeira, ...outras] = acoes;
  return (
    <View style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={{ paddingTop: compact ? space.s4 : space.s6, paddingBottom: space.s6 }}>
        <View style={{ paddingHorizontal: screenMargin, gap: space.s1 }}>
          <Texto variant="rotulo" muted>{kicker}</Texto>
          <View style={{ flexDirection: 'row', alignItems: 'baseline', flexWrap: 'wrap', columnGap: space.s3 }}>
            <Texto variant="marca" accessibilityRole="header" style={{ fontSize: size.s52, lineHeight: Math.round(size.s52 * 1.1) }}>{nocao(erro)}</Texto>
            <Texto variant="corpo" muted>{antes != null ? `antes, ${nocao(antes)}` : 'erro médio'}</Texto>
          </View>
        </View>
        <View style={{ marginVertical: space.s3 }}>
          <MapaNuvem width={w} height={altura} pontos={pontos} vies={vies} margem={screenMargin} rotulo={`Seus ${answers.length} palpites no mapa. ${tend.titulo} ${tend.detalhe}`} />
        </View>
        <View style={{ paddingHorizontal: screenMargin, gap: space.s6 }}>
          <View style={{ gap: space.s1 }}>
            {progressao ? <Texto variant="pergunta" style={{ color: t.summit }}>{progressao}</Texto> : null}
            <Texto variant="corpo">{tend.titulo}<Text style={{ color: t.inkMuted }}>{` ${tend.detalhe}${insight ? ` ${insight}` : ''}`}</Text></Texto>
            <Text style={{ fontFamily: font.mono, fontSize: size.s14, color: t.inkMuted }}>{`${formatNumber(total, 0)} de ${formatNumber(answers.length * 100, 0)} pontos`}</Text>
          </View>
          {piores.length ? (
            <View>
              <Texto variant="rotulo" muted style={{ paddingBottom: space.s2 }}>Mais longe do cume</Texto>
              {piores.map((key) => {
                const it = porKey.get(key)!, a = answers.find((x) => x.roundId === key)!, g = gameById(it.jogo)!;
                return (
                  <View key={key} accessible style={{ flexDirection: 'row', gap: space.s3, paddingVertical: space.s3, borderTopWidth: border.hairline, borderColor: t.rule }}>
                    {misto ? <View style={{ marginTop: space.s2 }}><PontoJogo jogo={it.jogo} /></View> : null}
                    <View style={{ flex: 1, gap: space.s1 }}>
                      <Texto variant="destaque" style={{ fontSize: size.s16 }}>{g.roundLabel(it.round)}</Texto>
                      <Text style={{ fontFamily: font.mono, fontSize: size.s14, lineHeight: Math.round(size.s14 * 1.5), color: t.inkMuted }}>
                        {`${valorCurto(a.guess, g.unit)} → `}<Text style={{ color: t.ink }}>{valorCurto(a.real, g.unit)}</Text>{`\n${desvio(a.guess, a.real)}`}
                      </Text>
                    </View>
                  </View>
                );
              })}
            </View>
          ) : null}
        </View>
      </ScrollView>
      <View style={{ paddingHorizontal: screenMargin, paddingTop: space.s3, paddingBottom: space.s4, gap: space.s2, borderTopWidth: border.hairline, borderColor: t.rule }}>
        <Botao rotulo={primeira.rotulo} onPress={primeira.onPress} />
        {outras.length ? (
          <View style={{ flexDirection: 'row', gap: space.s2 }}>
            {outras.map((a) => <View key={a.rotulo} style={{ flex: 1 }}><Botao rotulo={a.rotulo} variante="tonal" onPress={a.onPress} /></View>)}
          </View>
        ) : null}
      </View>
    </View>
  );
}
