import { useEffect, useMemo, useReducer } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { useReducedMotion } from 'react-native-reanimated';
import { screenMargin, space, ThemeProvider, useColumnWidth, useCompact, type AccentId } from '@/theme';
import { answer, next, startSession, type Answer, type RoundBase, type Session } from '@/engine/session';
import { revealPlan } from '@/engine/reveal';
import { isMosca } from '@/engine/scoring';
import { diarioStore, profileStore, useProfile } from '@/engine/store';
import type { Item } from '@/engine/treino';
import { useReveal } from '@/hooks/useReveal';
import { gameById } from '@/games/registry';
import { formatUnit } from '@/units/format';
import { Alternativa } from './Alternativa';
import { Botao } from './Botao';
import { Cabecalho } from './Cabecalho';
import { Coluna } from './Coluna';
import { Entrada } from './Entrada';
import { Resposta } from './Resposta';

type Action = { type: 'answer'; guess: number } | { type: 'next' };
const reduce = (s: Session<RoundBase>, a: Action) => (a.type === 'answer' ? answer(s, a.guess) : next(s));

/** Joga uma lista de itens, de um jogo só ou misturados: pergunta, resposta no mapa, próxima. `onFim` recebe todas as respostas. */
export function Rodadas({ itens, rotulo, onFim, onSair }: { itens: readonly Item[]; rotulo: (i: Item) => string; onFim: (a: Answer[]) => void; onSair: () => void }) {
  const reduced = useReducedMotion();
  const compact = useCompact();
  const width = useColumnWidth() - 2 * screenMargin;
  const { entrada } = useProfile();
  const [state, dispatch] = useReducer(reduce, undefined, () => startSession(itens.map((i) => ({
    ...i.round, id: i.key, mode: gameById(i.jogo)!.levels[i.level - 1].answer.kind === 'choices' ? 'choice' as const : 'numeric' as const,
  })), 'numeric'));
  const item = itens[Math.min(state.index, itens.length - 1)];
  const game = gameById(item.jogo)!;
  const spec = game.levels[item.level - 1].answer;
  const last = state.answers[state.answers.length - 1];
  const revealed = state.phase === 'revealed';
  const ultima = state.index >= itens.length - 1;

  const plan = useMemo(() => revealPlan(reduced), [reduced]);
  const { step, skip } = useReveal(revealed, plan, item.key);
  const mosca = revealed && step >= 2 && !!last && isMosca(last.guess, last.real);
  useEffect(() => { if (mosca) Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {}); }, [mosca]);

  const responde = (guess: number) => {
    dispatch({ type: 'answer', guess });
    const nome = game.ancora?.(item.round);
    if (nome) diarioStore().viu({ id: item.key, jogo: item.jogo, rotulo: nome, real: item.round.answer });
  };
  const avanca = () => (ultima ? onFim(state.answers) : dispatch({ type: 'next' }));

  const Stage = game.Stage;
  return (
    <ThemeProvider accent={item.jogo as AccentId}>
      {revealed && step < 4 ? <Pressable accessibilityLabel="Mostrar tudo" onPress={skip} style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: '85%', zIndex: 1 }} /> : null}
      <Coluna>
        {/* Rola só quando a fonte do sistema está muito grande; no tamanho normal o conteúdo cabe e o palco ocupa o resto. */}
        <ScrollView contentContainerStyle={{ flexGrow: 1, paddingHorizontal: screenMargin, paddingTop: compact ? space.s2 : space.s3, paddingBottom: space.s4, gap: compact ? space.s3 : space.s4 }} keyboardShouldPersistTaps="handled">
          <Cabecalho rotulo={rotulo(item)} rodada={Math.min(state.index + 1, itens.length)} rodadas={itens.length} onClose={onSair} />
          {revealed && last ? (
            <Resposta key={item.key} item={item} game={game} answer={last} step={step} instant={reduced} width={width} ultima={ultima} onNext={avanca} />
          ) : (
            <>
              <Stage key={item.key} round={item.round} level={item.level} revealed={false} width={width} />
              {spec.kind === 'choices' ? (
                <View style={{ gap: space.s2 }}>
                  {/* Distâncias mantém a placa de estrada, identidade do jogo; os demais usam a linha com letra. */}
                  {((item.round as { choices?: number[] }).choices ?? []).map((c, i) => (game.alternativaPlaca
                    ? <Botao key={c} rotulo={formatUnit(c, game.unit)} placa onPress={() => responde(c)} />
                    : <Alternativa key={c} letra={'ABCD'[i]} rotulo={formatUnit(c, game.unit)} onPress={() => responde(c)} />))}
                </View>
              ) : (
                <Entrada key={item.key} scale={spec.scale} ticks={spec.ticks} unit={game.unit} width={width} modo={entrada}
                  onModo={spec.kind === 'keypad' ? (m) => profileStore().set({ entrada: m }) : undefined} onAnswer={responde} />
              )}
            </>
          )}
        </ScrollView>
      </Coluna>
    </ThemeProvider>
  );
}
