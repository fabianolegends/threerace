"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import KitCollection from "./kit-collection";
import AccordionIcon from "./accordion-icon";
import CategoryTables from "./category-tables";
import RaceCountdown from "./race-countdown";
import RaceSchedule from "./race-schedule";
import RaceGallery from "./race-gallery";
import RegistrationInclusions from "./registration-inclusions";
import useSectionNavigation from "./use-section-navigation";
import { EventVenue, RegulationDocument } from "./event-resources";
import { brasilRegistrationUrl, information } from "./content";
import { getBrasilContent } from "./content-i18n";
import { brasilPageCopy } from "./page-copy";
import { brasilLanguageTags, brasilPath } from "./localization";
import { BrasilLanguageSwitcher } from "./language-switcher";
import { medicalCertificatePath } from "./documentos-medicos/localization";
import type { SiteLanguage } from "../site-language";
import "./brasil.css";

const number = (value: number, locale: SiteLanguage) => value.toLocaleString(brasilLanguageTags[locale]);
const totalAscent = (stages: { ascent: number | null }[]) => stages.reduce<number | null>((total, stage) => total === null || stage.ascent === null ? null : total + stage.ascent, 0);
const ascentLabel = (ascent: number | null, locale: SiteLanguage) => ascent === null ? brasilPageCopy(locale)("A confirmar") : `${number(ascent, locale)} m`;
const currency = (value: number, locale: SiteLanguage) => value.toLocaleString(brasilLanguageTags[locale], { style: "currency", currency: "BRL" });
const lotDate = (date: string) => date.split("-").reverse().join("/");
const informationIds = information.map((section) => section.id);

function RaceMetricIcon({ kind }: { kind: "distance" | "ascent" }) {
  return <svg className="brasil-choice-metric-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
    {kind === "distance" ? <><circle cx="5" cy="5" r="2" /><circle cx="19" cy="19" r="2" /><path d="M7 5h9a4 4 0 0 1 0 8H8a3 3 0 0 0 0 6h9" /></> : <><path d="m2 20 8-16 5 9 3-5 4 12H2Z" /><path d="m7 10 3 2 3-2" /></>}
  </svg>;
}

function PricesTable({ locale }: { locale: SiteLanguage }) {
  const t = brasilPageCopy(locale);
  const { registrationPrices, registrationNotice, registrationBenefits, jerseyOption } = getBrasilContent(locale);
  const [today, setToday] = useState("");
  useEffect(() => {
    const calendar = new Intl.DateTimeFormat("sv-SE", { timeZone: "America/Sao_Paulo" });
    let timer: number;
    function refresh() {
      window.clearTimeout(timer);
      const now = Date.now();
      const date = calendar.format(now);
      setToday(date);
      const nextMidnight = Date.parse(`${date}T00:00:00-03:00`) + 86_400_000;
      timer = window.setTimeout(refresh, nextMidnight - now);
    }
    refresh();
    document.addEventListener("visibilitychange", refresh);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, []);

  return <div className="brasil-panel-extra">
    <div className="brasil-table-scroll" role="region" aria-label={t("Valores das inscrições")} tabIndex={0}>
      <table className="brasil-data-table brasil-price-table">
        <caption>{t("Inscrição por atleta, sem a jersey opcional. Confira os valores vigentes abaixo.")}</caption>
        <thead><tr><th scope="col">{t("Modalidade e lote")}</th><th scope="col">{t("Período ou limite")}</th><th scope="col">{t("Valor")}</th></tr></thead>
        <tbody>{registrationPrices.map((price) => {
          const active = price.startDate <= today && today <= price.endDate;
          return <tr key={`${price.format}-${price.lot}`} className={active ? "brasil-price-current" : undefined}>
            <th scope="row"><strong>{price.format}</strong><span>{price.lot}</span>{active ? <span className="brasil-price-current-badge">{t("LOTE VIGENTE")}</span> : null}</th>
            <td className="brasil-price-period"><time dateTime={price.startDate}>{lotDate(price.startDate)}</time>{t(" a ")}<time dateTime={price.endDate}>{lotDate(price.endDate)}</time><span>{t("ou")} {price.vacancies} {t("vagas")}</span></td>
            <td className="brasil-price-amount">{currency(price.price, locale)}</td>
          </tr>;
        })}</tbody>
      </table>
    </div>
    <p className="brasil-content-note">{registrationNotice}</p>
    <p className="brasil-jersey-note">{jerseyOption.description}</p>
    <a className="button button-dark brasil-register" href={brasilRegistrationUrl} target="_blank" rel="noopener noreferrer">{t("INSCREVA-SE NA WINDFIT ↗")}</a>
    <div className="brasil-registration-benefits">
      {registrationBenefits.map((group) => <section key={group.id} aria-labelledby={group.id}>
        <h4 id={group.id}>{group.title}</h4>
        <ul>{group.items.map((item) => <li key={item}>{item}</li>)}</ul>
      </section>)}
    </div>
  </div>;
}

function CourseTables({ locale }: { locale: SiteLanguage }) {
  const t = brasilPageCopy(locale);
  const { raceFormats } = getBrasilContent(locale);
  return <div className="brasil-panel-extra">
    {raceFormats.map((format) => <div className="brasil-course-table" key={format.id}>
      <h4>{format.name} · {format.days}</h4>
      <p>{format.description}</p>
      <div className="brasil-table-scroll" role="region" aria-label={`${t("Etapas previstas")} ${format.name}`} tabIndex={0}>
        <table className="brasil-data-table">
          <caption>{format.name} · {format.dates} · {t("percursos previstos")}</caption>
          <thead><tr><th scope="col">{t("Data")}</th><th scope="col">{t("Etapa")}</th><th scope="col">{t("Distância prevista")}</th><th scope="col">{t("Subida acumulada prevista")}</th></tr></thead>
          <tbody>{format.stages.map((stage) => <tr key={stage.name}><th scope="row">{stage.date}</th><td>{stage.name}{"detail" in stage && <small className="brasil-course-detail">{stage.detail}</small>}</td><td>{stage.distance} km</td><td>{ascentLabel(stage.ascent, locale)}</td></tr>)}</tbody>
          <tfoot><tr><th scope="row" colSpan={2}>Total {format.name}</th><td>{format.stages.reduce((total, stage) => total + stage.distance, 0)} km</td><td>{ascentLabel(totalAscent(format.stages), locale)}</td></tr></tfoot>
        </table>
      </div>
      <p className="brasil-content-note">{format.note}</p>
    </div>)}
  </div>;
}

function MedicalDocuments({ locale }: { locale: SiteLanguage }) {
  const t = brasilPageCopy(locale);
  return <div className="brasil-panel-extra brasil-medical-links">
    <Link href={brasilPath(locale, "/documentos-medicos")} className="brasil-medical-link">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M9 4H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2h-3" /><rect x="9" y="2" width="6" height="4" rx="1" /><path d="M8 13h3l1.5-3 2 6 1.5-3h2" /></svg>
      <div><span>{t("DECLARAÇÃO DE SAÚDE")}</span><strong>{t("Informações médicas do atleta")}</strong><p>{t("Preencha seus dados de saúde e o contato de emergência.")}</p><b>{t("ACESSAR A ÁREA MÉDICA")} <span aria-hidden="true">↗</span></b></div>
    </Link>
    <a href={medicalCertificatePath(locale)} download className="brasil-medical-link">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" /><path d="M14 2v6h6M12 11v7m-3-3 3 3 3-3" /></svg>
      <div><span>{t("ATESTADO MÉDICO · ULTRA")}</span><strong>{t("Modelo para levar ao médico")}</strong><p>{t("Obrigatório para a Ultra, acompanhado da Declaração de Saúde.")}</p><b>{t("BAIXAR MODELO PDF")} <span aria-hidden="true">↓</span></b></div>
    </a>
  </div>;
}

const seasonPartnerCopy: Record<SiteLanguage, readonly string[]> = {
  "pt": [
    "Temporada 2027",
    "Patrocinadores e parceiros",
    "Organização e realização",
    "Patrocínio oficial",
    "Marcas parceiras",
    "Apoio técnico"
  ],
  "es": [
    "Temporada 2027",
    "Patrocinadores y socios",
    "Organización y realización",
    "Patrocinio oficial",
    "Marcas asociadas",
    "Apoyo técnico"
  ],
  "en": [
    "2027 season",
    "Sponsors and partners",
    "Organization",
    "Official sponsorship",
    "Partner brands",
    "Technical support"
  ]
};

const seasonPartnerGroups: { label: 2 | 3 | 4 | 5; brands: { name: string; href?: string; logo?: string }[] }[] = [
  { label: 2, brands: [{ name: "Threerace Sports", href: "/", logo: "/patrocinadores-2027/tr3-flat.svg" }] },
  { label: 3, brands: [{"name":"100%","href":"https://www.100percent.com/pages/shop-cycling","logo":"/patrocinadores-2027/100percent.svg"},{"name":"Sidi","href":"https://sidi.com/en","logo":"/patrocinadores-2027/sidi.png"},{"name":"Prefeitura Municipal de São Francisco de Paula","href":"https://www.saofranciscodepaula.rs.gov.br/portal/","logo":"/patrocinadores-2027/prefeitura-flat.png"},{"name":"WindFit","href":"https://www.windfit.com.br/","logo":"/patrocinadores-2027/windfit.png"}] },
  { label: 4, brands: [] },
  { label: 5, brands: [] },
];

export default function BrasilPage({ locale = "pt" }: { locale?: SiteLanguage }) {
  const t = brasilPageCopy(locale);
  const partnerLabels = seasonPartnerCopy[locale];
  const { brasilEvent, information, raceFormats, courseNotice, expo, faqs } = getBrasilContent(locale);
  const [menuOpen, setMenuOpen] = useState(false);
  const closeMenu = useCallback(() => setMenuOpen(false), []);
  const { openInfo, onSectionLinkClick, toggleSection } = useSectionNavigation(informationIds, closeMenu);

  return <main className="uruguay-event-page brasil-event-page" lang={brasilLanguageTags[locale]} onClick={onSectionLinkClick}>
    <section className="hero uruguay-event-hero" style={{ backgroundImage: "url(/brasil-2027/hero-pdl0485-sem-logo.webp)" }}>
      <header className="site-header">
        <Link className="brand" href="/" aria-label="Threerace Sports"><img className="header-tr3-logo" src="/tr3-logo-display.webp" alt="Threerace Sports" /></Link>
        <nav id="brasil-navigation" className={menuOpen ? "main-nav is-open" : "main-nav"} aria-label={t("Navegação da edição Brasil")}>
          <Link href="/" onClick={closeMenu}>{t("Home")}</Link>
          <a href="#inscricoes">{t("Inscrições")}</a>
          <a href="#etapas">{t("Etapas")}</a>
          <a href="#kit">{t("Kit")}</a>
          <Link href={brasilPath(locale, "/documentos-medicos")} onClick={() => setMenuOpen(false)}>{t("Área médica")}</Link>
        </nav>
        <div className="header-actions"><BrasilLanguageSwitcher locale={locale} /><button className="menu-toggle" type="button" aria-label={menuOpen ? t("Fechar menu") : t("Abrir menu")} aria-expanded={menuOpen} aria-controls="brasil-navigation" onClick={() => setMenuOpen(!menuOpen)}><span /><span /></button></div>
      </header>
      <div className="hero-content uruguay-title-block">
        <p className="brasil-anniversary-label">{t("2017 — 2027 · 10 ANOS")}</p>
        <p className="location">{brasilEvent.location}</p>
        <h1>THREERACE<small>BIKE ULTRAMARATHON BRASIL</small></h1>
        <p className="brasil-hero-date">{brasilEvent.date}</p>
        <p className="brasil-hero-motto">{t("MONTANHAS, PESSOAS, HISTÓRIAS.")}</p>
        <a className="button button-dark brasil-register" href={brasilRegistrationUrl} target="_blank" rel="noopener noreferrer">{t("INSCREVA-SE NA WINDFIT ↗")}</a>
      </div>
    </section>
    <section className="brasil-modalities" id="modalidades" aria-label={t("Modalidades da Threerace Brasil")}>
      <div className="section-frame brasil-modalities-inner">
        <div className="brasil-choice-grid">{raceFormats.map((format) => <article className={`brasil-choice-card brasil-choice-${format.id}`} key={format.id} aria-labelledby={`modalidade-${format.id}`}>
          <p className="brasil-choice-date">{format.dates} · 2027</p>
          <div className="brasil-choice-heading"><h2 id={`modalidade-${format.id}`}>{format.name}</h2><span>{format.stages.length} {t("DIAS")}</span></div>
          <p className="brasil-choice-description">{format.id === "ultra" ? t("3 etapas com percurso completo") : t("2 etapas e percurso reduzido")}</p>
          <div className="brasil-choice-metrics"><div className="brasil-choice-value" role="group" aria-label={t("Distância prevista")}><RaceMetricIcon kind="distance" /><strong>{format.stages.reduce((total, stage) => total + stage.distance, 0)}<small> km</small></strong></div><div className="brasil-choice-value" role="group" aria-label={t("Subida acumulada prevista")}><RaceMetricIcon kind="ascent" />{totalAscent(format.stages) === null ? <strong className="brasil-choice-pending">{t("A confirmar")}</strong> : <strong>{number(totalAscent(format.stages)!, locale)}<small> m</small></strong>}</div></div>
          <a className="button button-dark brasil-register" href={brasilRegistrationUrl} target="_blank" rel="noopener noreferrer">{t("INSCREVA-SE NA WINDFIT ↗")}</a>
          <div className="brasil-choice-actions"><a href="#etapas" aria-label={`${t("Ver etapas da")} ${format.name}`}>{t("VER ETAPAS")} <span aria-hidden="true">↗</span></a><a href="#inscricoes" aria-label={`${t("Valores e lotes da")} ${format.name}`}>{t("VALORES E LOTES")} <span aria-hidden="true">↗</span></a></div>
        </article>)}</div>
        <p className="brasil-content-note">{courseNotice}</p>
      </div>
    </section>
    <section className="original-information" id="informacoes"><div className="section-frame"><RaceCountdown locale={locale} /><h2>{t("INFORMAÇÕES COMPLETAS")}</h2><div className="original-accordion">
      {information.map((section) => {
        const isOpen = openInfo === section.id;
        return <article key={section.id} id={section.id} className={isOpen ? "open" : ""}>
          <h3 className="brasil-accordion-heading"><button className="brasil-accordion-trigger" type="button" aria-expanded={isOpen} aria-controls={`painel-${section.id}`} onClick={() => toggleSection(section.id)}><span className="accordion-field-icon"><AccordionIcon section={section.id} /></span><span>{section.title}</span><span className="brasil-expand" aria-hidden="true">{isOpen ? "−" : "+"}</span></button></h3>
          <div id={`painel-${section.id}`} hidden={!isOpen} className="brasil-info-panel"><div className="official-copy"><h4>{section.heading}</h4>{section.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}</div>{section.id === "inscricoes" ? <PricesTable locale={locale} /> : section.id === "categorias" ? <CategoryTables locale={locale} /> : section.id === "etapas" ? <CourseTables locale={locale} /> : section.id === "programacao" ? <RaceSchedule locale={locale} /> : section.id === "documentacao" ? <MedicalDocuments locale={locale} /> : section.id === "regulamento" ? <RegulationDocument locale={locale} /> : section.id === "hospedagem" ? <EventVenue locale={locale} /> : null}</div>
        </article>;
      })}
    </div></div></section>
    <section className="original-about section-frame" id="historia"><div className="original-about-copy"><p className="section-label">{t("NOSSA HISTÓRIA · 2017 — 2027")}</p><h2>{t("DEZ ANOS DE MONTANHAS, PESSOAS E HISTÓRIAS.")}</h2><p>{t("A Threerace constrói sua história desde 2017, reunindo pessoas em torno do mountain bike, da natureza e dos desafios por etapas.")}</p><p>{t("Em 2026, voltamos a São Francisco de Paula, na Serra Gaúcha. Em 2027, seguimos na cidade para celebrar dez anos dessa trajetória, de 2 a 4 de abril. Um novo encontro para quem já faz parte da nossa história e para quem chega para pedalar com a gente.")}</p></div><div className="original-about-brand brasil-anniversary"><img src="/brasil-2027/selo-10-anos-alinhado.webp" width="900" height="900" alt={t("Selo Threerace: 10 anos, 2017–2027, com araucária em terracota e areia")} loading="lazy" /></div></section>
    <RaceGallery locale={locale} />
    <RegistrationInclusions locale={locale} />
    <KitCollection locale={locale} />
    <section className="brasil-expo" id="expo">
      <div className="section-frame">
        <div className="brasil-expo-grid">
          <div className="brasil-expo-intro"><p className="section-label">{t("CENTRO DE EVENTOS · SÃO FRANCISCO DE PAULA")}</p><h2>THREERACE<br />EXPO.</h2><p>{t("Produtos, serviços e encontros em torno da bicicleta.")}</p></div>
          <div className="brasil-expo-copy">{expo.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}<a className="button button-dark" href={brasilEvent.whatsapp} target="_blank" rel="noreferrer">{t("CONSULTAR PARTICIPAÇÃO NA EXPO ↗")}</a></div>
          <figure className="brasil-expo-preview">
            <Image src="/brasil-2027/expo-centro-eventos-estudo.webp" width={1672} height={941} sizes="(max-width: 700px) 90vw, (max-width: 1100px) 40vw, 360px" alt={t("Estudo visual da Threerace Expo no Centro de Eventos, com credenciamento, estandes de bicicletas, palco e pórtico na identidade terracota e areia.")} />
            <figcaption>{t("Estudo visual · Threerace Expo")}</figcaption>
          </figure>
        </div>
      </div>
    </section>
    <section className="season-partners" id="parceiros" aria-labelledby="season-partners-title">
      <style>{`.season-partners{--partners-accent:#8b452e;background:#eee5d5;color:#23201c;padding:58px 0 62px;scroll-margin-top:96px;text-align:center}
.season-partners .season-partners-year{color:var(--partners-accent);font-size:.84rem;font-weight:700;letter-spacing:.1em;text-transform:uppercase;margin:0 0 12px}
.season-partners .season-partners-title{font:inherit;font-size:clamp(1.9rem,4vw,3.35rem);font-weight:800;line-height:1.02;letter-spacing:-.02em;text-transform:uppercase;margin:0 0 28px}
.season-partners-group+.season-partners-group{margin-top:28px}
.season-partners-group h3{font:inherit;font-size:.84rem;font-weight:650;letter-spacing:.1em;text-transform:uppercase;margin:0 0 12px}
.season-partners-logos{display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:18px 24px;list-style:none;padding:0;margin:0 auto;width:min(920px,100%)}
.season-partners-logos li{--mark-width:130px;flex:0 1 var(--mark-width);min-width:0}
.season-partners-logos li:has(img[src$="/100percent.svg"]){--mark-width:106px}
.season-partners-logos li:has(img[src$="/danda.png"]){--mark-width:86px}
.season-partners-logos li:has(img[src$="/specialized.svg"],img[src*="/prefeitura"]){--mark-width:170px}
.season-partners-logos li:has(img[alt="Threerace Sports"]){--mark-width:150px}
.season-partners-logos li:has(img[alt="Legends Bike Race"]){--mark-width:128px}
.season-partners-mark{display:grid;place-items:center;min-height:76px;width:100%;padding:0 6px;box-sizing:border-box;color:inherit;font-weight:750}
.season-partners-mark:focus-visible{outline:2px solid currentColor;outline-offset:4px}
.season-partners-mark img{display:block;width:100%;height:auto;max-height:76px;object-fit:contain;filter:brightness(0)}
.season-partners-group:first-of-type .season-partners-mark img{max-height:82px}
@media(max-width:768px){.season-partners-group+.season-partners-group{margin-top:24px}.season-partners-mark{min-height:58px}.season-partners-mark img{max-height:48px}.season-partners-group:first-of-type .season-partners-mark img{max-height:62px}}
@media(max-width:560px){.season-partners{padding:44px 0 48px}.season-partners .season-partners-title{margin-bottom:18px}.season-partners-group+.season-partners-group{margin-top:18px}.season-partners-logos{gap:12px 18px}.season-partners-logos li{flex-basis:calc((100% - 18px)/2);max-width:140px}.season-partners-mark img{max-height:38px;max-width:var(--mark-width)}.season-partners-group:first-of-type .season-partners-mark img{max-height:52px}}`}</style>
      <div className="section-frame">
        <p className="season-partners-year">{partnerLabels[0]}</p>
        <h2 className="season-partners-title" id="season-partners-title">{partnerLabels[1]}</h2>
        {seasonPartnerGroups.filter(({ brands }) => brands.length > 0).map(({ label, brands }) => (
          <div className="season-partners-group" key={label}>
            <h3>{partnerLabels[label]}</h3>
            <ul className="season-partners-logos">
              {brands.map(({ name, logo, href }) => {
                const mark = logo ? <img src={logo} alt={name} loading="lazy" /> : name;
                return <li key={name}>{href ? <a className="season-partners-mark" href={href} target={href.startsWith("https://") ? "_blank" : undefined} rel={href.startsWith("https://") ? "noopener noreferrer" : undefined}>{mark}</a> : <span className="season-partners-mark">{mark}</span>}</li>;
              })}
            </ul>
          </div>
        ))}
      </div>
    </section>
    <section className="brasil-faq section-frame" id="duvidas"><div><p className="section-label">{t("PERGUNTAS FREQUENTES")}</p><h2>{t("ANTES DA LARGADA.")}</h2><a className="button button-dark" href={brasilEvent.whatsapp} target="_blank" rel="noreferrer">{t("FALAR COM A THREERACE ↗")}</a></div><div>{faqs.map(([question, answer]) => <details key={question}><summary>{question}</summary><p>{answer}</p></details>)}</div></section>
    <section className="brasil-closing" id="encerramento"><div className="section-frame"><p className="section-label">SÃO FRANCISCO DE PAULA · RS</p><h2>{t("O PRÓXIMO CAPÍTULO")}<br />{t("COMEÇA AQUI.")}</h2><p>{brasilEvent.date}</p><a className="button button-primary" href={brasilRegistrationUrl} target="_blank" rel="noopener noreferrer">{t("INSCREVA-SE ↗")}</a></div></section>
  </main>;
}
