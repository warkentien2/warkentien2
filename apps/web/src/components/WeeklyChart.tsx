"use client";
import { useLayoutEffect, useRef, useState } from "react";
import { Charts } from "@warkentien2/scroll-chart";
import "@warkentien2/scroll-chart/style.css";
import type { Locale } from "../content/site";
import type { Example } from "../content/chart-story";
import { chartCopy } from "../content/chart-demo";

import { ChartCard, compactWidth, ExpandButton } from "./ChartCard";
import { ChartComparison } from "./ChartComparison";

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
    pct: (n: number) => n.toLocaleString(locale, { maximumFractionDigits: 1 }) + "%",
    week: (i: number) => (en ? "W" : "S") + String(i + 1).padStart(2, "0"),
    rate: en ? "All markets YoY" : "Variação geral",
    title: en ? "Weekly revenue · USD millions" : "Receita semanal · milhões de USD",
  };
}

const initialLayers = {
  left: true,
  right: true,
  x: true,
  tooltip: true,
  horizontal: true,
  vertical: false,
  highlight: true,
  bars: true,
  line: true,
};
type Layer = keyof typeof initialLayers;
type BarType = "stacked-bar-chart" | "bar-chart" | "grouped-bar-chart";

export function WeeklyChart({ example, locale }: { example: Example; locale: Locale }) {
  if (example === "layout") {
    const { money, pct, week } = labels(locale);
    return (
      <ChartComparison
        locale={locale}
        money={money}
        pct={pct}
        rows={values.map((row, i) => ({
          key: week(i),
          value: +row.reduce((s, v) => s + v, 0).toFixed(1),
        }))}
        trend={growth.map((value, i) => ({ key: week(i), value }))}
      />
    );
  }
  return <WeeklyExample example={example} locale={locale} />;
}

function WeeklyExample({ example, locale }: { example: Example; locale: Locale }) {
  const en = locale === "en";
  const { names, money, pct, week, rate, title } = labels(locale);
  const copy = chartCopy[locale];
  const craft = example === "craft",
    mix = example === "mix",
    sparse = example === "sparse",
    hero = example === "hero",
    drift = example === "drift";
  const [weeks, setWeeks] = useState(craft || drift ? 5 : 13);
  const [size, setSize] = useState(compactWidth);
  const [type, setType] = useState<BarType>("stacked-bar-chart");
  const [layers, setLayers] = useState({ ...initialLayers, line: !craft, right: !craft });
  const [japan, setJapan] = useState(true);
  const [zero, setZero] = useState(false);
  const [connect, setConnect] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [shared, setShared] = useState(false);
  const [free, setFree] = useState(false);
  const region = useRef<HTMLDivElement>(null);
  const available = Charts.useGetWidthOnResize(region);
  const max = available || compactWidth;
  const compact = drift
    ? Math.min(compactWidth, Math.max(190, Math.floor(max * 0.76)))
    : compactWidth;
  const width = expanded ? max : Math.min(max, craft ? size : compact);
  const colorMap = Object.fromEntries(names.map((key, i) => [key, colors[i]]));
  const markets = japan ? names : names.slice(1);
  const total = "Total";
  const single = type === "bar-chart";
  const grouped = type === "grouped-bar-chart";
  const seriesKeys = single ? [total] : markets;
  const nested = values.slice(0, weeks).map((row, i) => ({
    key: week(i),
    value: markets.map((key) => ({ key, value: row[names.indexOf(key)] })).reverse(),
  }));
  const totals = nested.map(({ key, value }) => ({
    key,
    value: +value.reduce((s, v) => s + v.value, 0).toFixed(1),
  }));
  const data = single ? totals : nested;
  const trend = data.map(({ key }, i) => ({
    key,
    value: sparse && i === 2 ? (zero ? 0 : null) : growth[i],
  }));
  // Frame full weeks on initial load in the story examples. The sizing lab
  // uses the raw distribution rule so every pixel is observable there.
  const plotWidth = Math.max(0, width - (layers.left ? 50 : 0) - (layers.right ? 46 : 0));
  const minStep = grouped ? markets.length * 12 + (markets.length - 1) * 3 + 32 : 56;
  const visible = Math.max(1, Math.floor(plotWidth / minStep));
  const ui = {
    content: {
      width: (hero || mix || sparse) && visible < weeks ? (weeks * plotWidth) / visible : 0,
    },
    leftSection: { width: layers.left ? 50 : 0 },
    rightSection: { width: layers.right ? 46 : 0 },
    margin: { top: 14, bottom: 0 },
    mainSection: {
      height: hero || mix ? 228 : 182,
      columnWidth: 24,
      maxColumnWidth: 52,
      columnPadding: 16,
      subColumnWidth: 12,
      subColumnPadding: 3,
    },
    bottomSection: { height: layers.x ? 32 : 0 },
  };
  // Grouped bars plot one market at a time. Include all weeks in the
  // domain so horizontal scrolling never changes the meaning of a pixel.
  const peak = Math.max(...nested.flatMap((row) => row.value.map((point) => point.value)));
  const revenueStep = grouped ? Math.max(1, Math.ceil(peak / 4)) : 3;
  const ceiling = revenueStep * 4;
  const chart = Charts.useChart({
    type,
    data,
    seriesKeys,
    colorMap,
    variant: "outer-scroll",
    scalarDomain: [0, ceiling],
    ui,
    customColors: single ? ["#8177ed"] : undefined,
  });
  const right = chart.scalarScale.copy().domain([0, 20]);
  const { slot, availableWidth, containerWidth, overflow } = chart.dimensions;
  const offset = drift && !shared ? 0.1 * Math.max(0, containerWidth - compact) : 0;
  const number = (n: number) => n.toLocaleString(locale, { maximumFractionDigits: 1 });
  const firstWeek = useRef(true);
  // Keep the inspected category in view as the reader changes chart types.
  const last = useRef({ slot, availableWidth });
  useLayoutEffect(() => {
    const pane = chart.chartRef.current;
    if (!pane || !availableWidth) return;
    const prior = last.current;
    const focus = firstWeek.current
      ? hero || mix
        ? 6.5
        : availableWidth / (2 * slot)
      : (pane.scrollLeft + prior.availableWidth / 2) / prior.slot;
    const delta = focus * slot - availableWidth / 2;
    const target = hero || mix || sparse ? Math.round(delta / slot) * slot : 0;
    pane.scrollLeft = Math.max(0, Math.min(overflow, target));
    firstWeek.current = false;
    last.current = { slot, availableWidth };
  }, [slot, availableWidth, overflow, hero, mix, sparse, chart.chartRef]);
  const layer = (key: Layer, code: string, explanation: string) => (
    <button
      type="button"
      className="jsx-layer"
      data-layer={key}
      aria-label={code + " · " + explanation}
      aria-pressed={layers[key]}
      onClick={() => setLayers((prev) => ({ ...prev, [key]: !prev[key] }))}
    >
      <code>
        {key === "tooltip" && <span className="jsx-prop">{"fixedChildren={"}</span>}
        {"<"}
        <span>{code.split(" ")[0]}</span>
        {code.includes(" ") && <span className="jsx-prop">{" " + code.split(" ")[1]}</span>}
        {" />"}
        {key === "tooltip" && "}"}
      </code>
    </button>
  );
  const typeName = single ? "BarChart" : grouped ? "GroupedBarChart" : "StackedBarChart";
  const toggleJapan = (
    <label className="market-filter">
      <input type="checkbox" checked={japan} onChange={(e) => setJapan(e.target.checked)} />
      {en ? "Include Japan" : "Incluir Japão"}
    </label>
  );
  function reset() {
    setLayers(initialLayers);
    setType("stacked-bar-chart");
    setJapan(true);
    const pane = chart.chartRef.current;
    if (pane) pane.scrollLeft = Math.round(6.5 - availableWidth / (2 * slot)) * slot;
  }
  const controls = mix ? (
    <div className="jsx-editor">
      <div className="jsx-bar">
        <label>
          {en ? "Bar type" : "Tipo de barra"}
          <select
            value={type}
            onChange={(e) => {
              setType(e.target.value as BarType);
              setLayers((prev) => ({ ...prev, bars: true }));
            }}
          >
            <option value="bar-chart">{en ? "Bar · total" : "Simples · total"}</option>
            <option value="stacked-bar-chart">{en ? "Stacked" : "Empilhadas"}</option>
            <option value="grouped-bar-chart">{en ? "Grouped" : "Agrupadas"}</option>
          </select>
        </label>
        <button type="button" onClick={reset}>
          {en ? "Reset" : "Restaurar"}
        </button>
      </div>
      <p className="jsx-instruction">
        {en
          ? "Turn a line of JSX on or off to change the chart."
          : "Ative ou desative as linhas de JSX para alterar o gráfico."}
      </p>
      <div className="jsx-code" role="group" aria-label={en ? "Interactive JSX" : "JSX interativo"}>
        <code className="jsx-wrap">{"<Wrapper chart={chart}"}</code>
        <div className="jsx-children">
          {layer("tooltip", "SharedTooltip", en ? "Tooltip" : "Detalhes")}
        </div>
        <code className="jsx-wrap">{">"}</code>
        <div className="jsx-children">
          {layer("left", "YAxis left", en ? "Revenue" : "Receita")}
          <code className="jsx-wrap">{"<ContentWrapper>"}</code>
          <div className="jsx-children">
            {layer("highlight", "HighlightBar", en ? "Hover band" : "Destaque")}
            {layer("horizontal", "YAxisLines", en ? "Horizontal grid" : "Grade horizontal")}
            {layer("vertical", "XAxisLines", en ? "Vertical grid" : "Grade vertical")}
            <code className="jsx-wrap">{"<Content>"}</code>
            <div className="jsx-children">
              {layer("bars", typeName, en ? "Bars" : "Barras")}
              {layer("line", "LineChart right", en ? "Growth line" : "Linha de crescimento")}
            </div>
            <code className="jsx-wrap">{"</Content>"}</code>
          </div>
          <code className="jsx-wrap">{"</ContentWrapper>"}</code>
          {layer("x", "XAxis", en ? "Weeks" : "Semanas")}
          {layer("right", "YAxis right", en ? "Growth" : "Variação")}
        </div>
        <code className="jsx-wrap">{"</Wrapper>"}</code>
      </div>
      <div className="jsx-foot">
        {toggleJapan}
        <span>{en ? "Simplified JSX" : "JSX simplificado"}</span>
      </div>
    </div>
  ) : (
    <div className="chart-note">
      {hero && (
        <>
          <h3>{en ? "A quarter in half a tablet." : "Um trimestre em meio tablet."}</h3>
          <p>
            {en
              ? "Some dashboards put two cards side by side on a portrait tablet. Each card had to fit 13 weeks of data. The main chart used the full width and had to stay aligned with a table."
              : "Alguns painéis tinham dois cartões lado a lado no tablet em modo retrato. Cada um precisava mostrar 13 semanas. O gráfico principal ocupava toda a largura e precisava ficar alinhado à tabela."}
          </p>
          <p>
            {en
              ? "This demo brings both constraints together. Expand it and watch Week 7 stay above the same numbers."
              : "Esta demonstração reúne as duas restrições. Expanda o gráfico e veja como a semana 7 continua sobre os mesmos valores."}
          </p>
          <label>
            <input type="checkbox" checked={free} onChange={(e) => setFree(e.target.checked)} />
            {en ? "Free tooltip" : "Tooltip livre"}
          </label>
        </>
      )}
      {drift && (
        <>
          <h3>{en ? "Watch the first week." : "Observe a primeira semana."}</h3>
          <p>
            {en
              ? "The table has a correction tuned for the compact card. Expand it, then give the chart and table the same column width."
              : "A tabela foi ajustada para o cartão compacto. Expanda o cartão e aplique a mesma largura de coluna à tabela e ao gráfico."}
          </p>
          <label>
            <input type="checkbox" checked={shared} onChange={(e) => setShared(e.target.checked)} />
            {en ? "Shared layout" : "Layout compartilhado"}
          </label>
          <output>
            {en ? "Week 1 offset" : "Desvio na semana 1"} · {number(offset * (1 - 1 / weeks))} px
          </output>
        </>
      )}
      {sparse && (
        <>
          <h3>{en ? "Inspect Week 3." : "Confira a semana 3."}</h3>
          <label>
            {en ? "Week 3 growth" : "Variação na semana 3"}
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
              checked={!zero && connect}
              onChange={(e) => setConnect(e.target.checked)}
            />
            {en ? "Connect across gaps" : "Conectar pontos"}
          </label>
        </>
      )}
      {craft && (
        <>
          <h3>{en ? "Make room for a label." : "Abra espaço para os rótulos."}</h3>
          <div className="chart-sliders">
            <label>
              {en ? "Card width" : "Largura"}
              <b>{width} px</b>
              <input
                type="range"
                min={Math.min(220, max)}
                max={max}
                value={width}
                onChange={(e) => {
                  setSize(+e.target.value);
                  setExpanded(false);
                }}
              />
            </label>
            <label>
              {en ? "Weeks" : "Semanas"}
              <b>{weeks}</b>
              <input
                type="range"
                min={2}
                max={13}
                value={weeks}
                onChange={(e) => setWeeks(+e.target.value)}
              />
            </label>
          </div>
        </>
      )}
    </div>
  );
  const table = !mix || layers.bars || layers.line;
  return (
    <div ref={region} className="weekly-demo" data-expanded={expanded}>
      <div className="lab-head">
        <strong>{mix ? (en ? "Compose a chart" : "Monte um gráfico") : title}</strong>
        <div className="lab-actions">
          <span className="measure">{containerWidth} px</span>
          <ExpandButton
            expanded={expanded}
            en={en}
            onClick={() => {
              if (expanded) setSize(compactWidth);
              setExpanded(!expanded);
            }}
          />
        </div>
      </div>
      <div className="weekly-row">
        {controls}
        <div className="chart-viewport" style={{ width }}>
          <div className="chart-key">
            {layers.bars &&
              seriesKeys.map((key) => (
                <span key={key}>
                  <i style={{ background: single ? "#8177ed" : colorMap[key] }} />
                  {key}
                </span>
              ))}
            {layers.line && <span>━ {rate}</span>}
            {!layers.bars && !layers.line && (
              <span>
                {en
                  ? "Add bars or a line to plot data."
                  : "Ative as barras ou a linha para traçar os dados."}
              </span>
            )}
          </div>
          <div className="chart-stage">
            <Charts.Wrapper
              chart={chart}
              style={{ maxHeight: "none", gridTemplateRows: "auto auto auto" }}
              fixedChildren={
                layers.tooltip && table ? (
                  <Charts.SharedTooltip
                    className="case-chart-tip"
                    uiVariant="dark"
                    mode={free ? "free" : "snap"}
                  />
                ) : null
              }
            >
              {layers.left && (
                <Charts.YAxis
                  hideLine={false}
                  tickInterval={revenueStep}
                  format={(n) => "$" + n + "M"}
                />
              )}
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
                {layers.highlight && <Charts.HighlightBar />}
                {layers.horizontal && <Charts.YAxisLines tickInterval={revenueStep} />}
                {layers.vertical && <Charts.XAxisLines />}
                <Charts.Content>
                  {layers.bars &&
                    (single ? (
                      <Charts.BarChart radius={5} format={money} seriesId={total} />
                    ) : grouped ? (
                      <Charts.GroupedBarChart radius={5} format={money} />
                    ) : (
                      <Charts.StackedBarChart
                        radius={5}
                        format={money}
                        showValue={craft}
                        valuePlacement="middle"
                        overflow="hide"
                      />
                    ))}
                  {layers.line && (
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
              {layers.x && <Charts.XAxis hideLine={false} />}
              {layers.right && (
                <Charts.YAxis
                  side="right"
                  hideLine={false}
                  tickInterval={5}
                  yScale={right}
                  format={pct}
                />
              )}
              {table && (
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
                    {layers.bars && (
                      <tr>
                        {totals.map((d) => (
                          <td key={d.key}>
                            <span className="sr-only">Total </span>
                            {money(d.value)}
                          </td>
                        ))}
                      </tr>
                    )}
                    {layers.line && (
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
              )}
            </Charts.Wrapper>
          </div>
          <div className="readout">
            <span>
              {availableWidth} px {en ? "plot" : "de área útil"}
            </span>
            {overflow > 0 ? (
              <span>
                ↔ {en ? "Scroll" : "Role"} · {weeks} {en ? "weeks" : "semanas"}
              </span>
            ) : (
              <span>{en ? "All weeks visible" : "Todas as semanas visíveis"}</span>
            )}
          </div>
          {mix && (
            <div className="week-note" aria-live="polite">
              {grouped && layers.bars && (
                <div>
                  {en ? "Market scale" : "Escala por mercado"} · $0–${ceiling}M
                </div>
              )}
              {week(6)}
              {layers.bars && " · " + money(totals[6].value)}
              {layers.line && " · " + pct(growth[6]) + " " + rate}
            </div>
          )}
        </div>
      </div>
      {hero && (
        <small className="assumption">
          {en
            ? "Illustrative dimensions in CSS pixels. A 768 px tablet with 24 px margins and a 16 px gap leaves 352 px per card. The two axes take 96 px."
            : "Medidas ilustrativas em pixels CSS. Um tablet de 768 px com margens de 24 px e intervalo de 16 px deixa 352 px por cartão. Os eixos ocupam 96 px."}
        </small>
      )}
      {mix && (
        <details>
          <summary>
            {en ? "Inspect Week 7 and the layout call" : "Veja a semana 7 e a configuração"}
          </summary>
          <pre>
            <code>
              {"const chart = Charts.useChart({\n  type: " +
                JSON.stringify(type) +
                ',\n  data, seriesKeys, colorMap, ui,\n  variant: "outer-scroll", scalarDomain: [0, ' +
                ceiling +
                "]\n})\n\n// " +
                week(6) +
                "\n" +
                JSON.stringify({ revenue: data[6], growth: trend[6] }, null, 2)}
            </code>
          </pre>
        </details>
      )}
    </div>
  );
}

export function ScrollPair({ locale }: { locale: Locale }) {
  const a = useRef<HTMLDivElement>(null),
    b = useRef<HTMLDivElement>(null);
  Charts.useScrollSync(a, b, "pixel");
  const { title, rate, week, pct, money } = labels(locale);
  return (
    <ChartCard
      label={locale === "en" ? "Two scroll containers" : "Duas áreas de rolagem"}
      locale={locale}
    >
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
    </ChartCard>
  );
}
