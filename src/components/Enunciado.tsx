import { useState, type ReactNode } from 'react';
import { View } from 'react-native';
import { border, font, space, useTheme } from '@/theme';
import { Curvas } from './Curvas';
import { Texto } from './Texto';

/** Limite para o enunciado em corpo de display (40): nomes mais longos usam o título (28). */
const DISPLAY_MAX = 26;

/**
 * Enunciado de rodada para jogos de texto: legenda, o nome em corpo grande e, ancorado na base do palco,
 * o bloco de dados (referência, medidas). O vão entre os dois separa o que se pergunta do que se dá.
 */
export function Enunciado({ rotulo, titulo, dados }: { rotulo: string; titulo: string; dados?: ReactNode }) {
  const t = useTheme();
  const [vao, setVao] = useState({ w: 0, h: 0 });
  return (
    <View style={{ flex: 1, minHeight: 160 }}>
      <View style={{ gap: space.s2 }}>
        <Texto variant="rotulo" muted>{rotulo}</Texto>
        <Texto variant={titulo.length <= DISPLAY_MAX ? 'display' : 'titulo'} accessibilityRole="header">{titulo}</Texto>
      </View>
      {/* O mapa ainda apagado, no vão entre a pergunta e a resposta: é nele que o palpite vai cair. */}
      <View style={{ flex: 1 }} pointerEvents="none" onLayout={(e) => setVao({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}>
        {vao.h > 140 ? <Curvas width={vao.w} height={vao.h} cx={vao.w / 2} cy={vao.h / 2} cor={t.rule} forca={1.7} raios={[1, 0.74, 0.5, 0.29, 0.12].map((k) => k * (Math.min(vao.w, vao.h) / 2 - space.s3))} /> : null}
      </View>
      {dados ? (
        <View style={{ paddingTop: space.s3, borderTopWidth: border.hairline, borderColor: t.rule, gap: space.s1 }}>{dados}</View>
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
