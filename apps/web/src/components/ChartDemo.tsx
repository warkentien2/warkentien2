"use client";

import { useId, useMemo, useState } from "react";
import { ChartCard } from "./ChartCard";
import { RevenueView } from "./RevenueChart";
import type { Locale } from "../content/site";
import { chartCopy, revenue, type Year } from "../content/chart-demo";
import styles from "./ChartDemo.module.css";

export function ChartDemo({ locale }: { locale: Locale }) {
  const id = useId();
  const t = chartCopy[locale];
  const [year, setYear] = useState<Year>(2026);
  const model = useMemo(() => revenue(locale, year), [locale, year]);

  return (
    <section className={styles.demo} aria-labelledby={id} data-chart-demo>
      <p className={styles.eyebrow}>{t.sample}</p>
      <h3 id={id}>{t.title}</h3>
      <p className={styles.instructions}>{t.instructions}</p>
      <ChartCard locale={locale} label={locale === "en" ? "Monthly revenue" : "Receita mensal"}>
        <div className={styles.paper}>
          <header className={styles.header}>
            <div>
              <p>
                {t.annual} · {t.units}
              </p>
              <div className={styles.metric} aria-live="polite" aria-atomic="true">
                <strong>{model.money(model.total)}</strong>
                <span data-sign={Math.sign(model.rate)}>
                  {model.percent(model.rate)} {t.versus} {year - 1}
                </span>
              </div>
            </div>
            <div className={styles.switcher} role="group" aria-label={t.year}>
              {([2025, 2026] as const).map((y) => (
                <button key={y} type="button" aria-pressed={year === y} onClick={() => setYear(y)}>
                  {y}
                </button>
              ))}
            </div>
          </header>
          <RevenueView locale={locale} model={model} />
          <p className={styles.disclosure}>{t.disclosure}</p>
        </div>
      </ChartCard>
    </section>
  );
}
