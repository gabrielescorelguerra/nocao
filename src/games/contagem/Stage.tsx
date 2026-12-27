import { useMemo, useState } from 'react';
import { View } from 'react-native';
import Svg, { Circle, Rect } from 'react-native-svg';
import { radius, space, useCompact, useTheme } from '@/theme';
import { Texto } from '@/components/Texto';
import { layoutScene } from './scene';
import type { ContagemRound } from './rounds';

/** A cena fica sempre visível. O número real nunca aparece antes da resposta. */
export function Stage({ round, level }: { round: ContagemRound; level: number; revealed: boolean; width: number }) {
  const t = useTheme();
  const compact = useCompact();
  const [box, setBox] = useState({ w: 0, h: 0 });
  const scene = useMemo(
    () => (box.w > 0 && box.h > 0 ? layoutScene(round.kind, round.answer, round.seed, box.w, box.h) : null),
    [round.kind, round.answer, round.seed, box.w, box.h],
  );
  return (
    <View style={{ flex: 1, gap: space.s3, minHeight: compact ? 220 : 280 }}>
      <Texto variant="rotulo" muted>{level === 1 ? 'Quantos pontos? · Fileiras de 10' : round.kind === 'multidao' ? 'Quantas pessoas?' : 'Quantos pontos?'}</Texto>
      {/* A janela do estímulo: uma folha sobre o fundo. */}
      <View style={{ flex: 1, backgroundColor: t.paperRaised, borderRadius: radius.sm, overflow: 'hidden' }} onLayout={(e) => setBox({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}>
        {scene ? (
          <Svg width={box.w} height={box.h} accessibilityLabel="Cena a contar">
            {round.kind !== 'multidao' ? scene.marks.map((m, i) => <Circle key={i} cx={m.x} cy={m.y} r={scene.size / 2} fill={t.accentLine} />) : null}
            {round.kind === 'multidao' ? scene.marks.flatMap((m, i) => [
              <Circle key={`h${i}`} cx={m.x} cy={m.y - scene.size * 0.28} r={scene.size * 0.17} fill={t.accentLine} />,
              <Rect key={`b${i}`} x={m.x - scene.size * 0.22} y={m.y - scene.size * 0.08} width={scene.size * 0.44} height={scene.size * 0.5} fill={t.accentLine} />,
            ]) : null}
          </Svg>
        ) : null}
      </View>
    </View>
  );
}
