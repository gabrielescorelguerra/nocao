import { View } from 'react-native';
import { accents, radius, useTheme } from '@/theme';
import { pictograms } from '@/pictograms';
import type { AvatarId } from '@/engine/profile';

/** Avatar do perfil: pictograma de um jogo sobre o acento dele. Quadrado, canto de 4dp. */
export function Avatar({ id, size = 48 }: { id: AvatarId; size?: number }) {
  const t = useTheme();
  const Icon = pictograms[id];
  return (
    <View style={{ width: size, height: size, borderRadius: radius.sm, backgroundColor: accents[id].light, alignItems: 'center', justifyContent: 'center' }}>
      <Icon size={Math.round(size / 2)} color={t.onAccent} />
    </View>
  );
}
