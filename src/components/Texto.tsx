import { Text, type TextProps } from 'react-native';
import { font, size, useTheme } from '@/theme';

type Variant = 'rotulo' | 'corpo' | 'titulo' | 'pergunta' | 'destaque';
const variants = {
  rotulo: { fontFamily: font.sans, fontSize: size.s12, letterSpacing: 0.6, textTransform: 'uppercase' },
  corpo: { fontFamily: font.sans, fontSize: size.s16 },
  titulo: { fontFamily: font.sansBold, fontSize: size.s28 },
  pergunta: { fontFamily: font.sansBold, fontSize: size.s20 },
  destaque: { fontFamily: font.sansBold, fontSize: size.s14 },
} as const;

export function Texto({ variant = 'corpo', muted, style, ...p }: TextProps & { variant?: Variant; muted?: boolean }) {
  const t = useTheme();
  return <Text {...p} style={[variants[variant], { color: muted ? t.inkMuted : t.ink }, style]} />;
}
