import { useEffect } from 'react';
import Animated, { Easing, useAnimatedProps, useSharedValue, withTiming } from 'react-native-reanimated';
import Svg, { Circle, G, Line, Path, Text as SvgText } from 'react-native-svg';
import { font, svgFont, useTheme } from '@/theme';
import { anelDe, BORDA, nomeAnel, posicao, RAIOS, ROTULOS_ANEIS, tendencia } from '@/engine/mapa';
import { desvio } from '@/engine/feedback';
import { valorCurto } from '@/engine/entrada';
import type { Unit } from '@/units/format';
import { blob } from './blob';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);
const ANEIS = [BORDA, ...[...RAIOS].reverse()]; // de fora para dentro, na ordem das cores do tema
const QUEDA_MS = 520;

/** Centro e raio unitário do mapa. Em caixas baixas a elipse abre na horizontal, que é o eixo do erro. */
function geometria(w: number, h: number) {
  const folga = 1.03;
  const uy = Math.min(h / 2, w / 2) / (BORDA * folga);
  const ux = Math.min(w / 2 / (BORDA * folga), uy * 1.4);
  return { cx: w / 2, cy: h / 2, ux, uy };
}

/** Texto com halo do papel: a curva para antes da letra. O SVG do RN não tem paint-order, daí as duas camadas. */
function Rotulo({ x, y, cor, anchor = 'middle', tamanho = svgFont, children }: { x: number; y: number; cor: string; anchor?: 'start' | 'middle' | 'end'; tamanho?: number; children: string }) {
  const t = useTheme();
  const p = { x, y, fontSize: tamanho, fontFamily: font.monoBold, textAnchor: anchor };
  return (
    <G>
      <SvgText {...p} fill={t.paper} stroke={t.paper} strokeWidth={6} strokeLinejoin="round">{children}</SvgText>
      <SvgText {...p} fill={cor}>{children}</SvgText>
    </G>
  );
}

function Aneis({ w, h }: { w: number; h: number }) {
  const t = useTheme();
  const g = geometria(w, h);
  return <>{ANEIS.map((r, i) => <Path key={r} d={blob(r * g.ux, r * g.uy, g.cx, g.cy)} fill="none" stroke={t.curvas.aneis[i]} strokeWidth={1.5} />)}</>;
}

/** O cume: um X, como o ponto cotado de uma carta topográfica. */
function Cume({ x, y, tam = 5 }: { x: number; y: number; tam?: number }) {
  const t = useTheme();
  return <Path d={`M${x - tam} ${y - tam}L${x + tam} ${y + tam}M${x + tam} ${y - tam}L${x - tam} ${y + tam}`} stroke={t.ink} strokeWidth={2.5} strokeLinecap="round" />;
}

/** O palpite entra pela borda e para no seu anel. */
function Queda({ x, y, cx, cy, cor, instant }: { x: number; y: number; cx: number; cy: number; cor: string; instant: boolean }) {
  const p = useSharedValue(instant ? 1 : 0);
  useEffect(() => { p.set(instant ? 1 : withTiming(1, { duration: QUEDA_MS, easing: Easing.out(Easing.cubic) })); }, [instant, p]);
  const d = Math.hypot(x - cx, y - cy) || 1;
  const fora = Math.max(cx, cy) * 1.1;
  const [x0, y0] = [cx + ((x - cx || -1) / d) * fora, cy + ((y - cy) / d) * fora];
  const props = useAnimatedProps(() => ({ cx: x0 + (x - x0) * p.value, cy: y0 + (y - y0) * p.value }));
  return <AnimatedCircle r={8} fill={cor} animatedProps={props} />;
}

/**
 * Mapa de uma resposta. O real é o cume; o palpite cai no anel do seu erro, à esquerda se foi para menos, à direita se foi para mais.
 * Os rótulos dos anéis e do real ficam no lado oposto ao palpite, para nada se sobrepor.
 * `antes` (revisão): o palpite antigo, tracejado, com o caminho até o novo.
 */
export function MapaResposta({ width, height, guess, real, unit, seed, antes, step, instant }: {
  width: number; height: number; guess: number; real: number; unit: Unit; seed: string; antes?: number; step: number; instant: boolean;
}) {
  const t = useTheme();
  const { cx, cy, ux, uy } = geometria(width, height);
  const ponto = (v: number) => { const p = posicao(v, real, seed); return { x: cx + p.x * ux, y: cy + p.y * uy }; };
  const voce = ponto(guess);
  const velho = antes != null && antes !== guess ? ponto(antes) : undefined;
  const lado = guess < real ? -1 : 1; // onde o palpite está
  const op = -lado; // lado livre
  const anel = anelDe(guess, real);

  // Rótulo do palpite: para fora se couber; senão, acima ou abaixo do ponto, sem sair da tela.
  const rotular = (p: { x: number; y: number }, texto: string) => {
    const larg = texto.length * svgFont * 0.62;
    const s = p.x < cx ? -1 : 1;
    const cabe = s < 0 ? p.x - 14 - larg > 4 : p.x + 14 + larg < width - 4;
    if (cabe) return { x: p.x + s * 14, y: p.y + 4, anchor: s < 0 ? 'end' as const : 'start' as const };
    return { x: Math.min(width - larg / 2 - 4, Math.max(larg / 2 + 4, p.x)), y: p.y < cy ? p.y - 15 : p.y + 24, anchor: 'middle' as const };
  };
  const tVoce = `${velho ? 'AGORA' : 'VOCÊ'} ${valorCurto(guess, unit)}`;
  const tVelho = velho ? `ANTES ${valorCurto(antes!, unit)}` : '';
  const rVoce = rotular(voce, tVoce);
  let rVelho = velho ? rotular(velho, tVelho) : undefined;
  if (rVelho && Math.abs(rVelho.y - rVoce.y) < 16) rVelho = { ...rVelho, y: rVoce.y + (velho!.y >= voce.y ? 18 : -18) };

  return (
    <Svg width={width} height={height} accessible accessibilityLabel={`Mapa de erro: real ${valorCurto(real, unit)}, você ${valorCurto(guess, unit)}, ${nomeAnel(anel)}, ${desvio(guess, real)}`}>
      <Aneis w={width} h={height} />
      {RAIOS.map((r, i) => {
        const a = (-Math.PI / 2) + op * (i === 0 ? 0.35 : 0.62); // descem do topo para o lado livre
        return <Rotulo key={r} x={cx + r * ux * Math.cos(a)} y={cy + r * uy * Math.sin(a) + 4} cor={t.curvas.rotulos[i]}>{ROTULOS_ANEIS[i]}</Rotulo>;
      })}
      {velho ? (
        <G>
          <Line x1={velho.x} y1={velho.y} x2={voce.x} y2={voce.y} stroke={t.inkMuted} strokeWidth={1.5} strokeDasharray={[2, 4]} />
          <Circle cx={velho.x} cy={velho.y} r={7} fill={t.paper} stroke={t.accentLine} strokeWidth={2} strokeDasharray={[3, 3]} />
        </G>
      ) : null}
      <Queda key={seed} x={voce.x} y={voce.y} cx={cx} cy={cy} cor={t.accentLine} instant={instant} />
      {step >= 2 ? (
        <G>
          <Cume x={cx} y={cy} />
          {rVelho ? <Rotulo {...rVelho} cor={t.inkMuted}>{tVelho}</Rotulo> : null}
          <Rotulo {...rVoce} cor={t.accentLine}>{tVoce}</Rotulo>
          <Rotulo x={cx + op * 13} y={cy + 6} anchor={op < 0 ? 'end' : 'start'} cor={t.ink} tamanho={svgFont + 2}>{valorCurto(real, unit)}</Rotulo>
        </G>
      ) : null}
    </Svg>
  );
}

export type Ponto = { x: number; y: number; cor: string };

/** Mapa de muitos palpites: a nuvem, o cume e a seta da tendência. `mini` tira os textos e engrossa menos. */
export function MapaNuvem({ width, height, pontos, vies, mini, rotulo, margem = 0 }: { width: number; height: number; pontos: readonly Ponto[]; vies: number; mini?: boolean; rotulo: string; /** Afastamento dos textos quando o mapa sangra até a borda da tela. */ margem?: number }) {
  const t = useTheme();
  const { cx, cy, ux, uy } = geometria(width, height);
  const seta = tendencia([vies]).dx * ux;
  const forte = Math.abs(vies) >= 0.05 && Math.abs(seta) > (mini ? 5 : 12);
  const s = Math.sign(seta), k = mini ? 3 : 7;
  return (
    <Svg width={width} height={height} accessible accessibilityLabel={rotulo}>
      <Aneis w={width} h={height} />
      {mini ? null : (
        <G>
          <Line x1={cx - BORDA * ux} y1={cy} x2={cx + BORDA * ux} y2={cy} stroke={t.rule} strokeWidth={1.5} strokeDasharray={[3, 5]} />
          {RAIOS.slice(1).map((r, i) => <Rotulo key={r} x={cx} y={cy - r * uy + 4} cor={t.curvas.rotulos[i + 1]}>{ROTULOS_ANEIS[i + 1]}</Rotulo>)}
        </G>
      )}
      {pontos.map((p, i) => <Circle key={i} cx={cx + p.x * ux} cy={cy + p.y * uy} r={mini ? 3.5 : 6} fill={p.cor} stroke={t.paper} strokeWidth={mini ? 1 : 1.5} />)}
      {forte ? (
        <Path d={`M${cx} ${cy}h${seta}M${cx + seta - s * k} ${cy - k}L${cx + seta} ${cy}L${cx + seta - s * k} ${cy + k}`} fill="none" stroke={t.summit} strokeWidth={mini ? 2 : 3} strokeLinecap="round" strokeLinejoin="round" />
      ) : <Cume x={cx} y={cy} tam={mini ? 3 : 5} />}
      {mini ? null : (
        <G>
          <Rotulo x={margem} y={height - 4} anchor="start" cor={t.inkMuted}>a menos</Rotulo>
          <Rotulo x={width - margem} y={height - 4} anchor="end" cor={t.inkMuted}>a mais</Rotulo>
        </G>
      )}
    </Svg>
  );
}
