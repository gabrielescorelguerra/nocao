import { useState } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '@/theme';
import { summarize, type Answer } from '@/engine/session';
import { diarioStore, progressStore } from '@/engine/store';
import { porJogo, type Item } from '@/engine/treino';
import { gameById } from '@/games/registry';
import { Coluna } from './Coluna';
import { Resultado, type Acao } from './Resultado';
import { Rodadas } from './Rodadas';

type Etapa =
  | { nome: 'jogo' }
  | { nome: 'resultado'; answers: Answer[] }
  | { nome: 'revisao'; itens: Item[]; antes: number }
  | { nome: 'fimRevisao'; itens: Item[]; antes: number; answers: Answer[] };

export type Fecho = { progressao?: string; insight?: string; /** Principal, se houver (ex.: "Próximo nível"). */ principal?: Acao; outras: Acao[] };

/**
 * O caminho de toda sessão: rodadas, resultado e, se o jogador quiser, a revisão das 3 piores com o palpite antigo no mapa.
 * Quem usa só decide os itens e o que muda no fecho (nível liberado, ações).
 */
export function Fluxo({ itens, rotulo, kicker, fecha, onSair }: {
  itens: readonly Item[]; rotulo: (i: Item) => string; kicker: string; /** Chamado uma vez, ao concluir: grava o que for do jogo e devolve o fecho. */ fecha: (a: Answer[]) => Fecho; onSair: () => void;
}) {
  const t = useTheme();
  const [etapa, setEtapa] = useState<Etapa>({ nome: 'jogo' });
  const [fecho, setFecho] = useState<Fecho>({ outras: [] });

  const conclui = (answers: Answer[]) => {
    diarioStore().registra(porJogo(itens, answers).map(({ jogo, n, erro, vies }) => ({ jogo, n, erro, vies })));
    setFecho(fecha(answers));
    setEtapa({ nome: 'resultado', answers });
  };
  const revisa = (answers: Answer[]) => {
    const piores = summarize(answers).worst;
    const lista = piores.map((key) => ({ ...itens.find((i) => i.key === key)!, antes: answers.find((a) => a.roundId === key)!.guess }));
    const antes = answers.filter((a) => piores.includes(a.roundId)).reduce((s, a) => s + a.relError, 0) / Math.max(1, piores.length);
    setEtapa({ nome: 'revisao', itens: lista, antes });
  };
  const fimRevisao = (e: { itens: Item[]; antes: number }, answers: Answer[]) => {
    diarioStore().revisou(answers.length);
    // A fila de repetição não muda: acertar logo depois de ver a resposta não prova que ficou.
    setEtapa({ nome: 'fimRevisao', itens: e.itens, antes: e.antes, answers });
  };

  const tela = () => {
    if (etapa.nome === 'jogo') return <Rodadas itens={itens} rotulo={rotulo} onFim={conclui} onSair={onSair} />;
    if (etapa.nome === 'revisao') return <Rodadas key="revisao" itens={etapa.itens} rotulo={(i) => `Revisão · ${gameById(i.jogo)!.nome}`} onFim={(a) => fimRevisao(etapa, a)} onSair={onSair} />;
    if (etapa.nome === 'fimRevisao') {
      return <Coluna><Resultado kicker={`Revisão · ${etapa.itens.length} ${etapa.itens.length === 1 ? 'rodada' : 'rodadas'}`} itens={etapa.itens} answers={etapa.answers} antes={etapa.antes} piores={[]}
        acoes={[...(fecho.principal ? [fecho.principal] : []), ...[...fecho.outras].reverse()]} /></Coluna>;
    }
    const piores = summarize(etapa.answers).worst;
    const rever: Acao[] = piores.length ? [{ rotulo: fecho.principal ? 'Revisar' : 'Revisar agora', onPress: () => revisa(etapa.answers) }] : [];
    return <Coluna><Resultado kicker={kicker} itens={itens} answers={etapa.answers} progressao={fecho.progressao} insight={fecho.insight} piores={piores}
      acoes={[...(fecho.principal ? [fecho.principal] : []), ...rever, ...fecho.outras]} /></Coluna>;
  };
  return <SafeAreaView style={{ flex: 1, backgroundColor: t.paper }}>{tela()}</SafeAreaView>;
}

/** Treino misto: os itens errados voltam antes nas próximas sessões do jogo de origem. */
export function gravaFila(itens: readonly Item[], answers: readonly Answer[]) {
  for (const g of porJogo(itens, answers)) progressStore().ajustaFila(g.jogo, g.erradas, g.acertadas);
}
