export const locales = ['en', 'pt-BR'] as const;
export type Locale = (typeof locales)[number];
export function isLocale(value: string): value is Locale {
  return locales.some((locale) => locale === value);
}
export const copy = {
  en: {
    title: 'Philip Warkentien II · Staff UI Engineer',
    intro: 'Philip Warkentien II · Staff UI Engineer',
    description: 'Bridging Design and Engineering. Enterprise UI, design systems, data visualization and animation, with care for the people using and building them.',
    work: 'Work', about: 'About', journal: 'Journal', resume: 'Request résumé',
    workText: 'Selected engineering work and interactive experiments.',
    aboutText: 'I bring together visual problem solving, engineering, and mentoring.',
    journalText: 'Technical articles and the thinking behind the experiments.',
    home: 'Home', skip: 'Skip to content', archive: '2019 portfolio', projects: '2019 projects',
    status: 'Bridging Design and Engineering', language: 'Language', empty: 'Technical articles published on Dev.to.',
  },
  'pt-BR': {
    title: 'Philip Warkentien II · Staff UI Engineer',
    intro: 'Philip Warkentien II · Staff UI Engineer',
    description: 'Conectando Design e Engenharia. UI empresarial, design systems, visualização de dados e animação, com cuidado por quem usa e por quem constrói.',
    work: 'Projetos', about: 'Sobre', journal: 'Artigos', resume: 'Solicitar currículo',
    workText: 'Trabalhos selecionados de engenharia e experimentos interativos.',
    aboutText: 'Uno resolução de problemas visuais, engenharia e mentoria.',
    journalText: 'Artigos técnicos e o raciocínio por trás dos experimentos.',
    home: 'Início', skip: 'Pular para o conteúdo', archive: 'Portfólio de 2019', projects: 'Projetos de 2019',
    status: 'Conectando Design e Engenharia', language: 'Idioma', empty: 'Artigos técnicos publicados no Dev.to.',
  },
} satisfies Record<Locale, Record<string, string>>;
