import type { Locale } from "./site";

export const mailRequests = {
  resume: "mailto:philip@warkentien2.com?subject=R%C3%A9sum%C3%A9%20request",
  portfolio: "mailto:philip@warkentien2.com?subject=Private%20portfolio%20walkthrough",
};

export const contactLinks = {
  linkedIn: "https://www.linkedin.com/in/warkentien2/",
};

type ResumeContactCopy = {
  title: string;
  description: string;
  email: string;
  linkedIn: string;
  close: string;
  newTab: string;
};

export const resumeContactCopy: Record<Locale, ResumeContactCopy> = {
  en: {
    title: "Request my résumé",
    description: "Choose how you’d like to get in touch.",
    email: "Email me",
    linkedIn: "DM me on LinkedIn",
    close: "Close",
    newTab: "opens in a new tab",
  },
  "pt-BR": {
    title: "Solicitar meu currículo",
    description: "Escolha como prefere entrar em contato.",
    email: "Enviar e-mail",
    linkedIn: "Me chame no LinkedIn",
    close: "Fechar",
    newTab: "abre em uma nova aba",
  },
};
