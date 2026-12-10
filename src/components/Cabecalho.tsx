import { Pressable, Text, View } from 'react-native';
import { font, size, space, touch, useTheme } from '@/theme';
import { Fechar } from '@/pictograms';
import { Progresso } from './Progresso';

/**
 * Cabeçalho da sessão, em uma linha: fechar, jogo e nível, rodada e pontos acumulados.
 * Abaixo, a faixa de rodadas. Ocupa o mínimo: o palco é o protagonista.
 */
export function Cabecalho({ jogo, nivel, nomeNivel, rodada, rodadas, scores, onClose }: {
  jogo: string; nivel: number; nomeNivel: string; rodada: number; rodadas: number; scores: readonly number[]; onClose: () => void;
}) {
  const t = useTheme();
  const total = scores.reduce((a, b) => a + b, 0);
  const mono = { fontFamily: font.mono, fontSize: size.s14, color: t.ink, fontVariant: ['tabular-nums' as const] };
  return (
    <View style={{ gap: space.s2 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.s2 }}>
        <Pressable accessibilityRole="button" accessibilityLabel="Fechar sessão" onPress={onClose}
          style={({ pressed }) => ({ width: touch.min, height: touch.min, marginLeft: -space.s3, alignItems: 'center', justifyContent: 'center', opacity: pressed ? 0.6 : 1 })}>
          <Fechar size={22} color={t.ink} />
        </Pressable>
        <View style={{ flex: 1 }} accessible accessibilityLabel={`${jogo}, nível ${nivel}, ${nomeNivel}`}>
          <Text numberOfLines={1} style={{ fontFamily: font.sansBold, fontSize: size.s14, color: t.ink }}>{jogo}</Text>
          <Text numberOfLines={1} style={{ fontFamily: font.mono, fontSize: size.s12, color: t.inkMuted }}>{`N${nivel} · ${nomeNivel}`}</Text>
        </View>
        <View style={{ alignItems: 'flex-end' }} accessible accessibilityLabel={`Rodada ${rodada} de ${rodadas}, ${total} pontos`}>
          <Text style={mono}>{`${String(rodada).padStart(2, '0')}/${rodadas}`}</Text>
          <Text style={[mono, { fontSize: size.s12, color: t.inkMuted }]}>{`${total} pts`}</Text>
        </View>
      </View>
      <Progresso total={rodadas} scores={scores} current={rodada - 1} />
    </View>
  );
}
