import type { Locale } from "./site";
import type { CaseSlug } from "./portfolio";
import type { ImageId } from "./assets";

export const caseSlugs: CaseSlug[] = [
  "design-systems",
  "frontend-performance",
  "data-visualization",
  "creative-engineering",
];
export function isCaseSlug(value: string): value is CaseSlug {
  return caseSlugs.some((slug) => slug === value);
}
export interface CaseStudyContent {
  title: string;
  organization: string;
  summary: string;
  image?: ImageId;
  metrics: { value: string; label: string }[];
  sections: { title: string; text: string }[];
}
export const cases: Record<Locale, Record<CaseSlug, CaseStudyContent>> = {
  en: {
    "design-systems": {
      title: "A new system. A running product.",
      organization: "Pipefy · Pipestyle 2.0 · 2020–2021",
      image: "systems",
      summary: "A rebrand becomes useful when product teams can adopt it. I led Pipestyle 2.0 implementation and designed a migration that let teams keep shipping.",
      metrics: [
        { value: "5+", label: "Frontend squads adopting the system" },
        { value: "45 days", label: "Working React rebrand prototype" },
      ],
      sections: [
        {
          title: "Make the design tangible",
          text: "As the sole engineer hired directly by Design, I partnered with the Design Director on typography, tokens, spacing, motion and responsive behavior. A working React prototype in 45 days let us try the navigation, card layouts and home-to-board transition together. Implementation and rollout followed that prototype.",
        },
        {
          title: "Migrate one feature at a time",
          text: "I scoped legacy styles under a wrapper: around complete old pages, or smaller sections where old and new components shared a page. This kept styles from bleeding between generations while squads adopted the new system and continued delivering features. I also moved presentation logic from Rails to React.",
        },
        {
          title: "Consolidate real usage patterns",
          text: "The system audit included about 78 dropdown implementations. I identified roughly 20 API usage patterns and consolidated them into four variants. The aim was to make the intended implementation easier to find and use.",
        },
        {
          title: "Help other engineers adopt it",
          text: "Live Storybook examples included copyable code, edge cases and layout variations. I onboarded developers, paired on pull requests and worked through bugs with the Design Director using feedback from QA, designers and users.",
        },
        {
          title: "Explore a public specimen",
          text: "The workbench below is an independent demonstration of theme, density and component states. It uses original portfolio components to make those choices inspectable.",
        },
      ],
    },
    "frontend-performance": {
      title: "The right image for the screen.",
      organization: "Anywhere Real Estate / Compass · 2025–2026",
      image: "performance",
      summary: "Responsive image tooling and shared React components for ERA, Better Homes and Gardens Real Estate, and Century 21.",
      metrics: [
        { value: "124 MB → 1 MB", label: "Image downloads in one listing-gallery benchmark" },
        { value: "0.8s", label: "LCP improvement in a separate homepage measurement" },
      ],
      sections: [
        {
          title: "Measure the space the image will occupy",
          text: "I built a Node.js, Puppeteer and Sharp pipeline that measured rendered image spaces across brands, breakpoints and screen densities, then generated manageable responsive variants. Native picture and srcset let the browser select an asset without runtime JavaScript measurements.",
        },
        {
          title: "Connect the UI to the image service",
          text: "I defined the frontend sizing behavior and built the shared React component requesting appropriate dimensions and quality from a Lambda-backed CDN. Dynamic image files were four times smaller on desktop and sixteen times smaller on mobile in the measured comparisons.",
        },
        {
          title: "Load the gallery when it is needed",
          text: "Deferring gallery downloads until navigation and reusing preview images contributed to one listing-gallery benchmark dropping from 124 MB to 1 MB. This is a scoped comparison, separate from the homepage LCP result.",
        },
        {
          title: "Preserve what makes the image useful",
          text: "Hero crops kept subjects and brand signage visible within asymmetric layouts. Reserved space and failure fallbacks helped the surrounding interface stay dependable. Visual quality and loading behavior were decisions within the same component.",
        },
      ],
    },
    "data-visualization": {
      title: "Keep charts and numbers together.",
      organization: "Apple · Sales360 · 2024–2025",
      image: "visualization",
      summary: "A reusable React/SVG charting library, with interaction details that keep the chart understandable as data and layouts change.",
      metrics: [
        { value: "4 projects", label: "Sales360 projects using the library" },
        { value: "2 teams", label: "Additional engineering teams using the library" },
        { value: "20+", label: "Working chart configurations documented in Storybook" },
      ],
      sections: [
        {
          title: "Keep each number with its bar",
          text: "Charts and the sales tables beneath them needed to stay aligned through scrolling, filtering and resizing. I used shared native scrolling for adjacent views and a bidirectional synchronization hook when charts and tables lived in separate cards.",
        },
        {
          title: "Separate calculations from rendering",
          text: "D3 handled calculations and React rendered the SVG. Separating dataset shape, options and rendering let engineers combine bars with year-over-year lines through a shared API, including negative values and gaps in incomplete series.",
        },
        {
          title: "Make the next chart easier to build",
          text: "Four Sales360 projects and two additional engineering teams used the library. I published more than 20 working Storybook configurations and helped establish component API and documentation standards, including React wrappers for Bricks Web Components.",
        },
        {
          title: "Try an independent demonstration",
          text: "The screenshots show a working, independent reconstruction with synthetic data. They are not captures of Apple software. The interactive example below lets you explore monthly revenue and year-over-year growth.",
        },
      ],
    },
    "creative-engineering": {
      title: "What else can the browser do?",
      organization: "Independent work · HTML, CSS and motion",
      image: "racer",
      summary: "Playable experiments, technical articles and original artwork make room for curiosity alongside product engineering.",
      metrics: [
        { value: "HTML + CSS", label: "Desert Racer and Curious Geckos" },
        { value: "CSS Day 2024", label: "Desert Racer showcased by Carmen Ansio" },
      ],
      sections: [
        {
          title: "Desert Racer",
          text: "A swipe-aware racing game built with HTML and CSS. Its input and collision experiments were showcased by Carmen Ansio at CSS Day 2024. The playable experience and article explain how it works.",
        },
        {
          title: "Curious Geckos",
          text: "Three geckos follow a fly in a position-aware mini-game built entirely with HTML and CSS. The article documents the investigation and techniques behind the interaction.",
        },
        {
          title: "Creatures made of web interfaces",
          text: "The tarantula and moth come from my original portfolio. HTML, CSS and GSAP turn shapes into moving creatures. They carry forward the same interest in visual problem solving that I bring to product interfaces.",
        },
        {
          title: "Creative work, together",
          text: "At Grey’s ArcTouch studio, I led three developers, a designer and a QA engineer, and coached animation across the studio. My time there, July 2016–December 2018, included a two-month production handover in New York. The animation archive preserves that earlier work.",
        },
      ],
    },
  },
  "pt-BR": {
    "design-systems": {
      title: "Um novo sistema. O produto em movimento.",
      organization: "Pipefy · Pipestyle 2.0 · 2020–2021",
      image: "systems",
      summary: "Um rebranding ganha valor quando as equipes conseguem adotá-lo. Liderei a implementação do Pipestyle 2.0 e uma migração que permitiu continuar entregando.",
      metrics: [
        { value: "5+", label: "Squads frontend adotando o sistema" },
        { value: "45 dias", label: "Protótipo funcional do rebranding em React" },
      ],
      sections: [
        {
          title: "Tornar o design tangível",
          text: "Como único engenheiro contratado diretamente por Design, trabalhei com o diretor de Design em tipografia, tokens, espaçamento, movimento e comportamento responsivo. Um protótipo React funcional em 45 dias permitiu experimentar navegação, cards e a transição da página inicial para o quadro. A implementação e a adoção vieram depois do protótipo.",
        },
        {
          title: "Migrar uma funcionalidade por vez",
          text: "Isolei os estilos legados em um wrapper, envolvendo páginas antigas completas ou trechos menores em páginas com componentes antigos e novos. Assim, os estilos não interferiam entre gerações enquanto os squads adotavam o sistema e entregavam funcionalidades. Também migrei lógica de apresentação de Rails para React.",
        },
        {
          title: "Consolidar padrões reais de uso",
          text: "A auditoria incluiu cerca de 78 implementações de dropdowns. Identifiquei aproximadamente 20 padrões de uso da API e os consolidei em quatro variantes. O objetivo era facilitar a escolha e o uso da implementação pretendida.",
        },
        {
          title: "Apoiar a adoção por outros engenheiros",
          text: "Exemplos no Storybook incluíam código copiável, casos de borda e variações de layout. Fiz onboarding, trabalhei em dupla nos pull requests e resolvi problemas com o diretor de Design a partir do feedback de QA, designers e usuários.",
        },
        {
          title: "Explorar uma demonstração pública",
          text: "A bancada abaixo é uma demonstração independente de temas, densidade e estados. Ela usa componentes originais do portfólio para tornar essas decisões inspecionáveis.",
        },
      ],
    },
    "frontend-performance": {
      title: "A imagem certa para a tela.",
      organization: "Anywhere Real Estate / Compass · 2025–2026",
      image: "performance",
      summary: "Ferramentas de imagens responsivas e componentes React compartilhados para ERA, Better Homes and Gardens Real Estate e Century 21.",
      metrics: [
        { value: "124 MB → 1 MB", label: "Imagens baixadas em um benchmark de galeria de imóveis" },
        { value: "0,8s", label: "Melhoria de LCP em uma medição separada da página inicial" },
      ],
      sections: [
        {
          title: "Medir o espaço que a imagem ocupa",
          text: "Criei um pipeline com Node.js, Puppeteer e Sharp para medir espaços renderizados entre marcas, breakpoints e densidades de tela, gerando variantes responsivas. Os recursos nativos picture e srcset permitem ao navegador selecionar o arquivo sem medições JavaScript durante o uso.",
        },
        {
          title: "Conectar a UI ao serviço de imagens",
          text: "Defini o comportamento de dimensionamento no frontend e construí o componente React que solicita dimensões e qualidade adequadas a uma CDN com AWS Lambda. Nas comparações medidas, os arquivos dinâmicos ficaram quatro vezes menores no desktop e dezesseis vezes menores no celular.",
        },
        {
          title: "Carregar a galeria quando necessária",
          text: "Adiar o download da galeria até a navegação e reutilizar prévias contribuiu para um benchmark de galeria passar de 124 MB para 1 MB. É uma comparação específica, separada do resultado de LCP da página inicial.",
        },
        {
          title: "Preservar o que torna a imagem útil",
          text: "Os recortes mantinham pessoas e marcas visíveis em layouts assimétricos. Espaço reservado e alternativas em caso de falha ajudavam a manter a interface estável. Qualidade visual e carregamento eram decisões dentro do mesmo componente.",
        },
      ],
    },
    "data-visualization": {
      title: "Gráficos e números juntos.",
      organization: "Apple · Sales360 · 2024–2025",
      image: "visualization",
      summary: "Uma biblioteca reutilizável de gráficos React/SVG, com interações que preservam a clareza quando dados e layouts mudam.",
      metrics: [
        { value: "4 projetos", label: "Projetos Sales360 usando a biblioteca" },
        { value: "2 equipes", label: "Outras equipes de engenharia usando a biblioteca" },
        { value: "20+", label: "Configurações funcionais documentadas no Storybook" },
      ],
      sections: [
        {
          title: "Manter cada número com sua barra",
          text: "Gráficos e tabelas de vendas precisavam permanecer alinhados durante rolagem, filtragem e redimensionamento. Usei rolagem nativa compartilhada para visualizações adjacentes e um hook de sincronização bidirecional quando estavam em cards separados.",
        },
        {
          title: "Separar cálculos e renderização",
          text: "D3 fazia os cálculos, e React renderizava o SVG. A separação entre dados, opções e renderização permitia combinar barras e linhas de comparação anual em uma API compartilhada, incluindo valores negativos e lacunas nas séries incompletas.",
        },
        {
          title: "Facilitar o próximo gráfico",
          text: "Quatro projetos Sales360 e duas outras equipes de engenharia usaram a biblioteca. Publiquei mais de 20 configurações funcionais no Storybook e ajudei a estabelecer padrões de API e documentação, incluindo wrappers React para os Web Components do Bricks.",
        },
        {
          title: "Experimentar uma demonstração independente",
          text: "As capturas mostram uma reconstrução independente e funcional com dados sintéticos. Não são imagens de um produto da Apple. No exemplo interativo abaixo, você pode explorar a receita mensal e o crescimento anual.",
        },
      ],
    },
    "creative-engineering": {
      title: "O que mais o navegador pode fazer?",
      organization: "Trabalho independente · HTML, CSS e movimento",
      image: "racer",
      summary: "Experimentos jogáveis, artigos técnicos e arte original abrem espaço para a curiosidade junto da engenharia de produto.",
      metrics: [
        { value: "HTML + CSS", label: "Desert Racer e Curious Geckos" },
        { value: "CSS Day 2024", label: "Desert Racer apresentado por Carmen Ansio" },
      ],
      sections: [
        {
          title: "Desert Racer",
          text: "Um jogo de corrida sensível a gestos, construído com HTML e CSS. Seus experimentos com gestos e colisões foram apresentados por Carmen Ansio no CSS Day 2024. O jogo e o artigo explicam como funciona.",
        },
        {
          title: "Curious Geckos",
          text: "Três lagartixas acompanham uma mosca em um minijogo com percepção de posição, inteiramente em HTML e CSS. O artigo documenta a investigação e as técnicas por trás da interação.",
        },
        {
          title: "Criaturas feitas de interfaces web",
          text: "A tarântula e a mariposa vêm do meu portfólio original. HTML, CSS e GSAP transformam formas em criaturas em movimento. Elas preservam o interesse por resolver problemas visuais que também levo às interfaces de produto.",
        },
        {
          title: "Criação em equipe",
          text: "No estúdio ArcTouch da Grey, liderei três desenvolvedores, uma pessoa de design e uma de QA, e ensinei animação em todo o estúdio. Minha passagem, de julho de 2016 a dezembro de 2018, incluiu dois meses de transferência de produção em Nova York. O arquivo de animações preserva esse trabalho anterior.",
        },
      ],
    },
  },
};
