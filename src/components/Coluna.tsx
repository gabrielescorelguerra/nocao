import type { ReactNode } from 'react';
import { View } from 'react-native';
import { maxColumn } from '@/theme';

/** Coluna de conteúdo: ocupa a tela até `maxColumn` e fica centrada em telas grandes. */
export function Coluna({ children }: { children: ReactNode }) {
  return <View style={{ flex: 1, width: '100%', maxWidth: maxColumn, alignSelf: 'center' }}>{children}</View>;
}
