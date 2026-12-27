import { useState } from 'react';
import { router } from 'expo-router';
import { ThemeProvider } from '@/theme';
import { Fluxo, gravaFila } from '@/components/Fluxo';
import { resumo } from '@/engine/diario';
import { meanBias } from '@/engine/scoring';
import type { Answer } from '@/engine/session';
import { diarioStore, progressStore } from '@/engine/store';
import { planejaTreino, porJogo } from '@/engine/treino';
import { gameById, games } from '@/games/registry';

function Treino({ onAgain }: { onAgain: () => void }) {
  const [itens] = useState(() => planejaTreino(games, (id) => {
    const p = progressStore().get(id);
    return { unlocked: p.unlocked, due: p.due, erro: resumo(diarioStore().registros(id))?.erro };
  }, Math.random));
  const inicio = () => router.dismissTo('/');

  const fecha = (answers: Answer[]) => {
    gravaFila(itens, answers);
    // O jogo que mais puxa a tendência, se destoar do conjunto.
    const g = porJogo(itens, answers).filter((x) => x.n >= 2);
    const media = meanBias(answers.map((a) => a.signedLog));
    const pior = g.filter((x) => Math.sign(x.vies) === Math.sign(media)).sort((a, b) => Math.abs(b.vies) - Math.abs(a.vies))[0];
    const insight = pior && Math.abs(media) >= 0.05 && Math.abs(pior.vies) > 1.3 * Math.abs(media) ? `Mais em ${gameById(pior.jogo)!.nome}.` : undefined;
    return { insight, outras: [{ rotulo: 'De novo', onPress: onAgain }, { rotulo: 'Início', onPress: inicio }] };
  };
  return <Fluxo itens={itens} rotulo={(i) => `Treino · ${gameById(i.jogo)!.nome}`} kicker={`Treino do dia · ${itens.length} rodadas`} fecha={fecha} onSair={inicio} />;
}

export default function TreinoRoute() {
  const [run, setRun] = useState(0);
  return <ThemeProvider accent="distancias"><Treino key={run} onAgain={() => setRun((r) => r + 1)} /></ThemeProvider>;
}
