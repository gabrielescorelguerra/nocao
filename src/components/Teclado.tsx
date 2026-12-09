import { Pressable, Text, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { border, font, radius, size, space, touch, useCompact, useTheme } from '@/theme';
import { Fechar } from '@/pictograms';

const rows = [['7', '8', '9'], ['4', '5', '6'], ['1', '2', '3'], [',', '0', '<']];

/**
 * Teclado numérico próprio: teclas de 56dp, Mono, vírgula decimal. Coluna da direita:
 * tecla de unidade fixa (sempre visível, não responde ao toque) e a tecla de resposta.
 */
export function Teclado({ unidade, onKey, onSubmit, submitLabel = 'Responder', canSubmit = true }: {
  unidade: string; onKey?: (k: string) => void; onSubmit?: () => void; submitLabel?: string; canSubmit?: boolean;
}) {
  const t = useTheme();
  const compact = useCompact();
  const base = { height: compact ? touch.min : touch.key, alignItems: 'center', justifyContent: 'center', borderRadius: radius.sm, borderWidth: border.ink } as const;
  const key = (k: string) => (
    <Pressable key={k} accessibilityRole="button" accessibilityLabel={k === '<' ? 'Apagar' : k === ',' ? 'Vírgula' : k}
      onPress={() => { Haptics.selectionAsync().catch(() => {}); onKey?.(k); }}
      style={[base, { flex: 1, borderColor: t.ink, backgroundColor: t.paperRaised }]}>
      {k === '<' ? <Fechar size={20} color={t.ink} /> : <Text maxFontSizeMultiplier={1.2} style={{ fontFamily: font.mono, fontSize: size.s28, color: t.ink }}>{k}</Text>}
    </Pressable>
  );
  return (
    <View style={{ flexDirection: 'row', gap: space.s2 }}>
      <View style={{ flex: 3, gap: space.s2 }}>
        {rows.map((r, i) => <View key={i} style={{ flexDirection: 'row', gap: space.s2 }}>{r.map(key)}</View>)}
      </View>
      <View style={{ flex: 1.3, gap: space.s2 }}>
        <View accessible accessibilityLabel={`Unidade: ${unidade}`} style={[base, { borderColor: t.rule, backgroundColor: t.paper }]}>
          <Text style={{ fontFamily: font.mono, fontSize: size.s20, color: t.inkMuted }}>{unidade}</Text>
        </View>
        <Pressable accessibilityRole="button" accessibilityLabel={submitLabel} accessibilityState={{ disabled: !canSubmit }} disabled={!canSubmit}
          onPress={onSubmit}
          style={[base, { flex: 1, height: undefined, borderWidth: 0, backgroundColor: canSubmit ? t.accent : t.rule }]}>
          <Text style={{ fontFamily: font.sansBold, fontSize: size.s16, color: canSubmit ? t.onAccent : t.inkMuted }}>{submitLabel}</Text>
        </Pressable>
      </View>
    </View>
  );
}
