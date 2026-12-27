import { Text } from 'react-native';
import { font, size, useTheme } from '@/theme';

/** Nota de contexto depois da resposta: texto corrido, mais leve que o resto. */
export function Nota({ children }: { children: string }) {
  const t = useTheme();
  return <Text style={{ fontFamily: font.sans, fontSize: size.s14, lineHeight: Math.round(size.s14 * 1.45), color: t.inkMuted }}>{children}</Text>;
}
