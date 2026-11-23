"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { SetaExterna } from "@/components/ui/Icones";
import s from "@/components/sections/Acervo.module.css";
import { home } from "@/data/home";
import { formatMonth } from "@/lib/date";
import type { ProjetoAcervo, ProjetoBase } from "@/types/acervo";

const t = home.acervo;
const f = t.ficha;
const TONS = ["var(--color-laranja)", "rgb(244 244 241 / 0.75)", "rgb(244 244 241 / 0.45)", "rgb(244 244 241 / 0.25)", "rgb(244 244 241 / 0.12)"];

/**
 * Modal "Visualizar projeto": galeria grande à esquerda (setas, teclado, miniaturas, deslizar no celular, ampliar)
 * e a ficha à direita. Em séries e grupos, abas trocam a versão ou o item mostrado.
 */
export function Ficha({ projeto, sub, aoFechar, aoTrocar }: { projeto: ProjetoAcervo; sub?: string; aoFechar: () => void; aoTrocar: (sub: string) => void }) {
  const dialogo = useRef<HTMLDialogElement>(null);
  const filhos = projeto.versoes ?? projeto.itens;
  const parte: ProjetoBase = (filhos && (filhos.find((x) => x.slug === sub) ?? filhos[0])) || projeto;
  const fotos = parte.galeria?.length ? parte.galeria : parte.capa ? [parte.capa] : [];
  // A galeria guarda de qual versão/item é o estado: ao trocar, volta para a primeira captura sem efeito extra.
  const [galeria, setGaleria] = useState({ slug: parte.slug, indice: 0, ampliada: false });
  const atual = galeria.slug === parte.slug ? galeria : { slug: parte.slug, indice: 0, ampliada: false };
  const indice = atual.indice;
  const ampliada = atual.ampliada;
  const setIndice = (i: number | ((i: number) => number)) =>
    setGaleria((g) => {
      const base = g.slug === parte.slug ? g : { slug: parte.slug, indice: 0, ampliada: false };
      return { ...base, indice: typeof i === "function" ? i(base.indice) : i };
    });
  const setAmpliada = (a: boolean | ((a: boolean) => boolean)) =>
    setGaleria((g) => {
      const base = g.slug === parte.slug ? g : { slug: parte.slug, indice: 0, ampliada: false };
      return { ...base, ampliada: typeof a === "function" ? a(base.ampliada) : a };
    });
  const toque = useRef<number | null>(null);
  const caixa = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const d = dialogo.current;
    if (d && !d.open) d.showModal();
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, []);

  // Trocar de versão ou item volta para o topo da ficha.
  useEffect(() => {
    caixa.current?.scrollTo({ top: 0 });
  }, [parte.slug]);

  const ir = (passo: number) => setIndice((i) => (fotos.length ? (i + passo + fotos.length) % fotos.length : 0));
  const foto = fotos[indice];

  return (
    <dialog
      ref={dialogo}
      className={s.ficha}
      aria-labelledby="ficha-titulo"
      onCancel={(e) => {
        e.preventDefault();
        if (ampliada) setAmpliada(false);
        else aoFechar();
      }}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") ir(-1);
        if (e.key === "ArrowRight") ir(1);
      }}
      onClick={(e) => {
        if (e.target === dialogo.current) aoFechar();
      }}
    >
      <div className={s.fichaCaixa} ref={caixa}>
        <button type="button" className={s.fechar} onClick={aoFechar} aria-label={f.fechar} />
        <div className={s.fichaGrade}>
          <div className={s.galeria}>
            <div
              className={`${s.palco} ${ampliada ? s.ampliada : ""}`}
              onPointerDown={(e) => {
                toque.current = e.clientX;
              }}
              onPointerUp={(e) => {
                if (toque.current === null) return;
                const dx = e.clientX - toque.current;
                toque.current = null;
                if (Math.abs(dx) > 50) ir(dx < 0 ? 1 : -1);
              }}
            >
              {fotos.length > 1 && (
                <button type="button" className={`${s.nav} ${s.navAnt}`} onClick={() => ir(-1)} aria-label={f.anterior}>
                  <Seta />
                </button>
              )}
              {foto && (
                <button type="button" className={s.fotoBotao} onClick={() => setAmpliada((a) => !a)} aria-label={`${f.ampliar}: ${foto.legenda}`}>
                  <Image
                    key={foto.src}
                    src={foto.src}
                    alt={`${parte.nome}: ${foto.legenda}`}
                    width={foto.largura}
                    height={foto.altura}
                    sizes="(min-width: 1024px) 62vw, 100vw"
                    className={foto.tipo === "pagina" ? s.fotoAlta : undefined}
                    priority
                  />
                </button>
              )}
              {fotos.length > 1 && (
                <button type="button" className={`${s.nav} ${s.navProx}`} onClick={() => ir(1)} aria-label={f.proxima}>
                  <Seta direita />
                </button>
              )}
            </div>
            {foto && (
              <p className={s.legendaFoto}>
                <span>{foto.legenda}</span>
                <b>
                  {indice + 1} / {fotos.length}
                </b>
              </p>
            )}
            {fotos.length > 1 && (
              <ol className={s.miniaturas}>
                {fotos.map((x, i) => (
                  <li key={x.src}>
                    <button type="button" aria-current={i === indice} onClick={() => setIndice(i)} aria-label={x.legenda}>
                      <Image src={x.src} alt="" width={x.largura} height={x.altura} sizes="104px" />
                    </button>
                  </li>
                ))}
              </ol>
            )}
          </div>

          <div className={s.info}>
            <header className={s.infoCab}>
              <p className={s.meta}>
                <span className={s.quando}>{formatMonth(parte.data)}</span> · {t.tipoSingular[projeto.tipo]}
                {projeto.contexto?.length ? ` · ${projeto.contexto.join(" · ")}` : ""}
              </p>
              {filhos ? (
                <>
                  <p className={s.infoSerie}>{projeto.nome}</p>
                  <h2 id="ficha-titulo" className={s.infoTitulo}>
                    {parte.nome}
                  </h2>
                </>
              ) : (
                <h2 id="ficha-titulo" className={s.infoTitulo}>
                  {projeto.nome}
                </h2>
              )}
            </header>

            {filhos && (
              <div className={s.abas} role="group" aria-label={projeto.versoes ? f.versoes : f.itens}>
                {filhos.map((x) => (
                  <button key={x.slug} type="button" className={s.chip} aria-pressed={x.slug === parte.slug} onClick={() => aoTrocar(x.slug)}>
                    {x.rotulo ? `${x.rotulo} · ` : ""}
                    {x.nome}
                  </button>
                ))}
              </div>
            )}

            <Links parte={parte} />
            <p className={s.infoResumo}>{parte.resumo}</p>
            {filhos && <p className={s.infoNota}>{projeto.resumo}</p>}

            {parte.ficha?.objetivo && <Bloco titulo={f.objetivo}><p>{parte.ficha.objetivo}</p></Bloco>}
            {parte.ficha?.funcionalidades && (
              <Bloco titulo={f.funcionalidades}>
                <ul className={s.pontos}>
                  {parte.ficha.funcionalidades.map((x) => (
                    <li key={x}>{x}</li>
                  ))}
                </ul>
              </Bloco>
            )}
            {(parte.ficha?.arquitetura || parte.ficha?.estados) && (
              <Bloco titulo={f.arquitetura}>
                {parte.ficha.arquitetura && <p>{parte.ficha.arquitetura}</p>}
                {parte.ficha.estados && (
                  <p className={s.estados}>
                    {parte.ficha.estados.fluxo.map((e, i) => (
                      <span key={e}>
                        {i > 0 && <i aria-hidden="true">→</i>}
                        <code className={parte.ficha!.estados!.terminais.includes(e) ? s.terminal : undefined}>{e}</code>
                      </span>
                    ))}
                    {parte.ficha.estados.terminais
                      .filter((e) => !parte.ficha!.estados!.fluxo.includes(e))
                      .map((e) => (
                        <span key={e}>
                          <i aria-hidden="true">·</i>
                          <code className={s.terminal}>{e}</code>
                        </span>
                      ))}
                  </p>
                )}
              </Bloco>
            )}
            {parte.ficha?.banco && <Bloco titulo={f.banco}><p>{parte.ficha.banco}</p></Bloco>}
            {parte.tecnologias && (
              <Bloco titulo={f.tecnologias}>
                <dl className={s.categorias}>
                  {parte.tecnologias.map((g) => (
                    <div key={g.categoria}>
                      <dt>{g.categoria}</dt>
                      <dd>{g.nomes.join(" · ")}</dd>
                    </div>
                  ))}
                </dl>
              </Bloco>
            )}
            {parte.linguagens && parte.linguagens.length > 0 && <Linguagens linguagens={parte.linguagens} />}
            {(parte.fatos || parte.commits) && (
              <Bloco titulo={f.comoFoiFeito}>
                <dl className={s.fatos}>
                  {(parte.fatos ?? [[String(parte.commits), f.commits]]).map(([valor, rotulo]) => (
                    <div key={rotulo}>
                      <dt>{rotulo}</dt>
                      <dd>{valor}</dd>
                    </div>
                  ))}
                </dl>
              </Bloco>
            )}
            {parte.ficha?.desafios && (
              <Bloco titulo={f.desafios}>
                <ul className={s.pontos}>
                  {parte.ficha.desafios.map((x) => (
                    <li key={x}>{x}</li>
                  ))}
                </ul>
              </Bloco>
            )}
            {parte.ficha?.aprendizados && <Bloco titulo={f.aprendizados}><p>{parte.ficha.aprendizados}</p></Bloco>}
            {(parte.observacao || (parte !== projeto && projeto.observacao)) && (
              <Bloco titulo={f.observacao}>
                <p>{parte.observacao ?? projeto.observacao}</p>
              </Bloco>
            )}
          </div>
        </div>
      </div>
    </dialog>
  );
}

function Links({ parte }: { parte: ProjetoBase }) {
  if (!parte.repositorio && !parte.demo) return null;
  return (
    <div className={s.links}>
      {parte.demo && (
        <a href={parte.demo} target="_blank" rel="noopener" className="link-seta">
          {f.demo}
          <SetaExterna />
        </a>
      )}
      {parte.repositorio &&
        (parte.repositorio.privado ? (
          <span className={s.privado}>{f.privado}</span>
        ) : (
          <a href={parte.repositorio.url} target="_blank" rel="noopener" className="link-seta">
            {f.codigo}
            <SetaExterna />
          </a>
        ))}
    </div>
  );
}

function Bloco({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  return (
    <section className={s.bloco}>
      <h3>{titulo}</h3>
      {children}
    </section>
  );
}

/** Proporção de código por linguagem, com os bytes que o GitHub informa (as menores somam em "Outras"). */
function Linguagens({ linguagens }: { linguagens: [string, number][] }) {
  const total = linguagens.reduce((soma, [, b]) => soma + b, 0) || 1;
  const principais = linguagens.slice(0, 4);
  const resto = linguagens.slice(4).reduce((soma, [, b]) => soma + b, 0);
  const itens: [string, number][] = resto > 0 ? [...principais, ["Outras", resto]] : principais;
  const pct = (b: number) => `${((b / total) * 100).toFixed(1).replace(".", ",")}%`;
  return (
    <Bloco titulo={f.linguagens}>
      <div className={s.barra} aria-hidden="true">
        {itens.map(([nome, b], i) => (
          <span key={nome} style={{ width: `${(b / total) * 100}%`, background: TONS[i] }} />
        ))}
      </div>
      <ul className={s.barraLegenda}>
        {itens.map(([nome, b], i) => (
          <li key={nome}>
            <i style={{ background: TONS[i] }} aria-hidden="true" />
            {nome} {pct(b)}
          </li>
        ))}
      </ul>
    </Bloco>
  );
}

function Seta({ direita }: { direita?: boolean }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" width="16" height="16" style={direita ? { rotate: "180deg" } : undefined}>
      <path d="M10 3L5 8l5 5" />
    </svg>
  );
}
