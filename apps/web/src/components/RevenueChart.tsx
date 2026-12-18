import { useLayoutEffect, useMemo, useRef, useState } from "react";
import { Charts } from "@warkentien2/scroll-chart";
import "@warkentien2/scroll-chart/style.css";
import { chartCopy, type RevenueProps } from "../content/chart-demo";
import styles from "./ChartDemo.module.css";

export const interactive = true;
const up = "#08734e";
const down = "#bd2540";
const dollars: [number, number] = [0, 100000];

function MonthNavigation({ chart, locale }: {
  chart: ReturnType<typeof Charts.useChart>;
  locale: RevenueProps["locale"];
}) {
  const t = chartCopy[locale];
  const [bounds, setBounds] = useState({ first: true, last: false });
  useLayoutEffect(() => {
    const pane = chart.chartRef.current;
    if (!pane) return;
    const check = () => {
      const first = pane.scrollLeft < 1;
      const last = pane.scrollWidth - pane.clientWidth - pane.scrollLeft < 1;
      setBounds(old => first === old.first && last === old.last ? old : { first, last });
    };
    check();
    pane.addEventListener("scroll", check);
    return () => pane.removeEventListener("scroll", check);
  }, [chart]);

  function step(direction: number) {
    const pane = chart.chartRef.current;
    if (!pane) return;
    const slot = chart.categoryScale.step();
    const index = Math.round(pane.scrollLeft / slot);
    pane.scrollTo({ left: (index + direction) * slot, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
  }

  return (
    <div className={styles.navigation}>
      <button type="button" aria-label={t.previous} aria-disabled={bounds.first} onClick={() => !bounds.first && step(-1)}>←</button>
      <button type="button" aria-label={t.next} aria-disabled={bounds.last} onClick={() => !bounds.last && step(1)}>→</button>
    </div>
  );
}

export function RevenueView({ locale, model }: RevenueProps) {
  const t = chartCopy[locale];
  const { months, money, percent } = model;
  const panel = useRef<HTMLDivElement>(null);
  const width = Charts.useGetWidthOnResize(panel);
  const compact = width < 560;
  const left = compact ? 76 : 108;
  const rightWidth = compact ? 68 : 92;
  // Frame complete months at rest, even when the case study opens in a narrower dialog.
  const available = Math.max(0, width - left - rightWidth);
  const visible = Math.max(1, Math.floor(available / (compact ? 72 : 100)));
  const ui = useMemo<Charts.UIConfigType>(() => ({
    leftSection: { width: left, numberOfTicks: 5 },
    rightSection: { width: rightWidth, numberOfTicks: 5 },
    content: { width: months.length * (available / visible) },
    mainSection: { height: compact ? 218 : 262, columnWidth: 38, maxColumnWidth: 52, columnPadding: 12 },
    margin: { top: 14, bottom: 9 },
    bottomSection: { height: 34 },
  }), [compact, left, rightWidth, months.length, available, visible]);
  const data = useMemo(() => months.map(month => ({
    key: month.key,
    value: t.series.map((key, i) => ({ key, value: month.values[i] })).reverse(),
  })), [months, t]);
  const line = useMemo(() => months.map(({ key, rate }) => ({ key, value: rate })), [months]);
  const chart = Charts.useChart({
    data, seriesKeys: t.series, type: "stacked-bar-chart", variant: "inner-scroll", ui, scalarDomain: dollars,
  });
  const right = chart.scalarScale.copy().domain([-0.1, 0.2]);
  const signed = (rate: number) => <span data-sign={Math.sign(rate)}>{percent(rate)}</span>;
  const chip = (key: string) => <i className={styles.chip} aria-hidden="true" style={{ background: chart.colorMap[key] }} />;
  const rows: Charts.TableRow[] = [
    { key: t.yoy, cells: new Map(months.map(m => [m.key, signed(m.rate)])), summary: signed(model.rate) },
    ...t.series.map((key, i) => ({
      key, label: <>{chip(key)}{key}</>, summary: money(model.totals[i]),
      cells: new Map(months.map(m => [m.key, money(m.values[i])])),
    })),
    { key: t.total, cells: new Map(months.map(m => [m.key, money(m.total)])), summary: money(model.total) },
  ];

  return (
    <div ref={panel} className={styles.panel}>
      <div className={styles.toolbar}>
        <ul className={styles.legend}>
          {t.series.map(key => <li key={key}>{chip(key)}{key}</li>)}
          <li><i className={styles.trend} aria-hidden="true" />{t.growth}</li>
        </ul>
        <MonthNavigation chart={chart} locale={locale} />
      </div>
      <Charts.Wrapper chart={chart} fixedChildren={<>
        <Charts.SharedTooltip className={styles.tooltip} />
        <Charts.DataTable rows={rows} highlightActive rowHeight={compact ? 33 : 36}
          label={t.tableLabel} firstHeader={t.metric} lastHeader={t.total} />
      </>}>
        <Charts.YAxis hideLine={false} format={money} />
        <Charts.InnerScroll>
          <Charts.ContentWrapper label={t.chartLabel} keyboardInstructions={t.keyboard}
            selectedLabel={t.selected} missingLabel={t.missing}>
            <Charts.HighlightBar color="#edf3ff" />
            <Charts.YAxisLines numberOfTicks={5} />
            <Charts.Content>
              <Charts.StackedBarChart showTotal format={money} fontSize={12} fontWeight={650} radius={5} />
              <Charts.LineChart data={line} nestedKey={t.growth} axis="right" yScale={right}
                color={up} negativeColor={down} format={percent} pointRadius={4.5} />
            </Charts.Content>
          </Charts.ContentWrapper>
          <Charts.XAxis hideLine={false} />
        </Charts.InnerScroll>
        <Charts.YAxis side="right" yScale={right} hideLine={false} format={percent}
          tickColor={n => n > 0 ? up : n < 0 ? down : "currentColor"} />
      </Charts.Wrapper>
    </div>
  );
}
