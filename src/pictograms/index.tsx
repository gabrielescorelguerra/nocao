import Svg, { Path, Rect } from 'react-native-svg';

// Grade de 24dp, traço 2dp, terminais retos, cantos vivos, uma cor só.
type P = { size?: number; color: string };
const common = { fill: 'none', strokeWidth: 2, strokeLinecap: 'butt', strokeLinejoin: 'miter' } as const;
const wrap = (size: number, children: React.ReactNode) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">{children}</Svg>
);

export const Placa = ({ size = 24, color }: P) =>
  wrap(size, <>
    <Rect x="2" y="6" width="20" height="12" stroke={color} {...common} />
    <Path d="M6 12h9M12 9l3 3-3 3" stroke={color} {...common} />
  </>);

export const Relogio = ({ size = 24, color }: P) =>
  wrap(size, <>
    <Rect x="3" y="3" width="18" height="18" stroke={color} {...common} />
    <Path d="M12 7v5l4 3" stroke={color} {...common} />
  </>);

export const Velocimetro = ({ size = 24, color }: P) =>
  wrap(size, <>
    <Path d="M3 19A9.5 9.5 0 1 1 21 19" stroke={color} {...common} />
    <Path d="M12 19l4-7" stroke={color} {...common} />
  </>);

export const ProvetaIcone = ({ size = 24, color }: P) =>
  wrap(size, <>
    <Path d="M8 2v18h8V2" stroke={color} {...common} />
    <Path d="M8 8h3M8 13h3M8 18h3" stroke={color} {...common} />
  </>);

export const BalancaIcone = ({ size = 24, color }: P) =>
  wrap(size, <>
    <Path d="M3 20h18M12 4v16M4 8h16" stroke={color} {...common} />
    <Path d="M4 8l-3 6h6zM20 8l-3 6h6z" stroke={color} {...common} />
  </>);

export const Quarteirao = ({ size = 24, color }: P) =>
  wrap(size, <>
    <Rect x="3" y="3" width="8" height="8" stroke={color} {...common} />
    <Rect x="13" y="3" width="8" height="8" stroke={color} {...common} />
    <Rect x="3" y="13" width="8" height="8" stroke={color} {...common} />
    <Path d="M13 13h8v8h-8z" stroke={color} {...common} />
  </>);

export const Espaco = ({ size = 24, color }: P) =>
  wrap(size, <>
    <Rect x="5" y="5" width="14" height="14" stroke={color} {...common} />
    <Path d="M2 5v14M1 5h2M1 19h2M5 22h14M5 21v2M19 21v2" stroke={color} {...common} />
  </>);

export const Contagem = ({ size = 24, color }: P) =>
  wrap(size, <>
    <Rect x="3" y="3" width="4" height="4" stroke={color} {...common} />
    <Rect x="10" y="3" width="4" height="4" stroke={color} {...common} />
    <Rect x="17" y="3" width="4" height="4" stroke={color} {...common} />
    <Rect x="3" y="10" width="4" height="4" stroke={color} {...common} />
    <Rect x="10" y="10" width="4" height="4" stroke={color} {...common} />
    <Path d="M3 18h18M3 21h10" stroke={color} {...common} />
  </>);

export const Etiqueta = ({ size = 24, color }: P) =>
  wrap(size, <>
    <Path d="M3 3h10l8 8-10 10-8-8z" stroke={color} {...common} />
    <Path d="M8 8h1" stroke={color} {...common} />
  </>);

export const Seta = ({ size = 24, color }: P) =>
  wrap(size, <Path d="M4 12h16M14 6l6 6-6 6" stroke={color} {...common} />);

export const Fechar = ({ size = 24, color }: P) =>
  wrap(size, <Path d="M5 5l14 14M19 5L5 19" stroke={color} {...common} />);

export const pictograms = {
  distancias: Placa,
  tempo: Relogio,
  carro: Velocimetro,
  capacidade: ProvetaIcone,
  medidas: BalancaIcone,
  espaco: Espaco,
  contagem: Contagem,
  preco: Etiqueta,
  bairros: Quarteirao,
} as const;
