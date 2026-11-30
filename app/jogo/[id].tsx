import { Link, useLocalSearchParams } from 'expo-router';
import { ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { border, screenMargin, space, ThemeProvider, useTheme } from '@/theme';
import { Texto } from '@/components/Texto';
import { Ficha } from '@/components/Ficha';
import { gameById } from '@/games/registry';
import { useGameProgress } from '@/engine/store';
import type { GameMeta } from '@/games/types';

function Niveis({ game }: { game: GameMeta }) {
  const t = useTheme();
  const p = useGameProgress(game.id);
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: t.paper }}>
      <ScrollView contentContainerStyle={{ padding: screenMargin, gap: space.s6 }}>
        <Link href="/"><Texto variant="corpo" muted>Caderno</Texto></Link>
        <Ficha id={game.id} nome={game.nome} nivel={p.unlocked} niveis={game.levels.length} rodada={0} rodadas={10} />
        <View style={{ borderTopWidth: border.ink, borderColor: t.ink }}>
          {game.levels.map((l) => (
            <View key={l.n} style={{ paddingVertical: space.s3, borderBottomWidth: border.hairline, borderColor: t.rule }}>
              <Texto variant="destaque" muted={l.n > p.unlocked}>{`N${l.n}  ${l.nome}`}</Texto>
            </View>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

export default function Jogo() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const game = gameById(String(id));
  if (!game) return null;
  return <ThemeProvider accent={game.id}><Niveis game={game} /></ThemeProvider>;
}
