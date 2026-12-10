import { Link } from 'expo-router';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { border, font, maxColumn, radius, screenMargin, size, space, ThemeProvider, touch, useCompact, useTheme } from '@/theme';
import { Texto } from '@/components/Texto';
import { Quantidade } from '@/components/Quantidade';
import { games } from '@/games/registry';
import { Avatar } from '@/components/Avatar';
import { pictograms, Seta } from '@/pictograms';
import { soon } from '@/games/soon';
import { gameStats, overallStats } from '@/engine/stats';
import { progressStore, useGameProgress, useProfile, useProgressVersion } from '@/engine/store';
import type { GameMeta } from '@/games/types';

/** Uma linha do índice: pictograma, nome, o que o jogo é e, abaixo, onde o jogador está. Sem card, só filete. */
function Linha({ game }: { game: GameMeta }) {
  const t = useTheme();
  const p = useGameProgress(game.id);
  const Icon = pictograms[game.id];
  const { best, sessions } = gameStats(p);
  const mono = { fontFamily: font.mono, fontSize: size.s14, fontVariant: ['tabular-nums' as const] };
  return (
    <Link href={{ pathname: '/jogo/[id]', params: { id: game.id } }} asChild>
      <Pressable accessibilityRole="button" accessibilityLabel={`${game.nome}, nível ${p.unlocked} de ${game.levels.length}${best > 0 ? `, melhor sessão ${best} pontos` : ', ainda não jogado'}`}
        style={{ minHeight: touch.min + space.s8, flexDirection: 'row', alignItems: 'center', gap: space.s4, borderBottomWidth: border.hairline, borderColor: t.rule }}>
        <Icon size={24} color={t.ink} />
        <View style={{ flex: 1, paddingVertical: space.s3, gap: space.s1 }}>
          <Texto variant="pergunta">{game.nome}</Texto>
          <Texto variant="corpo" muted style={{ fontSize: size.s14 }}>{game.descricao}</Texto>
          {/* Cada dado com o seu rótulo: nada de "N2 / 5" solto. */}
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', columnGap: space.s4, marginTop: space.s1 }}>
            <Text style={[mono, { color: t.ink }]}>{`Nível ${p.unlocked} de ${game.levels.length}`}</Text>
            {sessions > 0
              ? <Text style={[mono, { color: t.inkMuted }]}>{'Melhor sessão '}<Quantidade value={best} unit="pts" step="s14" decimals={0} color={t.inkMuted} /></Text>
              : <Text style={[mono, { color: t.inkMuted }]}>Ainda não jogado</Text>}
          </View>
        </View>
        <Seta size={24} color={t.ink} />
      </Pressable>
    </Link>
  );
}

/** Faixa do perfil: avatar, nome e quanto já foi jogado. Leva à tela de perfil. */
function Perfil() {
  const t = useTheme();
  const profile = useProfile();
  const store = progressStore();
  useProgressVersion(); // reavalia a cada sessão gravada
  const all = overallStats(games.map((g) => store.get(g.id)));
  const resumo = all.sessions === 0 ? 'Nenhuma sessão ainda' : `${all.sessions} ${all.sessions === 1 ? 'sessão' : 'sessões'} em ${all.played} ${all.played === 1 ? 'jogo' : 'jogos'}`;
  return (
    <Link href="/perfil" asChild>
      <Pressable accessibilityRole="button" accessibilityLabel={`Perfil de ${profile.name || 'jogador'}. ${resumo}`}
        style={{ minHeight: touch.min + space.s4, flexDirection: 'row', alignItems: 'center', gap: space.s3, paddingVertical: space.s3, borderWidth: border.hairline, borderColor: t.rule, borderRadius: radius.sm, paddingHorizontal: space.s3, backgroundColor: t.paperRaised }}>
        <Avatar id={profile.avatar} />
        <View style={{ flex: 1 }}>
          <Texto variant="pergunta" numberOfLines={1}>{profile.name || 'Seu perfil'}</Texto>
          <Texto variant="corpo" muted style={{ fontSize: size.s14 }}>{profile.name ? resumo : 'Defina nome, avatar e tema.'}</Texto>
        </View>
        <Seta size={24} color={t.ink} />
      </Pressable>
    </Link>
  );
}

function Home() {
  const t = useTheme();
  const compact = useCompact();
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: t.paper }}>
      <ScrollView contentContainerStyle={{ width: '100%', maxWidth: maxColumn, alignSelf: 'center', paddingHorizontal: screenMargin, paddingTop: compact ? space.s4 : space.s8, paddingBottom: space.s12, gap: space.s6 }}>
        <View>
          <Texto variant="rotulo" muted>Caderno de estimativas</Texto>
          <Texto variant="titulo" style={{ marginTop: space.s1 }}>Noção</Texto>
        </View>
        <Perfil />
        <View>
          <Texto variant="rotulo" muted style={{ marginBottom: space.s2 }}>Jogos</Texto>
          <View style={{ borderTopWidth: border.ink, borderColor: t.ink }}>
            {games.map((g) => <Linha key={g.id} game={g} />)}
          </View>
        </View>
        {soon.length > 0 ? <View>
          <Texto variant="rotulo" muted style={{ marginBottom: space.s2 }}>Em preparação</Texto>
          <View style={{ borderTopWidth: border.hairline, borderColor: t.rule }}>
            {soon.map((g) => (
              <View key={g.id} accessible style={{ minHeight: touch.min, flexDirection: 'row', alignItems: 'center', gap: space.s4, paddingVertical: space.s2, borderBottomWidth: border.hairline, borderColor: t.rule }}>
                <g.Icon size={24} color={t.inkMuted} />
                <View style={{ flex: 1 }}>
                  <Texto variant="destaque" muted>{g.nome}</Texto>
                  <Texto variant="corpo" muted style={{ fontSize: size.s14 }}>{g.descricao}</Texto>
                </View>
              </View>
            ))}
          </View>
        </View> : null}
        {__DEV__ ? (
          <Link href="/_style"><Texto variant="corpo" muted>Style tile</Texto></Link>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

// O índice não usa acento: a cor vem de cada ficha, quando aberta.
export default function Index() {
  return <ThemeProvider accent="distancias"><Home /></ThemeProvider>;
}
