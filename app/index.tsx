import { Link } from 'expo-router';
import { View } from 'react-native';
import { ThemeProvider, useTheme, screenMargin, space } from '@/theme';
import { Texto } from '@/components/Texto';

// Placeholder: o índice de caderno entra no passo 5.
function Home() {
  const t = useTheme();
  return (
    <View style={{ flex: 1, backgroundColor: t.paper, padding: screenMargin, justifyContent: 'center', gap: space.s4 }}>
      <Texto variant="titulo">Noção</Texto>
      <Link href="/_style"><Texto variant="corpo" muted>Style tile</Texto></Link>
    </View>
  );
}
export default function Index() { return <ThemeProvider accent="distancias"><Home /></ThemeProvider>; }
