import { useState } from 'react';
import { router, useLocalSearchParams } from 'expo-router';
import { ThemeProvider } from '@/theme';
import { Fluxo } from '@/components/Fluxo';
import { buildResult, progressionText } from '@/engine/result';
import type { Answer } from '@/engine/session';
import { progressStore } from '@/engine/store';
import type { Item } from '@/engine/treino';
import { gameById } from '@/games/registry';
import type { GameDefinition } from '@/games/types';

function Sessao({ game, level, category, onAgain }: { game: GameDefinition; level: number; category?: string; onAgain: () => void }) {
  const def = game.levels[level - 1];
  const [itens] = useState<Item[]>(() => game
    .generateRounds(level, game.roundsPerSession, { rand: Math.random, due: progressStore().get(game.id).due, category })
    .map((round) => ({ key: `${game.id}:${round.id}`, jogo: game.id, level, round })));
  const inicio = () => router.dismissTo('/');
  const ficha = () => (router.canGoBack() ? router.back() : router.replace({ pathname: '/jogo/[id]', params: { id: game.id } }));

  const fecha = (keyed: Answer[]) => {
    // Os jogos conhecem as rodadas pelo id próprio; a chave com o nome do jogo é só da sessão.
    const answers = keyed.map((a) => ({ ...a, roundId: a.roundId.slice(game.id.length + 1) }));
    const rounds = itens.map((i) => i.round);
    const unlockedBefore = progressStore().get(game.id).unlocked;
    const r = buildResult(answers, rounds, { level, levelCount: game.levels.length, unlockedBefore });
    progressStore().record(game.id, level, game.levels.length, r.summary, rounds.map((x) => x.id));
    const prox = r.progression.kind === 'unlocked' ? r.progression.nextLevel : undefined;
    return {
      progressao: progressionText(r.progression),
      insight: game.biasInsight?.(rounds, answers),
      principal: prox ? { rotulo: 'Próximo nível', onPress: () => router.replace({ pathname: '/jogo/[id]/sessao', params: { id: game.id, level: String(prox), ...(category ? { cat: category } : {}) } }) } : undefined,
      outras: [{ rotulo: 'De novo', onPress: onAgain }, { rotulo: 'Início', onPress: inicio }],
    };
  };
  const nome = game.nome;
  return <Fluxo itens={itens} rotulo={() => `${nome} · ${def.nome}`} kicker={`${nome} · Nível ${level}`} fecha={fecha} onSair={ficha} />;
}

export default function SessaoRoute() {
  const { id, level, cat } = useLocalSearchParams<{ id: string; level: string; cat?: string }>();
  const game = gameById(String(id));
  const [run, setRun] = useState(0); // "De novo" remonta a sessão, sorteando outras rodadas
  const n = Math.max(1, Number(level) || 1);
  if (!game || n > game.levels.length) return null;
  return <ThemeProvider accent={game.id}><Sessao key={`${n}:${run}:${cat ?? ''}`} game={game} level={n} category={cat} onAgain={() => setRun((r) => r + 1)} /></ThemeProvider>;
}
