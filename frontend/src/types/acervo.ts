/**
 * Formatos da seção Acervo (Projetos). Cada projeto é um JSON em `src/content/acervo/<slug>.json`
 * e as imagens ficam em `public/images/acervo/<slug>/`. Tudo opcional que não existir simplesmente não aparece.
 */

/** Captura real de um projeto (WebP com `.webp.json` de procedência ao lado). */
export type ImagemAcervo = {
  src: string;
  largura: number;
  altura: number;
  legenda: string;
  /** "tela" = desktop; "pagina" = página inteira; "celular" = tela estreita. */
  tipo: "tela" | "pagina" | "celular";
};

export type GrupoTecnologias = { categoria: string; nomes: string[] };

export type RepositorioAcervo = { url: string; nome: string; privado: boolean };

/** Ficha do modal. Só fatos do README, do código ou das execuções. */
export type FichaAcervo = {
  objetivo?: string;
  funcionalidades?: string[];
  arquitetura?: string;
  banco?: string;
  desafios?: string[];
  /** Preenchido com o Andrey (Etapa 5). Sem texto, o bloco não aparece. */
  aprendizados?: string;
  estados?: { fluxo: string[]; terminais: string[] };
};

/** Campos comuns a um projeto, a uma versão de série e a um item de grupo. */
export type ProjetoBase = {
  slug: string;
  nome: string;
  /** Mês do primeiro commit, AAAA-MM. */
  data: string;
  resumo: string;
  /** Rótulo curto da versão numa série, ex.: "Versão 1". */
  rotulo?: string;
  repositorio?: RepositorioAcervo;
  demo?: string;
  /** Bytes por linguagem, como o GitHub informa. */
  linguagens?: [string, number][];
  commits?: number | null;
  tecnologias?: GrupoTecnologias[];
  capa?: ImagemAcervo;
  /** Captura alta (página inteira) que rola no hover do card. */
  rolagem?: ImagemAcervo;
  galeria?: ImagemAcervo[];
  /** Números verificados: [valor, rótulo]. */
  fatos?: [string, string][];
  ficha?: FichaAcervo;
  observacao?: string;
};

export type TipoProjeto = "aplicacao" | "api" | "sistema" | "interface" | "marco";

/** Tamanho no mosaico. "serie" ocupa a linha inteira. */
export type FormatoProjeto = "destaque" | "media" | "compacta" | "retrato" | "serie";

export type ProjetoAcervo = ProjetoBase & {
  tipo: TipoProjeto;
  formato: FormatoProjeto;
  contexto?: string[];
  selos?: string[];
  /** Série: o mesmo projeto em versões, cada uma com galeria e código próprios. */
  versoes?: ProjetoBase[];
  /** Grupo: vários repositórios pequenos num item só, cada um visível no modal. */
  itens?: ProjetoBase[];
};

/** Caderno de estudo: marca na linha do tempo, sem card. */
export type CadernoAcervo = {
  slug: string;
  caderno: true;
  nome: string;
  data: string;
  texto: string;
  repositorio: RepositorioAcervo;
};
