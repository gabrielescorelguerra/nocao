import { useState, type ReactNode } from 'react';
import { ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { accents, base, border, screenMargin, space, ThemeProvider, useColumnWidth, useTheme, type AccentId } from '@/theme';
import { Texto } from '@/components/Texto';
import { Quantidade } from '@/components/Quantidade';
import { Botao } from '@/components/Botao';
import { Teclado } from '@/components/Teclado';
import { Nota } from '@/components/Nota';
import { Entrada } from '@/components/Entrada';
import { MapaNuvem, MapaResposta } from '@/components/MapaDeErro';
import { posicao } from '@/engine/mapa';
import { Mostrador } from '@/instruments/Mostrador';
import { Proveta } from '@/instruments/Proveta';
import { Balanca } from '@/instruments/Balanca';
import { Planta } from '@/instruments/Planta';
import { pictograms, Seta, Fechar } from '@/pictograms';

const ids = Object.keys(accents) as AccentId[];
const nomes: Record<AccentId, string> = {
  distancias: 'Distâncias', tempo: 'Tempo de viagem', carro: 'Carro', capacidade: 'Capacidade', medidas: 'Medidas e massa', espaco: 'Espaço', contagem: 'Contagem', preco: 'Preço', bairros: 'Bairros e cidades',
};

function Secao({ n, titulo, children }: { n: string; titulo: string; children: ReactNode }) {
  const t = useTheme();
  return (
    <View style={{ gap: space.s3, paddingTop: space.s6, borderTopWidth: border.hairline, borderColor: t.rule }}>
      <Texto variant="rotulo" muted>{`${n}  ${titulo}`}</Texto>
      {children}
    </View>
  );
}

function Tile() {
  const W = useColumnWidth();
  const w = W - 2 * screenMargin;
  const [acc, setAcc] = useState<AccentId>('distancias');
  const [esc, setEsc] = useState<'light' | 'dark'>('light');
  return (
    <ThemeProvider accent={acc} scheme={esc}>
      <Inner acc={acc} setAcc={setAcc} esc={esc} setEsc={setEsc} w={w} />
    </ThemeProvider>
  );
}

function Inner({ acc, setAcc, esc, setEsc, w }: { acc: AccentId; setAcc: (a: AccentId) => void; esc: 'light' | 'dark'; setEsc: (e: 'light' | 'dark') => void; w: number }) {
  const t = useTheme();
  const Sw = ({ cor, nome }: { cor: string; nome: string }) => (
    <View style={{ width: (w - 2 * space.s2) / 3 }}>
      <View style={{ height: 40, backgroundColor: cor, borderWidth: border.ink, borderColor: t.ink }} />
      <Texto variant="rotulo" muted>{nome}</Texto>
    </View>
  );
  const Icon = pictograms[acc];
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: t.paper }}>
      <ScrollView contentContainerStyle={{ padding: screenMargin, gap: space.s6, paddingBottom: space.s12 }}>
        <Texto variant="titulo">Style tile</Texto>
        <Texto variant="corpo" muted>Curvas de nível. Toque para trocar tema e jogo.</Texto>
        <View style={{ flexDirection: 'row', gap: space.s2 }}>
          <View style={{ flex: 1 }}><Botao rotulo={esc === 'light' ? 'Tema escuro' : 'Tema claro'} variante="tonal" onPress={() => setEsc(esc === 'light' ? 'dark' : 'light')} /></View>
        </View>

        <Secao n="01" titulo="Cores base">
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.s2 }}>
            {(['paper', 'paperRaised', 'ink', 'inkMuted', 'rule', 'tonal', 'mark', 'summit', 'action'] as const).map((k) => <Sw key={k} cor={base[esc][k]} nome={k} />)}
          </View>
        </Secao>

        <Secao n="02" titulo="Acentos (um por ficha; aqui todos, só como amostra)">
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.s2 }}>
            {ids.map((k) => <Sw key={k} cor={accents[k].light} nome={k} />)}
          </View>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.s2 }}>
            {ids.map((k) => <View key={k}><Botao rotulo={nomes[k]} variante="tonal" onPress={() => setAcc(k)} /></View>)}
          </View>
        </Secao>

        <Secao n="03" titulo="Tipos">
          <Texto variant="titulo">Plus Jakarta Sans 800</Texto>
          <Texto variant="corpo">Plus Jakarta Sans 600: texto. Números em JetBrains Mono.</Texto>
          <Quantidade value={1284} unit="km" step="s28" />
          <Quantidade value={2.5} unit="L" step="s20" />
          <Quantidade value={12.5} unit="km/l" step="s16" />
          <Nota>Um tanque de 50 L enche 250 copos de 200 ml.</Nota>
        </Secao>

        <Secao n="04" titulo="Botões e alternativas">
          <Botao rotulo="Responder" />
          <Botao rotulo="Chapecó SC" placa />
          <Botao rotulo="Próxima" variante="tonal" />
          <View style={{ flexDirection: 'row', gap: space.s6, alignItems: 'center' }}>
            <Icon size={24} color={t.ink} /><Seta size={24} color={t.ink} /><Fechar size={24} color={t.ink} />
          </View>
        </Secao>

        <Secao n="05" titulo="Mapa de erro">
          <MapaResposta width={w} height={300} guess={640} real={261} unit="m²" seed="tile" step={4} instant />
          <MapaResposta width={w} height={300} guess={280} real={261} antes={640} unit="m²" seed="tile" step={4} instant />
          <MapaNuvem width={w} height={260} vies={-0.22} rotulo="Nuvem" pontos={[60, 72, 80, 95, 104, 130].map((v, i) => ({ ...posicao(v, 100, `t${i}`), cor: t.accentLine }))} />
        </Secao>

        <Secao n="06" titulo="Instrumentos">
          <View style={{ alignItems: 'center' }}>
            <Mostrador diameter={Math.min(w, 260)} scale={{ min: 0, max: 200, kind: 'linear' }} ticks={[0, 40, 80, 120, 160, 200]} value={110} />
          </View>
          <Proveta width={w} height={220} scale={{ min: 0, max: 1000, kind: 'linear' }} ticks={[0, 250, 500, 750, 1000]} value={620} />
          <View style={{ alignItems: 'center' }}>
            <Balanca width={Math.min(w, 260)} scale={{ min: 0, max: 5, kind: 'linear' }} value={2.5} />
          </View>
          <Planta cols={Math.floor(w / 24)} rows={7} w={6} h={3} />
        </Secao>

        <Secao n="07" titulo="Entrada por régua">
          <Entrada width={w} unit="min" scale={{ min: 1, max: 525_600, kind: 'log' }} ticks={[1, 60, 1440, 10_080, 525_600]} modo="regua" onModo={() => {}} onAnswer={() => {}} />
        </Secao>

        <Secao n="08" titulo="Teclado numérico">
          <Teclado />
        </Secao>
      </ScrollView>
    </SafeAreaView>
  );
}

export default Tile;
