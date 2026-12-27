import { View } from 'react-native';
import { radius, space, useTheme } from '@/theme';
import type { Dias as MapaDias } from '@/engine/diario';

const POR_LINHA = 14, VAO = space.s1;

/** 1 a 9 rodadas, 10 a 29, 30 ou mais. */
export const tomDoDia = (rodadas: number) => (rodadas >= 30 ? 2 : rodadas >= 10 ? 1 : 0);

/**
 * Os dias do mês em quadradinhos, duas semanas por linha com um respiro no meio.
 * O tom âmbar cresce com as rodadas; hoje tem contorno; os dias que não chegaram são só o contorno apagado.
 */
export function Dias({ lista, dias, hoje, width }: { lista: readonly string[]; dias: MapaDias; hoje: string; width: number }) {
  const t = useTheme();
  const lado = Math.min(28, Math.floor((width - VAO * (POR_LINHA - 1) - space.s3) / POR_LINHA));
  const treinados = lista.filter((d) => dias[d]).length;
  const linhas = Array.from({ length: Math.ceil(lista.length / POR_LINHA) }, (_, i) => lista.slice(i * POR_LINHA, (i + 1) * POR_LINHA));
  return (
    <View accessible accessibilityLabel={`${treinados} dias treinados de ${lista.filter((d) => d <= hoje).length}`} style={{ gap: VAO }}>
      {linhas.map((l) => (
        <View key={l[0]} style={{ flexDirection: 'row', gap: VAO }}>
          {l.map((d, i) => {
            const n = dias[d] ?? 0, futuro = d > hoje;
            return (
              <View key={d} style={{
                width: lado, height: lado, borderRadius: radius.sm, marginRight: i === 6 ? space.s3 : 0,
                backgroundColor: n ? t.curvas.dias[tomDoDia(n)] : futuro ? 'transparent' : t.tonal,
                borderWidth: d === hoje ? 2 : futuro ? 1 : 0, borderColor: d === hoje ? t.ink : t.rule,
              }} />
            );
          })}
        </View>
      ))}
    </View>
  );
}
