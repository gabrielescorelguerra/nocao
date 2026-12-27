import { Pressable, Text, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { border, font, radius, size, touch, useCompact, useTheme } from '@/theme';

/**
 * Teclado numérico como uma tabela: filetes internos, sem 12 caixas soltas.
 * O canto esquerdo muda com a unidade: vírgula para dinheiro, "000" para números grandes.
 */
export function Teclado({ decimal, onKey }: { decimal?: boolean; onKey?: (k: string) => void }) {
  const t = useTheme();
  const h = useCompact() ? touch.min : touch.key;
  const rows = [['1', '2', '3'], ['4', '5', '6'], ['7', '8', '9'], [decimal ? ',' : '000', '0', '<']];
  const nome = (k: string) => (k === '<' ? 'Apagar' : k === ',' ? 'Vírgula' : k === '000' ? 'Três zeros' : k);
  return (
    <View style={{ borderWidth: border.hairline, borderColor: t.rule, borderRadius: radius.sm, overflow: 'hidden', backgroundColor: t.paperRaised }}>
      {rows.map((r, i) => (
        <View key={i} style={{ flexDirection: 'row', borderTopWidth: i ? border.hairline : 0, borderColor: t.rule }}>
          {r.map((k, j) => (
            <Pressable key={k} accessibilityRole="button" accessibilityLabel={nome(k)}
              onPress={() => { Haptics.selectionAsync().catch(() => {}); onKey?.(k); }}
              style={({ pressed }) => ({ flex: 1, height: h, alignItems: 'center', justifyContent: 'center', backgroundColor: pressed ? t.tonal : 'transparent', borderLeftWidth: j ? border.hairline : 0, borderColor: t.rule })}>
              <Text maxFontSizeMultiplier={1.2} style={k === '<' ? { fontFamily: font.sansBold, fontSize: size.s14, color: t.ink } : { fontFamily: font.mono, fontSize: size.s20, color: t.ink }}>
                {k === '<' ? 'Apagar' : k}
              </Text>
            </Pressable>
          ))}
        </View>
      ))}
    </View>
  );
}
