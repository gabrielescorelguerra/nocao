import { Pressable, Text, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { border, font, radius, size, touch, useCompact, useTheme } from '@/theme';
import { Fechar } from '@/pictograms';

const rows = [['7', '8', '9'], ['4', '5', '6'], ['1', '2', '3'], [',', '0', '<']];

/**
 * Teclado numérico desenhado como uma tabela: um contorno e filetes internos, sem 12 caixas soltas.
 * Tecla pressionada inverte (ink sobre paper). Coluna da direita: unidade fixa e a tecla de resposta.
 */
export function Teclado({ unidade, onKey, onSubmit, submitLabel = 'Responder', canSubmit = true }: {
  unidade: string; onKey?: (k: string) => void; onSubmit?: () => void; submitLabel?: string; canSubmit?: boolean;
}) {
  const t = useTheme();
  const compact = useCompact();
  const h = compact ? touch.min : touch.key;
  const key = (k: string, i: number) => (
    <Pressable key={k} accessibilityRole="button" accessibilityLabel={k === '<' ? 'Apagar' : k === ',' ? 'Vírgula' : k}
      onPress={() => { Haptics.selectionAsync().catch(() => {}); onKey?.(k); }}
      style={({ pressed }) => ({ flex: 1, height: h, alignItems: 'center', justifyContent: 'center', backgroundColor: pressed ? t.ink : t.paperRaised, borderLeftWidth: i ? border.hairline : 0, borderColor: t.ink })}>
      {({ pressed }) => k === '<'
        ? <Fechar size={20} color={pressed ? t.paper : t.ink} />
        : <Text maxFontSizeMultiplier={1.2} style={{ fontFamily: font.mono, fontSize: size.s28, color: pressed ? t.paper : t.ink }}>{k}</Text>}
    </Pressable>
  );
  return (
    <View style={{ flexDirection: 'row', borderWidth: border.ink, borderColor: t.ink, borderRadius: radius.sm, overflow: 'hidden' }}>
      <View style={{ flex: 3 }}>
        {rows.map((r, i) => (
          <View key={i} style={{ flexDirection: 'row', borderTopWidth: i ? border.hairline : 0, borderColor: t.ink }}>{r.map(key)}</View>
        ))}
      </View>
      <View style={{ flex: 1.3, borderLeftWidth: border.ink, borderColor: t.ink }}>
        <View accessible accessibilityLabel={`Unidade: ${unidade}`} style={{ height: h, alignItems: 'center', justifyContent: 'center', backgroundColor: t.paper, borderBottomWidth: border.hairline, borderColor: t.ink }}>
          <Text style={{ fontFamily: font.mono, fontSize: size.s20, color: t.inkMuted }}>{unidade}</Text>
        </View>
        <Pressable accessibilityRole="button" accessibilityLabel={submitLabel} accessibilityState={{ disabled: !canSubmit }} disabled={!canSubmit}
          onPress={onSubmit}
          style={({ pressed }) => ({ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: canSubmit ? (pressed ? t.ink : t.accent) : t.paper })}>
          <Text style={{ fontFamily: font.sansBold, fontSize: size.s16, color: canSubmit ? t.onAccent : t.inkMuted }}>{submitLabel}</Text>
        </Pressable>
      </View>
    </View>
  );
}
