import { useEffect, useMemo, useReducer, useRef, useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { router, useLocalSearchParams } from 'expo-router';
import { useReducedMotion } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { screenMargin, space, ThemeProvider, touch, useCompact, useTheme, useColumnWidth } from '@/theme';
import { AnswerPanel } from '@/components/AnswerPanel';
import { FeedbackPanel } from '@/components/FeedbackPanel';
import { Ficha } from '@/components/Ficha';
import { Coluna } from '@/components/Coluna';
import { Resultado } from '@/components/Resultado';
import { Fechar } from '@/pictograms';
import { answer, next, startSession, type RoundBase, type Session } from '@/engine/session';
import { buildResult } from '@/engine/result';
import { revealPlan } from '@/engine/reveal';
import { isMosca } from '@/engine/scoring';
import { progressStore, useGameProgress } from '@/engine/store';
import { useReveal } from '@/hooks/useReveal';
import { gameById } from '@/games/registry';
import type { GameDefinition } from '@/games/types';

type Action = { type: 'answer'; guess: number } | { type: 'next' };
const reduce = (s: Session<RoundBase>, a: Action) => (a.type === 'answer' ? answer(s, a.guess) : next(s));

function Sessao({ game, level, category, onAgain }: { game: GameDefinition; level: number; category?: string; onAgain: () => void }) {
  const t = useTheme();
  const reduced = useReducedMotion();
  const compact = useCompact();
  const width = useColumnWidth() - 2 * screenMargin;
  const progress = useGameProgress(game.id);
  const levelDef = game.levels[level - 1];
  const [unlockedBefore] = useState(progress.unlocked); // nível mais alto liberado antes desta sessão
  const mode = levelDef.answer.kind === 'choices' ? 'choice' : 'numeric';

  const [state, dispatch] = useReducer(reduce, undefined, () =>
    startSession(game.generateRounds(level, game.roundsPerSession, { rand: Math.random, due: progress.due, category }), mode));
  const round = state.rounds[Math.min(state.index, state.rounds.length - 1)];
  const last = state.answers[state.answers.length - 1];
  const revealed = state.phase === 'revealed';

  // Etapas da revelação. O mapa só anima quando algo novo é desenhado nele (níveis 3, 4 e 5).
  const plan = useMemo(() => revealPlan({ animatesStage: level >= 3, reduced }), [level, reduced]);
  const { step, skip } = useReveal(revealed, plan, round.id);
  useEffect(() => {
    if (revealed && last && isMosca(last.guess, last.real)) Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
  }, [revealed, last]);

  const Stage = game.Stage;
  const done = state.phase === 'done';
  const result = useMemo(
    () => (done ? buildResult(state.answers, state.rounds, { level, levelCount: game.levels.length, unlockedBefore }) : null),
    [done, state.answers, state.rounds, level, game.levels.length, unlockedBefore],
  );

  // Grava o progresso uma única vez, quando a sessão termina.
  const saved = useRef(false);
  useEffect(() => {
    if (!result || saved.current) return;
    saved.current = true;
    progressStore().record(game.id, level, game.levels.length, result.summary, state.rounds.map((r) => r.id));
  }, [result, game.id, game.levels.length, level, state.rounds]);

  if (done && result) {
    const byId = new Map(state.rounds.map((r) => [r.id, r]));
    const nextLevel = result.progression.kind === 'unlocked' ? result.progression.nextLevel : undefined;
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: t.paper }}>
        <Coluna><Resultado result={result} unit={game.unit} placa={game.alternativaPlaca} nextLevel={nextLevel}
          insight={game.biasInsight?.(state.rounds, state.answers)}
          worst={result.worst.map((w) => ({ label: game.roundLabel(byId.get(w.roundId)!), guess: w.guess, real: w.real, signedRel: w.signedRel }))}
          onNextLevel={() => router.replace({ pathname: '/jogo/[id]/sessao', params: { id: game.id, level: String(nextLevel), ...(category ? { cat: category } : {}) } })}
          onAgain={onAgain}
          onExit={() => router.replace({ pathname: '/jogo/[id]', params: { id: game.id } })} /></Coluna>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: t.paper }}>
      {revealed ? <Pressable accessibilityLabel="Avançar" onPress={() => (step < 4 ? skip() : dispatch({ type: 'next' }))}
        style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: '50%' }} /> : null}
      <Coluna>
      {/* Rola só quando a fonte do sistema está muito grande; no tamanho normal o conteúdo cabe e o palco ocupa o resto. */}
      <ScrollView contentContainerStyle={{ flexGrow: 1, paddingHorizontal: screenMargin, paddingTop: compact ? space.s1 : space.s3, paddingBottom: space.s4, gap: compact ? space.s3 : space.s4 }} keyboardShouldPersistTaps="handled">
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: space.s2 }}>
          <Ficha id={game.id} nome={game.nome} nivel={level} niveis={game.levels.length} rodada={Math.min(state.index + 1, state.rounds.length)} rodadas={state.rounds.length} />
          <Pressable accessibilityRole="button" accessibilityLabel="Fechar" onPress={() => router.back()}
            style={{ width: touch.min, height: touch.min, flexShrink: 0, alignItems: 'center', justifyContent: 'center' }}>
            <Fechar size={24} color={t.ink} />
          </Pressable>
        </View>
        <Stage round={round} level={level} revealed={revealed} width={width} />
        {revealed && last ? (
          <FeedbackPanel answer={last} spec={levelDef.answer} unit={game.unit} note={game.contextNote(round)} step={step} instant={reduced} width={width}
            last={state.index === state.rounds.length - 1} onNext={() => dispatch({ type: 'next' })} />
        ) : (
          <AnswerPanel key={round.id} spec={levelDef.answer} unit={game.unit} choices={(round as { choices?: number[] }).choices}
            placa={game.alternativaPlaca} width={width} onAnswer={(guess) => dispatch({ type: 'answer', guess })} />
        )}
      </ScrollView>
      </Coluna>
    </SafeAreaView>
  );
}

export default function SessaoRoute() {
  const { id, level, cat } = useLocalSearchParams<{ id: string; level: string; cat?: string }>();
  const game = gameById(String(id));
  const [run, setRun] = useState(0); // "Jogar de novo" remonta a sessão, sorteando outras rodadas
  const n = Math.max(1, Number(level) || 1);
  if (!game || n > game.levels.length) return null;
  return <ThemeProvider accent={game.id}><Sessao key={`${n}:${run}:${cat ?? ''}`} game={game} level={n} category={cat} onAgain={() => setRun((r) => r + 1)} /></ThemeProvider>;
}
