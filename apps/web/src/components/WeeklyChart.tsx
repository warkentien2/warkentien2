"use client";
import { useRef, useState } from "react";
import { Charts } from "@warkentien2/scroll-chart";
import "@warkentien2/scroll-chart/style.css";
import type { Locale } from "../content/site";
import type { Example } from "../content/chart-story";
import { chartCopy } from "../content/chart-demo";

// Synthetic revenue in millions, bottom to top. Growth covers the full market.
const values = [
  [4, 2, 1],
  [4.5, 2.4, 1],
  [3.6, 2, 1.2],
  [5, 2.4, 1],
  [5.3, 2.3, 1.2],
  [4.6, 2.7, 1.1],
  [4.8, 2.9, 1.2],
  [5.4, 3, 1.3],
  [5.9, 3, 1.2],
  [5, 2.5, 1.1],
  [6, 3, 1.4],
  [6.5, 3.1, 1.3],
  [6.2, 3, 1.2],
];
const growth = [8, 10, 6, 12, 14, 11, 14.2, 16, 17, 13, 16, 19, 18];

const colors = ["#7652cc", "#736dea", "#719eff"];
function labels(locale: Locale) {
  const en = locale === "en";
  const amount = new Intl.NumberFormat(locale, {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  });
  return {
    names: en ? ["Japan", "Brazil", "Canada"] : ["Japão", "Brasil", "Canadá"],
    money: (n: number) => "$" + amount.format(n) + "M",
    pct: (n: number) =>
      n.toLocaleString(locale, { maximumFractionDigits: 1 }) + "%",
    week: (i: number) => (en ? "W" : "S") + String(i + 1).padStart(2, "0"),
    rate: en ? "All markets YoY" : "Variação geral",
    title: en
      ? "Weekly revenue · USD millions"
      : "Receita semanal · milhões de USD",
  };
}

export function WeeklyChart({
  example,
  locale,
}: {
  example: Example;
  locale: Locale;
}) {
  const en = locale === "en";
  const { names, money, pct, week, rate, title } = labels(locale);
  const copy = chartCopy[locale];
  const craft = example === "craft",
    lab = example === "layout",
    mix = example === "mix",
    sparse = example === "sparse",
    hero = example === "hero",
    drift = example === "drift";
  const [weeks, setWeeks] = useState(lab ? 2 : craft || drift ? 5 : 13);
  const [width, setWidth] = useState(100);
  const [group, setGroup] = useState(false);
  const [japan, setJapan] = useState(true);
  const [line, setLine] = useState(!craft);
  const [zero, setZero] = useState(false);
  const [connect, setConnect] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [shared, setShared] = useState(false);
  const [free, setFree] = useState(false);
  const colorMap = Object.fromEntries(names.map((key, i) => [key, colors[i]]));
  const seriesKeys = japan ? names : names.slice(1);
  const data = values.slice(0, weeks).map((row, i) => ({
    key: week(i),
    value: seriesKeys
      .map((key) => ({ key, value: row[names.indexOf(key)] }))
      .reverse(),
  }));
  const trend = data.map(({ key }, i) => ({
    key,
    value: sparse && i === 2 ? (zero ? 0 : null) : growth[i],
  }));
  const type = group ? "grouped-bar-chart" : "stacked-bar-chart";
  const ui = {
    leftSection: { width: 50, numberOfTicks: 4 },
    rightSection: { width: line ? 46 : 0, numberOfTicks: 4 },
    mainSection: {
      height: hero ? 242 : 182,
      columnWidth: 24,
      maxColumnWidth: 52,
      columnPadding: 16,
      subColumnWidth: 12,
      subColumnPadding: 3,
    },
    bottomSection: { height: 32 },
  };
  const chart = Charts.useChart({
    type,
    data,
    seriesKeys,
    colorMap,
    variant: "outer-scroll",
    scalarDomain: [0, 12],
    ui,
  });
  const right = chart.scalarScale.copy().domain([0, 20]);
  // Only the failure example keeps a correction calibrated at 65% of the card.
  const offset =
    drift && expanded && !shared
      ? (1 - 0.65) * 0.1 * chart.dimensions.containerWidth
      : 0;
  const number = (n: number) =>
    n.toLocaleString(locale, { maximumFractionDigits: 1 });
  return (
    <>
      <div className="chart-tools">
        {drift && (
          <>
            <label>
              <input
                type="checkbox"
                checked={expanded}
                onChange={(e) => setExpanded(e.target.checked)}
              />{" "}
              {en ? "Expand card" : "Expandir cartão"}
            </label>
            <label>
              <input
                type="checkbox"
                checked={shared}
                onChange={(e) => setShared(e.target.checked)}
              />{" "}
              {en ? "Shared layout" : "Layout compartilhado"}
            </label>
          </>
        )}
        {hero && (
          <>
            <strong>{title}</strong>
            <label>
              <input
                type="checkbox"
                checked={free}
                onChange={(e) => setFree(e.target.checked)}
              />{" "}
              {en ? "Free tooltip" : "Posição livre"}
            </label>
          </>
        )}
        {(lab || craft) && (
          <>
            <label>
              {en ? "Weeks" : "Semanas"} · {weeks}{" "}
              <input
                type="range"
                min="2"
                max="13"
                value={weeks}
                onChange={(e) => setWeeks(+e.target.value)}
              />
            </label>
            <label>
              {en ? "Card" : "Cartão"} · {width}%{" "}
              <input
                type="range"
                min="50"
                max="100"
                value={width}
                onChange={(e) => setWidth(+e.target.value)}
              />
            </label>
          </>
        )}
        {mix && (
          <>
            <label>
              <input
                type="checkbox"
                checked={group}
                onChange={(e) => setGroup(e.target.checked)}
              />{" "}
              {en ? "Group bars" : "Agrupar barras"}
            </label>
            <label>
              <input
                type="checkbox"
                checked={japan}
                onChange={(e) => setJapan(e.target.checked)}
              />{" "}
              {names[0]}
            </label>
            <label>
              <input
                type="checkbox"
                checked={line}
                onChange={(e) => setLine(e.target.checked)}
              />{" "}
              {en ? "Growth line" : "Linha de crescimento"}
            </label>
          </>
        )}
        {sparse && (
          <>
            <label>
              {en ? "Week 3 growth" : "Variação na semana 3"}{" "}
              <select
                value={zero ? "zero" : "missing"}
                onChange={(e) => setZero(e.target.value === "zero")}
              >
                <option value="missing">{copy.missing}</option>
                <option value="zero">Zero</option>
              </select>
            </label>
            <label>
              <input
                type="checkbox"
                disabled={zero}
                checked={connect}
                onChange={(e) => setConnect(e.target.checked)}
              />{" "}
              {en ? "Connect across gaps" : "Conectar pontos"}
            </label>
          </>
        )}
      </div>
      <div className="chart-key">
        {seriesKeys.map((n) => (
          <span key={n}>
            <i style={{ background: colorMap[n] }} />
            {n}
          </span>
        ))}
        {line && (
          <span>
            ━ {en ? "All markets · YoY" : "Todos os mercados · variação anual"}
          </span>
        )}
      </div>
      <div
        className="chart-stage"
        style={{ width: drift && !expanded ? "65%" : width + "%" }}
      >
        <Charts.Wrapper
          chart={chart}
          style={{ maxHeight: "none", gridTemplateRows: "auto auto auto" }}
          fixedChildren={
            <Charts.SharedTooltip
              className="case-chart-tip"
              uiVariant="dark"
              mode={free ? "free" : "snap"}
            />
          }
        >
          <Charts.YAxis format={(n) => "$" + n + "M"} />
          <Charts.ContentWrapper
            label={title}
            keyboardInstructions={
              en
                ? "Use Left and Right to explore weeks, Up and Down to select a series. Home and End jump to the limits. Escape dismisses the tooltip."
                : "Use as setas laterais para explorar semanas e as verticais para selecionar uma série. Home e End levam aos extremos. Escape fecha o tooltip."
            }
            missingLabel={copy.missing}
            selectedLabel={copy.selected}
          >
            <Charts.HighlightBar />
            <Charts.YAxisLines numberOfTicks={4} />
            <Charts.Content>
              {group ? (
                <Charts.GroupedBarChart radius={5} format={money} />
              ) : (
                <Charts.StackedBarChart
                  radius={5}
                  format={money}
                  showValue={craft}
                  valuePlacement="middle"
                  overflow="hide"
                />
              )}
              {line && (
                <Charts.LineChart
                  data={trend}
                  nestedKey={rate}
                  axis="right"
                  yScale={right}
                  color="#d2e6ff"
                  format={pct}
                  pointRadius={4}
                  strokeWidth={1.8}
                  connectNulls={connect}
                  showMissingIndicators
                />
              )}
            </Charts.Content>
          </Charts.ContentWrapper>
          <Charts.XAxis />
          {line && <Charts.YAxis side="right" yScale={right} format={pct} />}
          <table
            aria-label={title}
            style={{ width: chart.width - 2 * offset, marginLeft: offset }}
          >
            <thead className="sr-only">
              <tr>
                {data.map((d) => (
                  <th scope="col" key={d.key}>
                    {d.key}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr>
                {data.map((d) => (
                  <td key={d.key}>
                    <span className="sr-only">Total </span>
                    {money(d.value.reduce((s, v) => s + v.value, 0))}
                  </td>
                ))}
              </tr>
              {line && (
                <tr>
                  {trend.map((d) => (
                    <td key={d.key}>
                      <span className="sr-only">{rate} </span>
                      {d.value == null ? "—" : pct(d.value)}
                    </td>
                  ))}
                </tr>
              )}
            </tbody>
          </table>
        </Charts.Wrapper>
      </div>
      {drift && (
        <output>
          {en ? "Week 1 center difference" : "Desvio no centro da semana 1"} ·{" "}
          {number(offset * (1 - 1 / weeks))} px
        </output>
      )}
      {lab && (
        <output>
          {en ? "Column" : "Coluna"} {number(chart.dimensions.slot)} px ·{" "}
          {en ? "Bar" : "Barra"} {number(chart.categoryScale.bandwidth())} px ·{" "}
          {en ? "Gutter per side" : "Espaço por lado"} {number(chart.padding)}{" "}
          px · {en ? "Overflow" : "Excedente"}{" "}
          {number(chart.dimensions.overflow)} px
        </output>
      )}
      {mix && (
        <pre>
          <code>
            {[
              group
                ? "<Charts.GroupedBarChart radius={5} format={money} />"
                : "<Charts.StackedBarChart radius={5} format={money} />",
              line
                ? '<Charts.LineChart data={trend} nestedKey="' +
                  rate +
                  '"\n  axis="right" yScale={right} color="#d2e6ff" format={pct}\n  pointRadius={4} strokeWidth={1.8} connectNulls={false} showMissingIndicators />'
                : "",
              "// " + week(6),
              JSON.stringify(data[6], null, 2),
            ].join("\n")}
          </code>
        </pre>
      )}
    </>
  );
}

export function ScrollPair({ locale }: { locale: Locale }) {
  const a = useRef<HTMLDivElement>(null),
    b = useRef<HTMLDivElement>(null);
  Charts.useScrollSync(a, b, "pixel");
  const { title, rate, week, pct, money } = labels(locale);
  return (
    <>
      {[a, b].map((ref, i) => (
        <div
          key={i}
          className="chart-strip"
          tabIndex={0}
          role="region"
          aria-label={i ? rate : title}
          ref={ref}
        >
          {values.map((v, j) => (
            <span key={j}>
              {week(j)}
              <b>{i ? pct(growth[j]) : money(v.reduce((a, b) => a + b))}</b>
            </span>
          ))}
        </div>
      ))}
    </>
  );
}
