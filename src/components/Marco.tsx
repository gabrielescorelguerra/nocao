import { View } from 'react-native';
import { border, radius, space, useTheme } from '@/theme';
import { Texto } from './Texto';
import type { ReactNode } from 'react';

/** Fim de sessão: bloco retangular com faixa mark no topo. Nunca anel de progresso. */
export function Marco({ rotulo, children }: { rotulo: string; children: ReactNode }) {
  const t = useTheme();
  return (
    <View style={{ borderWidth: border.ink, borderColor: t.ink, borderRadius: radius.sm, backgroundColor: t.paperRaised, overflow: 'hidden' }}>
      <View style={{ height: space.s3, backgroundColor: t.mark, borderBottomWidth: border.ink, borderColor: t.ink }} />
      <View style={{ padding: space.s4, gap: space.s1 }}>
        <Texto variant="rotulo" muted>{rotulo}</Texto>
        {children}
      </View>
    </View>
  );
}
