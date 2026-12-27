import { useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { border, font, maxColumn, radius, screenMargin, size, space, ThemeProvider, touch, useTheme } from '@/theme';
import { Avatar } from '@/components/Avatar';
import { Segmentos } from '@/components/Segmentos';
import { Texto } from '@/components/Texto';
import { Voltar } from '@/components/Voltar';
import { diaDe, resumo } from '@/engine/diario';
import { nocao } from '@/engine/feedback';
import { AVATARS, MAX_NAME, normalizeName, THEME_MODES, type ThemeMode } from '@/engine/profile';
import { profileStore, useDiario, useProfile } from '@/engine/store';
import { mesCurto } from '@/units/datas';
import { formatNumber } from '@/units/format';

const modeLabel: Record<ThemeMode, string> = { sistema: 'Sistema', claro: 'Claro', escuro: 'Escuro' };
const entradas = [{ id: 'regua', nome: 'Régua' }, { id: 'teclado', nome: 'Teclado' }] as const;

function Campo({ titulo, nota, children }: { titulo: string; nota?: string; children: React.ReactNode }) {
  return (
    <View style={{ gap: space.s2 }}>
      <Texto variant="rotulo" muted>{titulo}</Texto>
      {children}
      {nota ? <Texto variant="corpo" muted style={{ fontSize: size.s14 }}>{nota}</Texto> : null}
    </View>
  );
}

function Tela() {
  const t = useTheme();
  const profile = useProfile();
  const store = profileStore();
  const diario = useDiario();
  const [name, setName] = useState(profile.name);
  const [foco, setFoco] = useState(false);
  const rodadas = Object.values(diario.dias()).reduce((a, n) => a + n, 0);
  const r = resumo(diario.registros());
  const tema = t.scheme === 'dark' ? 'escuro' : 'claro';
  const numeros = [['Dias', formatNumber(Object.keys(diario.dias()).length, 0)], ['Rodadas', formatNumber(rodadas, 0)], ['Erro médio', r ? nocao(r.erro) : '–']];

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: t.paper }}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ width: '100%', maxWidth: maxColumn, alignSelf: 'center', paddingHorizontal: screenMargin, paddingTop: space.s2, paddingBottom: space.s12, gap: space.s6 }}>
        <Voltar />
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.s4 }}>
          <Avatar id={profile.avatar} size={64} />
          <View style={{ flex: 1, gap: space.s1 }}>
            <Texto variant="titulo" accessibilityRole="header" numberOfLines={2}>{profile.name || 'Sem nome'}</Texto>
            <Texto variant="rotulo" muted>{`Desde ${mesCurto(diaDe(profile.since))}`}</Texto>
          </View>
        </View>

        <View style={{ flexDirection: 'row', gap: space.s3, paddingVertical: space.s3, borderTopWidth: 2, borderBottomWidth: border.hairline, borderTopColor: t.ink, borderBottomColor: t.rule }}>
          {numeros.map(([a, b]) => (
            <View key={a} accessible style={{ flex: 1 }}>
              <Texto variant="corpo" muted style={{ fontSize: size.s14 }}>{a}</Texto>
              <Text style={{ fontFamily: font.monoBold, fontSize: size.s20, color: t.ink, fontVariant: ['tabular-nums'] }}>{b}</Text>
            </View>
          ))}
        </View>

        <Campo titulo="Tema" nota={profile.themeMode === 'sistema' ? `Agora: ${tema}, como o aparelho.` : undefined}>
          <Segmentos barra rotulo="Tema" opcoes={THEME_MODES.map((id) => ({ id, nome: modeLabel[id] }))} valor={profile.themeMode} onChange={(themeMode) => store.set({ themeMode })} />
        </Campo>

        <Campo titulo="Responder com" nota="Vale para os níveis 4 e 5. Dá para trocar durante a rodada.">
          <Segmentos barra rotulo="Responder com" opcoes={entradas} valor={profile.entrada} onChange={(entrada) => store.set({ entrada })} />
        </Campo>

        <Campo titulo="Avatar">
          <View accessibilityRole="radiogroup" style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.s1, marginLeft: -space.s1 }}>
            {AVATARS.map((a, i) => {
              const ativo = a === profile.avatar;
              return (
                <Pressable key={a} accessibilityRole="radio" accessibilityState={{ selected: ativo }} accessibilityLabel={`Avatar ${i + 1}`} onPress={() => store.set({ avatar: a })}
                  style={{ padding: space.s1, borderRadius: radius.sm, borderWidth: 2, borderColor: ativo ? t.summit : 'transparent' }}>
                  <Avatar id={a} size={touch.min} />
                </Pressable>
              );
            })}
          </View>
        </Campo>

        <Campo titulo="Nome" nota="Tudo fica só neste aparelho.">
          <TextInput value={name} onChangeText={(v) => { setName(v.slice(0, MAX_NAME)); store.set({ name: v }); }}
            onFocus={() => setFoco(true)} onBlur={() => { setFoco(false); setName(normalizeName(name)); }}
            placeholder="Como quer ser chamado" placeholderTextColor={t.inkMuted} maxLength={MAX_NAME} autoCapitalize="words" autoCorrect={false}
            accessibilityLabel="Nome" selectionColor={t.summit}
            style={{ minHeight: touch.min, borderBottomWidth: 2, borderColor: foco ? t.summit : t.rule, color: t.ink, fontFamily: font.sans, fontSize: size.s16 }} />
        </Campo>
      </ScrollView>
    </SafeAreaView>
  );
}

export default function PerfilRoute() {
  return <ThemeProvider accent="distancias"><Tela /></ThemeProvider>;
}
