// Lista curada de cidades por tier. 1 = capitais (vêm do CSV), 2 = grandes/conhecidas, 3 = médias/regionais.
// Formato "Nome/UF". O build falha se algum nome não casar com o dataset.
export const tier2 = `
Campinas/SP Santos/SP Guarulhos/SP São José dos Campos/SP Ribeirão Preto/SP Sorocaba/SP
Niterói/RJ Petrópolis/RJ Juiz de Fora/MG Uberlândia/MG Contagem/MG Ipatinga/MG Governador Valadares/MG
Londrina/PR Maringá/PR Foz do Iguaçu/PR Ponta Grossa/PR Cascavel/PR
Joinville/SC Blumenau/SC Balneário Camboriú/SC Caxias do Sul/RS Pelotas/RS Santa Maria/RS
Anápolis/GO Vila Velha/ES Campina Grande/PB Caruaru/PE Petrolina/PE Juazeiro do Norte/CE
Feira de Santana/BA Vitória da Conquista/BA Ilhéus/BA Porto Seguro/BA Imperatriz/MA
Santarém/PA Marabá/PA Dourados/MS Rondonópolis/MT Várzea Grande/MT Mossoró/RN
`;

export const tier3 = `
Chapecó/SC Lages/SC Criciúma/SC Itajaí/SC Passo Fundo/RS Santa Cruz do Sul/RS Uruguaiana/RS Bagé/RS Erechim/RS
Guarapuava/PR Paranaguá/PR Umuarama/PR Francisco Beltrão/PR
Presidente Prudente/SP Bauru/SP Marília/SP Araçatuba/SP São José do Rio Preto/SP Piracicaba/SP Franca/SP Araraquara/SP Taubaté/SP
Volta Redonda/RJ Campos dos Goytacazes/RJ Macaé/RJ Cabo Frio/RJ Teresópolis/RJ
Cachoeiro de Itapemirim/ES Linhares/ES Colatina/ES
Montes Claros/MG Teófilo Otoni/MG Uberaba/MG Divinópolis/MG Poços de Caldas/MG Varginha/MG Ouro Preto/MG Barbacena/MG Patos de Minas/MG
Itabuna/BA Barreiras/BA Juazeiro/BA Teixeira de Freitas/BA Jequié/BA Paulo Afonso/BA
Garanhuns/PE Arapiraca/AL Sobral/CE Crato/CE Parnaíba/PI Picos/PI Caxias/MA Balsas/MA Bacabal/MA
Araguaína/TO Gurupi/TO Castanhal/PA Altamira/PA Redenção/PA Parauapebas/PA Itaituba/PA
Ji-Paraná/RO Vilhena/RO Cacoal/RO Ariquemes/RO
Sinop/MT Cáceres/MT Barra do Garças/MT Alta Floresta/MT Tangará da Serra/MT
Corumbá/MS Três Lagoas/MS Ponta Porã/MS
Rio Verde/GO Itumbiara/GO Catalão/GO Jataí/GO Luziânia/GO
Oiapoque/AP Pacaraima/RR Humaitá/AM
`;

export const parse = (s: string) =>
  s.split(/\s+(?=[A-ZÀ-Ú])/).join(' ').match(/[^/]+\/[A-Z]{2}/g)!.map((x) => x.trim());
