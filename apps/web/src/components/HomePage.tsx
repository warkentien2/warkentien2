import { StudentFeedback } from "./StudentFeedback";
import Link from "next/link";
import { home } from "../content/home";
import { ui } from "../content/interface";
import type { Locale } from "../content/site";
import { CreatureSpecimen } from "./CreatureSpecimen";
import { Gallery } from "./Gallery";
import { ArrowIcon } from "./ArrowIcon";
import { ResumeRequest } from "./ResumeRequest";
import { ProgressNotice } from "./ProgressNotice";

export function HomePage({ locale }: { locale: Locale }) {
  const t = home[locale];
  const labels = ui[locale];
  return (
    <>
      {process.env.NODE_ENV === "production" && (
        <script dangerouslySetInnerHTML={{ __html: String.raw`if (/Version\/[\d.]+.*Safari\//.test(navigator.userAgent) && !/(?:Chrome|Chromium|CriOS|FxiOS|Edg|OPR|OPiOS|DuckDuckGo|GSA)/i.test(navigator.userAgent)) document.documentElement.dataset.hideSafariTarantula = "true";` }} />
      )}
      <section className="hero hero--portfolio" id="home" aria-labelledby="home-heading">
        <div className="hero-introduction">
          <p className="hero-role technical">{t.hero.role} <span>· {labels.location}</span></p>
          <div className="hero-title-box">
            <span className="hero-vertical" aria-hidden="true">{t.hero.vertical}</span>
            <div className="hero-title-wrap">
              <h1 id="home-heading">
                <span className="hero-title-line">{t.hero.heading}</span>
                <span className="hero-title-line hero-title-accent">{t.hero.accent}</span>
              </h1>
              <p className="hero-bridge">{t.hero.bridge}.</p>
              <p className="hero-description">{t.hero.body}</p>
              <div className="hero-actions">
                <a className="action-button solid" href="#selected-work" data-analytics-event="link-selected-work">{t.hero.primaryAction} <ArrowIcon direction="down" /></a>
                <ResumeRequest locale={locale} label={t.hero.resumeAction} placement="hero" />
              </div>
            </div>
          </div>
        </div>
        <div className="hero-specimen">
          <div className="specimen-label technical"><span>01 / HTML + CSS + GSAP</span><a href="/2019/" data-analytics-event="link-archive">2019 <ArrowIcon /></a></div>
          <CreatureSpecimen kind="tarantula" locale={locale} eager decorative />
        </div>
        <div className="hero-foundations">
          <ul aria-label={locale === "en" ? "Specialties" : "Especialidades"}>
            {t.hero.specialties.map((specialty) => <li key={specialty}>{specialty}</li>)}
          </ul>
          <p>{t.hero.practice}</p>
        </div>
      </section>

      <ProgressNotice locale={locale} />

      <div className="work-heading section-block">
        <p className="technical">{labels.selected} / 01—06</p>
        <h2 id="selected-work-heading" tabIndex={-1}>{labels.exhibit}</h2>
      </div>
      <Gallery locale={locale} />

      <section className="story-section section-block" aria-labelledby="story-heading">
        <span className="legacy-section-anchor" id="about-me" aria-hidden="true" />
        <div className="story-specimen">
          <CreatureSpecimen kind="moth" locale={locale} />
        </div>
        <div className="story-copy">
          <p className="technical">{t.story.eyebrow}</p>
          <h2 id="story-heading">{t.story.title}</h2>
          <p>{t.story.body}</p>
          <p className="story-experience">{t.hero.experience}</p>
        </div>
      </section>

      <section className="philosophy-section section-block" aria-labelledby="philosophy-heading">
        <div className="section-heading">
          <div><p className="technical">{t.philosophy.eyebrow}</p><h2 id="philosophy-heading">{t.philosophy.title}</h2></div>
        </div>
        <ol className="principles-grid">
          {t.philosophy.principles.map((principle, index) => (
            <li key={principle.title}>
              <span className="principle-number" aria-hidden="true">0{index + 1}</span>
              <h3>{principle.title}</h3><p>{principle.body}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="teaching-section section-block" id="teaching" aria-labelledby="teaching-heading">
        <span className="legacy-section-anchor" id="mentoring" aria-hidden="true" />
        <div className="teaching-copy">
          <p className="technical">{t.teaching.eyebrow}</p>
          <h2 id="teaching-heading">{t.teaching.title}</h2>
          <p className="teaching-intro">{t.teaching.intro}</p>
          <p>{t.teaching.journey}</p><p>{t.teaching.body}</p>
        </div>
        <div className="teaching-proof">
          <dl className="teaching-metrics">{t.teaching.metrics.map((metric) => (
            <div key={metric.label}><dt>{metric.label}</dt><dd>{metric.value}</dd></div>
          ))}</dl>
          <p className="teaching-recognition">{t.teaching.recognition}</p>
        </div>
        <StudentFeedback labels={t.teaching.feedback} />
      </section>

      <section className="career-preview section-block" aria-labelledby="career-heading">
        <div>
          <p className="technical">{t.career.eyebrow}</p><h2 id="career-heading">{t.career.title}</h2>
          <p>{t.career.body}</p>
          <Link className="text-link" href={`/${locale}/about/`} data-analytics-event="link-career">{t.career.linkLabel} <ArrowIcon /></Link>
        </div>
        <div className="working-style">
          <p className="technical">{t.workingStyle.tools}</p><h3>{t.workingStyle.title}</h3><p>{t.workingStyle.body}</p>
          <Link className="text-link" href={`/${locale}/journal/`} data-analytics-event="link-articles">{labels.readArticles} <ArrowIcon /></Link>
        </div>
      </section>
    </>
  );
}
