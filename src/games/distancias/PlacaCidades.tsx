import { Text, View } from 'react-native';
import { font, radius, size, space, useTheme } from '@/theme';
import { Seta } from '@/pictograms';
import { label, type City } from './data';

/** Nível 5: placa de indicação rodoviária ocupando a largura. Filete branco interno de 2dp. */
export function PlacaCidades({ from, to }: { from: City; to: City }) {
  const t = useTheme();
  const name = { fontFamily: font.sansBold, fontSize: size.s28, color: t.onAccent } as const;
  return (
    <View accessible accessibilityLabel={`${label(from)} para ${label(to)}`}
      style={{ backgroundColor: t.accent, borderRadius: radius.sm, padding: space.s2 }}>
      <View style={{ borderWidth: 2, borderColor: t.onAccent, borderRadius: radius.sm, padding: space.s4, gap: space.s2 }}>
        <Text style={name}>{label(from)}</Text>
        <Seta size={32} color={t.onAccent} />
        <Text style={name}>{label(to)}</Text>
      </View>
    </View>
  );
}
