import { AlignmentDemo } from "./AlignmentDemo";
import dynamic from "next/dynamic";
import Link from "next/link";
import type { Locale } from "../content/site";
import { cases } from "../content/cases";
import { experimentLinks, type CaseSlug } from "../content/portfolio";
import { ui } from "../content/interface";
import { Artwork, RaceArtwork } from "./Artwork";
import { ChartScreenshots } from "./ChartScreenshots";
import { chartCopy } from "../content/chart-demo";
import { Workbench } from "./Workbench";
import { ArrowIcon } from "./ArrowIcon";

// Keep React/D3 out of the initial gallery bundle until the chart case study opens.
const ChartDemo = dynamic(() => import("./ChartDemo").then(module => module.ChartDemo));

export function CreativeLinks({ locale }: { locale: Locale }) {
  return (
    <div className="experiment-links">
      <a href={experimentLinks.racer}>Desert Racer <ArrowIcon /></a>
      <a href={experimentLinks.geckos}>Curious Geckos <ArrowIcon /></a>
      <a href="/2019/">{ui[locale].tarantula} <ArrowIcon /></a>
      <a href="mailto:philip@warkentien2.com?subject=Private%20animation%20walkthrough">{chartCopy[locale].walkthrough} <ArrowIcon /></a>
      <a href={experimentLinks.articles}>{ui[locale].readArticles} <ArrowIcon /></a>
    </div>
  );
}
export function CaseStudy({
  slug,
  locale,
  expanded = false,
}: {
  slug: CaseSlug;
  locale: Locale;
  expanded?: boolean;
}) {
  const content = cases[locale][slug];
  const Heading = expanded ? "h2" : "h1";
  const charts = slug === "data-visualization";
  const Chapter = expanded || !charts ? "h3" : "h2";
  return (
    <article className="case-study" data-charts={charts || undefined}>
      <div className="case-intro">
        <p className="technical">{content.organization}{charts && " · Senior UI Engineer · React / D3 / SVG"}</p>
        <Heading>{content.title}</Heading>
        <p className="case-summary">{content.summary}</p>
      </div>
      <dl className="case-metrics">
        {content.metrics.map((metric) => (
          <div key={metric.label}>
            <dt>{metric.label}</dt>
            <dd>{metric.value}</dd>
          </div>
        ))}
      </dl>
      {charts ? <ChartDemo locale={locale} /> : content.image ? (
        <Artwork name={content.image} locale={locale} priority />
      ) : (
        <RaceArtwork locale={locale} />
      )}
      {content.sections.map((section, index) => (
        <section className="case-section" key={section.title}>
          <div>
            <span className="technical">0{index + 1} /</span>
            <Chapter>{section.title}</Chapter>
          </div>
          <p>{section.text}</p>
          {charts && index === 0 && <AlignmentDemo locale={locale} />}
        </section>
      ))}
      {slug === "data-visualization" && (
        <>
          <Artwork name="visualization" locale={locale} />
          <ChartScreenshots locale={locale} />
        </>
      )}
      {slug === "design-systems" && <Workbench locale={locale} sectionId="case-workbench" />}
      {slug === "creative-engineering" && (
        <>
          <h3>{ui[locale].creativeLinks}</h3>
          <CreativeLinks locale={locale} />
        </>
      )}
      {!expanded && (
        <nav className="case-navigation" aria-label={ui[locale].cases}>
          <Link href={`/${locale}/work/`}>← {ui[locale].back}</Link>
          <Link
            href={`/${locale}/work/${slug === "creative-engineering" ? "design-systems" : slug === "design-systems" ? "frontend-performance" : slug === "frontend-performance" ? "data-visualization" : "creative-engineering"}/`}
          >
            {ui[locale].cases} →
          </Link>
        </nav>
      )}
    </article>
  );
}
