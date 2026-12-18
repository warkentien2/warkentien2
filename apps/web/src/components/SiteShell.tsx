import Link from "next/link";
import { copy, type Locale } from "../content/site";
import { ui } from "../content/interface";
import { home } from "../content/home";
import { mailRequests } from "../content/contact";
import { ArrowIcon } from "./ArrowIcon";
import { PaletteSelect, PreferencesProvider } from "./Preferences";
import { ResumeRequest } from "./ResumeRequest";
import { Analytics } from "./Analytics";
import { PrivacyControls } from "./PrivacyControls";

export function SiteShell({
  locale,
  children,
}: {
  locale: Locale;
  children: React.ReactNode;
}) {
  const t = copy[locale];
  const labels = ui[locale];
  const content = home[locale];
  const homePath = locale === "en" ? "/" : "/pt-BR/";
  return (
    <PreferencesProvider>
      <Analytics />
      <a className="skip-link" href="#main">
        {t.skip}
      </a>
      <header className="site-header">
        <Link className="brand" href={homePath}>
          <span className="brand-monogram" aria-hidden="true">
            PW
          </span>
          <span>
            Philip Warkentien II<small>{labels.role}</small>
          </span>
        </Link>
        <nav aria-label={t.home}>
          <Link href={`${homePath}#selected-work`} data-analytics-event="link-selected-work">{t.work}</Link>
          <Link href={`/${locale}/about/`} data-analytics-event="link-career">{content.career.linkLabel}</Link>
          <Link href={`${homePath}#teaching`} data-analytics-event="link-teaching">{content.teaching.eyebrow}</Link>
          <a href="#contact" data-analytics-event="link-contact">{labels.contact}</a>
        </nav>
        <div className="header-tools">
          <nav aria-label={t.language}>
            <Link href={locale === "en" ? "/pt-BR/" : "/"} aria-label={locale === "en" ? "Português" : "English"} lang={locale === "en" ? "pt-BR" : "en"} hrefLang={locale === "en" ? "pt-BR" : "en"}>
              {locale === "en" ? "PT" : "EN"}
            </Link>
          </nav>
          <ResumeRequest locale={locale} label={labels.resume} placement="header" />
        </div>
      </header>
      <main id="main" tabIndex={-1}>
        {children}
      </main>
      <section
        className="contact-section"
        id="contact"
        aria-labelledby="contact-heading"
      >
        <p className="technical">{content.contact.eyebrow}</p>
        <div className="contact-grid">
          <h2 id="contact-heading">{labels.contactTitle}</h2>
          <div>
            <p>{labels.contactText}</p>
            <p className="contact-roles">{content.contact.roles}</p>
            <a className="contact-email" href="mailto:philip@warkentien2.com" data-analytics-event="link-email">
              philip@warkentien2.com <ArrowIcon />
            </a>
            <div className="contact-socials">
              <a href="https://github.com/warkentien2" data-analytics-event="link-github">GitHub <ArrowIcon /></a>
              <a href="https://dev.to/warkentien2/series/26904" data-analytics-event="link-articles">Dev.to <ArrowIcon /></a>
              <a href={mailRequests.portfolio} data-analytics-event="link-private-walkthrough">{locale === "en" ? "Request a private walkthrough" : "Solicitar apresentação privada"} <ArrowIcon /></a>
            </div>
          </div>
        </div>
      </section>
      <footer className="site-footer" data-analytics-end>
        <div className="archive-links">
          <a href="/2019/" data-analytics-event="link-archive">{t.archive}</a>
        </div>
        <PaletteSelect locale={locale} />
        <span>{labels.location}</span>
        <span>© 2026 Philip Warkentien II</span>
        <PrivacyControls locale={locale} />
      </footer>
    </PreferencesProvider>
  );
}
