/* Gera os ícones do app (assets/*.png) a partir de um desenho SVG com as cores do tema. Rode: npm run icons */
import sharp from 'sharp';
import { accents, base } from '../src/theme/colors';

const C = { ...base.light, accent: accents.distancias.light };
const N = 1024;

// Desenho na grade de 1024. Tudo dentro da zona segura do ícone adaptativo (círculo central de ~676).
const placa = (fill: string, line: string) => `
  <rect x="212" y="268" width="600" height="340" rx="24" fill="${fill}"/>
  <rect x="236" y="292" width="552" height="292" rx="12" fill="none" stroke="${line}" stroke-width="12"/>
  <path d="M320 438h300M540 358l92 80-92 80" fill="none" stroke="${line}" stroke-width="32" stroke-linecap="butt" stroke-linejoin="miter"/>`;
const regua = (ink: string, markFill: string) => `
  <path d="M232 716h560" stroke="${ink}" stroke-width="16"/>
  ${[232, 372, 512, 652, 792].map((x) => `<path d="M${x} 716v-56" stroke="${ink}" stroke-width="16"/>`).join('')}
  <rect x="598" y="632" width="52" height="104" fill="${markFill}" stroke="${ink}" stroke-width="12"/>`;

const grid = () => {
  const lines: string[] = [];
  for (let p = 0; p <= N; p += 64) lines.push(`<path d="M${p} 0V${N}M0 ${p}H${N}" stroke="${C.rule}" stroke-width="3" opacity="0.4"/>`);
  return lines.join('');
};

const svg = (inner: string) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${N}" height="${N}" viewBox="0 0 ${N} ${N}">${inner}</svg>`);
const art = placa(C.accent, C.onAccent) + regua(C.ink, C.mark);
// Monocromático (ícone temático do Android 13+): placa vazada + régua, tudo em uma cor.
const mono = `
  <mask id="m"><rect width="${N}" height="${N}" fill="#fff"/>
    <rect x="236" y="292" width="552" height="292" rx="12" fill="none" stroke="#000" stroke-width="12"/>
    <path d="M320 438h300M540 358l92 80-92 80" fill="none" stroke="#000" stroke-width="32"/></mask>
  <rect x="212" y="268" width="600" height="340" rx="24" fill="#000" mask="url(#m)"/>
  <path d="M232 716h560" stroke="#000" stroke-width="16"/>
  ${[232, 372, 512, 652, 792].map((x) => `<path d="M${x} 716v-56" stroke="#000" stroke-width="16"/>`).join('')}
  <rect x="598" y="632" width="52" height="104" fill="#000"/>`;

async function out(name: string, s: Buffer, size = N) {
  await sharp(s).resize(size, size).png().toFile(`assets/${name}`);
  console.log(name, size);
}

async function main() {
  await out('icon.png', svg(`<rect width="${N}" height="${N}" fill="${C.paper}"/>${grid()}${art}`));
  await out('android-icon-background.png', svg(`<rect width="${N}" height="${N}" fill="${C.paper}"/>${grid()}`));
  await out('android-icon-foreground.png', svg(art));
  await out('android-icon-monochrome.png', svg(mono));
  await out('splash-icon.png', svg(art));
  await out('favicon.png', svg(`<rect width="${N}" height="${N}" fill="${C.paper}"/>${art}`), 48);
}
main().catch((e) => { console.error(e); process.exit(1); });
