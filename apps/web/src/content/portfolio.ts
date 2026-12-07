import type { Locale } from "./site";
import type { ImageId } from "./assets";

export type TileVariant =
  "typography" | "illustration" | "metric" | "interactive" | "featured";
export type Tone = "cobalt" | "paper" | "ink" | "orange" | "mist" | "violet";
export type Category = "architecture" | "case-study" | "visual";
export type CaseSlug =
  | "design-systems"
  | "frontend-performance"
  | "data-visualization"
  | "creative-engineering";
export type TileId =
  | "identity"
  | "systems"
  | "performance"
  | "product"
  | "data"
  | "architecture"
  | "enterprise"
  | "impossible"
  | "impact"
  | "details"
  | "leadership"
  | "exploration";
export interface TileDefinition {
  id: TileId;
  order: number;
  visible: boolean;
  variant: TileVariant;
  tone: Tone;
  category: Category;
  image?: ImageId;
  caseStudy?: CaseSlug;
  colors?: { background?: string; foreground?: string; accent?: string };
}

// Layout, imagery, order, and color are independent editing choices.
// Six public work cards lead the page; the remaining ideas stay available for editing.
export const tiles: readonly TileDefinition[] = [
  { id: "systems", order: 1, visible: true, variant: "featured", tone: "paper", category: "case-study", image: "systems", caseStudy: "design-systems" },
  { id: "data", order: 2, visible: true, variant: "illustration", tone: "ink", category: "case-study", image: "visualization", caseStudy: "data-visualization" },
  { id: "impossible", order: 3, visible: true, variant: "illustration", tone: "cobalt", category: "visual", image: "racer", caseStudy: "creative-engineering" },
  { id: "performance", order: 4, visible: true, variant: "featured", tone: "mist", category: "case-study", image: "performance", caseStudy: "frontend-performance" },
  { id: "architecture", order: 5, visible: true, variant: "illustration", tone: "orange", category: "architecture", image: "enterprise" },
  { id: "exploration", order: 6, visible: true, variant: "illustration", tone: "violet", category: "visual", image: "geckos" },
  { id: "identity", order: 7, visible: false, variant: "typography", tone: "cobalt", category: "architecture", image: "craft" },
  { id: "product", order: 8, visible: false, variant: "typography", tone: "paper", category: "architecture", image: "enterprise" },
  { id: "enterprise", order: 9, visible: false, variant: "illustration", tone: "paper", category: "visual", image: "enterprise" },
  { id: "impact", order: 10, visible: false, variant: "metric", tone: "mist", category: "architecture", image: "systems" },
  { id: "details", order: 11, visible: false, variant: "illustration", tone: "paper", category: "visual", image: "craft" },
  { id: "leadership", order: 12, visible: false, variant: "typography", tone: "violet", category: "architecture", image: "exploration" },
];

export interface TileCopy {
  title: string;
  description: string;
  detail: string;
  label: string;
  actions?: { label: string; href: string }[];
}
export const tileCopy: Record<Locale, Record<TileId, TileCopy>> = {
  en: {
    identity: {
      title: "Bridging Design and Engineering",
      description: "Make complex interfaces clear, then make that quality easier to reuse.",
      detail: "I work with designers and engineers on enterprise UI, design systems, data visualization and animation. My focus is the person using the interface and the next engineer building on it.",
      label: "Staff UI Engineer",
    },
    systems: {
      title: "A new system. A running product.",
      description: "Led Pipestyle 2.0 implementation and an incremental rollout across 5+ frontend squads while they kept shipping.",
      detail: "As the sole engineer hired by Design at Pipefy, I partnered with the Design Director, built a working rebrand prototype in 45 days, then led implementation and adoption. Scoping legacy CSS let teams migrate one feature at a time.",
      label: "Pipefy · Design Systems",
    },
    performance: {
      title: "The right image for the screen.",
      description: "Built responsive image tooling across real-estate brands. One listing-gallery benchmark: 124 MB → 1 MB in image downloads.",
      detail: "I built tooling and React components for ERA, BHGRE and Century 21, measuring rendered sizes, selecting responsive assets and preserving useful crops. The gallery benchmark is one scoped result; a separate homepage measurement showed a 0.8-second LCP improvement.",
      label: "Anywhere Real Estate · Performance",
    },
    product: {
      title: "Design beyond the mockup.",
      description: "Make the next step clear, on any screen.",
      detail: "A static mockup leaves questions open: what happens when data is missing, how a form recovers from an error, or how an interaction works on a phone. I work through those decisions with design and product in the browser.",
      label: "Design engineering",
    },
    data: {
      title: "Keep charts and numbers together.",
      description: "Built a React/SVG charting library used by four Sales360 projects and two additional engineering teams.",
      detail: "At Apple, I separated D3 calculations from React rendering, kept charts aligned with sales tables through scrolling and resizing, and documented 20+ working configurations. Public demonstrations use sample data.",
      label: "Apple Sales360 · Data Visualization",
    },
    architecture: {
      title: "Help the next engineer.",
      description: "Component APIs and working examples that make the intended implementation easier to reuse.",
      detail: "At Anywhere, I led component quality and API design for seven developers and shared the roadmap with the Engineering Manager. Across design systems, I make behavior, composition and examples part of the component contract. The workbench is an independent public demonstration.",
      label: "UI Architecture · Developer Experience",
      actions: [{ label: "Try the workbench", href: "/en/workbench/" }],
    },
    enterprise: {
      title: "A clear path through the task.",
      description: "Enterprise interfaces built around the person using them.",
      detail: "My work includes sales charting at Apple, responsive payments UI at Forward, localized checkout at PayPal and reusable product foundations at Pipefy and Medallia.",
      label: "Enterprise UI",
    },
    impossible: {
      title: "Desert Racer",
      description: "A swipe-aware racing game built with HTML and CSS. Showcased by Carmen Ansio at CSS Day 2024.",
      detail: "A playful investigation into CSS-only swipe input and collision detection. Play the game, then read the breakdown of how its interactions work.",
      label: "CSS-only game",
      actions: [
        { label: "Play Desert Racer", href: "https://000699350.deployed.codepen.website/pages/home/home.html#color-1" },
        { label: "Read the breakdown", href: "https://dev.to/warkentien2/desert-racer-worlds-first-css-only-swipe-aware-game-4j0h" },
      ],
    },
    impact: {
      title: "Patterns worth sharing.",
      description: "Roughly 20 dropdown usage patterns, consolidated into four variants.",
      detail: "During the Pipefy system audit, I examined about 78 dropdown implementations, identified roughly 20 API usage patterns, and consolidated them into four documented variants. Working Storybook examples made the choices easier to adopt.",
      label: "Pipefy · Component APIs",
    },
    details: {
      title: "Carry the design through.",
      description: "Clear errors. Predictable focus. Finishing details that carry the intended value.",
      detail: "At Forward, I standardized validation and focus behavior in multi-page onboarding. At Medallia, I improved accordion semantics, keyboard focus and JAWS compatibility. Accessibility belongs in the initial implementation, alongside visual and interaction decisions.",
      label: "Interaction quality",
    },
    leadership: {
      title: "Help people move forward.",
      description: "250+ students mentored. 5,000+ projects reviewed.",
      detail: "Udacity selected examples of my written feedback to train other reviewers. Earlier, at ArcTouch / Grey, I led a squad of three developers, a designer and a QA engineer. I bring clear explanations, working examples and thoughtful feedback into engineering teams.",
      label: "Mentorship & collaboration",
    },
    exploration: {
      title: "Curious Geckos",
      description: "A position-aware mini-game built entirely in HTML and CSS.",
      detail: "Three geckos follow a fly in a CSS-only experiment with position awareness. The article explains the investigation and the techniques behind the interaction.",
      label: "CSS-only game",
      actions: [
        { label: "Play Curious Geckos", href: "https://codepen.io/warkentien2/full/jOJJwEp" },
        { label: "Read the breakdown", href: "https://dev.to/warkentien2/curious-geckos-the-most-precise-css-only-position-aware-mini-game-16i2" },
      ],
    },
  },
  "pt-BR": {
    identity: {
      title: "Conectando Design e Engenharia",
      description: "Tornar interfaces complexas claras e facilitar a reutilização dessa qualidade.",
      detail: "Trabalho com designers e engenheiros em UI empresarial, design systems, visualização de dados e animação. Meu foco é quem usa a interface e o próximo engenheiro que vai trabalhar nela.",
      label: "Staff UI Engineer",
    },
    systems: {
      title: "Um novo sistema. O produto em movimento.",
      description: "Liderei a implementação do Pipestyle 2.0 e a adoção gradual por cinco ou mais squads frontend, enquanto continuavam entregando.",
      detail: "Como único engenheiro contratado por Design na Pipefy, trabalhei com o diretor de Design, construí um protótipo funcional do rebranding em 45 dias e depois liderei a implementação e adoção. O isolamento do CSS legado permitiu migrar uma funcionalidade por vez.",
      label: "Pipefy · Design Systems",
    },
    performance: {
      title: "A imagem certa para a tela.",
      description: "Criei ferramentas de imagens responsivas para marcas imobiliárias. Em um benchmark de galeria: 124 MB → 1 MB de imagens baixadas.",
      detail: "Construí ferramentas e componentes React para ERA, BHGRE e Century 21, medindo tamanhos renderizados, selecionando imagens responsivas e preservando recortes úteis. A galeria é um resultado específico; uma medição separada da página inicial mostrou melhoria de 0,8 segundo no LCP.",
      label: "Anywhere Real Estate · Performance",
    },
    product: {
      title: "Design além do mockup.",
      description: "Um próximo passo claro, em qualquer tela.",
      detail: "Um mockup deixa questões em aberto: o que fazer quando faltam dados, como um formulário se recupera de um erro ou como uma interação funciona no celular. Trabalho essas decisões com design e produto no navegador.",
      label: "Design engineering",
    },
    data: {
      title: "Gráficos e números juntos.",
      description: "Criei uma biblioteca de gráficos React/SVG usada em quatro projetos Sales360 e por duas outras equipes de engenharia.",
      detail: "Na Apple, separei cálculos D3 da renderização React, mantive gráficos alinhados às tabelas durante rolagem e redimensionamento e documentei mais de 20 configurações funcionais. As demonstrações públicas usam dados de exemplo.",
      label: "Apple Sales360 · Visualização de dados",
    },
    architecture: {
      title: "Ajudar o próximo engenheiro.",
      description: "APIs de componentes e exemplos funcionais que facilitam a reutilização da implementação pretendida.",
      detail: "Na Anywhere, liderei qualidade e APIs de componentes para sete desenvolvedores e compartilhei o roadmap com o Engineering Manager. Em design systems, comportamento, composição e exemplos fazem parte do contrato do componente. A bancada é uma demonstração pública independente.",
      label: "Arquitetura de UI · Experiência do desenvolvedor",
      actions: [{ label: "Experimentar a bancada", href: "/pt-BR/workbench/" }],
    },
    enterprise: {
      title: "Um caminho claro pela tarefa.",
      description: "Interfaces empresariais pensadas para quem usa.",
      detail: "Meu trabalho inclui gráficos de vendas na Apple, UI responsiva de pagamentos na Forward, checkout localizado no PayPal e bases reutilizáveis de produto na Pipefy e na Medallia.",
      label: "UI empresarial",
    },
    impossible: {
      title: "Desert Racer",
      description: "Um jogo de corrida sensível a gestos, feito em HTML e CSS. Apresentado por Carmen Ansio no CSS Day 2024.",
      detail: "Uma investigação lúdica sobre gestos e detecção de colisões apenas com CSS. Jogue e leia o artigo para entender como as interações funcionam.",
      label: "Jogo apenas com CSS",
      actions: [
        { label: "Jogar Desert Racer", href: "https://000699350.deployed.codepen.website/pages/home/home.html#color-1" },
        { label: "Ler o artigo", href: "https://dev.to/warkentien2/desert-racer-worlds-first-css-only-swipe-aware-game-4j0h" },
      ],
    },
    impact: {
      title: "Padrões que vale compartilhar.",
      description: "Cerca de 20 padrões de uso de dropdowns, consolidados em quatro variantes.",
      detail: "Na auditoria do sistema da Pipefy, examinei cerca de 78 implementações de dropdowns, identifiquei aproximadamente 20 padrões de uso da API e os consolidei em quatro variantes documentadas. Exemplos funcionais no Storybook facilitaram a adoção.",
      label: "Pipefy · APIs de componentes",
    },
    details: {
      title: "Preservar a intenção do design.",
      description: "Erros claros. Foco previsível. Detalhes que carregam o valor pretendido.",
      detail: "Na Forward, padronizei validação e foco em fluxos de onboarding com várias páginas. Na Medallia, melhorei semântica de accordions, foco por teclado e compatibilidade com JAWS. Acessibilidade faz parte da implementação inicial, junto das decisões visuais e de interação.",
      label: "Qualidade da interação",
    },
    leadership: {
      title: "Ajudar as pessoas a avançar.",
      description: "Mais de 250 estudantes mentorados e 5.000 projetos revisados.",
      detail: "A Udacity selecionou exemplos do meu feedback escrito para treinar outros revisores. Antes, na ArcTouch / Grey, liderei um squad com três desenvolvedores, uma pessoa de design e uma de QA. Levo explicações claras, exemplos funcionais e feedback cuidadoso às equipes de engenharia.",
      label: "Mentoria e colaboração",
    },
    exploration: {
      title: "Curious Geckos",
      description: "Um minijogo com percepção de posição, inteiramente em HTML e CSS.",
      detail: "Três lagartixas acompanham uma mosca em um experimento de percepção de posição apenas com CSS. O artigo explica a investigação e as técnicas por trás da interação.",
      label: "Jogo apenas com CSS",
      actions: [
        { label: "Jogar Curious Geckos", href: "https://codepen.io/warkentien2/full/jOJJwEp" },
        { label: "Ler o artigo", href: "https://dev.to/warkentien2/curious-geckos-the-most-precise-css-only-position-aware-mini-game-16i2" },
      ],
    },
  },
};

export const palettes = ["swiss", "paper", "cobalt", "night"] as const;
export type Palette = (typeof palettes)[number];
export function isPalette(value: string): value is Palette {
  return palettes.some((palette) => palette === value);
}
export const experimentLinks = {
  racer:
    "https://000699350.deployed.codepen.website/pages/home/home.html#color-1",
  geckos: "https://codepen.io/warkentien2/full/jOJJwEp",
  racerArticle: "https://dev.to/warkentien2/desert-racer-worlds-first-css-only-swipe-aware-game-4j0h",
  geckosArticle: "https://dev.to/warkentien2/curious-geckos-the-most-precise-css-only-position-aware-mini-game-16i2",
  articles: "https://dev.to/warkentien2/series/26904",
};
