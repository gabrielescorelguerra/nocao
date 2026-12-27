import { Pressable, Text, View } from 'react-native';
import { font, radius, size, space, touch, useTheme } from '@/theme';

/**
 * Escolha única. `barra` divide a largura num trilho só (poucas opções curtas); sem ela, vira uma fileira que quebra linha.
 * A opção ativa usa as cores da ação principal: tinta com âmbar no claro, âmbar com tinta no escuro.
 */
export function Segmentos<T extends string>({ opcoes, valor, onChange, barra, rotulo }: {
  opcoes: readonly { id: T; nome: string }[]; valor: T; onChange: (v: T) => void; barra?: boolean; rotulo: string;
}) {
  const t = useTheme();
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel={rotulo}
      style={barra ? { flexDirection: 'row', backgroundColor: t.tonal, borderRadius: radius.sm, overflow: 'hidden' } : { flexDirection: 'row', flexWrap: 'wrap', gap: space.s2 }}>
      {opcoes.map((o) => {
        const ativo = o.id === valor;
        return (
          <Pressable key={o.id} accessibilityRole="radio" accessibilityState={{ selected: ativo }} accessibilityLabel={o.nome} onPress={() => onChange(o.id)}
            style={({ pressed }) => ({
              flex: barra ? 1 : undefined, minHeight: touch.min, paddingHorizontal: space.s3, alignItems: 'center', justifyContent: 'center', borderRadius: radius.sm,
              backgroundColor: ativo ? t.action : pressed ? t.rule : t.tonal,
            })}>
            <Text style={{ fontFamily: font.sansBold, fontSize: size.s14, color: ativo ? t.onAction : t.ink }}>{o.nome}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}
