"use client";

import { useEffect, useRef, useState } from "react";
import type { Locale } from "../content/site";
import styles from "./WeeklyChart.module.css";

// Synthetic weekly values in millions. Keep the original index as the series identity.
const revenue = [[4,2,1],[4.5,2.4,1],[3.6,2,1.2],[5,2.4,1],[5.3,2.3,1.2],[4.6,2.7,1.1],[4.8,2.9,1.2],[5.4,3,1.3],[5.9,3,1.2],[5,2.5,1.1],[6,3,1.4],[6.5,3.1,1.3],[6.2,3,1.2]];
const growth = [8,10,6,12,14,11,14.2,16,17,13,16,19,18];
const colors = ["#634ecb", "#738aff", "#abccff"];
type Props = { locale: Locale; caption: string };

export function WeeklyChart({ locale, caption, compose = false }: Props & { compose?: boolean }) {
  const en = locale === "en";
  const names = en ? ["Japan","Brazil","Canada"] : ["Japão","Brasil","Canadá"];
  const week = en ? "Week" : "Semana";
  const [active, select] = useState(6);
  const [japan, showJapan] = useState(true);
  const [line, showLine] = useState(true);
  const [group, groupBars] = useState(false);
  const series = japan ? [0,1,2] : [1,2];
  const total = (i: number) => series.reduce((sum, id) => sum + revenue[i][id], 0);
  const money = (n: number) => "$" + n.toLocaleString(locale, { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + "M";
  const label = (i: number) => week + " " + (i+1) + " · " + money(total(i)) + (line ? " · " + growth[i].toLocaleString(locale) + "% YoY" : "");
  return (
    <figure className={styles.panel} id={compose ? "composition" : "weekly"}>
      <div className={styles.tools}>
        <strong>{en ? "Weekly revenue · USD" : "Receita semanal · USD"}</strong>
        {compose && <>
          <label><input type="checkbox" checked={japan} onChange={e => showJapan(e.target.checked)} /> {names[0]}</label>
          <label><input type="checkbox" checked={group} onChange={e => groupBars(e.target.checked)} /> {en ? "Grouped bars" : "Barras agrupadas"}</label>
          <label><input type="checkbox" checked={line} onChange={e => showLine(e.target.checked)} /> {en ? "Growth line" : "Linha de crescimento"}</label>
        </>}
      </div>
      <div className={styles.read} aria-live="polite">
        <b>{label(active)}</b>
        {series.map(id => <span key={id}><i style={{background: colors[id]}} />{names[id]} {money(revenue[active][id])}</span>)}
      </div>
      <div className={styles.frame}>
        <div className={styles.axis}><span>$12M</span><span>$6M</span><span>$0</span></div>
        <div className={styles.scroll}>
          <div className={styles.plot}>
            {revenue.map((values, i) => (
              <button key={i} type="button" aria-label={label(i)} aria-pressed={active === i}
                onClick={() => select(i)} onFocus={() => select(i)}
                onPointerEnter={e => { if (e.pointerType === "mouse") select(i); }}>
                <span className={styles.bars} data-group={group}>
                  {series.map(id => <i key={id} style={{ background: colors[id], height: values[id] / 12 * 100 + "%" }} />)}
                </span>
                <span>{en ? "W" : "S"}{String(i+1).padStart(2,"0")}</span>
                <span>{money(total(i))}</span>
              </button>
            ))}
            {line && <svg aria-hidden="true" viewBox="0 0 13 20" preserveAspectRatio="none">
              <polyline points={growth.map((v,i) => [i+.5,20-v].join(",")).join(" ")} fill="none" stroke="#dfebff" strokeWidth="2" vectorEffect="non-scaling-stroke" />
            </svg>}
            {line && growth.map((v,i) => <i key={i} className={styles.point} style={{left: (i+.5)/13*100+"%", top: (100-v*5)+"%"}} />)}
          </div>
        </div>
        {line && <div className={styles.axis}><span>20%</span><span>10%</span><span>0%</span></div>}
      </div>
      {compose && <pre>{[
        "<Chart>",
        "  <MarketFilter japan={" + japan + "} />",
        group ? "  <GroupedBars data={markets} />" : "  <StackedBars data={markets} />",
        ...(line ? ['  <Line data={growth} axis="right" />'] : []),
        "</Chart>",
      ].join("\n")}</pre>}
      <figcaption>{caption}</figcaption>
    </figure>
  );
}

export function SizingLab({ locale, caption }: Props) {
  const en = locale === "en";
  const [count, setCount] = useState(2);
  const [width, setWidth] = useState(100);
  const [pixels, measure] = useState(0);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => measure(entry.contentRect.width));
    if (box.current) observer.observe(box.current);
    return () => observer.disconnect();
  }, []);
  const slot = Math.max(56, pixels / count);
  const bar = Math.min(52, Math.max(24, slot * .4));
  return (
    <figure className={styles.panel} id="sizing">
      <div className={styles.tools}>
        <label>{en ? "Weeks" : "Semanas"} · {count} <input type="range" min="2" max="13" value={count} onChange={e => setCount(+e.target.value)} /></label>
        <label>{en ? "Card width" : "Largura"} · {width}% <input type="range" min="50" max="100" value={width} onChange={e => setWidth(+e.target.value)} /></label>
      </div>
      <output>{en ? "Column" : "Coluna"} {Math.round(slot)} px · {en ? "Bar" : "Barra"} {Math.round(bar)} px · {en ? "Gap" : "Intervalo"} {Math.round(slot-bar)} px</output>
      <div className={styles.sample} ref={box} style={{width: width+"%"}} role="region" aria-label={en ? "Weekly bars" : "Barras semanais"} tabIndex={0}>
        {revenue.slice(0,count).map(([v],i) => <div key={i} style={{flex: "0 0 "+slot+"px"}}><i style={{width: bar, height: v*20}} />{i+1}</div>)}
      </div>
      <figcaption>{caption}</figcaption>
    </figure>
  );
}
