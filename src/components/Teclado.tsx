import { Pressable, Text, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { border, font, radius, size, space, touch, useTheme } from '@/theme';
import { Fechar } from '@/pictograms';

const rows = [['7', '8', '9'], ['4', '5', '6'], ['1', '2', '3'], [',', '0', '<']];

/** Teclado numérico próprio: teclas de 56dp, Mono, vírgula decimal e unidade fixa visível. */
export function Teclado({ unidade, onKey }: { unidade: string; onKey?: (k: string) => void }) {
  const t = useTheme();
  const key = (k: string) => (
    <Pressable key={k} accessibilityRole="button" accessibilityLabel={k === '<' ? 'Apagar' : k}
      onPress={() => { Haptics.selectionAsync().catch(() => {}); onKey?.(k); }}
      style={{ flex: 1, height: touch.key, alignItems: 'center', justifyContent: 'center', borderWidth: border.ink, borderColor: t.ink, borderRadius: radius.sm, backgroundColor: t.paperRaised }}>
      {k === '<' ? <Fechar size={20} color={t.ink} /> : <Text style={{ fontFamily: font.mono, fontSize: size.s28, color: t.ink }}>{k}</Text>}
    </Pressable>
  );
  return (
    <View style={{ gap: space.s2 }}>
      {rows.map((r, i) => <View key={i} style={{ flexDirection: 'row', gap: space.s2 }}>{r.map(key)}</View>)}
      <Text style={{ fontFamily: font.mono, fontSize: size.s14, color: t.inkMuted }}>{`unidade fixa: ${unidade}`}</Text>
    </View>
  );
}
