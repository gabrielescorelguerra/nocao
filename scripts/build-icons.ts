/* Gera os ícones do app (assets/*.png) com as cores do tema e a curva do app. Rode: npm run icons */
import sharp from 'sharp';
import { base } from '../src/theme/colors';
import { blob, encosta } from '../src/components/blob';

const C = base.dark;
const N = 1024;

// Curvas de nível descendo de um cume, juntas de um lado e abertas do outro. O cume é o valor real; as curvas, o quanto se erra.
const RAIOS = [84, 168, 262, 384, 530, 700];
const FORCA = [1, 0.85, 0.65, 0.42, 0.28, 0.18];
const TRACO = 30;
/** Curvas `de`..`ate` com o cume em (cx, cy). `plena`: sem transparência, para o monocromático e a abertura. */
const curvas = (cor: string, de: number, ate: number, plena = false, cx = 566, cy = 452, traco = TRACO) =>
  RAIOS.slice(de, ate).map((r, i) => {
    const { dx, dy } = encosta(r, RAIOS[0]);
    return `<path d="${blob(r, r, cx + dx, cy + dy)}" fill="none" stroke="${cor}" stroke-width="${traco}" stroke-opacity="${plena ? 1 : FORCA[de + i]}"/>`;
  }).join('');
const cume = (cor: string, cx = 566, cy = 452) => `<circle cx="${cx}" cy="${cy}" r="38" fill="${cor}"/>`;
// Ícone adaptativo: a terceira curva fica centrada na zona segura (círculo central de ~676).
const { dx, dy } = encosta(RAIOS[2], RAIOS[0]);
const [AX, AY] = [N / 2 - dx, N / 2 - dy];

const svg = (inner: string) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${N}" height="${N}" viewBox="0 0 ${N} ${N}">${inner}</svg>`);
const fundo = `<rect width="${N}" height="${N}" fill="${C.paper}"/>`;
const dentro = (cor: string, plena = false) => curvas(cor, 0, 3, plena, AX, AY) + cume(cor, AX, AY);

async function out(name: string, s: Buffer, size = N) {
  await sharp(s).resize(size, size).png().toFile(`assets/${name}`);
  console.log(name, size);
}

async function main() {
  await out('icon.png', svg(fundo + curvas(C.mark, 0, 6) + cume(C.mark)));
  await out('android-icon-background.png', svg(fundo + curvas(C.mark, 3, 6, false, AX, AY)));
  await out('android-icon-foreground.png', svg(dentro(C.mark)));
  await out('android-icon-monochrome.png', svg(dentro('#000', true))); // ícone temático do Android 13+: uma cor só
  await out('splash-icon.png', svg(dentro(C.mark, true))); // sobre o papel claro ou o escuro
  await out('favicon.png', svg(fundo + curvas(C.mark, 0, 4, false, 566, 452, 54) + cume(C.mark)), 48);
}
main().catch((e) => { console.error(e); process.exit(1); });
