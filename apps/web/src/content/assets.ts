import type { Locale } from "./site";

export type ImageId =
  | "systems"
  | "performance"
  | "visualization"
  | "enterprise"
  | "craft"
  | "exploration"
  | "tarantula"
  | "racer"
  | "geckos";

export interface ImageAsset {
  src: string;
  srcSet?: string;
  width: number;
  height: number;
  kind: "illustration" | "work" | "demo";
  alt: Record<Locale, string>;
}

// Illustration entries are editable placeholders, not employer product captures.
// Game stills come from the existing assets/profile collection.
export const imageAssets: Record<ImageId, ImageAsset> = {
  systems: {
    src: "/images/systems-512.webp",
    srcSet: "/images/systems-256.webp 256w, /images/systems-512.webp 512w",
    width: 512,
    height: 512,
    kind: "illustration",
    alt: { en: "Illustration of a component system", "pt-BR": "Ilustração de um sistema de componentes" },
  },
  performance: {
    src: "/images/performance-512.webp",
    srcSet: "/images/performance-256.webp 256w, /images/performance-512.webp 512w",
    width: 512,
    height: 512,
    kind: "illustration",
    alt: { en: "Illustration introducing frontend performance", "pt-BR": "Ilustração sobre performance frontend" },
  },
  visualization: {
    src: "/images/chart-dual-axis-1280.webp",
    srcSet: "/images/chart-dual-axis-640.webp 640w, /images/chart-dual-axis-1280.webp 1280w",
    width: 1280,
    height: 600,
    kind: "demo",
    alt: {
      en: "Stacked monthly revenue bars with a margin line, a percentage axis, and a shared tooltip",
      "pt-BR": "Barras empilhadas de receita mensal com linha de margem, eixo percentual e tooltip compartilhado",
    },
  },
  enterprise: {
    src: "/images/enterprise-512.webp",
    srcSet: "/images/enterprise-256.webp 256w, /images/enterprise-512.webp 512w",
    width: 512,
    height: 512,
    kind: "illustration",
    alt: { en: "Illustration of reusable interface foundations", "pt-BR": "Ilustração de bases reutilizáveis de interface" },
  },
  craft: {
    src: "/images/craft-512.webp",
    srcSet: "/images/craft-256.webp 256w, /images/craft-512.webp 512w",
    width: 512,
    height: 512,
    kind: "illustration",
    alt: { en: "Illustration introducing interface craft", "pt-BR": "Ilustração sobre o cuidado com interfaces" },
  },
  exploration: {
    src: "/images/exploration-512.webp",
    srcSet: "/images/exploration-256.webp 256w, /images/exploration-512.webp 512w",
    width: 512,
    height: 512,
    kind: "illustration",
    alt: { en: "Illustration introducing creative experiments", "pt-BR": "Ilustração sobre experimentos criativos" },
  },
  tarantula: {
    src: "/images/tarantula-512.webp",
    srcSet: "/images/tarantula-256.webp 256w, /images/tarantula-512.webp 512w",
    width: 512,
    height: 300,
    kind: "work",
    alt: { en: "The original HTML, CSS and GSAP tarantula", "pt-BR": "A tarântula original em HTML, CSS e GSAP" },
  },
  racer: {
    src: "/images/desert-racer.jpg",
    width: 880,
    height: 350,
    kind: "work",
    alt: { en: "Desert Racer: a car races across the sand toward the setting sun", "pt-BR": "Desert Racer: um carro atravessa a areia em direção ao pôr do sol" },
  },
  geckos: {
    src: "/images/curious-geckos.jpg",
    width: 880,
    height: 352,
    kind: "work",
    alt: { en: "Curious Geckos: three geckos watch a fly cross the screen", "pt-BR": "Curious Geckos: três lagartixas acompanham uma mosca pela tela" },
  },
};
