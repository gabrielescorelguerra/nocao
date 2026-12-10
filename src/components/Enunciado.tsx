import type { ReactNode } from 'react';
import { View } from 'react-native';
import { border, font, space, useTheme } from '@/theme';
import { Texto } from './Texto';

/** Limite para o enunciado em corpo de display (40): nomes mais longos usam o título (28). */
const DISPLAY_MAX = 26;

/**
 * Enunciado de rodada para jogos de texto: legenda, o nome em corpo grande e, ancorado na base do palco,
 * o bloco de dados (referência, medidas). O vão entre os dois é deliberado: separa o que se pergunta do que se dá.
 */
export function Enunciado({ rotulo, titulo, dados }: { rotulo: string; titulo: string; dados?: ReactNode }) {
  const t = useTheme();
  return (
    <View style={{ flex: 1, minHeight: 160 }}>
      <View style={{ gap: space.s2 }}>
        <Texto variant="rotulo" muted>{rotulo}</Texto>
        <Texto variant={titulo.length <= DISPLAY_MAX ? 'display' : 'titulo'} accessibilityRole="header">{titulo}</Texto>
      </View>
      {dados ? (
        <View style={{ marginTop: 'auto', paddingTop: space.s3, borderTopWidth: border.hairline, borderColor: t.rule, gap: space.s1 }}>{dados}</View>
      ) : null}
    </View>
  );
}

/** Linha de dado do enunciado: legenda à esquerda, valor em Mono à direita. */
export function Dado({ rotulo, valor }: { rotulo: string; valor: string }) {
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', gap: space.s4 }}>
      <Texto variant="corpo" muted style={{ flexShrink: 1 }}>{rotulo}</Texto>
      <Texto variant="corpo" style={{ fontFamily: font.mono }}>{valor}</Texto>
    </View>
  );
}
