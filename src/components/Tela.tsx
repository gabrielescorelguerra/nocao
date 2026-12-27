import type { ReactNode } from 'react';
import { ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { maxColumn, screenMargin, space, useTheme } from '@/theme';
import { Texto } from './Texto';
import { Voltar } from './Voltar';

/** Tela fora da sessão: volta ao início, título grande e conteúdo que rola numa coluna. Sem cartões e sem navegação inferior. */
export function Tela({ titulo, canto, children }: { titulo: string; canto?: ReactNode; children: ReactNode }) {
  const t = useTheme();
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: t.paper }}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ width: '100%', maxWidth: maxColumn, alignSelf: 'center', paddingHorizontal: screenMargin, paddingTop: space.s2, paddingBottom: space.s12, gap: space.s6 }}>
        <View style={{ gap: space.s2 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}><Voltar />{canto}</View>
          <Texto variant="display" accessibilityRole="header">{titulo}</Texto>
        </View>
        {children}
      </ScrollView>
    </SafeAreaView>
  );
}

/** Título de seção: nome à esquerda, dado-síntese à direita. */
export function Secao({ titulo, dado, children }: { titulo: string; dado?: ReactNode; children: ReactNode }) {
  return (
    <View style={{ gap: space.s3 }}>
      <View style={{ flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', gap: space.s3 }}>
        <Texto variant="destaque" accessibilityRole="header" style={{ flexShrink: 1 }}>{titulo}</Texto>
        {typeof dado === 'string' ? <Texto variant="rotulo" muted>{dado}</Texto> : dado}
      </View>
      {children}
    </View>
  );
}
