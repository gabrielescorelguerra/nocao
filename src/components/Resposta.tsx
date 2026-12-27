import { useState } from 'react';
import { Text, View } from 'react-native';
import { font, size, space, useCompact, useTheme } from '@/theme';
import { anelDe, mudancaAnel, nomeAnel } from '@/engine/mapa';
import { desvio } from '@/engine/feedback';
import { valorCurto } from '@/engine/entrada';
import type { Answer } from '@/engine/session';
import type { Item } from '@/engine/treino';
import type { GameDefinition } from '@/games/types';
import { Botao } from './Botao';
import { Fade } from './Fade';
import { MapaResposta } from './MapaDeErro';
import { Nota } from './Nota';
import { Texto } from './Texto';

/**
 * Depois de responder, uma coisa por vez: o palpite cai no mapa, o cume mostra o real, o anel e os pontos, o contexto.
 * Todo o espaço é reservado desde o início: nada pula. "Próxima" fica onde estava "Confirmar".
 */
export function Resposta({ item, game, answer, step, instant, width, ultima, onNext }: {
  item: Item; game: GameDefinition; answer: Answer; step: number; instant: boolean; width: number; ultima: boolean; onNext: () => void;
}) {
  const t = useTheme();
  const compact = useCompact();
  const [box, setBox] = useState({ w: 0, h: 0 });
  const anel = anelDe(answer.guess, answer.real);
  const titulo = item.antes != null ? mudancaAnel(anelDe(item.antes, answer.real), anel) : nomeAnel(anel);
  const pergunta = game.ancora?.(item.round);
  const { Miniatura } = game;
  const d = desvio(answer.guess, answer.real);
  return (
    <View style={{ flex: 1, gap: compact ? space.s2 : space.s3 }}>
      {pergunta ? <Texto variant="pergunta" numberOfLines={2}>{pergunta}</Texto> : null}
      <View style={{ flex: 1, minHeight: compact ? 190 : 250 }} onLayout={(e) => setBox({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}>
        {box.h > 0 ? <MapaResposta width={box.w} height={box.h} guess={answer.guess} real={answer.real} unit={game.unit} seed={item.key} antes={item.antes} step={step} instant={instant} /> : null}
      </View>
      <Fade show={step >= 3}>
        <View style={{ gap: space.s1 }} accessible accessibilityLiveRegion="polite" accessibilityLabel={`${titulo}. ${answer.score} pontos. Real: ${valorCurto(answer.real, game.unit)}. Palpite ${d}.`}>
          <View style={{ flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', gap: space.s3 }}>
            <Texto variant="titulo" style={{ flexShrink: 1 }}>{titulo}</Texto>
            <Text style={{ fontFamily: font.monoBold, fontSize: size.s20, color: answer.score > 0 ? t.summit : t.inkMuted, fontVariant: ['tabular-nums'] }}>{`+${answer.score}`}</Text>
          </View>
          <Texto variant="corpo">
            {'Real: '}<Text style={{ fontFamily: font.monoBold }}>{valorCurto(answer.real, game.unit)}</Text>{`. Palpite ${d}.`}
          </Texto>
        </View>
      </Fade>
      <Fade show={step >= 4}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.s3, minHeight: Math.round(size.s14 * 1.45 * 2) }}>
          {Miniatura ? <Miniatura round={item.round} size={compact ? 56 : 72} /> : null}
          <View style={{ flex: 1 }}><Nota>{game.contextNote(item.round)}</Nota></View>
        </View>
      </Fade>
      <Fade show={step >= 4}><Botao rotulo={ultima ? 'Concluir' : 'Próxima'} onPress={onNext} /></Fade>
    </View>
  );
}
