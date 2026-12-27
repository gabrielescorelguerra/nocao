import { Link, router } from 'expo-router';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { Circle } from 'react-native-svg';
import { SafeAreaView } from 'react-native-safe-area-context';
import { accents, border, font, maxColumn, radius, screenMargin, size, space, ThemeProvider, touch, useColumnWidth, useCompact, useTheme } from '@/theme';
import { Avatar } from '@/components/Avatar';
import { Botao } from '@/components/Botao';
import { Curvas } from '@/components/Curvas';
import { Texto } from '@/components/Texto';
import { useHoje } from '@/hooks/useHoje';
import { resumo, sequencia } from '@/engine/diario';
import { nocao } from '@/engine/feedback';
import { useDiario, useGameProgress, useProfile } from '@/engine/store';
import { games } from '@/games/registry';
import type { GameMeta } from '@/games/types';
import { diaCurto } from '@/units/datas';

/** Linha do índice: número na cor do jogo, nome, nível e a noção em ±%. A linha inteira é o alvo de toque. */
function Entrada({ game, n, ultima }: { game: GameMeta; n: number; ultima: boolean }) {
  const t = useTheme();
  const compact = useCompact();
  const p = useGameProgress(game.id);
  const r = resumo(useDiario().registros(game.id));
  const nivel = `Nível ${p.unlocked} · ${game.levels[p.unlocked - 1].nome}`;
  return (
    <Pressable accessibilityRole="button" onPress={() => router.push({ pathname: '/jogo/[id]', params: { id: game.id } })}
      accessibilityLabel={`${game.nome}. ${nivel}. ${r ? `Erro médio ${nocao(r.erro)}` : 'Ainda não jogado'}`}
      style={({ pressed }) => ({
        minHeight: compact ? touch.key : touch.key + space.s2, flexDirection: 'row', alignItems: 'center', gap: space.s3,
        borderBottomWidth: ultima ? 0 : border.hairline, borderColor: t.rule, opacity: pressed ? 0.6 : 1,
      })}>
      <Text style={{ width: space.s6, fontFamily: font.monoBold, fontSize: size.s14, color: accents[game.id][t.scheme] }}>{String(n).padStart(2, '0')}</Text>
      <View style={{ flex: 1 }}>
        <Texto variant="pergunta">{game.nome}</Texto>
        {compact ? null : <Texto variant="corpo" muted numberOfLines={1} style={{ fontSize: size.s14, lineHeight: Math.round(size.s14 * 1.35) }}>{nivel}</Texto>}
      </View>
      <Text style={{ fontFamily: font.mono, fontSize: size.s14, color: r ? t.ink : t.inkMuted, fontVariant: ['tabular-nums'] }}>{r ? nocao(r.erro) : 'novo'}</Text>
    </Pressable>
  );
}

function Home() {
  const t = useTheme();
  const compact = useCompact();
  const w = useColumnWidth();
  const profile = useProfile();
  const diario = useDiario();
  const hoje = useHoje();
  const seq = sequencia(diario.dias(), hoje);
  const geral = resumo(diario.registros());
  const topo = compact ? 250 : 330;
  const cume = { x: w * 0.76, y: topo * 0.36 };
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: t.paper }}>
      <ScrollView contentContainerStyle={{ width: '100%', maxWidth: maxColumn, alignSelf: 'center', paddingBottom: space.s8 }}>
        <Curvas inclina width={w} height={topo} cx={cume.x} cy={cume.y} raios={(compact ? [150, 114, 82, 53, 28] : [190, 145, 105, 68, 36])}>
          <Circle cx={cume.x} cy={cume.y} r={5} fill={t.summit} />
        </Curvas>
        <View style={{ paddingHorizontal: screenMargin, paddingTop: compact ? space.s2 : space.s4 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <Texto variant="rotulo" muted>{`${diaCurto(hoje)}${seq > 0 ? ` · dia ${seq}` : ''}`}</Texto>
            <Pressable accessibilityRole="button" accessibilityLabel="Perfil e tema" onPress={() => router.push('/perfil')}
              style={({ pressed }) => ({ borderRadius: radius.sm, opacity: pressed ? 0.7 : 1 })}>
              <Avatar id={profile.avatar} size={touch.min} />
            </Pressable>
          </View>
          <Texto variant="marca" accessibilityRole="header" style={{ marginTop: compact ? space.s4 : space.s12 }}>Noção</Texto>
          <Texto variant="corpo" muted style={{ marginTop: compact ? space.s3 : space.s4 }}>
            {geral ? <>{'Sua média: '}<Text style={{ fontFamily: font.monoBold, color: t.summit }}>{nocao(geral.erro)}</Text>{' do real'}</> : 'Quanto você erra ao estimar? Descubra em 10 rodadas.'}
          </Texto>
          <View style={{ marginTop: compact ? space.s4 : space.s6 }}>
            <Botao rotulo="Treino do dia" detalhe="10 rodadas" onPress={() => router.push('/treino')} />
          </View>
          <View style={{ marginTop: compact ? space.s2 : space.s4 }}>
            {games.map((g, i) => <Entrada key={g.id} game={g} n={i + 1} ultima={i === games.length - 1} />)}
          </View>
          <View style={{ flexDirection: 'row', gap: space.s2, marginTop: space.s3 }}>
            <View style={{ flex: 1 }}><Botao rotulo="Progresso" variante="tonal" onPress={() => router.push('/progresso')} /></View>
            <View style={{ flex: 1 }}><Botao rotulo="Âncoras" variante="tonal" onPress={() => router.push('/ancoras')} /></View>
          </View>
          {__DEV__ ? <Link href="/_style" style={{ marginTop: space.s8 }}><Texto variant="corpo" muted>Style tile</Texto></Link> : null}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

// O índice não usa acento de jogo: cada linha traz o seu no número.
export default function Index() {
  return <ThemeProvider accent="distancias"><Home /></ThemeProvider>;
}
