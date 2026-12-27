import { useMemo, useState } from 'react';
import { router } from 'expo-router';
import { FlatList, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { border, font, maxColumn, screenMargin, size, space, ThemeProvider, useTheme } from '@/theme';
import { Botao } from '@/components/Botao';
import { PontoJogo } from '@/components/PontoJogo';
import { Segmentos } from '@/components/Segmentos';
import { Texto } from '@/components/Texto';
import { Voltar } from '@/components/Voltar';
import { diaDe } from '@/engine/diario';
import { useHoje } from '@/hooks/useHoje';
import { valorCurto } from '@/engine/entrada';
import { useDiario } from '@/engine/store';
import { gameById, games } from '@/games/registry';
import { diaCurto } from '@/units/datas';

/** Caderno de referências: todo valor real que já apareceu numa resposta, do mais recente ao mais antigo. */
function Ancoras() {
  const t = useTheme();
  const todas = useDiario().ancoras();
  const [filtro, setFiltro] = useState('todas');
  const opcoes = useMemo(() => {
    const com = games.filter((g) => todas.some((a) => a.jogo === g.id));
    return [{ id: 'todas', nome: `Todas ${todas.length}` }, ...com.map((g) => ({ id: g.id as string, nome: g.nome }))];
  }, [todas]);
  const lista = filtro === 'todas' ? todas : todas.filter((a) => a.jogo === filtro);
  const hoje = useHoje();

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: t.paper }}>
      <FlatList data={lista} keyExtractor={(a) => a.id} style={{ flex: 1 }}
        contentContainerStyle={{ width: '100%', maxWidth: maxColumn, alignSelf: 'center', paddingHorizontal: screenMargin, paddingTop: space.s2, paddingBottom: space.s12 }}
        ListHeaderComponent={
          <View style={{ gap: space.s4, paddingBottom: space.s3 }}>
            <View style={{ gap: space.s2 }}>
              <Voltar />
              <Texto variant="display" accessibilityRole="header">Âncoras</Texto>
              <Texto variant="corpo" muted>Referências que você já viu. Use para estimar o resto.</Texto>
            </View>
            {opcoes.length > 2 ? <Segmentos rotulo="Filtrar por jogo" opcoes={opcoes} valor={filtro} onChange={setFiltro} /> : null}
          </View>
        }
        ListEmptyComponent={
          <View style={{ gap: space.s4, paddingTop: space.s3 }}>
            <Texto variant="corpo">Ainda não há âncoras. O valor real de cada rodada vem para cá sozinho.</Texto>
            <Botao rotulo="Treino do dia" detalhe="10 rodadas" onPress={() => router.replace('/treino')} />
          </View>
        }
        renderItem={({ item: a, index }) => {
          const g = gameById(a.jogo);
          if (!g) return null;
          const dia = diaDe(a.at);
          return (
            <View accessible style={{ flexDirection: 'row', alignItems: 'center', gap: space.s3, paddingVertical: space.s3, borderTopWidth: index ? border.hairline : 0, borderColor: t.rule }}>
              <PontoJogo jogo={a.jogo} />
              <View style={{ flex: 1 }}>
                <Texto variant="destaque" style={{ fontSize: size.s16 }}>{a.rotulo}</Texto>
                <Texto variant="corpo" muted style={{ fontSize: size.s14 }}>{`${g.nome} · ${dia === hoje ? 'hoje' : diaCurto(dia)}`}</Texto>
              </View>
              <Text style={{ fontFamily: font.monoBold, fontSize: size.s14, color: t.ink, fontVariant: ['tabular-nums'] }}>{valorCurto(a.real, g.unit)}</Text>
            </View>
          );
        }} />
    </SafeAreaView>
  );
}

export default function AncorasRoute() {
  return <ThemeProvider accent="distancias"><Ancoras /></ThemeProvider>;
}
