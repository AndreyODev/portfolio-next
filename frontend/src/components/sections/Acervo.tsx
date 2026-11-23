import { AcervoInterativo } from "@/components/acervo/AcervoInterativo";
import { Rotulo } from "@/components/ui/Rotulo";
import { home } from "@/data/home";
import { cadernosAcervo, periodoAcervo, projetosAcervo, totalDeTelas } from "@/lib/acervo";
import s from "./Acervo.module.css";

const t = home.acervo;

/**
 * Acervo (Projetos): a trajetória real, do primeiro commit até hoje. Os dados vêm de src/content/acervo
 * (lidos no build); a parte interativa (filtros, linha do tempo e modal) fica em AcervoInterativo.
 */
export function Acervo() {
  return (
    <section id="projetos" aria-labelledby="acervo-titulo" className={s.acervo}>
      <div className={s.quadro}>
        <span className={`arco ${s.arco}`} aria-hidden="true" />
        <header className={s.cab}>
          <Rotulo className={s.rotulo}>{t.rotulo}</Rotulo>
          <h2 id="acervo-titulo" className={s.titulo}>
            {t.titulo} <span className={s.caligrafia}>{t.caligrafia}</span>
          </h2>
          <div className={s.introCol}>
            <p className={s.intro}>{t.intro}</p>
            <dl className={s.numeros}>
              <div>
                <dt>{t.numeros.projetos}</dt>
                <dd>{projetosAcervo.length}</dd>
              </div>
              <div>
                <dt>{t.numeros.telas}</dt>
                <dd>{totalDeTelas}</dd>
              </div>
              <div>
                <dt>{t.numeros.periodo}</dt>
                <dd>
                  {periodoAcervo.inicio} → {periodoAcervo.fim}
                </dd>
              </div>
            </dl>
          </div>
        </header>
        <AcervoInterativo projetos={projetosAcervo} cadernos={cadernosAcervo} />
      </div>
    </section>
  );
}
