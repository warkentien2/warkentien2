import type { Locale } from "./site";

export const privacy: Record<Locale, {
  title: string; purpose: string; off: string; excluded: string; included: string;
  exclude: string; include: string; browser: string; preference: string;
  network: string; provider: string; hosting: string;
}> = {
  en: {
    title: "Privacy",
    purpose: "I use optional aggregate counts to improve this portfolio: public page views, selected cards and links, and reaching the page footer. No analytics cookies, visitor profiles, session recording, or cross-site tracking.",
    off: "Analytics are currently off on this site.",
    excluded: "Your visits are excluded from analytics in this browser.",
    included: "Aggregate analytics are enabled for public pages.",
    exclude: "Exclude my visits",
    include: "Allow aggregate counts",
    browser: "Your browser’s privacy signal is respected. No analytics are sent.",
    preference: "Your choice is saved only in this browser. Theme and notice preferences also stay on your device; they are not sent to analytics.",
    network: "When enabled, counts go to GoatCounter with sessions and optional data collection disabled. Network providers still receive the IP address needed to handle a request. GitHub Pages also processes request data for security.",
    provider: "GoatCounter privacy policy",
    hosting: "GitHub privacy statement",
  },
  "pt-BR": {
    title: "Privacidade",
    purpose: "Uso contagens agregadas opcionais para melhorar este portfólio: páginas públicas vistas, cartões e links selecionados e chegada ao rodapé. Sem cookies de análise, perfis de visitantes, gravação de sessões ou rastreamento entre sites.",
    off: "A análise de uso está desativada neste site.",
    excluded: "Suas visitas estão excluídas da análise neste navegador.",
    included: "As contagens agregadas estão ativadas nas páginas públicas.",
    exclude: "Excluir minhas visitas",
    include: "Permitir contagens agregadas",
    browser: "O sinal de privacidade do seu navegador é respeitado. Nenhuma análise é enviada.",
    preference: "Sua escolha fica salva apenas neste navegador. As preferências de tema e aviso também ficam no seu dispositivo e não são enviadas à análise.",
    network: "Quando ativadas, as contagens vão para o GoatCounter com sessões e coleta opcional de dados desativadas. Os provedores de rede ainda recebem o endereço IP necessário para atender à solicitação. O GitHub Pages também processa dados de acesso para segurança.",
    provider: "Política de privacidade do GoatCounter",
    hosting: "Declaração de privacidade do GitHub",
  },
};
