import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import type { CadernoAcervo, ProjetoAcervo } from "@/types/acervo";

/*
 * Lê os JSONs de src/content/acervo no build (no escopo do módulo: com Cache Components, leituras
 * síncronas do disco entram na parte estática da página). Para incluir um projeto, basta criar o JSON
 * e as imagens; nenhum componente precisa mudar.
 */
const pasta = path.join(process.cwd(), "src/content/acervo");

const registros = readdirSync(pasta)
  .filter((arquivo) => arquivo.endsWith(".json"))
  .sort()
  .map((arquivo) => JSON.parse(readFileSync(path.join(pasta, arquivo), "utf8")) as ProjetoAcervo | CadernoAcervo);

const eCaderno = (r: ProjetoAcervo | CadernoAcervo): r is CadernoAcervo => "caderno" in r && r.caderno === true;

/** Mais recente primeiro (a ordem "do começo" é feita no cliente). */
const porData = <T extends { data: string; nome: string }>(a: T, b: T) => b.data.localeCompare(a.data) || a.nome.localeCompare(b.nome, "pt-BR");

export const projetosAcervo: ProjetoAcervo[] = registros.filter((r): r is ProjetoAcervo => !eCaderno(r)).sort(porData);
export const cadernosAcervo: CadernoAcervo[] = registros.filter(eCaderno).sort(porData);

/** Quantas capturas diferentes o site mostra (capas, rolagens e galerias, inclusive de versões e itens). */
export const totalDeTelas = (() => {
  const srcs = new Set<string>();
  for (const p of projetosAcervo) {
    for (const parte of [p, ...(p.versoes ?? []), ...(p.itens ?? [])]) {
      for (const imagem of [parte.capa, parte.rolagem, ...(parte.galeria ?? [])]) if (imagem) srcs.add(imagem.src);
    }
  }
  return srcs.size;
})();

const datas = [...projetosAcervo, ...cadernosAcervo].map((r) => r.data).sort();
export const periodoAcervo = { inicio: datas[0]?.slice(0, 4) ?? "", fim: datas.at(-1)?.slice(0, 4) ?? "" };
