import { useEffect, useMemo, useReducer, useState } from 'react';
import { Pressable, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { router, useLocalSearchParams } from 'expo-router';
import { useReducedMotion } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { screenMargin, space, ThemeProvider, touch, useTheme, useWindowWidth } from '@/theme';
import { AnswerPanel } from '@/components/AnswerPanel';
import { Botao } from '@/components/Botao';
import { FeedbackPanel } from '@/components/FeedbackPanel';
import { Ficha } from '@/components/Ficha';
import { Marco } from '@/components/Marco';
import { Quantidade } from '@/components/Quantidade';
import { Fechar } from '@/pictograms';
import { answer, next, startSession, summarize, type RoundBase, type Session } from '@/engine/session';
import { revealPlan } from '@/engine/reveal';
import { isMosca } from '@/engine/scoring';
import { useGameProgress } from '@/engine/store';
import { useReveal } from '@/hooks/useReveal';
import { gameById } from '@/games/registry';
import type { GameDefinition } from '@/games/types';

type Action = { type: 'answer'; guess: number } | { type: 'next' };
const reduce = (s: Session<RoundBase>, a: Action) => (a.type === 'answer' ? answer(s, a.guess) : next(s));

function Sessao({ game, level }: { game: GameDefinition; level: number }) {
  const t = useTheme();
  const reduced = useReducedMotion();
  const width = useWindowWidth() - 2 * screenMargin;
  const progress = useGameProgress(game.id);
  const levelDef = game.levels[level - 1];
  const mode = levelDef.answer.kind === 'choices' ? 'choice' : 'numeric';

  const [state, dispatch] = useReducer(reduce, undefined, () =>
    startSession(game.generateRounds(level, game.roundsPerSession, { rand: Math.random, due: progress.due }), mode));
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
  const total = summarize(state.answers).total;

  if (state.phase === 'done') {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: t.paper }}>
        <View style={{ flex: 1, padding: screenMargin, gap: space.s6, justifyContent: 'center' }}>
          <Marco rotulo="Total da sessão"><Quantidade value={total} unit="pts" step="s40" decimals={0} /></Marco>
          <Botao rotulo="Caderno" placa onPress={() => router.replace({ pathname: '/jogo/[id]', params: { id: game.id } })} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: t.paper }}>
      {revealed ? <Pressable accessibilityLabel="Avançar" onPress={() => (step < 4 ? skip() : dispatch({ type: 'next' }))}
        style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: '50%' }} /> : null}
      <View style={{ flex: 1, paddingHorizontal: screenMargin, paddingTop: space.s3, paddingBottom: space.s4, gap: space.s4 }} pointerEvents="box-none">
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <Ficha id={game.id} nome={game.nome} nivel={level} niveis={game.levels.length} rodada={Math.min(state.index + 1, state.rounds.length)} rodadas={state.rounds.length} />
          <Pressable accessibilityRole="button" accessibilityLabel="Fechar" onPress={() => router.back()}
            style={{ width: touch.min, height: touch.min, alignItems: 'center', justifyContent: 'center' }}>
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
      </View>
    </SafeAreaView>
  );
}

export default function SessaoRoute() {
  const { id, level } = useLocalSearchParams<{ id: string; level: string }>();
  const game = gameById(String(id));
  const [n] = useState(() => Math.max(1, Number(level) || 1));
  if (!game || n > game.levels.length) return null;
  return <ThemeProvider accent={game.id}><Sessao game={game} level={n} /></ThemeProvider>;
}
