import { useState } from 'react';
import { Link } from 'expo-router';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { border, font, maxColumn, radius, screenMargin, size, space, ThemeProvider, touch, useTheme } from '@/theme';
import { Texto } from '@/components/Texto';
import { Avatar } from '@/components/Avatar';
import { Quantidade } from '@/components/Quantidade';
import { games } from '@/games/registry';
import { AVATARS, MAX_NAME, normalizeName, THEME_MODES, type ThemeMode } from '@/engine/profile';
import { gameStats } from '@/engine/stats';
import { profileStore, progressStore, useProfile, useProgressVersion } from '@/engine/store';
import { formatPercent } from '@/units/format';

const modeLabel: Record<ThemeMode, string> = { sistema: 'Sistema', claro: 'Claro', escuro: 'Escuro' };

function Secao({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  return (
    <View style={{ gap: space.s2 }}>
      <Texto variant="rotulo" muted>{titulo}</Texto>
      {children}
    </View>
  );
}

function Opcao({ rotulo, ativo, onPress }: { rotulo: string; ativo: boolean; onPress: () => void }) {
  const t = useTheme();
  return (
    <Pressable accessibilityRole="radio" accessibilityState={{ selected: ativo }} accessibilityLabel={rotulo} onPress={onPress}
      style={{ flex: 1, minHeight: touch.min, alignItems: 'center', justifyContent: 'center', borderRadius: radius.sm, borderWidth: border.ink,
        borderColor: ativo ? t.ink : t.rule, backgroundColor: ativo ? t.ink : 'transparent' }}>
      <Text style={{ fontFamily: font.sansBold, fontSize: size.s16, color: ativo ? t.paper : t.ink }}>{rotulo}</Text>
    </Pressable>
  );
}

function Tela() {
  const t = useTheme();
  const profile = useProfile();
  const store = profileStore();
  const [name, setName] = useState(profile.name);
  useProgressVersion();

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: t.paper }}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ width: '100%', maxWidth: maxColumn, alignSelf: 'center', padding: screenMargin, paddingBottom: space.s12, gap: space.s6 }}>
        <Link href="/" asChild>
          <Pressable accessibilityRole="link" accessibilityLabel="Voltar ao caderno" style={{ minHeight: touch.min, justifyContent: 'center', alignSelf: 'flex-start' }}>
            <Texto variant="corpo" muted>Caderno</Texto>
          </Pressable>
        </Link>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.s4 }}>
          <Avatar id={profile.avatar} size={64} />
          <View style={{ flex: 1 }}>
            <Texto variant="rotulo" muted>Perfil</Texto>
            <Texto variant="titulo" numberOfLines={2}>{profile.name || 'Sem nome'}</Texto>
          </View>
        </View>

        <Secao titulo="Nome">
          <TextInput value={name} onChangeText={(v) => { setName(v.slice(0, MAX_NAME)); store.set({ name: v }); }}
            onEndEditing={() => setName(normalizeName(name))}
            placeholder="Como quer ser chamado" placeholderTextColor={t.inkMuted} maxLength={MAX_NAME} autoCapitalize="words" autoCorrect={false}
            accessibilityLabel="Nome"
            style={{ minHeight: touch.min, paddingHorizontal: space.s3, borderWidth: border.ink, borderColor: t.ink, borderRadius: radius.sm, backgroundColor: t.paperRaised, color: t.ink, fontFamily: font.sans, fontSize: size.s16 }} />
        </Secao>

        <Secao titulo="Avatar">
          <View accessibilityRole="radiogroup" style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.s2 }}>
            {AVATARS.map((a, i) => {
              const ativo = a === profile.avatar;
              return (
                <Pressable key={a} accessibilityRole="radio" accessibilityState={{ selected: ativo }} accessibilityLabel={`Avatar ${i + 1}`} onPress={() => store.set({ avatar: a })}
                  style={{ width: touch.key + space.s2, height: touch.key + space.s2, alignItems: 'center', justifyContent: 'center', borderRadius: radius.sm, borderWidth: border.ink, borderColor: ativo ? t.ink : t.rule }}>
                  <Avatar id={a} size={touch.min} />
                </Pressable>
              );
            })}
          </View>
        </Secao>

        <Secao titulo="Tema">
          <View accessibilityRole="radiogroup" style={{ flexDirection: 'row', gap: space.s2 }}>
            {THEME_MODES.map((m) => <Opcao key={m} rotulo={modeLabel[m]} ativo={m === profile.themeMode} onPress={() => store.set({ themeMode: m })} />)}
          </View>
          <Texto variant="corpo" muted style={{ fontSize: size.s14 }}>Sistema segue o tema do aparelho.</Texto>
        </Secao>

        <Secao titulo="Resultados">
          <View style={{ borderTopWidth: border.ink, borderColor: t.ink }}>
            {games.map((g) => {
              const s = gameStats(progressStore().get(g.id));
              return (
                <View key={g.id} accessible style={{ minHeight: touch.min + space.s4, paddingVertical: space.s3, gap: space.s1, borderBottomWidth: border.hairline, borderColor: t.rule }}>
                  <Texto variant="pergunta">{g.nome}</Texto>
                  {s.sessions === 0 ? <Texto variant="corpo" muted style={{ fontSize: size.s14 }}>Ainda não jogado.</Texto> : (
                    <View style={{ flexDirection: 'row', flexWrap: 'wrap', columnGap: space.s4 }}>
                      <Text style={{ fontFamily: font.mono, fontSize: size.s14, color: t.ink }}>{`${s.sessions} ${s.sessions === 1 ? 'sessão' : 'sessões'}`}</Text>
                      <Text style={{ fontFamily: font.mono, fontSize: size.s14, color: t.inkMuted }}>{'Melhor '}<Quantidade value={s.best} unit="pts" step="s14" decimals={0} color={t.inkMuted} /></Text>
                      {s.recentMeanError != null ? <Text style={{ fontFamily: font.mono, fontSize: size.s14, color: t.inkMuted }}>{`Erro médio ${formatPercent(s.recentMeanError)}`}</Text> : null}
                      <Text style={{ fontFamily: font.mono, fontSize: size.s14, color: t.inkMuted }}>{`Nível ${s.unlocked} de ${g.levels.length}`}</Text>
                    </View>
                  )}
                </View>
              );
            })}
          </View>
          <Texto variant="corpo" muted style={{ fontSize: size.s14 }}>Melhor = maior pontuação de uma sessão (máx. 1.000). Erro médio das últimas 5 sessões.</Texto>
        </Secao>
        <Texto variant="corpo" muted style={{ fontSize: size.s14 }}>Tudo fica só neste aparelho.</Texto>
      </ScrollView>
    </SafeAreaView>
  );
}

export default function PerfilRoute() {
  return <ThemeProvider accent="distancias"><Tela /></ThemeProvider>;
}
