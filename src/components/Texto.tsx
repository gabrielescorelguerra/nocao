import { Text, type TextProps } from 'react-native';
import { font, size, useTheme } from '@/theme';

/**
 * Papéis tipográficos. Cada papel tem tamanho, entrelinha e tracking fixos: a hierarquia vem do contraste
 * de tamanho e peso, não de cor ou caixa.
 * - marca: o nome "Noção" e o número-síntese (±17%) (Jakarta 800, 64, tracking bem fechado).
 * - display: nome de tela e enunciado curto (Jakarta 800, 40, entrelinha 1,05, tracking negativo).
 * - titulo: enunciado longo e títulos de seção grandes (800, 28).
 * - pergunta: nomes em listas (800, 20).
 * - destaque: rótulo forte de linha (800, 14).
 * - corpo: texto corrido (600, 16).
 * - rotulo: legenda em caixa alta, em Mono (600, 12): datas, seções, cotas.
 */
type Variant = 'marca' | 'display' | 'titulo' | 'pergunta' | 'destaque' | 'corpo' | 'rotulo';
const variants = {
  marca: { fontFamily: font.sansBold, fontSize: size.s64, lineHeight: Math.round(size.s64 * 1.0), letterSpacing: -2.5 },
  display: { fontFamily: font.sansBold, fontSize: size.s40, lineHeight: Math.round(size.s40 * 1.08), letterSpacing: -1.2 },
  titulo: { fontFamily: font.sansBold, fontSize: size.s28, lineHeight: Math.round(size.s28 * 1.12), letterSpacing: -0.4 },
  pergunta: { fontFamily: font.sansBold, fontSize: size.s20, lineHeight: Math.round(size.s20 * 1.2), letterSpacing: -0.2 },
  destaque: { fontFamily: font.sansBold, fontSize: size.s14, lineHeight: Math.round(size.s14 * 1.35) },
  corpo: { fontFamily: font.sans, fontSize: size.s16, lineHeight: Math.round(size.s16 * 1.4) },
  rotulo: { fontFamily: font.mono, fontSize: size.s12, lineHeight: Math.round(size.s12 * 1.4), letterSpacing: 0.5, textTransform: 'uppercase' },
} as const;

export function Texto({ variant = 'corpo', muted, style, ...p }: TextProps & { variant?: Variant; muted?: boolean }) {
  const t = useTheme();
  return <Text {...p} style={[variants[variant], { color: muted ? t.inkMuted : t.ink }, style]} />;
}
