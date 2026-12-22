"use client";

import { useRef, useState, useLayoutEffect } from "react";
import type { Locale } from "../content/site";
import styles from "./AlignmentDemo.module.css";

const copy = {
  en: {
    layout: "Card", compact: "Compact", expanded: "Expanded", weeks: "Weeks",
    method: "Layout", fixed: "Fixed margins", shared: "Shared columns",
    drift: "Week 1 offset", caption: "Illustrative weekly sales in millions of USD. The fixed margin compensates for plot padding at the compact width. The offset is measured in this example.",
  },
  "pt-BR": {
    layout: "Cartão", compact: "Compacto", expanded: "Expandido", weeks: "Semanas",
    method: "Layout", fixed: "Margens fixas", shared: "Colunas compartilhadas",
    drift: "Desvio na semana 1", caption: "Vendas semanais fictícias em milhões de dólares. A margem fixa compensa o espaçamento do gráfico no cartão compacto. O desvio é medido neste exemplo.",
  },
} satisfies Record<Locale, Record<string, string>>;

const sales = [7.2, 7.9, 7.1, 8.5, 8.8, 8.5, 8.9, 9.7, 10.1, 9.2, 10.2, 10.8, 10.8];

export function AlignmentDemo({ locale }: { locale: Locale }) {
  const t = copy[locale];
  const [wide, setWide] = useState(false);
  const [shared, setShared] = useState(false);
  const [quarter, setQuarter] = useState(false);
  const [offset, setOffset] = useState<number>();
  const frame = useRef<HTMLDivElement>(null);
  const values = sales.slice(0, quarter ? 13 : 5);

  useLayoutEffect(() => {
    const host = frame.current!;
    const center = (el: Element) => {
      const rect = el.getBoundingClientRect();
      return rect.left + rect.width / 2;
    };
    function measure() {
      const delta = center(host.querySelector("i")!) - center(host.querySelector("span")!);
      setOffset(Math.round(Math.abs(delta) * 10) / 10);
    }
    const observer = new ResizeObserver(measure);
    observer.observe(host);
    measure();
    return () => observer.disconnect();
  }, [wide, shared, quarter]);

  return (
    <figure className={styles.figure} data-alignment>
      <div className={styles.controls}>
        <label>{t.layout}
          <select value={Number(wide)} onChange={e => setWide(e.target.value === "1")}>
            <option value="0">{t.compact}</option><option value="1">{t.expanded}</option>
          </select>
        </label>
        <label>{t.weeks}
          <select value={values.length} onChange={e => setQuarter(e.target.value === "13")}>
            <option>5</option><option>13</option>
          </select>
        </label>
        <label>{t.method}
          <select value={Number(shared)} onChange={e => setShared(e.target.value === "1")}>
            <option value="0">{t.fixed}</option><option value="1">{t.shared}</option>
          </select>
        </label>
      </div>
      <output>{t.drift} · {offset?.toLocaleString(locale) ?? "—"} px</output>
      <div className={styles.stage}>
        <div className={styles.card} data-wide={wide} tabIndex={0} role="region" aria-label={t.weeks}>
          <div ref={frame} style={{ minWidth: values.length * 48 }}>
            <div className={styles.plot} data-shared={shared} aria-hidden="true">
              {values.map((amount, i) => <i key={i} style={{ height: amount * 10 }} />)}
            </div>
            <div className={styles.row}>
              {values.map((amount, i) => <span key={i}>{locale === "en" ? "W" : "S"}{i+1}<br />{amount.toLocaleString(locale)}</span>)}
            </div>
          </div>
        </div>
      </div>
      <figcaption>{t.caption}</figcaption>
    </figure>
  );
}
