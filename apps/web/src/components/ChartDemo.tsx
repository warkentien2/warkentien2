"use client";

import { useId, useRef, useState, type KeyboardEvent } from "react";
import type { Locale } from "../content/site";
import { chartCopy, chartSeries } from "../content/chart-demo";
import styles from "./ChartDemo.module.css";

const PERIODS = chartSeries[0].values.length;
const GUTTER = 80;
const COLUMN = 100;
const WIDTH = GUTTER + PERIODS * COLUMN;
const HEIGHT = 270;
const xFor = (period: number) => GUTTER + COLUMN * (period + 0.5);
const yFor = (value: number) => 225 - value * 2;

function synchronize(source: HTMLDivElement, target: HTMLDivElement | null) {
  if (target && Math.abs(target.scrollLeft - source.scrollLeft) > 0.5) {
    target.scrollLeft = source.scrollLeft;
  }
}

export function ChartDemo({ locale = "en" }: { locale?: Locale }) {
  const id = useId();
  const t = chartCopy[locale];
  const [selected, setSelected] = useState(0);
  const chart = useRef<HTMLDivElement>(null);
  const table = useRef<HTMLDivElement>(null);
  const periods = useRef<Array<HTMLButtonElement | null>>([]);
  const pointLabel = (index: number) => `${t.period} ${index + 1}. ${chartSeries.map((series) => `${t.series} ${series.id}: ${series.values[index]}`).join(". ")}.`;

  function handlePeriodKey(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const next = event.key === "ArrowRight" ? Math.min(PERIODS - 1, index + 1)
      : event.key === "ArrowLeft" ? Math.max(0, index - 1)
        : event.key === "Home" ? 0
          : event.key === "End" ? PERIODS - 1 : null;
    if (next === null) return;
    event.preventDefault();
    setSelected(next);
    const button = periods.current[next];
    button?.focus({ preventScroll: true });
    if (button && chart.current) {
      const buttonBounds = button.getBoundingClientRect();
      const visibleBounds = chart.current.getBoundingClientRect();
      if (buttonBounds.left < visibleBounds.left) chart.current.scrollLeft += buttonBounds.left - visibleBounds.left;
      else if (buttonBounds.right > visibleBounds.right) chart.current.scrollLeft += buttonBounds.right - visibleBounds.right;
      synchronize(chart.current, table.current);
    }
  }

  return (
    <section className={styles.demo} aria-labelledby={`${id}-title`} data-chart-demo>
      <header className={styles.heading}>
        <div>
          <p className={styles.eyebrow}>{t.sample}</p>
          <h3 id={`${id}-title`}>{t.title}</h3>
        </div>
        <p className={styles.units}>{t.units}</p>
      </header>
      <p id={`${id}-instructions`} className={styles.instructions}>{t.instructions}</p>
      <p id={`${id}-keyboard`} className={styles.srOnly}>{t.keyboard}</p>

      <div className={styles.legend} role="group" aria-label={t.series}>
        {chartSeries.map((series) => (
          <span key={series.id} className={styles.series} data-series={series.id}>
            <span className={styles.key} aria-hidden="true" />
            {t.series} {series.id}
          </span>
        ))}
      </div>

      <div
        ref={chart}
        className={styles.scroll}
        role="group"
        aria-label={t.chartLabel}
        aria-describedby={`${id}-instructions ${id}-keyboard`}
        onScroll={(event) => synchronize(event.currentTarget, table.current)}
        data-chart-scroll
      >
        <div className={styles.plot}>
          <svg className={styles.svg} viewBox={`0 0 ${WIDTH} ${HEIGHT}`} preserveAspectRatio="none" aria-hidden="true" focusable="false">
            {[0, 25, 50, 75, 100].map((value) => (
              <g key={value}>
                <line x1={GUTTER} y1={yFor(value)} x2={WIDTH} y2={yFor(value)} className={styles.gridline} />
                <text x={GUTTER - 15} y={yFor(value) + 4} textAnchor="end" className={styles.axisLabel}>{value}</text>
              </g>
            ))}
            <rect x={GUTTER + selected * COLUMN} y={12} width={COLUMN} height={225} className={styles.selection} />
            <line x1={xFor(selected)} y1={12} x2={xFor(selected)} y2={237} className={styles.crosshair} />
            {chartSeries.map((series) => (
              <g key={series.id} className={styles.series} data-series={series.id}>
                <polyline points={series.values.map((value, index) => `${xFor(index)},${yFor(value)}`).join(" ")} className={styles.line} />
                {series.values.map((value, index) => {
                  const radius = index === selected ? 6 : 3;
                  const common = { className: styles.point, "data-selected": index === selected };
                  return series.id === "B" ? (
                    <rect key={index} x={xFor(index) - radius} y={yFor(value) - radius} width={radius * 2} height={radius * 2} {...common} />
                  ) : series.id === "C" ? (
                    <path key={index} d={`M${xFor(index)} ${yFor(value) - radius - 1}l${radius + 1} ${radius + 1}l${-radius - 1} ${radius + 1}l${-radius - 1} ${-radius - 1}Z`} {...common} />
                  ) : <circle key={index} cx={xFor(index)} cy={yFor(value)} r={radius} {...common} />;
                })}
              </g>
            ))}
            {Array.from({ length: PERIODS }, (_, index) => (
              <text key={index} x={xFor(index)} y={257} textAnchor="middle" className={styles.axisLabel}>{index + 1}</text>
            ))}
          </svg>
          {Array.from({ length: PERIODS }, (_, index) => (
            <button
              key={index}
              ref={(element) => { periods.current[index] = element; }}
              type="button"
              className={styles.periodControl}
              style={{ left: `${(GUTTER + index * COLUMN) / WIDTH * 100}%`, width: `${COLUMN / WIDTH * 100}%` }}
              aria-label={pointLabel(index)}
              aria-pressed={index === selected}
              tabIndex={index === selected ? 0 : -1}
              onPointerEnter={() => setSelected(index)}
              onFocus={() => setSelected(index)}
              onClick={() => setSelected(index)}
              onKeyDown={(event) => handlePeriodKey(event, index)}
              data-period={index + 1}
            />
          ))}
        </div>
      </div>

      <div className={styles.readout} role="group" aria-label={t.selected}>
        <strong>{t.period} {selected + 1}</strong>
        {chartSeries.map((series) => (
          <span key={series.id} className={styles.series} data-series={series.id}>
            <span className={styles.key} aria-hidden="true" />
            {series.id} <b>{series.values[selected]}</b>
          </span>
        ))}
      </div>

      <div
        ref={table}
        className={`${styles.scroll} ${styles.tableScroll}`}
        role="region"
        aria-label={t.tableLabel}
        tabIndex={0}
        onScroll={(event) => synchronize(event.currentTarget, chart.current)}
        data-table-scroll
      >
        <table className={styles.table}>
          <caption className={styles.srOnly}>{t.tableCaption}</caption>
          <colgroup>
            <col style={{ width: `${GUTTER / WIDTH * 100}%` }} />
            {Array.from({ length: PERIODS }, (_, index) => <col key={index} style={{ width: `${COLUMN / WIDTH * 100}%` }} />)}
          </colgroup>
          <thead>
            <tr>
              <th scope="col">{t.series}</th>
              {Array.from({ length: PERIODS }, (_, index) => <th key={index} scope="col" data-selected={index === selected}>{t.period} {index + 1}</th>)}
            </tr>
          </thead>
          <tbody>
            {chartSeries.map((series) => (
              <tr key={series.id} className={styles.series} data-series={series.id}>
                <th scope="row"><span className={styles.key} aria-hidden="true" />{series.id}</th>
                {series.values.map((value, index) => <td key={index} data-selected={index === selected} onPointerEnter={() => setSelected(index)}>{value}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className={styles.disclosure}>{t.disclosure}</p>
    </section>
  );
}
