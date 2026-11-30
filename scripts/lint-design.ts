/* Lint de design: falha se tokens visuais aparecerem fora de src/theme/. Roda no `npm run lint`. */
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const ROOTS = ['app', 'src'];
const rules: [string, RegExp][] = [
  ['hex fora do tema', /#[0-9a-fA-F]{3,8}\b/],
  ['fontSize numérico', /fontSize\s*[:=]\s*\{?\s*\d/],
  ['borderRadius numérico', /[rR]adius\s*[:=]\s*\{?\s*[1-9]/],
  ['espaçamento numérico', /\b(?:padding\w*|margin\w*|gap|rowGap|columnGap)\s*:\s*\d/],
  ['sombra/elevação', /\b(?:shadow\w*|elevation|boxShadow|textShadow\w*)\b/],
  ['gradiente/blur', /LinearGradient|RadialGradient|linearGradient|BlurView|blurRadius|backdropFilter/],
  ['fontFamily literal', /fontFamily\s*[:=]\s*\{?\s*['"]/],
  ['fontWeight (use as famílias do tema)', /fontWeight/],
  ['fonte proibida', /\b(?:Inter|Roboto|SF Pro|System)\b/],
];

function* walk(dir: string): Generator<string> {
  for (const f of readdirSync(dir)) {
    const p = join(dir, f);
    if (statSync(p).isDirectory()) yield* walk(p);
    else if (/\.(tsx?|jsx?)$/.test(f) && !/\.test\./.test(f)) yield p;
  }
}

let bad = 0;
for (const root of ROOTS) {
  for (const file of walk(root)) {
    const rel = relative('.', file);
    if (rel.startsWith(join('src', 'theme'))) continue;
    readFileSync(file, 'utf8').split('\n').forEach((line, i) => {
      if (line.includes('lint-design-ignore')) return;
      for (const [name, re] of rules) {
        if (re.test(line)) { console.log(`${rel}:${i + 1}  ${name}: ${line.trim()}`); bad++; }
      }
    });
  }
}
if (bad) { console.log(`\n${bad} violação(ões) de design.`); process.exit(1); }
console.log('lint-design: ok');
