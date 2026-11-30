import { Link } from 'expo-router';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { border, font, maxColumn, screenMargin, size, space, ThemeProvider, touch, useTheme } from '@/theme';
import { Texto } from '@/components/Texto';
import { Quantidade } from '@/components/Quantidade';
import { pictograms } from '@/pictograms';
import { games } from '@/games/registry';
import { bestOverall } from '@/engine/progress';
import { useGameProgress } from '@/engine/store';
import type { GameMeta } from '@/games/types';

/** Uma linha do índice: pictograma, nome, nível atual e melhor resultado. Sem card, só filete. */
function Linha({ game }: { game: GameMeta }) {
  const t = useTheme();
  const p = useGameProgress(game.id);
  const Icon = pictograms[game.id];
  const best = bestOverall(p);
  const mono = { fontFamily: font.mono, fontSize: size.s14, fontVariant: ['tabular-nums' as const] };
  return (
    <Link href={{ pathname: '/jogo/[id]', params: { id: game.id } }} asChild>
      <Pressable accessibilityRole="button" accessibilityLabel={`${game.nome}, nível ${p.unlocked} de ${game.levels.length}`}
        style={{ minHeight: touch.min + space.s8, flexDirection: 'row', alignItems: 'center', gap: space.s4, borderBottomWidth: border.hairline, borderColor: t.rule }}>
        <Icon size={24} color={t.ink} />
        <View style={{ flex: 1, paddingVertical: space.s3, gap: space.s1 }}>
          <Texto variant="pergunta">{game.nome}</Texto>
          <Texto variant="corpo" muted style={{ fontSize: size.s14 }}>{game.descricao}</Texto>
          {/* Nível e melhor resultado numa linha própria: com fonte grande não competem com o nome por largura. */}
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', columnGap: space.s4, marginTop: space.s1 }}>
            <Text style={[mono, { color: t.ink }]}>{`N${p.unlocked} / ${game.levels.length}`}</Text>
            {best > 0
              ? <Quantidade value={best} unit="pts" step="s14" decimals={0} color={t.inkMuted} />
              : <Text style={[mono, { color: t.inkMuted }]}>{'\u2013 pts'}</Text>}
          </View>
        </View>
      </Pressable>
    </Link>
  );
}

function Home() {
  const t = useTheme();
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: t.paper }}>
      <ScrollView contentContainerStyle={{ width: '100%', maxWidth: maxColumn, alignSelf: 'center', paddingHorizontal: screenMargin, paddingTop: space.s8, paddingBottom: space.s12 }}>
        <Texto variant="rotulo" muted>Caderno de estimativas</Texto>
        <Texto variant="titulo" style={{ marginTop: space.s1, marginBottom: space.s4 }}>Noção</Texto>
        <View style={{ borderTopWidth: border.ink, borderColor: t.ink }}>
          {games.map((g) => <Linha key={g.id} game={g} />)}
        </View>
        {__DEV__ ? (
          <Link href="/_style" style={{ marginTop: space.s8 }}><Texto variant="corpo" muted>Style tile</Texto></Link>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

// O índice não usa acento: a cor vem de cada ficha, quando aberta.
export default function Index() {
  return <ThemeProvider accent="distancias"><Home /></ThemeProvider>;
}
