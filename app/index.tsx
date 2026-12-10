import { Link, router } from 'expo-router';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { accents, border, font, maxColumn, screenMargin, size, space, ThemeProvider, touch, useCompact, useTheme } from '@/theme';
import { Texto } from '@/components/Texto';
import { Avatar } from '@/components/Avatar';
import { Medidor } from '@/components/Medidor';
import { games } from '@/games/registry';
import { soon } from '@/games/soon';
import { gameStats, overallStats } from '@/engine/stats';
import { UNLOCK_MEAN_ERROR } from '@/engine/scoring';
import { progressStore, useGameProgress, useProfile, useProgressVersion } from '@/engine/store';
import { formatNumber, formatPercent } from '@/units/format';
import type { GameMeta } from '@/games/types';

const pad = (n: number) => String(n).padStart(2, '0');

/**
 * Entrada do índice. Sem card e sem ícone: número em acento, nome em corpo grande, o que o jogo pede e,
 * na linha de base, o medidor de níveis e o melhor resultado. A linha inteira é o alvo de toque.
 */
function Entrada({ game, n }: { game: GameMeta; n: number }) {
  const t = useTheme();
  const p = useGameProgress(game.id);
  const { best, sessions } = gameStats(p);
  const accent = accents[game.id][t.scheme];
  const mono = { fontFamily: font.mono, fontSize: size.s14, fontVariant: ['tabular-nums' as const] };
  return (
    <Pressable accessibilityRole="button" onPress={() => router.push({ pathname: '/jogo/[id]', params: { id: game.id } })}
        accessibilityLabel={`${game.nome}. ${game.descricao} Nível ${p.unlocked} de ${game.levels.length}${sessions ? `, melhor sessão ${best} pontos` : ', ainda não jogado'}`}
        style={({ pressed }) => ({ flexDirection: 'row', gap: space.s3, paddingVertical: space.s4, borderBottomWidth: border.hairline, borderColor: t.rule, backgroundColor: pressed ? t.paperRaised : 'transparent' })}>
        <Text style={[mono, { color: accent, width: 28, lineHeight: Math.round(size.s28 * 1.12), fontFamily: font.mono }]}>{pad(n)}</Text>
        <View style={{ flex: 1, gap: space.s1 }}>
          <View style={{ flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', gap: space.s3 }}>
            <Texto variant="titulo" style={{ flexShrink: 1 }}>{game.nome}</Texto>
            <Text style={[mono, { color: sessions ? t.ink : t.inkMuted }]}>{sessions ? `Melhor ${formatNumber(best, 0)}` : 'Novo'}</Text>
          </View>
          <Texto variant="corpo" muted style={{ fontSize: size.s14, lineHeight: Math.round(size.s14 * 1.4) }}>{game.descricao}</Texto>
          <View style={{ flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', columnGap: space.s3, rowGap: space.s1, marginTop: space.s2 }}>
            <Medidor total={game.levels.length} unlocked={p.unlocked} color={accent} />
            <Text style={[mono, { color: t.inkMuted, fontSize: size.s12 }]}>{`Nível ${p.unlocked} de ${game.levels.length}`}</Text>
          </View>
        </View>
    </Pressable>
  );
}

/** Uma linha de leitura sob o título: onde o jogador está, ou como o caderno funciona. */
function Linha() {
  const t = useTheme();
  useProgressVersion();
  const store = progressStore();
  const all = overallStats(games.map((g) => store.get(g.id)));
  const text = all.sessions === 0
    ? `${games.length} jogos de estimativa, 5 níveis cada. O próximo nível libera com erro médio de até ${formatPercent(UNLOCK_MEAN_ERROR)}.`
    : `${all.sessions} ${all.sessions === 1 ? 'sessão' : 'sessões'} em ${all.played} de ${games.length} jogos.`;
  return <Texto variant="corpo" style={{ color: t.inkMuted }}>{text}</Texto>;
}

function Home() {
  const t = useTheme();
  const compact = useCompact();
  const profile = useProfile();
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: t.paper }}>
      <ScrollView contentContainerStyle={{ width: '100%', maxWidth: maxColumn, alignSelf: 'center', paddingHorizontal: screenMargin, paddingTop: compact ? space.s4 : space.s8, paddingBottom: space.s12 }}>
        <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: space.s4 }}>
          <View style={{ flex: 1, gap: space.s1 }}>
            <Texto variant="rotulo" muted>{profile.name ? `Caderno de ${profile.name}` : 'Caderno de estimativas'}</Texto>
            <Texto variant="display" accessibilityRole="header">Noção</Texto>
          </View>
          <Pressable accessibilityRole="button" accessibilityLabel="Perfil e tema" hitSlop={4} onPress={() => router.push('/perfil')}
              style={({ pressed }) => ({ width: touch.min, height: touch.min, alignItems: 'center', justifyContent: 'center', opacity: pressed ? 0.7 : 1 })}>
              <Avatar id={profile.avatar} size={40} />
          </Pressable>
        </View>
        <View style={{ marginTop: space.s3, marginBottom: space.s6 }}><Linha /></View>

        <View style={{ borderTopWidth: border.ink, borderColor: t.ink }}>
          {games.map((g, i) => <Entrada key={g.id} game={g} n={i + 1} />)}
        </View>

        {soon.length > 0 ? (
          <View style={{ marginTop: space.s8 }}>
            <Texto variant="rotulo" muted style={{ marginBottom: space.s2 }}>Em preparação</Texto>
            {soon.map((g) => (
              <View key={g.id} style={{ paddingVertical: space.s3, borderTopWidth: border.hairline, borderColor: t.rule }}>
                <Texto variant="destaque" muted>{g.nome}</Texto>
              </View>
            ))}
          </View>
        ) : null}
        {__DEV__ ? <Link href="/_style" style={{ marginTop: space.s8 }}><Texto variant="corpo" muted>Style tile</Texto></Link> : null}
      </ScrollView>
    </SafeAreaView>
  );
}

// O índice não usa acento de ficha: cada entrada traz o seu no número e no medidor.
export default function Index() {
  return <ThemeProvider accent="distancias"><Home /></ThemeProvider>;
}
