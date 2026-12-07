import type { Locale } from "./site";

export interface CareerEntry {
  company: string;
  role: string;
  period: string;
  description: string;
}

export const career: Record<Locale, CareerEntry[]> = {
  en: [
    {
      company: "Anywhere Real Estate / Compass",
      role: "Lead Software Engineer (UI)",
      period: "Jan 2025 – Nov 2026",
      description: "Led component quality and API design for seven developers, with the design system roadmap shared with the Engineering Manager. Built responsive image tooling, UI components and SVG charting across a shared real-estate platform.",
    },
    {
      company: "Apple",
      role: "Senior UI Engineer · Sales360",
      period: "Apr 2024 – Feb 2025",
      description: "Built a React/SVG charting library with D3 calculations, used by four Sales360 projects and two additional engineering teams. Developed chart/table interactions and documented more than 20 working configurations.",
    },
    {
      company: "Forward",
      role: "Software Engineer · UI Specialist",
      period: "Jun 2023 – Nov 2023",
      description: "Designed and implemented mobile layouts for a Next.js payments application. Standardized clear validation and focus behavior in multi-page onboarding flows.",
    },
    {
      company: "PayPal",
      role: "Staff Software Engineer · Checkout",
      period: "Jul 2022 – Mar 2023",
      description: "Built shared checkout components and coordinated localization. Resolved a recurring checkout issue by tracing conflicting requirements and aligning the product decision-makers.",
    },
    {
      company: "Medallia",
      role: "Senior Software Engineer · Alchemy Design System",
      period: "Dec 2021 – Jul 2022",
      description: "Contributed accessible React components to a mature, themeable design system serving eight companies. Improved accordion semantics, keyboard focus and JAWS compatibility as part of the engineering team.",
    },
    {
      company: "Pipefy",
      role: "Design Specialist Engineer / Design System Lead",
      period: "Jan 2020 – Dec 2021",
      description: "Worked directly with Design leadership and led Pipestyle 2.0 implementation. An incremental migration, clear component APIs and working examples supported adoption across 5+ frontend squads.",
    },
    {
      company: "Growth Boulevard / Contentools",
      role: "Head of Product Design",
      period: "Jan 2019 – Sep 2019",
      description: "Worked with the CPO on discovery for a proposed SaaS platform. Built interactive React prototypes, reusable UI patterns and original SVG artwork to explore its workflows.",
    },
    {
      company: "ArcTouch / Grey",
      role: "Studio Squad Lead · promoted from Frontend / Rich Media Engineer",
      period: "Jul 2016 – Dec 2018 · studio tenure",
      description: "Led three developers, a designer and a QA engineer in creative engineering and animation. Coached developers across the studio and represented the Brazil team during a two-month production handover in New York.",
    },
    {
      company: "Udacity",
      role: "Front-End Instructor / Code Reviewer · part-time",
      period: "Jun 2016 – Mar 2021",
      description: "Mentored 250+ students and reviewed 5,000+ projects. Udacity selected examples of my written feedback to train other reviewers.",
    },
    {
      company: "Independent consulting",
      role: "UI / Design Engineering",
      period: "Jun 2019 – present · intermittent projects",
      description: "Built interactive SVG menus, GSAP scroll experiences and carousels. Delivered the screen and interaction layer for a residential community app, working with a designer and an engineer responsible for data integration.",
    },
  ],
  "pt-BR": [
    {
      company: "Anywhere Real Estate / Compass",
      role: "Lead Software Engineer (UI)",
      period: "jan. 2025 – nov. 2026",
      description: "Liderei qualidade e APIs de componentes para sete desenvolvedores, compartilhando o roadmap do design system com o Engineering Manager. Construí ferramentas de imagens responsivas, componentes de UI e gráficos SVG para uma plataforma imobiliária compartilhada.",
    },
    {
      company: "Apple",
      role: "Senior UI Engineer · Sales360",
      period: "abr. 2024 – fev. 2025",
      description: "Construí uma biblioteca React/SVG com cálculos D3, usada por quatro projetos Sales360 e duas outras equipes de engenharia. Desenvolvi interações entre gráficos e tabelas e documentei mais de 20 configurações funcionais.",
    },
    {
      company: "Forward",
      role: "Software Engineer · UI Specialist",
      period: "jun. 2023 – nov. 2023",
      description: "Desenhei e implementei layouts móveis para uma aplicação de pagamentos em Next.js. Padronizei validação clara e comportamento de foco em fluxos de onboarding com várias páginas.",
    },
    {
      company: "PayPal",
      role: "Staff Software Engineer · Checkout",
      period: "jul. 2022 – mar. 2023",
      description: "Construí componentes compartilhados de checkout e coordenei localização. Resolvi um problema recorrente investigando requisitos conflitantes e alinhando os responsáveis pelas decisões de produto.",
    },
    {
      company: "Medallia",
      role: "Senior Software Engineer · Alchemy Design System",
      period: "dez. 2021 – jul. 2022",
      description: "Contribuí com componentes React acessíveis para um design system maduro e customizável usado por oito empresas. Melhorei semântica de accordions, foco por teclado e compatibilidade com JAWS como integrante da equipe de engenharia.",
    },
    {
      company: "Pipefy",
      role: "Design Specialist Engineer / Design System Lead",
      period: "jan. 2020 – dez. 2021",
      description: "Trabalhei diretamente com a liderança de Design e liderei a implementação do Pipestyle 2.0. Migração gradual, APIs claras e exemplos funcionais apoiaram a adoção por cinco ou mais squads frontend.",
    },
    {
      company: "Growth Boulevard / Contentools",
      role: "Head of Product Design",
      period: "jan. 2019 – set. 2019",
      description: "Trabalhei com o CPO na descoberta de uma proposta de plataforma SaaS. Criei protótipos React interativos, padrões reutilizáveis de UI e arte SVG original para explorar seus fluxos.",
    },
    {
      company: "ArcTouch / Grey",
      role: "Studio Squad Lead · promovido de Frontend / Rich Media Engineer",
      period: "jul. 2016 – dez. 2018 · período no estúdio",
      description: "Liderei três desenvolvedores, uma pessoa de design e uma de QA em engenharia criativa e animação. Ensinei desenvolvedores do estúdio e representei a equipe do Brasil durante dois meses de transferência de produção em Nova York.",
    },
    {
      company: "Udacity",
      role: "Front-End Instructor / Code Reviewer · meio período",
      period: "jun. 2016 – mar. 2021",
      description: "Mentorei mais de 250 estudantes e revisei mais de 5.000 projetos. A Udacity selecionou exemplos do meu feedback escrito para treinar outros revisores.",
    },
    {
      company: "Consultoria independente",
      role: "UI / Design Engineering",
      period: "jun. 2019 – presente · projetos intermitentes",
      description: "Construí menus SVG interativos, experiências de rolagem com GSAP e carrosséis. Entreguei a camada de telas e interações de um aplicativo comunitário, trabalhando com design e com um engenheiro responsável pela integração de dados.",
    },
  ],
};
