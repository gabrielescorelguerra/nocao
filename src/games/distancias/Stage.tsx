import { useState } from 'react';
import { View } from 'react-native';
import { font, space, useCompact } from '@/theme';
import { Texto } from '@/components/Texto';
import { formatQuantity } from '@/units/format';
import { anchor, label } from './data';
import { MapaBrasil } from './MapaBrasil';
import { PlacaCidades } from './PlacaCidades';
import type { DistRound } from './rounds';

/** Palco do jogo: o que se vê acima da área de resposta, por nível. Ocupa o espaço que sobrar. */
export function Stage({ round, level, revealed, width }: { round: DistRound; level: number; revealed: boolean; width: number }) {
  const { from, to, pair } = round;
  const compact = useCompact();
  const [box, setBox] = useState({ w: 0, h: 0 });
  // Níveis 1-3: rota traçada desde o início. Nível 4: só os pontos até responder. Nível 5: sem mapa até responder.
  const showMap = level <= 4 || revealed;
  const route = level <= 3 || revealed ? pair.d : undefined;
  return (
    <View style={{ flex: 1, width, gap: space.s3, minHeight: compact ? 200 : 260 }}>
      {level === 5 ? <PlacaCidades from={from} to={to} /> : (
        <View style={{ gap: space.s1 }}>
          <Texto variant="rotulo" muted>Qual é a distância por estrada?</Texto>
          <Texto variant="titulo" accessibilityRole="header">{`${label(from)} → ${label(to)}`}</Texto>
          {level === 1 ? <Texto variant="corpo" muted style={{ fontFamily: font.mono }}>{`${anchor.label}: ${formatQuantity(anchor.km, 'km', 0)}`}</Texto> : null}
        </View>
      )}
      <View style={{ flex: 1 }} onLayout={(e) => setBox({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}>
        {showMap && box.h > 60 ? (
          // Solto do fluxo: o tamanho do mapa segue o vão, nunca o contrário.
          <View style={{ position: 'absolute' }}>
            <MapaBrasil key={`${round.id}:${route ? 'r' : 'p'}`} width={box.w} height={box.h} from={from} to={to} route={route} scaleBarKm={level === 1 ? 500 : undefined} />
          </View>
        ) : null}
      </View>
    </View>
  );
}
