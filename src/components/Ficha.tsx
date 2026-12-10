import { Text, View } from 'react-native';
import { border, font, radius, size, space, useCompact, useTheme, type AccentId } from '@/theme';
import { pictograms } from '@/pictograms';
import { Texto } from './Texto';

/** Cabeçalho do jogo: carimbo de prancha técnica (pictograma, nome, nível e rodada). */
export function Ficha({ id, nome, nivel, niveis, rodada, rodadas }: {
  id: AccentId; nome: string; nivel: number; niveis: number; rodada?: number; rodadas?: number;
}) {
  const t = useTheme();
  const compact = useCompact();
  const Icon = pictograms[id];
  const mono = { fontFamily: font.mono, fontSize: size.s14, color: t.ink, fontVariant: ['tabular-nums'] as const };
  return (
    <View style={{ flexDirection: 'row', alignSelf: 'flex-start', flexShrink: 1, borderWidth: border.ink, borderColor: t.ink, borderRadius: radius.sm }}>
      <View style={{ backgroundColor: t.accent, padding: compact ? space.s2 : space.s3, justifyContent: 'center' }}>
        <Icon size={24} color={t.onAccent} />
      </View>
      <View style={{ flexShrink: 1, paddingHorizontal: space.s3, paddingVertical: compact ? space.s1 : space.s2, backgroundColor: t.paperRaised, justifyContent: 'center' }}>
        <Texto variant="destaque">{nome}</Texto>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', columnGap: space.s4 }}>
          <Text style={mono}>{`Nível ${nivel} de ${niveis}`}</Text>
          {rodada != null && rodadas != null ? <Text style={mono}>{`Rodada ${rodada} de ${rodadas}`}</Text> : null}
        </View>
      </View>
    </View>
  );
}
