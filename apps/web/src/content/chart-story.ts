type Copy = [en: string, pt: string];
export type Example = "hero" | "drift" | "layout" | "mix" | "sparse" | "craft";
type Block = { text: Copy } & (
  | { kind: "p" | "blockquote" }
  | { kind: "figure"; demo: Exclude<Example, "hero"> | "pair" }
  | { kind: "code"; code: string }
);
type Chapter = { id: string; title: Copy; tag: Copy; blocks: Block[] };

export const chapters: Chapter[] = [
  {
    id: "bug",
    tag: ["Diagnosis", "Diagnóstico"],
    title: [
      "The chart changed size. The screen didn’t.",
      "O gráfico mudou de tamanho. A tela continuou igual.",
    ],
    blocks: [
      {
        kind: "p",
        text: [
          "A sales dashboard asks you to do two things in quick succession. Scan the quarter for a spike. Then look straight down to read the exact amount. A small horizontal error could lead you to the wrong week.",
          "Em um painel de vendas, você identifica um pico no trimestre e olha para baixo para conferir o valor exato. Alguns pixels de diferença podem levar você à semana errada.",
        ],
      },
      {
        kind: "p",
        text: [
          "The old chart used negative margins tuned to particular screen widths. Expanding a card changed the width inside its scroll container. The tablet stayed in the same media query. Even a perfect correction for the compact card would be wrong in the expanded one.",
          "O gráfico usava margens negativas ajustadas para cada largura de tela. Expandir um cartão mudava o espaço dentro do contêiner de rolagem. O tablet continuava na mesma media query. Mesmo um ajuste perfeito para o cartão compacto falharia na versão expandida.",
        ],
      },
      {
        kind: "p",
        text: [
          "Grouped bars made the problem harder to spot. Which bar should the growth point line up with? It belonged to the week as a whole.",
          "Com barras agrupadas, qual delas deveria ficar alinhada ao ponto na linha de crescimento? O ponto representava a semana inteira.",
        ],
      },
      {
        kind: "figure",
        demo: "drift",
        text: [
          "Expand the card, then turn on shared layout. This model applies a fixed correction tuned to the compact card. The measurement describes this example only.",
          "Expanda o cartão e ative o layout compartilhado. Para reproduzir o erro, o exemplo aplica à tabela a diferença entre o espaçamento proporcional e a correção calculada para o cartão compacto. A medida vale apenas para este exemplo.",
        ],
      },
      {
        kind: "blockquote",
        text: [
          "Give each week one column. Let the chart and the table share it.",
          "Cada semana ocupa uma coluna. O gráfico e a tabela compartilham essa coluna.",
        ],
      },
    ],
  },
  {
    id: "scope",
    tag: ["Delivery strategy", "Estratégia de entrega"],
    title: [
      "How much should we build to fix one bug?",
      "Até onde ir para corrigir um único problema?",
    ],
    blocks: [
      {
        kind: "p",
        text: [
          "The project had a deadline. My first deliverable was a bar chart with a line. The same screen also needed stacks, groups and several lines as people changed filters. I recognized those combinations on the roadmap as standalone charts for upcoming dashboards.",
          "Meu primeiro compromisso era entregar um gráfico de barras com uma linha. Conforme os filtros, a mesma tela precisava exibir pilhas, grupos e várias linhas. Reconheci essas combinações nos planos de outros painéis, onde apareceriam como gráficos independentes.",
        ],
      },
      {
        kind: "p",
        text: [
          "I showed my engineering manager how we could deliver them one at a time in Storybook. Designers could review each interaction as it landed. When user acceptance testing surfaced alignment issues on older screens, my manager could show the same scenarios working in the replacement.",
          "Mostrei à minha gerente de engenharia como entregar uma combinação por vez no Storybook. A equipe de design podia avaliar cada interação. Quando os testes de aceitação revelaram problemas de alinhamento em outras telas, minha gerente pôde demonstrar a solução com os exemplos prontos.",
        ],
      },
    ],
  },
  {
    id: "layoutStory",
    tag: ["Geometry", "Geometria"],
    title: ["Two weeks or thirteen?", "Duas semanas ou treze?"],
    blocks: [
      {
        kind: "p",
        text: [
          "A designer pointed out that two bars looked enormous in a wide card. Setting a fixed bar width solved that particular screenshot. It left us with a harder question. When there’s room to grow, how much of it should go to the bar?",
          "Um designer observou que duas barras ficavam enormes em um cartão largo. Fixar a largura resolvia aquele caso. Mas, quando sobra espaço, quanto dele deve ir para a barra?",
        ],
      },
      {
        kind: "p",
        text: [
          "Try the same sizing rule on two weeks and on thirteen. If every bar fills 64% of its slot, two bars dominate the card and thirteen shrink to slivers. I gave each bar a minimum and a maximum width. Extra space goes into the gaps. When the weeks stop fitting, the plot scrolls between the axes.",
          "Separei o espaço reservado à semana da largura da barra. Aumente o número de semanas. Quando a barra chega à largura mínima e o espaço acaba, o gráfico permite a rolagem.",
        ],
      },
      {
        kind: "figure",
        demo: "layout",
        text: [
          "The single SVGs illustrate a proportional sizing rule. I built these examples for comparison. My layout uses the chart library with the same data, scales and available width. The line tracks year-over-year growth.",
          "Para comparar, desenhei um SVG por exemplo, com barras que ocupam 64% de cada faixa. Meu layout usa a biblioteca com os mesmos dados, escalas e largura. A linha mostra a variação anual.",
        ],
      },
      {
        kind: "p",
        text: [
          "In this configuration a week needs 24 pixels of bar and 16 on either side. At 56 pixels it fits exactly. At 96, the bar gets half the extra 40 pixels and grows to 44. At 112 it reaches its 52-pixel cap. From there, every extra pixel goes into the gutters.",
          "Aqui, cada semana precisa de 24 pixels para a barra e 16 de cada lado. Com 56 pixels, tudo cabe na medida. Com 96, a barra recebe metade dos 40 adicionais e chega a 44. Com 112, atinge o limite de 52. A partir daí, todo o espaço extra vai para as laterais.",
        ],
      },
      {
        kind: "code",
        text: [
          "Inspect distributeSpace in the reconstruction",
          "Ver o cálculo de distributeSpace",
        ],
        code: "export function distributeSpace(\n  available: number, count: number, main: DefinedUIConfigType['mainSection'], groupSize = 0,\n) {\n  const group = groupSize > 0\n  const bars = Math.max(1, groupSize)\n  const gap = Math.max(0, main.subColumnPadding)\n  const minimum = Math.max(1, group ? main.subColumnWidth : main.columnWidth)\n  const maximum = Math.max(minimum, group ? main.maxSubColumnWidth : main.maxColumnWidth)\n  const gaps = gap * (bars - 1)\n  const minSlot = minimum * bars + gaps + 2 * Math.max(0, main.columnPadding)\n  const slot = Math.max(minSlot, available / Math.max(1, count))\n  // Dampen growth by two. Once bars reach their cap all extra space becomes gutters.\n  const bar = Math.min(maximum, minimum + (slot - minSlot) / (2 * bars))\n  const column = bars * bar + gaps\n  return { slot, column, bar, padding: (slot - column) / 2, length: count ? slot * count : available }\n}",
      },
    ],
  },
  {
    id: "scales",
    tag: ["D3 scales", "Escalas do D3"],
    title: [
      "One week has one center and two scales.",
      "Um centro e duas escalas para cada semana",
    ],
    blocks: [
      {
        kind: "p",
        text: [
          "Week 7 contains $8.9M in sales and 14.2% growth. They share an x coordinate. They have different units, so each needs a separate y scale. The sales stack reaches about 74% of a $12M range. The growth point reaches 71% of a 20% range. Their proximity is incidental.",
          "Na semana 7, a receita foi de US$ 8,9 milhões e o crescimento foi de 14,2%. Eles compartilham a posição horizontal. A pilha ocupa cerca de 74% da escala de US$ 12 milhões. O ponto ocupa 71% da escala de 20%. A proximidade é uma coincidência.",
        ],
      },
      {
        kind: "p",
        text: [
          "The hook measures the container. The layout function assigns a band to each week. React renders the axes and marks. I copy the revenue scale for growth, preserving its pixel range while replacing the domain. The line and the right axis both receive that copy. I divide both scales into four equal intervals. Every $3M on the left lines up with five percentage points on the right, regardless of how many weeks are visible.",
          "O hook mede o contêiner. A função de layout reserva uma faixa para cada semana. O React renderiza eixos e marcas. Copio a escala de receita, preservo a faixa de pixels e troco o domínio. A linha e o eixo direito recebem a mesma cópia. Divido cada escala em quatro intervalos. A cada US$ 3 milhões à esquerda correspondem cinco pontos percentuais à direita, independentemente do número de semanas visíveis.",
        ],
      },
      {
        kind: "code",
        text: [
          "See how the reconstruction builds its scales",
          "Ver a construção das escalas",
        ],
        code: "const band = scaleBand<string>().domain(data.map(d => d.key))\n    .range([0, layout.length]).paddingOuter(layout.padding / layout.slot)\n    .paddingInner(2 * layout.padding / layout.slot)\n  const scalar = scaleLinear().domain(options.scalarDomain ?? getDomain({ ...options, data })).range(horizontal ? [0, width] : [height, 0])\n  if (roundAxisValues && !options.scalarDomain) scalar.nice(main.numberOfTicks)",
      },
      {
        kind: "p",
        text: [
          "Changing the scale changes the story. If a maximum of 980 rounds to a tick at 1,000, a 980 bar should stop below it. A 100% stack asks a different question. Each segment needs to be divided by its own week’s total before plotting. Relabeling the axis alone would misrepresent the values.",
          "Se o maior valor for 980 e a última marca do eixo for 1.000, a barra deve parar antes dela. Já em uma pilha de 100%, é preciso dividir cada segmento pelo total da própria semana. Mudar apenas o texto do eixo distorceria os dados.",
        ],
      },
    ],
  },
  {
    id: "input",
    tag: ["Data contract", "Contrato de dados"],
    title: [
      "What does the renderer need to know?",
      "O que o gráfico precisa saber?",
    ],
    blocks: [
      {
        kind: "p",
        text: [
          "The dashboard could compare years, calculate deltas and filter markets. The drawing code needed only a week, a series identity and a value. For Week 7 the application hands over Japan at 4.8, Brazil at 2.9 and Canada at 1.2. The growth line gets its own value keyed to W07.",
          "O painel comparava anos, calculava variações e filtrava mercados. Para desenhar o gráfico, bastavam a semana, a identidade da série e o valor. Na semana 7, temos Japão com 4,8, Brasil com 2,9 e Canadá com 1,2. A linha recebe um valor separado para S07.",
        ],
      },
      {
        kind: "p",
        text: [
          "I originally tried to make a single bar especially convenient by accepting a simple value. It made composition harder. A single bar can also be a series with one entry. I used that approach in later work. The reconstruction still accepts both shapes.",
          "No começo, aceitei um valor simples para uma barra isolada. Isso dificultou a composição. Uma barra também pode ser uma série de um único item. Adotei essa ideia em trabalhos posteriores. A recriação ainda aceita os dois formatos.",
        ],
      },
    ],
  },
  {
    id: "api",
    tag: ["Composition", "Composição"],
    title: [
      "Build a chart, one layer at a time.",
      "Monte um gráfico por camadas.",
    ],
    blocks: [
      {
        kind: "p",
        text: [
          "Switch from stacked to grouped bars. The tallest bar now represents one market, so I scale the left axis to the largest visible market value across all 13 weeks. Hide Japan and watch the scale adjust again. Brazil keeps its color. The total under Week 7 drops from $8.9M to $4.1M. The point stays at 14.2% because this particular comparison tracks growth across all markets.",
          "Agrupe as barras. Cada barra agora representa um mercado. Ajusto a escala da esquerda ao maior valor entre os mercados exibidos nas 13 semanas. Oculte o Japão e observe a escala mudar novamente. O Brasil mantém a mesma cor. O total da semana 7 cai de US$ 8,9 milhões para US$ 4,1 milhões. O ponto permanece em 14,2% porque a comparação anual considera todos os mercados.",
        ],
      },
      {
        kind: "figure",
        demo: "mix",
        text: [
          "Select a JSX line to add or remove that layer. The nesting follows the component tree. I shortened the prop names for readability. The chart renders the actual components. Hiding an axis returns its space to the plot.",
          "Selecione uma linha de JSX para ativar ou remover uma camada. A estrutura segue a árvore de componentes com propriedades abreviadas. O gráfico usa os componentes reais. Ao remover um eixo, o gráfico aproveita o espaço livre.",
        ],
      },
      {
        kind: "p",
        text: [
          "In a grouped chart each series needs a slot inside the week. With stacks, series share the same horizontal position and accumulate vertically. Changing only the drawing component would leave the wrong spacing. I pass the matching chart type to the layout hook as well.",
          "Cada série agrupada precisa de espaço próprio dentro da semana. Em uma pilha, as séries compartilham a posição horizontal e se acumulam na vertical. Trocar só o componente de desenho deixaria o espaçamento errado. Também passo o tipo correspondente ao hook de layout.",
        ],
      },
    ],
  },
  {
    id: "axes",
    tag: ["Component boundaries", "Limites dos componentes"],
    title: [
      "Why did a filter belong beside an axis?",
      "Por que colocar um filtro ao lado do eixo?",
    ],
    blocks: [
      {
        kind: "p",
        text: [
          "Before the alignment ticket, I had tried to reuse a visibility filter. Its label and select field lived several components deep in separate branches. Finding both meant tracing business logic unrelated to how a control should look.",
          "Antes de investigar o alinhamento, tentei reutilizar um filtro de visibilidade. O rótulo e o seletor ficavam em ramos diferentes, vários níveis abaixo na árvore de componentes. Para encontrá-los, precisei percorrer a lógica de negócio.",
        ],
      },
      {
        kind: "p",
        text: [
          "I made room for JSX in the axis area. An engineer could keep the label, field and filter behavior together. The dashboard owned which markets were visible. The chart owned where the remaining data went.",
          "Fiz a área do eixo aceitar JSX. Assim, o engenheiro podia manter juntos o rótulo, o campo e seu comportamento. O painel decidia quais mercados exibir. O gráfico decidia onde colocar os dados.",
        ],
      },
      {
        kind: "p",
        text: [
          "The distinction matters when a market disappears. If colors come from the order of the filtered list, Brazil inherits Japan’s color. In the demo, an explicit color map preserves each market’s identity.",
          "Se a cor dependesse da ordem da lista filtrada, o Brasil herdaria a cor do Japão. Um mapa explícito de cores preserva a identidade de cada mercado.",
        ],
      },
    ],
  },
  {
    id: "gaps",
    tag: ["Data integrity", "Integridade dos dados"],
    title: [
      "Did growth stop, or did the report go missing?",
      "O crescimento parou ou faltou o relatório?",
    ],
    blocks: [
      {
        kind: "p",
        text: [
          "Set Week 3 to zero. The point belongs on the baseline. Now mark the observation missing. Drawing a zero here would make an assertion the source data never made.",
          "Defina o crescimento da semana 3 como zero. O ponto fica na linha de base. Agora selecione a opção sem dados. Mostrar zero aqui seria inventar uma informação.",
        ],
      },
      {
        kind: "figure",
        demo: "sparse",
        text: [
          "Switch between a gap and a connection. A connecting line implies continuity. The table still reports the missing observation with a dash.",
          "Alterne entre deixar uma lacuna e conectar os pontos. A linha contínua sugere continuidade. O traço na tabela preserva a ausência de dados.",
        ],
      },
      {
        kind: "p",
        text: [
          "The line generator checks whether a point has a value. Connecting across missing weeks filters the path’s input, while the category scale keeps all thirteen weeks. The fourth week never slides into the third slot. Grouped bars need the same care when only one market is absent.",
          "O gerador da linha verifica se cada ponto tem valor. Ao conectar pontos, filtramos os dados do caminho e preservamos as 13 semanas na escala. A quarta semana não ocupa a posição da terceira. Barras agrupadas exigem o mesmo cuidado quando faltam dados de apenas um mercado.",
        ],
      },
    ],
  },
  {
    id: "craftStory",
    tag: ["Visual detail", "Detalhes visuais"],
    title: [
      "A label can disappear. Its value shouldn’t.",
      "O rótulo pode sumir. O valor precisa continuar acessível.",
    ],
    blocks: [
      {
        kind: "p",
        text: [
          "A thin segment can be too small even for a single digit. I wanted the segment to keep its proportion. Try narrowing the card. The tooltip still reports each market even when the chart omits its label.",
          "Um segmento pode ser pequeno demais até para um dígito. Eu queria preservar a proporção. Reduza a largura do cartão. O tooltip ainda mostra os valores dos mercados cujos rótulos não cabem.",
        ],
      },
      {
        kind: "figure",
        demo: "craft",
        text: [
          "Centered labels with overflow set to hide. The library checks segment height, text placement and collisions. Inspect a stack to recover its values.",
          "Rótulos centralizados com ocultação em caso de falta de espaço. A biblioteca verifica altura, posição e colisões. Consulte a pilha para recuperar os valores.",
        ],
      },
      {
        kind: "p",
        text: [
          "A rounded corner has a similar limit. A five-pixel radius on a six-pixel segment would distort its silhouette. The reconstructed bar caps the radius at half the shorter dimension. Only exposed edges get rounded.",
          "Um raio de cinco pixels em um segmento de seis pixels deformaria a barra. A recriação limita o raio à metade da menor dimensão. Apenas as bordas externas recebem arredondamento.",
        ],
      },
      {
        kind: "code",
        text: ["Inspect the radius guard", "Ver o limite do raio"],
        code: "const r = Math.max(0, Math.min(radius, width / 2, height / 2))",
      },
    ],
  },
  {
    id: "tooltip",
    tag: ["Interaction", "Interação"],
    title: [
      "I had to stop chasing the tooltip.",
      "Como ler um tooltip em movimento?",
    ],
    blocks: [
      {
        kind: "p",
        text: [
          "Inside a half-width card, following my pointer could put the tooltip directly over what I was reading. I tried several placements and proposed snapping to a week. I could move across its segments without chasing a moving text block. I reviewed the behavior with design.",
          "Em meia tela, o tooltip que seguia o cursor cobria os valores. Testei várias posições e propus fixar a seleção por semana. Assim, dava para atravessar os segmentos sem perseguir o texto. Validei o comportamento com a equipe de design.",
        ],
      },
      {
        kind: "p",
        text: [
          "Try the opening example with the free tooltip on and off. Then focus the plot. Left and Right move between weeks, Up and Down between series. Home and End jump to the limits. Escape dismisses the readout. These keyboard interactions describe this reconstruction.",
          "Experimente o primeiro gráfico com a posição livre ativada e desativada. Com o gráfico em foco, as setas laterais mudam a semana e as verticais mudam a série. Home e End levam aos extremos. Escape fecha os detalhes. Essas interações de teclado fazem parte da recriação.",
        ],
      },
    ],
  },
  {
    id: "sync",
    tag: ["CSS layout", "Layout em CSS"],
    title: ["One scrollbar was enough.", "Uma barra de rolagem bastava"],
    blocks: [
      {
        kind: "p",
        text: [
          "For the dashboard with the table, I put both surfaces in one scrolling container. The browser moved the marks and the figures together. Sticky edges kept the axes in view. No scroll handler had to chase the finger.",
          "Coloquei o gráfico e a tabela no mesmo contêiner de rolagem. O navegador movia as marcas e os números juntos. As bordas fixas mantinham os eixos visíveis. Nenhum evento de rolagem precisava acompanhar o dedo.",
        ],
      },
      {
        kind: "p",
        text: [
          "In the opening example the numerical rows sit inside the chart wrapper. The middle grid track has the plot’s exact width. Each table cell takes an equal share. This solves two separate problems. Shared width sets the initial alignment. A shared scroll position keeps it.",
          "No exemplo inicial, as linhas numéricas ficam dentro do contêiner do gráfico. A coluna central do grid tem a largura exata da área de desenho. Cada célula recebe uma fração igual. A largura compartilhada estabelece o alinhamento e a rolagem compartilhada o mantém.",
        ],
      },
      {
        kind: "code",
        text: [
          "Inspect the draft’s shared layout",
          "Ver o layout compartilhado",
        ],
        code: ".charts-frame {\n  display: grid;\n  grid-template-columns: var(--left-axis) var(--plot-width) var(--right-axis);\n  overflow: auto;\n}\n.charts-frame table {\n  grid-area: 3 / 2;\n  table-layout: fixed;\n  /* The component sets width to chart.width in pixels. */\n}\n.charts-y--left { position: sticky; left: 0 }\n.charts-y--right { position: sticky; right: 0 }",
      },
    ],
  },
  {
    id: "pairStory",
    tag: ["Synchronization", "Sincronização"],
    title: [
      "Then the charts moved into separate cards.",
      "Depois os gráficos foram para cartões separados",
    ],
    blocks: [
      {
        kind: "p",
        text: [
          "Now either card could initiate a scroll. A shared parent could no longer do the job. I wrote a hook to synchronize the two positions in both directions.",
          "A rolagem podia começar em qualquer cartão. Um contêiner comum já não servia. Criei um hook para sincronizar as posições nos dois sentidos.",
        ],
      },
      {
        kind: "figure",
        demo: "pair",
        text: [
          "Scroll either strip sideways. These two equal-width number rows run the reconstruction’s useScrollSync hook in pixel mode.",
          "Role qualquer uma das faixas na horizontal. As duas usam o hook useScrollSync da recriação no modo de pixels.",
        ],
      },
      {
        kind: "p",
        text: [
          "The subtle part was recognizing the event I had just caused. Browsers can round a requested offset. The hook reads back the position the browser accepted and remembers it. When the resulting scroll event arrives, the hook can ignore its own update.",
          "O detalhe era reconhecer o evento que eu mesmo provocara. O navegador pode arredondar a posição solicitada. O hook lê e registra o valor aceito. Assim, pode ignorar o evento gerado pela própria atualização.",
        ],
      },
      {
        kind: "code",
        text: ["Read the synchronization hook", "Ler o hook de sincronização"],
        code: "import { useLayoutEffect, type RefObject } from 'react'\n\ntype ScrollRef = RefObject<HTMLElement | null>\n\nconst travel = (node: HTMLElement) => Math.max(0, node.scrollWidth - node.clientWidth)\n\n/** Share horizontal progress across two independently sized scroll containers. */\nexport function useScrollSync(first: ScrollRef, second: ScrollRef, mode: 'pixel' | 'proportional' = 'proportional', enabled = true) {\n  useLayoutEffect(() => {\n    const a = first.current\n    const b = second.current\n    if (!enabled || !a || !b || a === b) return\n\n    const extent = (node: HTMLElement) => mode === 'pixel' ? 1 : travel(node) || 1\n    let progress = a.scrollLeft / extent(a)\n    const positions = new Map<HTMLElement, number>()\n\n    function apply(node: HTMLElement) {\n      node.scrollLeft = progress * extent(node)\n      // Read back the browser's rounded offset to recognize its asynchronous scroll event.\n      positions.set(node, node.scrollLeft)\n    }\n\n    function sync(source: HTMLElement, target: HTMLElement) {\n      const distance = travel(source)\n      const previous = positions.get(source) ?? 0\n      // A resize can clamp scrollLeft before ResizeObserver fires. Preserve the\n      // original scroll fraction until the observer reapplies it to both nodes.\n      if (!distance || source.scrollLeft === Math.min(previous, distance)) return\n      positions.set(source, source.scrollLeft)\n      progress = Math.max(0, source.scrollLeft / extent(source))\n      apply(target)\n    }\n\n    const fromA = () => sync(a, b)\n    const fromB = () => sync(b, a)\n    a.addEventListener('scroll', fromA, { passive: true })\n    b.addEventListener('scroll', fromB, { passive: true })\n    const restore = () => { apply(a); apply(b) }\n    restore()\n    const resize = new ResizeObserver(restore)\n    for (const node of [a, b]) {\n      resize.observe(node)\n      if (node.firstElementChild) resize.observe(node.firstElementChild)\n    }\n    return () => {\n      resize.disconnect()\n      a.removeEventListener('scroll', fromA)\n      b.removeEventListener('scroll', fromB)\n    }\n  }, [first, second, mode, enabled])\n}",
      },
    ],
  },
  {
    id: "perf",
    tag: ["Performance", "Desempenho"],
    title: ["What would count as smooth?", "Como medir a fluidez?"],
    blocks: [
      {
        kind: "p",
        text: [
          "Two charts can finish at the same position and still drift apart during a swipe. I’d measure the distance between matching week centers on every visible frame, including the frames before scrolling stops.",
          "Dois gráficos podem terminar na mesma posição e ainda se afastar durante o gesto. Eu mediria a distância entre os centros das semanas correspondentes em cada quadro visível, inclusive durante a rolagem.",
        ],
      },
      {
        kind: "p",
        text: [
          "I’d also separate pointer work from scrolling. Moving around inside one week should not rebuild every bar. I’d record React commits and time to the next visible update independently. Fewer commits alone wouldn’t establish a faster interaction.",
          "Também separaria o custo do ponteiro do custo da rolagem. Mover o cursor dentro da mesma semana não deveria reconstruir todas as barras. Mediria as atualizações do React e o tempo até a próxima mudança visível separadamente. Menos atualizações por si só não comprovam maior rapidez.",
        ],
      },
      {
        kind: "p",
        text: [
          "These are criteria for the reconstruction. I don’t have production timing data from Apple.",
          "Esses critérios se aplicam à recriação. Não tenho medições de produção da Apple.",
        ],
      },
    ],
  },
  {
    id: "outcome",
    tag: ["Adoption", "Adoção"],
    title: [
      "Four projects used the system.",
      "Quatro projetos usaram o sistema.",
    ],
    blocks: [
      {
        kind: "p",
        text: [
          "I could see two projects on the roadmap when I started. By the time we supported four, the Storybook examples had become our implementation guide. I presented them to designers, managers and engineers, and paired with engineers on two other teams when they needed combinations we hadn’t documented.",
          "Comecei com visibilidade sobre dois projetos. Quando chegamos a quatro, os exemplos do Storybook já eram o guia de implementação. Apresentei os exemplos a designers, gestores e engenheiros. Trabalhei em dupla com engenheiros de outras duas equipes em combinações que ainda não havíamos documentado.",
        ],
      },
      {
        kind: "blockquote",
        text: [
          "Engineers on my team built the charts for two projects without me implementing them.",
          "Os engenheiros da minha equipe implementaram os gráficos de dois projetos sem precisar que eu os construísse.",
        ],
      },
      {
        kind: "p",
        text: [
          "That was the most useful evidence I had that the API made sense to someone else. Next time I’d track time to an engineer’s first working chart and the configurations that still required my help.",
          "Essa foi a evidência mais clara de que a API fazia sentido para outras pessoas. Da próxima vez, eu mediria o tempo até o primeiro gráfico funcional de cada engenheiro e quais configurações ainda exigem ajuda.",
        ],
      },
    ],
  },
];
