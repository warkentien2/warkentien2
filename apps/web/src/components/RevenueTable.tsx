// Credential-free checkouts retain a readable, year-switchable sample.
import { chartCopy, type RevenueProps } from "../content/chart-demo";
import styles from "./ChartDemo.module.css";

export const interactive = false;

export function RevenueView({ locale, model }: RevenueProps) {
  const t = chartCopy[locale];
  const { months, money, percent } = model;
  return (
    <div className={styles.fallback} role="region" aria-label={t.tableLabel} tabIndex={0}>
      <table aria-label={t.tableLabel}>
        <thead><tr>
          <th scope="col">{t.metric}</th>
          {months.map(m => <th key={m.key} scope="col">{m.key}</th>)}
          <th scope="col">{t.total}</th>
        </tr></thead>
        <tbody>
          <tr>
            <th scope="row">{t.yoy}</th>
            {months.map(m => <td key={m.key} data-sign={Math.sign(m.rate)}>{percent(m.rate)}</td>)}
            <td data-sign={Math.sign(model.rate)}>{percent(model.rate)}</td>
          </tr>
          {t.series.map((key, i) => <tr key={key}>
            <th scope="row">{key}</th>
            {months.map(m => <td key={m.key}>{money(m.values[i])}</td>)}
            <td>{money(model.totals[i])}</td>
          </tr>)}
          <tr>
            <th scope="row">{t.total}</th>
            {months.map(m => <td key={m.key}>{money(m.total)}</td>)}
            <td>{money(model.total)}</td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}
