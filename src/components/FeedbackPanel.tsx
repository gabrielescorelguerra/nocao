import { Text, View } from 'react-native';
import { font, size, space, useTheme } from '@/theme';
import { Botao } from './Botao';
import { Contador } from './Contador';
import { Fade } from './Fade';
import { Nota } from './Nota';
import { ReguaDeErro } from './ReguaDeErro';
import { Texto } from './Texto';
import { Regua } from '@/instruments/Regua';
import { feedbackLine } from '@/engine/feedback';
import type { Answer } from '@/engine/session';
import type { AnswerSpec } from '@/games/types';
import { formatMinuteTick, formatMoneyTick, type Unit } from '@/units/format';

/**
 * Depois de responder, uma coisa por vez: (1) instrumento mostra o real, (2) contador rola,
 * (3) erro e pontos da rodada, (4) nota de contexto + "Próxima". Tudo ocupa o espaço desde o início (sem pulo de layout).
 * O botão "Próxima" fica no mesmo lugar do "Responder": o polegar não precisa procurar.
 */
export function FeedbackPanel({ answer, spec, unit, note, step, instant, width, last, placa, onNext }: {
  answer: Answer; spec: AnswerSpec; unit: Unit; note: string; step: number; instant: boolean; width: number; last: boolean; placa?: boolean; onNext: () => void;
}) {
  const t = useTheme();
  const line = feedbackLine(answer.guess, answer.real, unit);
  const tickLabel = unit === 'min' ? formatMinuteTick : unit === 'R$' ? formatMoneyTick : undefined;
  return (
    <View style={{ gap: space.s3 }}>
      {spec.kind === 'instrument' ? (
        <Regua width={width} scale={spec.scale} ticks={spec.ticks} value={answer.guess} real={step >= 1 ? answer.real : undefined} tickLabel={tickLabel} />
      ) : null}
      <View style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', gap: space.s3 }}>
        <Fade show={step >= 2}>
          <Texto variant="rotulo" muted>Real</Texto>
          <View accessibilityLiveRegion="polite"><Contador value={answer.real} unit={unit} play={step >= 2} instant={instant} /></View>
        </Fade>
        <Fade show={step >= 3}>
          <View style={{ alignItems: 'flex-end' }} accessible accessibilityLabel={`${answer.score} pontos nesta rodada`}>
            <Texto variant="rotulo" muted>Rodada</Texto>
            <Text style={{ fontFamily: font.mono, fontSize: size.s28, color: answer.score > 0 ? t.accentLine : t.inkMuted, fontVariant: ['tabular-nums'] }}>
              {`+${answer.score}`}
            </Text>
          </View>
        </Fade>
      </View>
      <Fade show={step >= 3}>
        {spec.kind === 'instrument' ? <Text style={{ fontFamily: font.mono, fontSize: size.s16, color: t.ink }}>{line}</Text> : <ReguaDeErro palpite={answer.guess} real={answer.real} cota={line} width={width} />}
      </Fade>
      <Fade show={step >= 4}><Nota>{note}</Nota></Fade>
      <Fade show={step >= 4}><Botao rotulo={last ? 'Concluir' : 'Próxima'} placa={placa} onPress={onNext} /></Fade>
    </View>
  );
}
