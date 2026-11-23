"use client";

import Image from "next/image";
import { useCallback, useEffect, useMemo, useState } from "react";
import { SetaExterna } from "@/components/ui/Icones";
import { Ficha } from "@/components/acervo/Ficha";
import s from "@/components/sections/Acervo.module.css";
import { home } from "@/data/home";
import { formatMonth } from "@/lib/date";
import type { CadernoAcervo, FormatoProjeto, ProjetoAcervo, ProjetoBase, TipoProjeto } from "@/types/acervo";

const t = home.acervo;

type FiltroTipo = "todos" | TipoProjeto | "caderno";
type Aberto = { slug: string; sub?: string } | null;
type Registro = (ProjetoAcervo & { caderno?: undefined }) | CadernoAcervo;

/** "PostgreSQL (SQL puro)" → "PostgreSQL": o filtro usa o nome da tecnologia sem o detalhe. */
const semDetalhe = (nome: string) => nome.replace(/\s*\(.*\)\s*$/, "").trim();
const partes = (p: ProjetoAcervo): ProjetoBase[] => [p, ...(p.versoes ?? []), ...(p.itens ?? [])];
const tecnologiasDe = (p: ProjetoAcervo) =>
  new Set(partes(p).flatMap((x) => (x.tecnologias ?? []).flatMap((g) => g.nomes.map(semDetalhe))));
const plural = (n: number, [um, varios]: readonly [string, string]) => `${n} ${n === 1 ? um : varios}`;

/* Mosaico: linhas de até 3 projetos em 12 colunas. Cada formato tem largura mínima; a sobra vai para o maior. */
const MINIMO: Record<Exclude<FormatoProjeto, "serie">, number> = { destaque: 7, media: 5, compacta: 4, retrato: 3 };
type Celula = { projeto: ProjetoAcervo; span: number; sozinho: boolean };
function montarLinhas(lista: ProjetoAcervo[]): Celula[] {
  const saida: Celula[] = [];
  let linha: ProjetoAcervo[] = [];
  let soma = 0;
  const fechar = () => {
    if (linha.length === 1) saida.push({ projeto: linha[0], span: 12, sozinho: true });
    else if (linha.length > 1) {
      const maior = linha.reduce((m, p) => (MINIMO[p.formato as keyof typeof MINIMO] > MINIMO[m.formato as keyof typeof MINIMO] ? p : m));
      for (const p of linha) {
        const min = MINIMO[p.formato as keyof typeof MINIMO];
        saida.push({ projeto: p, span: min + (p === maior ? 12 - soma : 0), sozinho: false });
      }
    }
    linha = [];
    soma = 0;
  };
  for (const p of lista) {
    if (p.formato === "serie") {
      fechar();
      saida.push({ projeto: p, span: 12, sozinho: false });
      continue;
    }
    const min = MINIMO[p.formato];
    if (soma + min > 12 || linha.length === 3) fechar();
    linha.push(p);
    soma += min;
  }
  fechar();
  return saida;
}

function lerUrl(): Aberto {
  const q = new URLSearchParams(window.location.search);
  const slug = q.get("projeto");
  return slug ? { slug, sub: q.get("versao") ?? undefined } : null;
}

export function AcervoInterativo({ projetos, cadernos }: { projetos: ProjetoAcervo[]; cadernos: CadernoAcervo[] }) {
  const [tipo, setTipo] = useState<FiltroTipo>("todos");
  const [tecnologia, setTecnologia] = useState<string | null>(null);
  const [ordem, setOrdem] = useState<"rec" | "ini">("rec");
  const [aberto, setAberto] = useState<Aberto>(null);

  // Projeto aberto pelo endereço (?projeto=slug&versao=sub) e pelo botão voltar do navegador.
  useEffect(() => {
    const sincronizar = () => setAberto(lerUrl());
    sincronizar();
    window.addEventListener("popstate", sincronizar);
    return () => window.removeEventListener("popstate", sincronizar);
  }, []);

  const abrir = useCallback((slug: string, sub?: string) => {
    const url = new URL(window.location.href);
    url.searchParams.set("projeto", slug);
    if (sub) url.searchParams.set("versao", sub);
    else url.searchParams.delete("versao");
    window.history.pushState({ acervo: true }, "", url);
    setAberto({ slug, sub });
  }, []);

  const trocarSub = useCallback((sub: string) => {
    const url = new URL(window.location.href);
    url.searchParams.set("versao", sub);
    window.history.replaceState(window.history.state, "", url);
    setAberto((a) => (a ? { ...a, sub } : a));
  }, []);

  const fechar = useCallback(() => {
    if (window.history.state?.acervo) window.history.back();
    else {
      const url = new URL(window.location.href);
      url.searchParams.delete("projeto");
      url.searchParams.delete("versao");
      window.history.replaceState(null, "", url);
      setAberto(null);
    }
  }, []);

  const tecnologias = useMemo(() => {
    const conta = new Map<string, number>();
    for (const p of projetos) for (const n of tecnologiasDe(p)) conta.set(n, (conta.get(n) ?? 0) + 1);
    return [...conta.entries()].filter(([, n]) => n > 1).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, 16).map(([n]) => n);
  }, [projetos]);

  const tiposComItens = (Object.keys(t.tipos) as TipoProjeto[]).filter((k) => projetos.some((p) => p.tipo === k));

  const visiveis = useMemo(() => {
    const ps = projetos.filter((p) => (tipo === "todos" || p.tipo === tipo) && (!tecnologia || tecnologiasDe(p).has(tecnologia)));
    const cs = (tipo === "todos" || tipo === "caderno") && !tecnologia ? cadernos : [];
    const lista: Registro[] = tipo === "caderno" ? cs : [...ps, ...cs];
    const dir = ordem === "rec" ? -1 : 1;
    return lista.sort((a, b) => dir * a.data.localeCompare(b.data) || (a.caderno ? 1 : 0) - (b.caderno ? 1 : 0));
  }, [projetos, cadernos, tipo, tecnologia, ordem]);

  const anos = useMemo(() => {
    const mapa = new Map<string, Registro[]>();
    for (const r of visiveis) {
      const ano = r.data.slice(0, 4);
      mapa.set(ano, [...(mapa.get(ano) ?? []), r]);
    }
    return [...mapa.entries()];
  }, [visiveis]);

  const nProjetos = visiveis.filter((r) => !r.caderno).length;
  const nCadernos = visiveis.length - nProjetos;
  const projetoAberto = aberto ? projetos.find((p) => p.slug === aberto.slug) : undefined;

  return (
    <>
      <div className={s.filtros} role="group" aria-label={t.filtros.titulo}>
        <div className={s.linhaFiltro}>
          <span className={s.filtroNome}>{t.filtros.tipo}</span>
          <Chip ativo={tipo === "todos"} onClick={() => setTipo("todos")}>
            {t.filtros.todos}
          </Chip>
          {tiposComItens.map((k) => (
            <Chip key={k} ativo={tipo === k} onClick={() => setTipo(k)}>
              {t.tipos[k]}
            </Chip>
          ))}
          {cadernos.length > 0 && (
            <Chip ativo={tipo === "caderno"} onClick={() => setTipo("caderno")}>
              {t.cadernos}
            </Chip>
          )}
        </div>
        <div className={s.linhaFiltro}>
          <span className={s.filtroNome}>{t.filtros.tecnologia}</span>
          {tecnologias.map((n) => (
            <Chip key={n} ativo={tecnologia === n} onClick={() => setTecnologia(tecnologia === n ? null : n)}>
              {n}
            </Chip>
          ))}
        </div>
        <div className={s.linhaFiltro}>
          <p className={s.contador} aria-live="polite">
            {plural(nProjetos, t.contagem.projeto)}
            {nCadernos > 0 && ` · ${plural(nCadernos, t.contagem.caderno)}`}
          </p>
          {(tipo !== "todos" || tecnologia) && (
            <button
              type="button"
              className={s.limpar}
              onClick={() => {
                setTipo("todos");
                setTecnologia(null);
              }}
            >
              {t.filtros.limpar}
            </button>
          )}
          <div className={s.ordem}>
            <Chip ativo={ordem === "rec"} onClick={() => setOrdem("rec")}>
              {t.filtros.recentes}
            </Chip>
            <Chip ativo={ordem === "ini"} onClick={() => setOrdem("ini")}>
              {t.filtros.comeco}
            </Chip>
          </div>
        </div>
      </div>

      <div className={s.tempo}>
        {anos.length === 0 && <p className={s.vazio}>{t.vazio}</p>}
        {anos.map(([ano, registros]) => {
          const n = registros.filter((r) => !r.caderno).length;
          // Projetos seguidos formam um mosaico; cadernos entram como marcas entre eles.
          const blocos: Array<{ chave: string; projetos?: ProjetoAcervo[]; caderno?: CadernoAcervo }> = [];
          for (const r of registros) {
            if (r.caderno) blocos.push({ chave: r.slug, caderno: r });
            else if (blocos.at(-1)?.projetos) blocos.at(-1)!.projetos!.push(r);
            else blocos.push({ chave: r.slug, projetos: [r] });
          }
          return (
            <section key={ano} className={s.ano} aria-label={ano}>
              <div className={s.anoTrilho}>
                <p className={s.anoNum} aria-hidden="true">
                  {ano}
                  <small>{n ? plural(n, t.contagem.projeto) : plural(registros.length, t.contagem.caderno)}</small>
                </p>
              </div>
              <div className={s.anoConteudo}>
                {blocos.map((b) =>
                  b.caderno ? (
                    <Caderno key={b.chave} caderno={b.caderno} />
                  ) : (
                    <div key={b.chave} className={s.mosaico}>
                      {montarLinhas(b.projetos!).map(({ projeto, span, sozinho }) => (
                        <Prancha key={projeto.slug} projeto={projeto} span={span} sozinho={sozinho} abrir={abrir} />
                      ))}
                    </div>
                  ),
                )}
              </div>
            </section>
          );
        })}
      </div>

      {projetoAberto && <Ficha projeto={projetoAberto} sub={aberto?.sub} aoFechar={fechar} aoTrocar={trocarSub} />}
    </>
  );
}

function Chip({ ativo, onClick, children }: { ativo: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button type="button" className={s.chip} aria-pressed={ativo} onClick={onClick}>
      {children}
    </button>
  );
}

function Caderno({ caderno }: { caderno: CadernoAcervo }) {
  return (
    <div className={s.caderno}>
      <i aria-hidden="true" />
      <p>
        <b>{caderno.nome}</b>
        <span className={s.quando}>{formatMonth(caderno.data)}</span> · {t.caderno}: {caderno.texto}
      </p>
      <a href={caderno.repositorio.url} target="_blank" rel="noopener">
        GitHub
        <span className="sr-only">: {caderno.nome}</span>
        <SetaExterna />
      </a>
    </div>
  );
}

function Tela({ imagem, rola, retrato, sizes }: { imagem?: ProjetoBase["capa"]; rola?: boolean; retrato?: boolean; sizes: string }) {
  if (!imagem) return <span className={s.tela} aria-hidden="true" />;
  return (
    <span className={`${s.tela} ${rola ? s.rola : ""} ${retrato ? s.retrato : ""}`} aria-hidden="true">
      <Image src={imagem.src} alt="" width={imagem.largura} height={imagem.altura} sizes={sizes} />
      {rola && <span className={s.dica}>{t.paginaInteira}</span>}
    </span>
  );
}

function Legenda({ projeto, rotuloBotao, abrir }: { projeto: ProjetoAcervo; rotuloBotao: string; abrir: () => void }) {
  return (
    <div className={s.legenda}>
      <p className={s.meta}>
        <span className={s.quando}>{formatMonth(projeto.data)}</span> · {t.tipoSingular[projeto.tipo]}
      </p>
      <h3 className={s.nome}>{projeto.nome}</h3>
      <p className={s.resumo}>{projeto.resumo}</p>
      {projeto.tecnologias && (
        <ul className={s.tecs} aria-label="Tecnologias">
          {[...new Set(projeto.tecnologias.flatMap((g) => g.nomes.map(semDetalhe)))].slice(0, 6).map((n) => (
            <li key={n}>{n}</li>
          ))}
        </ul>
      )}
      <div className={s.rodapePrancha}>
        {projeto.selos && projeto.selos.length > 0 && (
          <ul className={s.selos}>
            {projeto.selos.map((selo) => (
              <li key={selo} className={/Série|Grupo/.test(selo) ? s.seloLaranja : undefined}>
                {selo}
              </li>
            ))}
          </ul>
        )}
        <button type="button" className={s.abrir} onClick={abrir}>
          {rotuloBotao}
          <span className="sr-only">: {projeto.nome}</span>
          <SetaExterna />
        </button>
      </div>
    </div>
  );
}

function Prancha({ projeto, span, sozinho, abrir }: { projeto: ProjetoAcervo; span: number; sozinho: boolean; abrir: (slug: string, sub?: string) => void }) {
  const estilo = { "--span": span } as React.CSSProperties;

  if (projeto.versoes) {
    return (
      <article className={`${s.prancha} ${s.serie}`} style={estilo}>
        <p className={s.meta}>
          <span className={s.quando}>{formatMonth(projeto.data)}</span> · {t.serie} · {projeto.versoes.length} versões
        </p>
        <h3 className={s.nome}>{projeto.nome}</h3>
        <p className={s.resumo}>{projeto.resumo}</p>
        <ol className={s.versoes}>
          {projeto.versoes.map((v) => (
            <li key={v.slug} className={s.versao}>
              <Tela imagem={v.capa} sizes="(min-width: 1024px) 26vw, 90vw" />
              <p>
                <b>{v.rotulo}</b> {v.nome} · {formatMonth(v.data)}
              </p>
              <button type="button" className={s.abrirVersao} onClick={() => abrir(projeto.slug, v.slug)}>
                <span className="sr-only">
                  {t.verProjeto}: {projeto.nome}, {v.rotulo} ({v.nome})
                </span>
              </button>
            </li>
          ))}
        </ol>
        <div className={s.rodapePrancha}>
          <ul className={s.selos}>
            {(projeto.selos ?? []).map((selo) => (
              <li key={selo} className={/Série|Grupo/.test(selo) ? s.seloLaranja : undefined}>
                {selo}
              </li>
            ))}
          </ul>
          <button type="button" className={`${s.abrir} ${s.abrirSolto}`} onClick={() => abrir(projeto.slug)}>
            {t.verSerie}
            <span className="sr-only">: {projeto.nome}</span>
            <SetaExterna />
          </button>
        </div>
      </article>
    );
  }

  const classe = `${s.prancha} ${sozinho ? s.sozinho : ""} ${projeto.itens ? s.grupo : ""}`;
  const sizes = sozinho ? "(min-width: 1024px) 50vw, 90vw" : `(min-width: 1024px) ${Math.round((span / 12) * 70)}vw, 90vw`;
  return (
    <article className={classe} style={estilo}>
      {projeto.itens ? (
        <div className={s.pilha} aria-hidden="true">
          {projeto.itens.slice(0, 3).map((item) => (
            <Tela key={item.slug} imagem={item.capa} sizes="(min-width: 1024px) 30vw, 70vw" />
          ))}
          <span className={s.conta}>{projeto.itens.length}</span>
        </div>
      ) : (
        <Tela imagem={projeto.rolagem ?? projeto.capa} rola={!!projeto.rolagem} retrato={projeto.formato === "retrato"} sizes={sizes} />
      )}
      <Legenda projeto={projeto} rotuloBotao={projeto.itens ? t.verGrupo : t.verProjeto} abrir={() => abrir(projeto.slug)} />
    </article>
  );
}
