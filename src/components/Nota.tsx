import { Text } from 'react-native';
import { font, size, useTheme } from '@/theme';

/** Nota de rodapé de contexto: única aparição da serifada itálica. */
export function Nota({ children }: { children: string }) {
  const t = useTheme();
  return <Text style={{ fontFamily: font.serifItalic, fontSize: size.s16, color: t.inkMuted }}>{children}</Text>;
}
