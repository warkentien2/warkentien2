"use client";

import { useEffect, useState } from "react";
import type { Locale } from "../content/site";
import styles from "./ProgressNotice.module.css";

const copy = {
  en: {
    title: "Still putting the pieces together.",
    body: "My original portfolio focused on creative engineering through 2019. I'm now bringing more of my SaaS, UI Engineering, and Design Systems work into this space. More is coming soon—check back in a few days!",
    link: "Explore the original 2019 portfolio",
    close: "Dismiss portfolio update",
  },
  "pt-BR": {
    title: "Ainda estou juntando as peças.",
    body: "Meu portfólio original apresentou meu trabalho com engenharia criativa até 2019. Agora estou trazendo mais dos meus projetos de SaaS, engenharia de interfaces e sistemas de design para este espaço. Em breve terá mais novidades — volte daqui a alguns dias!",
    link: "Explore o portfólio original de 2019",
    close: "Dispensar atualização do portfólio",
  },
} satisfies Record<Locale, { title: string; body: string; link: string; close: string }>;

/** Temporary homepage note; dismissal lasts only for this tab's session. */
export function ProgressNotice({ locale }: { locale: Locale }) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const text = copy[locale];

  function dismiss() {
    try { sessionStorage.setItem("portfolio-progress-note", "dismissed"); } catch { /* Keep dismissal for this page when storage is unavailable. */ }
    document.documentElement.dataset.progressNoteDismissed = "true";
    document.getElementById("selected-work-heading")?.focus({ preventScroll: true });
  }

  return (
    <aside className={styles.container} aria-labelledby="progress-note-title">
      <div className={styles.note}>
        <div className={styles.content}>
          <p className={styles.title} id="progress-note-title"><span aria-hidden="true">🚧</span> {text.title}</p>
          <p className={styles.body}>{text.body}</p>
          <a className={styles.link} href="/2019/">{text.link}{"\u00a0"}<span aria-hidden="true">→</span></a>
        </div>
        <button type="button" className={styles.close} aria-label={text.close} onClick={dismiss} hidden={!mounted}>
          <span aria-hidden="true">×</span>
        </button>
      </div>
    </aside>
  );
}
