import { Pressable, Text, View } from 'react-native';
import { font, radius, size, space, touch, useTheme } from '@/theme';
import { Fechar } from '@/pictograms';

/**
 * Cabeçalho da sessão, em uma linha: fechar (quadrado tonal), de onde é a rodada e a contagem em Mono.
 * Ocupa o mínimo: o estímulo e o mapa são os protagonistas.
 */
export function Cabecalho({ rotulo, rodada, rodadas, onClose }: { rotulo: string; rodada: number; rodadas: number; onClose: () => void }) {
  const t = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.s3 }}>
      <Pressable accessibilityRole="button" accessibilityLabel="Fechar sessão" onPress={onClose}
        style={({ pressed }) => ({ width: touch.min, height: touch.min, borderRadius: radius.sm, backgroundColor: t.tonal, alignItems: 'center', justifyContent: 'center', opacity: pressed ? 0.7 : 1 })}>
        <Fechar size={20} color={t.ink} />
      </Pressable>
      <Text numberOfLines={1} style={{ flex: 1, fontFamily: font.sansBold, fontSize: size.s14, color: t.ink }}>{rotulo}</Text>
      <Text accessibilityLabel={`Rodada ${rodada} de ${rodadas}`} style={{ fontFamily: font.mono, fontSize: size.s14, color: t.inkMuted, fontVariant: ['tabular-nums'] }}>
        {`${String(rodada).padStart(2, '0')}/${rodadas}`}
      </Text>
    </View>
  );
}
