import { experimentLinks } from "./portfolio";

const actions: Record<string, string> = {
  [experimentLinks.racer]: "link-racer",
  [experimentLinks.racerArticle]: "link-racer-article",
  [experimentLinks.geckos]: "link-geckos",
  [experimentLinks.geckosArticle]: "link-geckos-article",
  "/en/workbench/": "link-workbench",
  "/pt-BR/workbench/": "link-workbench",
};
export function actionEvent(href: string): string | undefined { return actions[href]; }
