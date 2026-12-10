import { useState } from 'react';
import { router, useLocalSearchParams } from 'expo-router';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { border, font, maxColumn, radius, screenMargin, size, space, ThemeProvider, touch, useTheme } from '@/theme';
import { Texto } from '@/components/Texto';
import { Voltar } from '@/components/Voltar';
import { Botao } from '@/components/Botao';
import { pictograms } from '@/pictograms';
import { gameById } from '@/games/registry';
import { gameStats } from '@/engine/stats';
import { UNLOCK_MEAN_ERROR } from '@/engine/scoring';
import { useGameProgress } from '@/engine/store';
import { formatNumber, formatPercent } from '@/units/format';
import type { AnswerSpec, GameMeta } from '@/games/types';

/** Como se responde em cada nível, em duas palavras. */
const modo = (a: AnswerSpec) =>
  a.kind === 'choices' ? (a.spread === 'wide' ? '4 alternativas' : 'Alternativas próximas') : a.kind === 'instrument' ? 'Régua' : 'Teclado';

/** Célula da tabela de números do jogador. */
function Numero({ rotulo, valor, first }: { rotulo: string; valor: string; first?: boolean }) {
  const t = useTheme();
  return (
    <View style={{ flex: 1, gap: space.s1, paddingLeft: first ? 0 : space.s3, borderLeftWidth: first ? 0 : border.hairline, borderColor: t.rule }}>
      <Texto variant="rotulo" muted>{rotulo}</Texto>
      <Text style={{ fontFamily: font.mono, fontSize: size.s20, color: t.ink, fontVariant: ['tabular-nums'] }}>{valor}</Text>
    </View>
  );
}

function Ficha({ game }: { game: GameMeta }) {
  const t = useTheme();
  const p = useGameProgress(game.id);
  const s = gameStats(p);
  const [cat, setCat] = useState(game.categories?.[0]?.id);
  const Icon = pictograms[game.id];
  const play = (n: number) => router.push({ pathname: '/jogo/[id]/sessao', params: { id: game.id, level: String(n), ...(cat ? { cat } : {}) } });

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: t.paper }}>
      <View style={{ flex: 1, width: '100%', maxWidth: maxColumn, alignSelf: 'center' }}>
        <ScrollView contentContainerStyle={{ paddingHorizontal: screenMargin, paddingBottom: space.s8 }}>
          <Voltar />

          {/* Cabeçalho: carimbo de cor do jogo, nome e o que ele pede. */}
          <View style={{ marginTop: space.s4, gap: space.s3 }}>
            <View style={{ width: 40, height: 40, backgroundColor: t.accent, alignItems: 'center', justifyContent: 'center', borderRadius: radius.sm }}>
              <Icon size={24} color={t.onAccent} />
            </View>
            <Texto variant="display" accessibilityRole="header">{game.nome}</Texto>
            <Texto variant="corpo" muted>{game.descricao}</Texto>
          </View>

          {/* Números do jogador: só existem depois da primeira sessão. */}
          {s.sessions > 0 ? (
            <View style={{ flexDirection: 'row', marginTop: space.s6, paddingVertical: space.s3, borderTopWidth: border.hairline, borderBottomWidth: border.hairline, borderColor: t.rule }}>
              <Numero first rotulo="Sessões" valor={formatNumber(s.sessions, 0)} />
              <Numero rotulo="Melhor" valor={formatNumber(s.best, 0)} />
              <Numero rotulo="Erro médio" valor={s.recentMeanError != null ? formatPercent(s.recentMeanError) : '–'} />
            </View>
          ) : null}

          {game.categories ? (
            <View style={{ marginTop: space.s6, gap: space.s2 }}>
              <Texto variant="rotulo" muted>Categoria</Texto>
              <View accessibilityRole="radiogroup" style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.s2 }}>
                {game.categories.map((c) => {
                  const ativo = c.id === cat;
                  return (
                    <Pressable key={c.id} accessibilityRole="radio" accessibilityState={{ selected: ativo }} accessibilityLabel={c.nome} onPress={() => setCat(c.id)}
                      style={{ minHeight: touch.min, paddingHorizontal: space.s4, justifyContent: 'center', borderRadius: radius.sm, borderWidth: border.ink, borderColor: ativo ? t.ink : t.rule, backgroundColor: ativo ? t.ink : 'transparent' }}>
                      <Text style={{ fontFamily: font.sansBold, fontSize: size.s14, color: ativo ? t.paper : t.ink }}>{c.nome}</Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          ) : null}

          {/* Níveis: tabela. Concluído = barra no acento + melhor; atual = barra ink; bloqueado = apagado. */}
          <View style={{ marginTop: space.s8 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', paddingBottom: space.s2, borderBottomWidth: border.ink, borderColor: t.ink }}>
              <Texto variant="rotulo" muted>Níveis</Texto>
              <Texto variant="rotulo" muted>{`Libera com erro ≤ ${formatPercent(UNLOCK_MEAN_ERROR)}`}</Texto>
            </View>
            {game.levels.map((l) => {
              const open = l.n <= p.unlocked;
              const done = l.n < p.unlocked;
              const current = l.n === p.unlocked;
              const best = p.best[l.n];
              const status = !open ? 'Bloqueado' : best != null ? `${formatNumber(best, 0)} pts` : 'A jogar';
              return (
                <Pressable key={l.n} disabled={!open} accessibilityRole="button" accessibilityState={{ disabled: !open }}
                  accessibilityLabel={`Nível ${l.n}, ${l.nome}, ${modo(l.answer)}. ${done ? 'Concluído. ' : ''}${status}`}
                  onPress={() => play(l.n)}
                  style={({ pressed }) => ({ minHeight: touch.min + space.s4, flexDirection: 'row', alignItems: 'center', gap: space.s3, borderBottomWidth: border.hairline, borderColor: t.rule, backgroundColor: pressed ? t.paperRaised : 'transparent' })}>
                  <View style={{ width: 4, alignSelf: 'stretch', marginVertical: space.s3, backgroundColor: done ? t.accentLine : current ? t.ink : 'transparent' }} />
                  <Text style={{ width: 28, fontFamily: font.mono, fontSize: size.s14, color: open ? t.ink : t.inkMuted }}>{`N${l.n}`}</Text>
                  <View style={{ flex: 1, paddingVertical: space.s2 }}>
                    <Texto variant="pergunta" muted={!open} style={{ fontSize: size.s16, lineHeight: Math.round(size.s16 * 1.3) }}>{l.nome}</Texto>
                    <Text style={{ fontFamily: font.mono, fontSize: size.s12, color: t.inkMuted }}>{modo(l.answer)}</Text>
                  </View>
                  <Text style={{ fontFamily: font.mono, fontSize: size.s14, color: best != null ? t.ink : t.inkMuted, fontVariant: ['tabular-nums'] }}>{status}</Text>
                </Pressable>
              );
            })}
          </View>
        </ScrollView>

        {/* Ação principal no alcance do polegar: o nível atual. */}
        <View style={{ paddingHorizontal: screenMargin, paddingTop: space.s3, paddingBottom: space.s4, borderTopWidth: border.hairline, borderColor: t.rule, backgroundColor: t.paper }}>
          <Botao rotulo={`Jogar N${p.unlocked}`} placa={game.alternativaPlaca} onPress={() => play(p.unlocked)} />
        </View>
      </View>
    </SafeAreaView>
  );
}

export default function Jogo() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const game = gameById(String(id));
  if (!game) return null;
  return <ThemeProvider accent={game.id}><Ficha game={game} /></ThemeProvider>;
}
