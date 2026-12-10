import { useState } from 'react';
import { Link, router, useLocalSearchParams } from 'expo-router';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { border, font, maxColumn, radius, screenMargin, size, space, ThemeProvider, touch, useTheme } from '@/theme';
import { Texto } from '@/components/Texto';
import { Ficha } from '@/components/Ficha';
import { Quantidade } from '@/components/Quantidade';
import { Seta } from '@/pictograms';
import { gameById } from '@/games/registry';
import { useGameProgress } from '@/engine/store';
import type { GameMeta } from '@/games/types';

function Niveis({ game }: { game: GameMeta }) {
  const t = useTheme();
  const p = useGameProgress(game.id);
  const [cat, setCat] = useState(game.categories?.[0]?.id);
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: t.paper }}>
      <ScrollView contentContainerStyle={{ width: '100%', maxWidth: maxColumn, alignSelf: 'center', padding: screenMargin, gap: space.s6 }}>
        <Link href="/" asChild>
          <Pressable accessibilityRole="link" accessibilityLabel="Voltar ao caderno" style={{ minHeight: touch.min, justifyContent: 'center', alignSelf: 'flex-start' }}>
            <Texto variant="corpo" muted>Caderno</Texto>
          </Pressable>
        </Link>
        <Ficha id={game.id} nome={game.nome} nivel={p.unlocked} niveis={game.levels.length} />
        {game.categories ? (
          <View style={{ gap: space.s2 }}>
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
        <View style={{ borderTopWidth: border.ink, borderColor: t.ink }}>
          {game.levels.map((l) => {
            const open = l.n <= p.unlocked;
            const best = p.best[l.n];
            return (
              <Pressable key={l.n} disabled={!open} accessibilityRole="button" accessibilityState={{ disabled: !open }}
                accessibilityLabel={`Nível ${l.n}, ${l.nome}${open ? '' : ', bloqueado'}`}
                onPress={() => router.push({ pathname: '/jogo/[id]/sessao', params: { id: game.id, level: String(l.n), ...(cat ? { cat } : {}) } })}
                style={{ minHeight: touch.min + space.s2, flexDirection: 'row', alignItems: 'center', gap: space.s4, borderBottomWidth: border.hairline, borderColor: t.rule }}>
                <Text style={{ fontFamily: font.mono, fontSize: size.s14, color: open ? t.ink : t.inkMuted }}>{`N${l.n}`}</Text>
                <Texto variant="destaque" muted={!open} style={{ flex: 1, fontSize: size.s16 }}>{l.nome}</Texto>
                {best != null ? <Quantidade value={best} unit="pts" step="s14" decimals={0} color={t.inkMuted} /> : null}
                {open ? <Seta size={24} color={t.ink} /> : null}
              </Pressable>
            );
          })}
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
