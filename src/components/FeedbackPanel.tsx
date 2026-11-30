import { Text, View } from 'react-native';
import { font, size, space, useTheme } from '@/theme';
import { Botao } from './Botao';
import { Contador } from './Contador';
import { Fade } from './Fade';
import { Nota } from './Nota';
import { ReguaDeErro } from './ReguaDeErro';
import { Regua } from '@/instruments/Regua';
import { feedbackLine } from '@/engine/feedback';
import type { Answer } from '@/engine/session';
import type { AnswerSpec } from '@/games/types';
import type { Unit } from '@/units/format';

/**
 * Depois de responder, uma coisa por vez: (1) instrumento mostra o real, (2) contador rola,
 * (3) régua de erro, (4) nota de contexto + "Próxima". Todos ocupam o espaço desde o início (sem pulo de layout).
 * Com instrumento (régua), os dois marcadores já mostram o erro: no lugar da régua de erro fica só a frase.
 */
export function FeedbackPanel({ answer, spec, unit, note, step, instant, width, last, onNext }: {
  answer: Answer; spec: AnswerSpec; unit: Unit; note: string; step: number; instant: boolean; width: number; last: boolean; onNext: () => void;
}) {
  const t = useTheme();
  const line = feedbackLine(answer.guess, answer.real, unit);
  return (
    <View style={{ gap: space.s3 }}>
      {spec.kind === 'instrument' ? (
        <Regua width={width} scale={spec.scale} ticks={spec.ticks} value={answer.guess} real={step >= 1 ? answer.real : undefined} />
      ) : null}
      <Fade show={step >= 2}>
        <View accessibilityLiveRegion="polite"><Contador value={answer.real} unit={unit} play={step >= 2} instant={instant} /></View>
      </Fade>
      <Fade show={step >= 3}>
        {spec.kind === 'instrument' ? <Text style={{ fontFamily: font.mono, fontSize: size.s16, color: t.ink }}>{line}</Text> : <ReguaDeErro palpite={answer.guess} real={answer.real} cota={line} width={width} />}
      </Fade>
      <Fade show={step >= 4}><Nota>{note}</Nota></Fade>
      <Fade show={step >= 4}><Botao rotulo={last ? 'Concluir' : 'Próxima'} placa onPress={onNext} /></Fade>
    </View>
  );
}
