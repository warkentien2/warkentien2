import type { Locale } from "./site";

// Synthetic monthly revenue in USD. The comparison uses the same month a year earlier.
const receipts = {
  2024: [41500, 47200, 48000, 49000, 51200, 53000, 57400, 52100, 55000, 62800, 65500, 68000],
  2025: [44100, 50400, 54900, 47000, 49400, 59200, 63400, 58000, 53600, 65200, 73000, 79800],
  2026: [48200, 56900, 56100, 44400, 51800, 66900, 72600, 60300, 51400, 70400, 76800, 88900],
};
const web = [22000, 28000, 24500, 19500, 24800, 31200, 32600, 29600, 24200, 34700, 38500, 43200];
const store = [15000, 17200, 16500, 14500, 17400, 23100, 22400, 17900, 14800, 23600, 24200, 27600];

export type Year = 2025 | 2026;
const sum = (values: number[]) => values.reduce((total, value) => total + value, 0);

export function revenue(locale: Locale, year: Year) {
  const previous = receipts[year === 2026 ? 2025 : 2024];
  const current = receipts[year];
  const date = new Intl.DateTimeFormat(locale, { month: "short", timeZone: "UTC" });
  const dollars = new Intl.NumberFormat(locale, {
    style: "currency", currency: "USD", currencyDisplay: "narrowSymbol", maximumFractionDigits: 0,
  });
  const growth = new Intl.NumberFormat(locale, {
    style: "percent", signDisplay: "exceptZero", maximumFractionDigits: 1,
  });
  const months = current.map((total, index) => {
    const month = date.format(Date.UTC(year, index)).replace(".", "");
    const online = year === 2026 ? web[index] : web[index] - 2100;
    const retail = year === 2026 ? store[index] : store[index] - 900;
    return {
      key: month.charAt(0).toUpperCase() + month.slice(1),
      values: [online, retail, total - online - retail],
      total, rate: total / previous[index] - 1,
    };
  });
  const total = sum(current);
  return {
    months, total, rate: total / sum(previous) - 1, money: dollars.format, percent: growth.format,
    totals: chartCopy[locale].series.map((_, i) => sum(months.map(month => month.values[i]))),
  };
}

export type RevenueProps = { locale: Locale; model: ReturnType<typeof revenue> };

export const chartCopy = {
  en: {
    title: "Keep the chart and the numbers together.",
    sample: "Interactive sample",
    instructions: "Scroll the chart or the table. Hover, tap or use the arrow keys to explore a month.",
    keyboard: "Use Left and Right to explore months, Up and Down to select a series, Home and End to jump, and Escape to dismiss.",
    chartLabel: "Monthly revenue and year-over-year growth",
    tableLabel: "Monthly revenue by channel in US dollars and year-over-year growth",
    metric: "Metric", series: ["Online", "Retail", "Partners"], total: "Total", yoy: "YoY",
    previous: "Previous month", next: "Next month",
    year: "Year", annual: "Annual revenue", growth: "YoY growth", selected: "Selected", missing: "Missing",
    units: "USD", versus: "vs.", disclosure: "Illustrative revenue data. Growth compares each month with the same month a year earlier.",
    walkthrough: "Request a private animation walkthrough",
  },
  "pt-BR": {
    title: "Mantenha o gráfico e os números juntos.",
    sample: "Demonstração interativa",
    instructions: "Role o gráfico ou a tabela. Passe o cursor, toque ou use as setas para explorar um mês.",
    keyboard: "Use as setas laterais para explorar os meses e as verticais para selecionar uma série. Home e End levam ao início e ao fim. Escape fecha os detalhes.",
    chartLabel: "Receita mensal e variação anual",
    tableLabel: "Receita mensal por canal em dólares americanos e variação anual",
    metric: "Indicador", series: ["Online", "Lojas", "Parceiros"], total: "Total", yoy: "Var. anual",
    previous: "Mês anterior", next: "Próximo mês",
    year: "Ano", annual: "Receita anual", growth: "Variação anual", selected: "Seleção", missing: "Sem dados",
    units: "USD", versus: "vs.", disclosure: "Receita fictícia. A variação compara cada mês com o mesmo mês do ano anterior.",
    walkthrough: "Solicitar uma apresentação privada das animações",
  },
} satisfies Record<Locale, Record<string, string | string[]>>;

export const chartScreenshotCopy = {
  en: {
    synchronized: {
      alt: "Monthly revenue stacks with a year-over-year growth line, aligned with the growth rates and dollar amounts in the table",
      caption: "Scroll the table and each monthly total stays aligned with its bar. The line tracks year-over-year growth.",
    },
    mobile: {
      alt: "Stacked revenue bars on a narrow screen, scrolled to the later months with the left value axis still visible",
      caption: "On a narrow screen, the value axis stays visible as you scroll.",
    },
  },
  "pt-BR": {
    synchronized: {
      alt: "Barras empilhadas de receita mensal e linha de crescimento anual alinhadas aos percentuais e valores em dólares na tabela",
      caption: "Ao rolar a tabela, o total de cada mês continua alinhado à barra. A linha mostra a variação em relação ao mesmo mês do ano anterior.",
    },
    mobile: {
      alt: "Barras empilhadas de receita em tela estreita, com os últimos meses e o eixo de valores à esquerda visíveis",
      caption: "Em telas estreitas, o eixo de valores continua visível durante a rolagem.",
    },
  },
} satisfies Record<Locale, Record<"synchronized" | "mobile", { alt: string; caption: string }>>;
