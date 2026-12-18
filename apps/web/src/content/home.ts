import type { Locale } from "./site";

export interface HomeContent {
  hero: {
    role: string;
    heading: string;
    accent: string;
    bridge: string;
    vertical: string;
    body: string;
    specialties: string[];
    practice: string;
    experience: string;
    primaryAction: string;
    resumeAction: string;
  };
  story: { eyebrow: string; title: string; body: string };
  teaching: {
    eyebrow: string;
    title: string;
    intro: string;
    journey: string;
    body: string;
    recognition: string;
    metrics: { value: string; label: string }[];
    feedback: { title: string; student: string; previous: string; next: string; play: string; pause: string; archive: string };
  };
  philosophy: {
    eyebrow: string;
    title: string;
    principles: { title: string; body: string }[];
  };
  workingStyle: { title: string; body: string; tools: string };
  career: { eyebrow: string; title: string; body: string; linkLabel: string };
  contact: {
    eyebrow: string;
    title: string;
    body: string;
    roles: string;
    email: string;
    label: string;
  };
}

export const home: Record<Locale, HomeContent> = {
  en: {
    hero: {
      role: "Staff UI Engineer",
      heading: "COMPLEX UI.",
      accent: "MADE CLEAR.",
      bridge: "Bridging Design and Engineering",
      vertical: "DESIGN ↔ ENGINEERING",
      body: "I work with designers and engineers to make complex interfaces clear—and turn the patterns that work into components other teams can use.",
      specialties: ["Enterprise UI", "Design Systems", "Data Visualization", "Animation"],
      practice: "Design engineering · Frontend architecture · Mentorship",
      experience: "12+ years across design, frontend engineering and developer education.",
      primaryAction: "Explore the work",
      resumeAction: "Request résumé",
    },
    story: {
      eyebrow: "A little about me",
      title: "I came to product engineering through animation.",
      body: "At Grey’s ArcTouch studio, designers would hand me a still image and describe how they wanted it to move. Today, I bring that same attention to enterprise interfaces and the details a static mockup leaves open. I like getting an idea into the browser early, so design and engineering can work through it together.",
    },
    teaching: {
      eyebrow: "Mentorship",
      title: "Help people move forward.",
      intro: "A useful explanation helps someone solve the next problem, too.",
      journey: "My teaching journey began with mathematics, statistics and English, then grew into frontend mentoring and code review.",
      body: "Teaching taught me to look for the misunderstanding behind an error, recognize what is already working, and offer a clear next step. I bring that care to documentation, pairing and reviews.",
      recognition: "Udacity selected examples of my written feedback to train other reviewers.",
      metrics: [
        { value: "250+", label: "students mentored" },
        { value: "5,000+", label: "projects reviewed" },
      ],
      feedback: {
        title: "Student feedback",
        student: "Udacity student",
        play: "Play slideshow",
        pause: "Pause slideshow",
        previous: "Previous student feedback",
        next: "Next student feedback",
        archive: "All 42 reviews in the 2019 portfolio",
      },
    },
    philosophy: {
      eyebrow: "How I approach the work",
      title: "Carry the design through to the experience.",
      principles: [
        {
          title: "Start with the person using it.",
          body: "Clear errors, predictable focus and accessible behavior belong in the first implementation. They help people finish what they came to do.",
        },
        {
          title: "Protect the value in the details.",
          body: "I use the Pareto principle to prioritize effort, while protecting the finishing details that carry a design’s intended value: the right spacing, useful motion and a clear response to every interaction.",
        },
        {
          title: "Make good work easier to repeat.",
          body: "Solve the interaction carefully, then give the next engineer a useful API, working examples and enough context to build on it.",
        },
      ],
    },
    workingStyle: {
      title: "Modern tools. Deliberate decisions.",
      body: "I use Codex and Claude Code for research, tests, documentation and development tooling. I review the code and use screenshots, interaction recordings and measurements to check the result. GitHub Copilot provides a second review pass.",
      tools: "React · TypeScript · Figma · Storybook · CSS · SVG",
    },
    career: {
      eyebrow: "Career & practice",
      title: "From creative studios to enterprise UI.",
      body: "My work spans product teams at Pipefy, Medallia, PayPal, Apple and Anywhere Real Estate, alongside creative engineering and teaching. Across those settings, I’ve focused on the experience people use and the systems engineers build on.",
      linkLabel: "Career overview",
    },
    contact: {
      eyebrow: "Let’s talk",
      title: "Working through a difficult interface?",
      body: "I’d enjoy hearing about your team and what you’re trying to make clearer.",
      roles: "Open to Staff+ roles in UI Engineering, Design Engineering and UI-focused Frontend Engineering.",
      email: "philip@warkentien2.com",
      label: "Email Philip",
    },
  },
  "pt-BR": {
    hero: {
      role: "Staff UI Engineer",
      heading: "UI COMPLEXA.",
      accent: "COM CLAREZA.",
      bridge: "Conectando Design e Engenharia",
      vertical: "DESIGN ↔ ENGENHARIA",
      body: "Trabalho com designers e engenheiros para tornar interfaces complexas claras — e transformar os padrões que funcionam em componentes que outras equipes podem usar.",
      specialties: ["UI empresarial", "Design Systems", "Visualização de dados", "Animação"],
      practice: "Design engineering · Arquitetura frontend · Mentoria",
      experience: "Mais de 12 anos entre design, engenharia frontend e educação de desenvolvedores.",
      primaryAction: "Explorar os projetos",
      resumeAction: "Solicitar currículo",
    },
    story: {
      eyebrow: "Um pouco sobre mim",
      title: "Cheguei à engenharia de produto pela animação.",
      body: "No estúdio ArcTouch da Grey, designers me entregavam uma imagem estática e descreviam como queriam que ela se movesse. Hoje, levo esse mesmo cuidado às interfaces empresariais e aos detalhes que um mockup deixa em aberto. Gosto de levar uma ideia ao navegador cedo, para que design e engenharia possam trabalhá-la juntos.",
    },
    teaching: {
      eyebrow: "Mentoria",
      title: "Ajudar as pessoas a avançar.",
      intro: "Uma boa explicação também ajuda a resolver o próximo problema.",
      journey: "Minha trajetória no ensino começou com matemática, estatística e inglês, e depois chegou à mentoria frontend e à revisão de código.",
      body: "Ensinar me ensinou a procurar a dúvida por trás de um erro, reconhecer o que já funciona e oferecer um próximo passo claro. Levo esse cuidado à documentação, à programação em dupla e às revisões.",
      recognition: "A Udacity selecionou exemplos do meu feedback escrito para treinar outros revisores.",
      metrics: [
        { value: "250+", label: "estudantes mentorados" },
        { value: "5.000+", label: "projetos revisados" },
      ],
      feedback: {
        title: "O que dizem os alunos",
        student: "Estudante da Udacity",
        play: "Iniciar apresentação",
        pause: "Pausar apresentação",
        previous: "Depoimentos anteriores",
        next: "Próximos depoimentos",
        archive: "Ver os 42 depoimentos no portfólio de 2019",
      },
    },
    philosophy: {
      eyebrow: "Como abordo o trabalho",
      title: "Levar a intenção do design até a experiência.",
      principles: [
        {
          title: "Começar por quem usa.",
          body: "Erros claros, foco previsível e comportamento acessível fazem parte da primeira implementação. Eles ajudam as pessoas a concluir suas tarefas.",
        },
        {
          title: "Preservar o valor dos detalhes.",
          body: "Uso o princípio de Pareto para priorizar o esforço, preservando os detalhes finais que carregam o valor pretendido pelo design: espaçamento, movimento útil e uma resposta clara a cada interação.",
        },
        {
          title: "Facilitar a repetição do bom trabalho.",
          body: "Resolver a interação com cuidado e oferecer ao próximo engenheiro uma API útil, exemplos funcionais e contexto suficiente para continuar.",
        },
      ],
    },
    workingStyle: {
      title: "Ferramentas atuais. Decisões conscientes.",
      body: "Uso Codex e Claude Code para pesquisa, testes, documentação e ferramentas de desenvolvimento. Reviso o código e uso capturas, gravações de interação e medições para verificar o resultado. O GitHub Copilot oferece uma segunda revisão.",
      tools: "React · TypeScript · Figma · Storybook · CSS · SVG",
    },
    career: {
      eyebrow: "Carreira e prática",
      title: "De estúdios criativos à UI empresarial.",
      body: "Minha trajetória passa por equipes de produto na Pipefy, Medallia, PayPal, Apple e Anywhere Real Estate, além de engenharia criativa e ensino. Nesses contextos, meu foco tem sido a experiência de quem usa e os sistemas sobre os quais outros engenheiros trabalham.",
      linkLabel: "Visão da carreira",
    },
    contact: {
      eyebrow: "Vamos conversar",
      title: "Trabalhando em uma interface difícil?",
      body: "Quero conhecer sua equipe e o que vocês estão tentando tornar mais claro.",
      roles: "Aberto a posições Staff+ em UI Engineering, Design Engineering e Frontend Engineering com foco em interfaces.",
      email: "philip@warkentien2.com",
      label: "Enviar e-mail para Philip",
    },
  },
};
