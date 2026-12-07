import type { Locale } from "./site";

// Original public demonstration values from the compact portfolio, never employer data.
export const chartSeries = [
  { id: "A", values: [20, 65, 50, 40, 70, 85, 65, 60] },
  { id: "B", values: [5, 25, 40, 65, 30, 10, 50, 90] },
  { id: "C", values: [40, 30, 20, 25, 50, 65, 60, 55] },
] as const;

export const chartCopy = {
  en: {
    title: "Keep the chart and the numbers together.",
    sample: "Interactive sample",
    instructions: "Hover, focus, or tap a period. Scroll either panel: the chart and table stay aligned.",
    keyboard: "Use Left and Right to explore periods; Home and End jump to the first and last.",
    chartLabel: "Interactive chart, eight periods and three series",
    tableLabel: "Sample data table; scroll horizontally to explore",
    tableCaption: "Original sample values for three series across eight periods. Chart and table columns scroll together.",
    period: "Period",
    series: "Series",
    units: "Sample units",
    selected: "Selected period",
    disclosure: "Original demonstration with sample data. It illustrates an interaction pattern, not an employer product or screenshot.",
    walkthrough: "Request a private animation walkthrough",
  },
  "pt-BR": {
    title: "Mantenha o gráfico e os números juntos.",
    sample: "Demonstração interativa",
    instructions: "Passe o ponteiro, dê foco ou toque em um período. Role qualquer painel: gráfico e tabela continuam alinhados.",
    keyboard: "Use as setas Esquerda e Direita para explorar; Home e End vão ao primeiro e ao último período.",
    chartLabel: "Gráfico interativo com oito períodos e três séries",
    tableLabel: "Tabela de dados de exemplo; role horizontalmente para explorar",
    tableCaption: "Valores originais de exemplo para três séries em oito períodos. As colunas do gráfico e da tabela rolam juntas.",
    period: "Período",
    series: "Série",
    units: "Unidades de exemplo",
    selected: "Período selecionado",
    disclosure: "Demonstração original com dados de exemplo. Ilustra um padrão de interação, não um produto ou captura de tela de empregador.",
    walkthrough: "Solicitar uma apresentação privada das animações",
  },
} satisfies Record<Locale, Record<string, string>>;
