"use client";

import { useRef, useState } from "react";
import { Charts } from "@warkentien2/scroll-chart";
import type { Locale } from "../content/site";
import { compactWidth, ExpandButton } from "./ChartCard";

type Sample = {
  rows: { key: string; value: number }[];
  trend: { key: string; value: number }[];
  locale: Locale;
  money: (value: number) => string;
  pct: (value: number) => string;
};

const left = 50,
  right = 46,
  height = 152,
  top = 14,
  bottom = 30;
const ink = "#8177ed",
  tint = "#d2e6ff";
const share = 0.64;
const weekLabel = (key: string) => String(Number(key.slice(1)));
const formatMoney = (n: number) => "$" + n + "M";

// Deliberately simple control. Exactly one SVG per dataset, including all labels.
// Leave type and height unchanged. Only the horizontal sizing policy differs.
function FitAll({ rows, trend, pct, locale, plot, money: sampleMoney }: Sample & { plot: number }) {
  const step = plot / rows.length;
  const x = (i: number) => left + (i + 0.5) * step;
  const y = (n: number, limit: number) => top + height * (1 - n / limit);
  const floor = top + height;
  const end = left + plot;
  const stride = Math.max(1, Math.ceil(16 / Math.max(1, step)));
  return (
    <svg
      className="fit-svg"
      width={plot + left + right}
      height={floor + bottom}
      role="img"
      aria-label={
        (locale === "en" ? "Fit all weeks. " : "Todas as semanas. ") +
        rows
          .map(
            (d, i) => weekLabel(d.key) + " · " + sampleMoney(d.value) + " / " + pct(trend[i].value),
          )
          .join(", ")
      }
    >
      {[0, 1, 2, 3, 4].map((i) => (
        <g key={i} transform={"translate(0 " + y(i, 4) + ")"}>
          <line x1={left} x2={end} stroke="var(--charts-grid)" strokeDasharray="4 4" />
          <text x={left - 10} dy=".35em" textAnchor="end">
            {formatMoney(i * 3)}
          </text>
          <text x={end + 10} dy=".35em">
            {pct(i * 5)}
          </text>
        </g>
      ))}
      {rows.map(({ key, value }, i) => (
        <g key={key}>
          <rect
            x={x(i) - (step * share) / 2}
            y={y(value, 12)}
            width={step * share}
            height={(height * value) / 12}
            fill={ink}
          />
          {i % stride === 0 && (
            <text x={x(i)} y={floor + 17} textAnchor="middle">
              {weekLabel(key)}
            </text>
          )}
        </g>
      ))}
      <polyline
        fill="none"
        stroke={tint}
        strokeWidth={1.8}
        points={trend.map((d, i) => x(i) + "," + y(d.value, 20)).join(" ")}
      />
      {trend.map((d, i) => (
        <circle
          key={d.key}
          cx={x(i)}
          cy={y(d.value, 20)}
          r={3}
          fill={tint}
          stroke="#e9efff"
          strokeWidth={1.25}
        />
      ))}
      <path
        d={"M" + (left - 0.5) + " " + top + " V" + (floor + 0.5) + " H" + (end + 0.5) + " V" + top}
        fill="none"
        stroke="var(--charts-axis)"
      />
    </svg>
  );
}

function ComparisonRow({ width, ...sample }: Sample & { width: number }) {
  const { rows, trend, locale, money, pct } = sample;
  const en = locale === "en";
  const title = en ? "Revenue" : "Receita";
  const chart = Charts.useChart({
    type: "bar-chart",
    data: rows,
    seriesKeys: [title],
    customColors: [ink],
    variant: "outer-scroll",
    scalarDomain: [0, 12],
    ui: {
      leftSection: { width: left },
      rightSection: { width: right },
      margin: { top, bottom: 0 },
      bottomSection: { height: bottom },
      mainSection: { height, columnWidth: 24, maxColumnWidth: 52, columnPadding: 16 },
    },
  });
  const rate = chart.scalarScale.copy().domain([0, 20]);
  const { availableWidth, overflow, slot } = chart.dimensions;
  const bar = chart.categoryScale.bandwidth();
  const number = (n: number) => n.toLocaleString(locale, { maximumFractionDigits: 1 });
  const referenceSlot = availableWidth / rows.length;
  const count = rows.length + (en ? " weeks" : " semanas");
  const status =
    overflow > 0
      ? (en ? "Scroll" : "Rolagem") + " · " + number(overflow) + " px"
      : bar >= 51.999
        ? en
          ? "At the cap"
          : "Largura máxima"
        : en
          ? "Fits"
          : "Sem rolagem";
  return (
    <div className="comparison-row">
      <div className="comparison-cell" style={{ width }}>
        <div className="compare-label">
          <b>{count}</b>
          {en ? "Fit all weeks" : "Ajuste proporcional"}
        </div>
        <FitAll {...sample} plot={availableWidth} />
        <div className="readout">
          <b>{number((availableWidth / rows.length) * share)} px</b> {en ? "per bar" : "por barra"}
          <span>{en ? "64% of each slot" : "64% de cada faixa"}</span>
        </div>
        <div className="slot-formula">
          {number(referenceSlot)} px {en ? "per week" : "por semana"} ·{" "}
          {en ? "no scrolling" : "sem rolagem"}
        </div>
      </div>
      <div className="comparison-cell" style={{ width }}>
        <div className="compare-label">
          <b>{count}</b>
          {en ? "My layout" : "Meu layout"}
        </div>
        <div className="chart-stage">
          <Charts.Wrapper
            chart={chart}
            fixedChildren={
              <Charts.SharedTooltip className="case-chart-tip" uiVariant="dark" mode="snap" />
            }
          >
            <Charts.YAxis hideLine={false} tickInterval={3} format={formatMoney} />
            <Charts.ContentWrapper
              label={title + " · " + count}
              keyboardInstructions={
                en
                  ? "Use the arrow keys to inspect weeks."
                  : "Use as setas para explorar as semanas."
              }
            >
              <Charts.HighlightBar />
              <Charts.YAxisLines tickInterval={3} />
              <Charts.Content>
                <Charts.BarChart seriesId={title} format={money} radius={0} />
                <Charts.LineChart
                  axis="right"
                  yScale={rate}
                  data={trend}
                  color={tint}
                  pointRadius={3}
                  strokeWidth={1.8}
                  format={pct}
                  nestedKey={en ? "YoY growth" : "Variação anual"}
                />
              </Charts.Content>
            </Charts.ContentWrapper>
            <Charts.XAxis hideLine={false} formatCategory={weekLabel} />
            <Charts.YAxis
              side="right"
              hideLine={false}
              tickInterval={5}
              yScale={rate}
              format={pct}
            />
          </Charts.Wrapper>
        </div>
        <div className="readout">
          <b>{number(bar)} px</b> {en ? "per bar" : "por barra"}
          <span>
            {status} {overflow > 0 && "→"}
          </span>
        </div>
        <div className="slot-formula">
          {number(slot)} px {en ? "per week" : "por semana"} · {number(chart.padding)} px{" "}
          {en ? "per side" : "por lado"}
        </div>
      </div>
    </div>
  );
}

function Experiment({ sample, resize }: { sample: Sample; resize: boolean }) {
  const { locale, rows, trend } = sample;
  const en = locale === "en";
  const panel = useRef<HTMLDivElement>(null);
  const available = Charts.useGetWidthOnResize(panel) || compactWidth;
  const [size, setSize] = useState(compactWidth);
  const [weeks, setWeeks] = useState(rows.length);
  const [expanded, setExpanded] = useState(false);
  const width = expanded ? available : Math.min(size, available);
  const count = resize ? 2 : weeks;
  const title = resize
    ? en
      ? "How wide should two bars get?"
      : "Até onde duas barras devem crescer?"
    : en
      ? "When should the chart scroll?"
      : "Quando o gráfico deve rolar?";
  const label = resize
    ? en
      ? "Card width"
      : "Largura do cartão"
    : en
      ? "Weeks displayed"
      : "Semanas exibidas";
  const value = resize ? width + " px" : count + (en ? " weeks" : " semanas");
  return (
    <div
      ref={panel}
      className="comparison"
      data-expanded={expanded}
      role="group"
      aria-label={title}
    >
      <div className="lab-head">
        <h3>{title}</h3>
        <div className="lab-actions">
          <button
            type="button"
            onClick={() => {
              setWeeks(rows.length);
              setSize(compactWidth);
              setExpanded(false);
            }}
          >
            {en ? "Reset" : "Restaurar"}
          </button>
          <ExpandButton
            en={en}
            expanded={expanded}
            onClick={() => {
              setSize(compactWidth);
              setExpanded(!expanded);
            }}
          />
        </div>
      </div>
      <div className="chart-sliders">
        <label>
          {label}
          <b>{value}</b>
          <input
            type="range"
            aria-label={label}
            aria-valuetext={value}
            min={resize ? Math.min(220, available) : 2}
            max={resize ? available : rows.length}
            step={1}
            value={resize ? width : count}
            onChange={(e) => {
              if (resize) {
                setExpanded(false);
                setSize(+e.target.value);
              } else setWeeks(+e.target.value);
            }}
          />
        </label>
        <p className="comparison-note">
          {resize
            ? en
              ? "Keep two weeks fixed. Once the bars reach 52 px, only the gaps grow."
              : "Mantenha duas semanas. Quando as barras atingem 52 px, só os espaços crescem."
            : en
              ? "Each week needs 56 px. Add weeks until the plot starts scrolling between the axes."
              : "Cada semana precisa de 56 px. Adicione semanas até a área entre os eixos começar a rolar."}
          <br />
          <b>{Math.max(0, width - left - right)} px</b>
          {en ? " between the axes" : " entre os eixos"}
        </p>
      </div>
      <ComparisonRow
        {...sample}
        rows={rows.slice(0, count)}
        trend={trend.slice(0, count)}
        width={width}
      />
    </div>
  );
}
export function ChartComparison(sample: Sample) {
  return (
    <>
      <Experiment sample={sample} resize />
      <Experiment sample={sample} resize={false} />
    </>
  );
}
