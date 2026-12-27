import { useState } from 'react';
import { router, useLocalSearchParams } from 'expo-router';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { border, font, maxColumn, radius, screenMargin, size, space, ThemeProvider, touch, useColumnWidth, useTheme } from '@/theme';
import { Botao } from '@/components/Botao';
import { Curvas } from '@/components/Curvas';
import { MapaNuvem } from '@/components/MapaDeErro';
import { Segmentos } from '@/components/Segmentos';
import { Texto } from '@/components/Texto';
import { Voltar } from '@/components/Voltar';
import { resumo } from '@/engine/diario';
import { nocao, tendenciaTexto } from '@/engine/feedback';
import { posicaoSessao } from '@/engine/mapa';
import { UNLOCK_MEAN_ERROR } from '@/engine/scoring';
import { gameStats } from '@/engine/stats';
import { useDiario, useGameProgress } from '@/engine/store';
import { games, gameById } from '@/games/registry';
import type { AnswerSpec, GameMeta } from '@/games/types';
import { pictograms } from '@/pictograms';
import { formatNumber, formatPercent } from '@/units/format';

/** Como se responde em cada nível, em duas palavras. */
const modo = (a: AnswerSpec) =>
  a.kind === 'choices' ? (a.spread === 'wide' ? '4 alternativas' : 'Alternativas próximas') : a.kind === 'instrument' ? 'Escala de arrastar' : 'Escala ou teclado';

function Numero({ rotulo, valor }: { rotulo: string; valor: string }) {
  const t = useTheme();
  return (
    <View accessible>
      <Texto variant="corpo" muted style={{ fontSize: size.s14 }}>{rotulo}</Texto>
      <Text style={{ fontFamily: font.monoBold, fontSize: size.s20, color: t.ink, fontVariant: ['tabular-nums'] }}>{valor}</Text>
    </View>
  );
}

function Ficha({ game }: { game: GameMeta }) {
  const t = useTheme();
  const w = useColumnWidth();
  const p = useGameProgress(game.id);
  const s = gameStats(p);
  const registros = useDiario().registros(game.id);
  const r = resumo(registros);
  const [cat, setCat] = useState(game.categories?.[0]?.id ?? '');
  const Icon = pictograms[game.id];
  const n = games.findIndex((g) => g.id === game.id) + 1;
  const play = (l: number) => router.push({ pathname: '/jogo/[id]/sessao', params: { id: game.id, level: String(l), ...(cat ? { cat } : {}) } });
  const tend = r ? tendenciaTexto(r.vies) : undefined;
  const cume = { x: w - 86, y: 96 };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: t.paper }}>
      <View style={{ flex: 1, width: '100%', maxWidth: maxColumn, alignSelf: 'center' }}>
        <ScrollView contentContainerStyle={{ paddingBottom: space.s6 }}>
          {/* As curvas do jogo, na cor dele, com o pictograma no cume. */}
          <Curvas inclina width={w} height={270} cx={cume.x} cy={cume.y} raios={[166, 122, 80, 42]} cor={t.accentLine} forca={0.9} />
          <View pointerEvents="none" style={{ position: 'absolute', left: cume.x - 14, top: cume.y - 14 }}><Icon size={28} color={t.accentLine} /></View>

          <View style={{ paddingHorizontal: screenMargin, paddingTop: space.s2, gap: space.s6 }}>
            <View style={{ gap: space.s4 }}>
              <Voltar />
              <View style={{ gap: space.s2 }}>
                <Text style={{ fontFamily: font.monoBold, fontSize: size.s14, color: t.accentLine }}>{String(n).padStart(2, '0')}</Text>
                <Texto variant="display" accessibilityRole="header">{game.nome}</Texto>
                <Texto variant="corpo" muted style={{ maxWidth: w * 0.72 }}>{game.descricao}</Texto>
              </View>
              {r ? (
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', columnGap: space.s6, rowGap: space.s2 }}>
                  <Numero rotulo="Erro médio" valor={nocao(r.erro)} />
                  <Numero rotulo="Rodadas" valor={formatNumber(registros.reduce((a, x) => a + x.n, 0), 0)} />
                  <Numero rotulo="Melhor" valor={s.sessions ? formatNumber(s.best, 0) : '–'} />
                </View>
              ) : null}
            </View>

            {tend ? (
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.s4 }}>
                <MapaNuvem mini width={88} height={88} vies={r!.vies} rotulo={`${tend.titulo} ${tend.detalhe}`}
                  pontos={registros.slice(-12).map((x) => ({ ...posicaoSessao(x.erro, x.vies, String(x.at)), cor: t.accentLine }))} />
                <View style={{ flex: 1, gap: space.s1 }}>
                  <Texto variant="destaque" style={{ fontSize: size.s16 }}>{tend.titulo}</Texto>
                  <Texto variant="corpo" muted style={{ fontSize: size.s14, lineHeight: Math.round(size.s14 * 1.45) }}>{tend.detalhe}</Texto>
                </View>
              </View>
            ) : null}

            {game.categories ? (
              <View style={{ gap: space.s2 }}>
                <Texto variant="rotulo" muted>Categoria</Texto>
                <Segmentos rotulo="Categoria" opcoes={game.categories} valor={cat} onChange={setCat} />
              </View>
            ) : null}

            {/* Níveis: concluído = barra na cor do jogo; atual = barra acesa; bloqueado = apagado. */}
            <View>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: space.s3, paddingBottom: space.s1 }}>
                <Texto variant="rotulo" muted>Níveis</Texto>
                <Texto variant="rotulo" muted>{`Libera com ±${formatPercent(UNLOCK_MEAN_ERROR)}`}</Texto>
              </View>
              {game.levels.map((l, i) => {
                const open = l.n <= p.unlocked, atual = l.n === p.unlocked;
                const erros = p.history.filter((h) => h.level === l.n).map((h) => h.meanError);
                const status = !open ? 'bloqueado' : erros.length ? nocao(Math.min(...erros)) : 'a jogar';
                return (
                  <Pressable key={l.n} disabled={!open} accessibilityRole="button" accessibilityState={{ disabled: !open }}
                    accessibilityLabel={`Nível ${l.n}, ${l.nome}, ${modo(l.answer)}. ${erros.length ? `Melhor erro médio ${status}` : status}`}
                    onPress={() => play(l.n)}
                    style={({ pressed }) => ({ minHeight: touch.key + space.s1, flexDirection: 'row', alignItems: 'center', gap: space.s3, borderBottomWidth: i === game.levels.length - 1 ? 0 : border.hairline, borderColor: t.rule, opacity: pressed ? 0.6 : 1 })}>
                    <View style={{ width: 4, height: 32, borderRadius: radius.none, backgroundColor: atual ? t.summit : open ? t.accentLine : t.rule }} />
                    <Text style={{ width: space.s6, fontFamily: font.mono, fontSize: size.s14, color: open ? t.ink : t.inkMuted }}>{`N${l.n}`}</Text>
                    <View style={{ flex: 1 }}>
                      <Texto variant="destaque" muted={!open} style={{ fontSize: size.s16 }}>{l.nome}</Texto>
                      <Texto variant="corpo" muted style={{ fontSize: size.s14, lineHeight: Math.round(size.s14 * 1.35) }}>{modo(l.answer)}</Texto>
                    </View>
                    <Text style={{ fontFamily: font.mono, fontSize: size.s14, color: atual ? t.summit : t.inkMuted, fontVariant: ['tabular-nums'] }}>{status}</Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        </ScrollView>

        {/* Ação principal no alcance do polegar: o nível atual. */}
        <View style={{ paddingHorizontal: screenMargin, paddingTop: space.s3, paddingBottom: space.s4, borderTopWidth: border.hairline, borderColor: t.rule }}>
          <Botao rotulo={`Jogar N${p.unlocked}`} onPress={() => play(p.unlocked)} />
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
