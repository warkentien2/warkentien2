import type { Locale } from "../content/site";
import { chapters } from "../content/chart-story";
import { WeeklyChart, ScrollPair } from "./WeeklyChart";
import { ChartDemo } from "./ChartDemo";

export function ChartStory({ locale }: { locale: Locale }) {
  const en = locale === "en";
  const i = en ? 0 : 1;
  return (
    <div className="chart-story">
      <figure className="chart-lab" id="weekly">
        <WeeklyChart locale={locale} example="hero" />
        <figcaption>
          {en
            ? "Try Week 7. Follow its point down to the revenue and growth rows. Scroll sideways or focus the plot and use the arrow keys. Growth compares all markets with the same week last year. These examples are independent reconstructions with synthetic data."
            : "Experimente a semana 7. Acompanhe o ponto até as linhas de receita e crescimento. Role na horizontal ou use as setas com o gráfico em foco. A variação considera todos os mercados na mesma semana do ano anterior. Os exemplos são recriações independentes com dados fictícios."}
        </figcaption>
      </figure>
      <nav aria-label={en ? "Chapters" : "Capítulos"}>
        {chapters.map(
          ({ id, tag }, index) =>
            [0, 2, 5, 8, 10, 13].includes(index) && (
              <a key={id} href={"#" + id}>
                {String(index + 1).padStart(2, "0")} {tag[i]}
              </a>
            ),
        )}
      </nav>
      {chapters.map(({ id, tag, title, blocks }, index) => (
        <section className="case-section" id={id} key={id}>
          <small className="technical">
            {String(index + 1).padStart(2, "0")} / {tag[i]}
          </small>
          <h2>{title[i]}</h2>
          {blocks.map((block, n) => {
            const text = block.text[i];
            switch (block.kind) {
              case "figure":
                return (
                  <figure key={n} className="chart-lab" id={block.demo}>
                    {block.demo === "pair" ? (
                      <ScrollPair locale={locale} />
                    ) : (
                      <WeeklyChart locale={locale} example={block.demo} />
                    )}
                    <figcaption>{text}</figcaption>
                  </figure>
                );
              case "code":
                return (
                  <details key={n}>
                    <summary>{text}</summary>
                    <pre>
                      <code>{block.code}</code>
                    </pre>
                  </details>
                );
              case "blockquote":
                return <blockquote key={n}>{text}</blockquote>;
              case "p":
                return <p key={n}>{text}</p>;
            }
          })}
          {id === "tooltip" && (
            <>
              <p>
                <a href="#weekly">
                  {en
                    ? "Compare tooltip modes ↑"
                    : "Comparar os modos do tooltip ↑"}
                </a>
              </p>
              <p>
                {en
                  ? "The same components also work at a different time scale. Switch years below and inspect a month to compare sales channels."
                  : "Os mesmos componentes funcionam em outra escala de tempo. Troque o ano e explore um mês para comparar os canais de venda."}
              </p>
              <ChartDemo locale={locale} />
            </>
          )}
        </section>
      ))}
      <footer className="case-section">
        <small className="technical">
          {en ? "Credits and further reading" : "Agradecimentos e leituras"}
        </small>
        <p>
          {en
            ? "Thanks to the designer who pointed out the wide bars, the design team who tested the interactions with me, my engineering manager who helped stage the work, and the engineers who brought new combinations to the library."
            : "Agradeço ao designer que percebeu as barras largas, à equipe de design que testou as interações comigo, à minha gerente de engenharia que ajudou a organizar as entregas e aos engenheiros que trouxeram novas combinações."}
        </p>
        <p>
          <a href="https://d3js.org/d3-scale/band">D3 · Band scales</a> ·{" "}
          <a href="https://developer.mozilla.org/en-US/docs/Web/CSS/position">
            MDN · Position
          </a>{" "}
          ·{" "}
          <a href="https://storybook.js.org/docs/writing-stories">
            Storybook · Writing stories
          </a>
        </p>
        <p>
          <a href="#weekly">
            {en ? "Back to the chart" : "Voltar ao gráfico"} ↑
          </a>
        </p>
      </footer>
    </div>
  );
}
