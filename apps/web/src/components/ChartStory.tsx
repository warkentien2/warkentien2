import type { Locale } from "../content/site";
import { AlignmentDemo } from "./AlignmentDemo";
import { WeeklyChart, SizingLab } from "./WeeklyChart";

export function ChartStory({ locale }: { locale: Locale }) {
  const en = locale === "en";
  return (
    <div className="chart-story">
      <WeeklyChart locale={locale} caption={en ? "Weekly revenue by market, with year-over-year growth. Select a week to see its breakdown. The markets are listed from the bottom of the stack to the top. The examples in this article are simplified recreations using synthetic data." : "Receita semanal por mercado e crescimento anual. Selecione uma semana para ver os valores. A ordem dos mercados vai da base ao topo da barra. Os exemplos são recriações simplificadas com dados fictícios."} />
      <nav aria-label={en ? "Chapters" : "Capítulos"}>
        <a href="#first">01 {en ? "The bug" : "O problema"}</a>
        <a href="#plan">02 {en ? "Delivery strategy" : "Entrega"}</a>
        <a href="#size">03 {en ? "Layout" : "Layout"}</a>
        <a href="#api">04 {en ? "Architecture" : "Arquitetura"}</a>
        <a href="#scroll">05 {en ? "Scrolling" : "Rolagem"}</a>
        <a href="#people">06 {en ? "Adoption" : "Adoção"}</a>
      </nav>
      <section className="case-section" id="first">
        <small className="technical">{en ? "01　/　Diagnosis" : "01 / Diagnóstico"}</small>
        <h2>{en ? "The chart changed size. The screen didn’t." : "O gráfico mudou de tamanho. A tela continuou igual."}</h2>
        <p>{en ? "People using the dashboard could scan a quarter’s worth of sales, then look below a bar to read the exact figure for that week. That only worked if the chart and the table agreed on where each week belonged." : "Quem usava o painel podia comparar as vendas de um trimestre e consultar o valor exato de cada semana na tabela logo abaixo. Para isso, a barra e a coluna da tabela precisavam ocupar a mesma posição."}</p>
        <p>{en ? "The existing layout used negative margins tuned to particular screen widths. Expanding a card changed the width of its scrollable area without changing the tablet’s screen width. The same margin now had to work for two different layouts." : "O layout usava margens negativas ajustadas para cada largura de tela. Expandir um cartão mudava a largura da área de rolagem sem mudar a tela do tablet. A mesma margem agora precisava funcionar em dois layouts."}</p>
        <p>{en ? "Follow the guide under Week 1. Expand the card, then turn on shared column widths." : "Siga a guia da primeira semana. Expanda o cartão e ative as colunas compartilhadas."}</p>
        <AlignmentDemo locale={locale} />
        <p>{en ? "Changing the number of weeks or switching to grouped bars introduced more variations. I wanted one rule that would hold through all of them." : "Mudar o número de semanas ou agrupar as barras criava ainda mais variações. Eu queria uma regra que funcionasse em todas elas."}</p>
        <blockquote>{en ? "Give each week one column. Let the chart and the table share it." : "Cada semana ocupa uma coluna. O gráfico e a tabela compartilham essa coluna."}</blockquote>
      </section>
      <section className="case-section" id="plan">
        <small className="technical">{en ? "02　/　Scope" : "02 / Escopo"}</small>
        <h2>{en ? "How much should we build to fix one bug?" : "Até onde ir para corrigir um único problema?"}</h2>
        <p>{en ? "The project had a deadline. Building a complete library up front would have put that deadline at risk. But the main chart already had to switch between bars, stacks, groups and multiple lines as people changed filters." : "Criar uma biblioteca inteira antes da entrega colocaria o prazo em risco. Mas o gráfico principal já precisava alternar entre barras simples, empilhadas, agrupadas e várias linhas conforme os filtros."}</p>
        <p>{en ? "I compared those configurations with the roadmap. Several were standalone charts on upcoming screens. I proposed to my engineering manager that we deliver each combination as a working Storybook example while building the main chart." : "Comparei essas combinações com os planos dos próximos projetos. Várias apareceriam como gráficos independentes em outras telas. Propus à minha gerente de engenharia entregar cada combinação como exemplo funcional no Storybook enquanto construía o gráfico principal."}</p>
        <p>{en ? "We started with bars and a line. Each additional example gave us something designers could review and engineers could use. During user acceptance testing, when people flagged alignment issues on screens still using the earlier charts, my manager could show how the replacement handled them." : "Começamos com barras e uma linha. A cada exemplo, a equipe de design podia avaliar a interação e os engenheiros já tinham algo para usar. Quando os testes de aceitação revelaram desalinhamentos em telas antigas, minha gerente pôde mostrar como a nova versão resolvia cada caso."}</p>
      </section>
      <section className="case-section" id="size">
        <small className="technical">{en ? "03　/　Interaction design" : "03 / Design de interação"}</small>
        <h2>{en ? "Two weeks or thirteen?" : "Duas semanas ou treze?"}</h2>
        <p>{en ? "The tablet mockup showed a single layout. It left open how the chart should respond when a filter reduced a quarter to just two weeks. A designer pointed out that the two remaining bars looked disproportionately wide." : "O protótipo para tablet mostrava um único layout. O que deveria acontecer se um filtro reduzisse o trimestre a duas semanas? Um designer observou que as duas barras ficavam largas demais."}</p>
        <p>{en ? "I separated the width of a week from the width of its bar. Both grow as room becomes available. Once the bar reaches its maximum, the extra space goes around it. At the other extreme, the column reaches a minimum and the plot starts scrolling." : "Separei a largura da coluna semanal da largura da barra. As duas crescem juntas até a barra atingir o limite. A partir daí, o espaço extra fica ao redor dela. No outro extremo, a coluna chega à largura mínima e o gráfico passa a rolar."}</p>
        <p>{en ? "Move from two weeks to thirteen. Narrow the card and watch the measurements." : "Passe de duas semanas para treze. Reduza a largura do cartão e acompanhe as medidas."}</p>
        <SizingLab locale={locale} caption={en ? "03　Illustrative settings. Each week gets at least 56 px. The bar grows from 24 to 52 px. Any space left over goes around it." : "03　Neste exemplo, cada semana ocupa pelo menos 56 px. A barra cresce de 24 a 52 px. O espaço restante fica ao redor dela."} />
        <p>{en ? "I exposed those limits in the chart configuration. Designers could tune the proportions without asking engineers to add a breakpoint for every dashboard." : "Expus esses limites na configuração do gráfico. Assim, os designers podiam ajustar as proporções sem pedir uma nova regra de responsividade para cada painel."}</p>
        <h3>{en ? "Where should the tooltip go?" : "Onde exibir o tooltip?"}</h3>
        <p>{en ? "In a half-width card, a tooltip that followed my pointer could cover the values I was trying to inspect. I tried several placements. Snapping to a week gave me time to read the numbers while moving across its bars. I reviewed that behavior with design." : "Em um cartão de meia tela, o tooltip que seguia o cursor cobria os valores que eu tentava consultar. Testei várias posições. Ao fixar a seleção por semana, consegui ler os números mesmo movendo o cursor entre as barras. Validei a interação com a equipe de design."}</p>
        <p>{en ? "The opening example uses a fixed readout to demonstrate the same week-by-week selection. The original tooltip also adjusted its placement near the screen edge." : "O primeiro exemplo usa um painel fixo para demonstrar essa seleção semanal. O tooltip original também se reposicionava perto das bordas da tela."}</p>
      </section>
      <section className="case-section" id="api">
        <small className="technical">{en ? "04　/　Architecture" : "04 / Arquitetura"}</small>
        <h2>{en ? "What stays the same when the chart changes?" : "O que permanece quando o gráfico muda?"}</h2>
        <p>{en ? "Switch from stacked bars to grouped bars. Watch the point on the line for Week 7. It belongs to the entire week, even when three bars now share that space." : "Alterne entre barras empilhadas e agrupadas. Observe o ponto na linha da semana 7. Ele representa a semana inteira, mesmo quando três barras dividem esse espaço."}</p>
        
        <WeeklyChart locale={locale} compose caption={en ? "Revenue in millions on the left. Year-over-year growth on the right. The filter changes the visible revenue series only. Growth stays fixed across all markets for comparison. The JSX illustrates the composition." : "Receita em milhões à esquerda e crescimento anual à direita. O filtro altera apenas as séries de receita visíveis. O crescimento considera todos os mercados. O JSX ilustra a composição."} />
        <p>{en ? "I centralized the layout calculations in a React hook, useCharts. It gave the bars, line, grid and tooltip the same horizontal positions. Revenue and growth each had their own vertical scale, both calculated from the same plot height." : "Centralizei os cálculos de layout no hook React useCharts. Barras, linha, grade e tooltip recebiam as mesmas posições horizontais. Receita e crescimento tinham escalas verticais próprias, calculadas a partir da mesma altura."}</p>
        <h3>{en ? "Keep business rules outside the renderer" : "Separei as regras de negócio da renderização"}</h3>
        <p>{en ? "The dashboard handled date ranges, historical comparisons and filters. The chart received categories, series and values. That meant an engineer could change how we calculated growth without touching the code that drew the line." : "O painel tratava datas, comparações históricas e filtros. O gráfico recebia categorias, séries e valores. Assim, podíamos mudar o cálculo de crescimento sem mexer no código que desenhava a linha."}</p>
        <details>
        <summary>{en ? "See the input for Week 7 before filtering" : "Ver os dados da semana 7 antes do filtro"}</summary>
        <p>{en ? "Each market contributes one value to the stack." : "Cada mercado contribui com um valor para a barra."}</p>
        <pre>{en ? "Week 7   ·   revenue in millions\nJapan         4.8\nBrazil        2.9\nCanada        1.2\n───────────────\nTotal         8.9" : "Semana 7 · receita em milhões\nJapão      4,8\nBrasil     2,9\nCanadá     1,2\n──────────────\nTotal      8,9"}</pre>
        <p>{en ? "In later chart work I simplified this further by treating a single bar as a series with one entry. That gave the renderer one data shape to handle." : "Em trabalhos posteriores, passei a tratar uma barra simples como uma série de um único item. Isso permitiu usar uma única estrutura de dados."}</p>
        </details>
        <h3>{en ? "Make the interface easy to assemble" : "Como facilitar a montagem da interface"}</h3>
        <p>{en ? "Before the alignment ticket, I’d worked on a visibility filter. The label and select field lived several components deep in separate branches of the application. Moving the control to another chart meant tracing business logic just to find its parts." : "Antes de investigar o alinhamento, trabalhei em um filtro de visibilidade. O rótulo e o seletor ficavam em ramos diferentes, vários níveis abaixo na árvore de componentes. Reutilizar o filtro exigia percorrer a lógica de negócio só para encontrar suas partes."}</p>
        <p>{en ? "I made the axis area accept JSX. An engineer could place the filter and its label together beside the plot and reuse them on another screen." : "Fiz a área dos eixos aceitar JSX. Assim, um engenheiro podia colocar o filtro e o rótulo juntos ao lado do gráfico e reutilizá-los em outra tela."}</p>
        <p>{en ? "Filtering also exposed a small design decision. Hide Japan above and Brazil keeps its blue. Assigning colors by position in the visible list would have given Brazil Japan’s color. We agreed on a shared palette and kept color tied to series identity." : "Oculte o Japão acima. O Brasil mantém o mesmo azul. Se a cor dependesse da posição na lista, o Brasil herdaria a cor do Japão. Definimos uma paleta comum e vinculamos cada cor à identidade da série."}</p>
      </section>
      <section className="case-section" id="scroll">
        <small className="technical">{en ? "05　/　Engineering trade-offs" : "05 / Decisões de engenharia"}</small>
        <h2>{en ? "When one scrollbar was enough" : "Quando bastava uma barra de rolagem"}</h2>
        <p>{en ? "Sharing a column width kept the chart and table aligned at rest. They still had to stay together as someone swiped through thirteen weeks." : "Compartilhar a largura das colunas garantia o alinhamento em repouso. Gráfico e tabela também precisavam se mover juntos ao percorrer as treze semanas."}</p>
        <p>{en ? "For the full-width dashboard, I put the chart and table in one horizontal scroll container. I removed their internal scrolling and used CSS sticky positioning for the axes and outer table columns. The browser moved the rest as one surface." : "No painel de largura total, coloquei o gráfico e a tabela no mesmo contêiner de rolagem horizontal. Removi a rolagem interna de cada um e usei CSS sticky para fixar os eixos e as colunas externas. O navegador movia o restante como uma única superfície."}</p>
        <details>
        <summary>{en ? "See the CSS structure" : "Ver a estrutura CSS"}</summary>
        <pre>{".wrapper { overflow-x: auto }\n.chart, .table { overflow: visible }\n.left  { position: sticky; left: 0 }\n.right { position: sticky; right: 0 }"}</pre>
        <small className="technical">{en ? "Simplified CSS. Both children also need the same content width and column layout." : "CSS simplificado. Os dois elementos também precisam compartilhar a largura do conteúdo e a distribuição das colunas."}</small>
        </details>
        <h3>{en ? "What changed with separate cards?" : "E quando os cartões eram independentes?"}</h3>
        <p>{en ? "Later, two charts in independent cards had to scroll together. Either card could initiate the movement. A shared container no longer fit the layout, so I wrote a bidirectional synchronization hook." : "Depois, dois gráficos em cartões separados precisavam rolar juntos. A interação podia começar em qualquer um. Como o contêiner comum já não servia, criei um hook de sincronização bidirecional."}</p>
        <p>{en ? "The critical distinction was whether a scroll came from the person using the dashboard or from the update I’d just sent to the other card. Passing that second event back could make the charts repeatedly correct each other." : "O desafio era distinguir a ação do usuário da atualização que eu acabara de enviar ao outro cartão. Repassar esse segundo evento faria os gráficos corrigirem um ao outro repetidamente."}</p>
      </section>
      <section className="case-section" id="people">
        <small className="technical">{en ? "06　/　Adoption" : "06 / Adoção"}</small>
        <h2>{en ? "Four projects used the system." : "Quatro projetos usaram o sistema."}</h2>
        <p>{en ? "I initially had visibility into two projects. By the time we were supporting four, the same Storybook examples I’d used to show progress had become our implementation guide." : "Inicialmente, eu conhecia os requisitos de dois projetos. Quando chegamos a quatro, os exemplos do Storybook que mostravam o progresso já eram o nosso guia de implementação."}</p>
        <p>{en ? "I walked engineers, designers and managers through the examples and paired with engineers from two other teams on configurations we hadn’t documented. My involvement with those teams covered onboarding and implementation support." : "Apresentei os exemplos a engenheiros, designers e gestores. Trabalhei em dupla com engenheiros de outras duas equipes para montar combinações ainda sem documentação e apoiei a adoção."}</p>
        <p><strong>{en ? "Engineers on my own team built the charts for two projects without needing me to implement them. That was the clearest evidence I had that the API and examples worked together." : "Os engenheiros da minha equipe implementaram os gráficos de dois projetos sem precisar que eu os construísse. Para mim, foi a evidência mais clara de que a API e os exemplos funcionavam juntos."}</strong></p>
        <h3>{en ? "What I’d measure next time" : "O que eu mediria da próxima vez"}</h3>
        <p>{en ? "I’d track how long another engineer takes to build their first chart and which configurations still require help. We could see where the system was being used. Those two measures would have told us where to improve it." : "Eu mediria quanto tempo outro engenheiro leva até montar o primeiro gráfico e quais configurações ainda exigem ajuda. Sabíamos onde o sistema era usado. Essas duas medidas mostrariam onde melhorá-lo."}</p>
      </section>
      <section className="case-section" id="thanks">
        <small className="technical">{en ? "THANKS & FURTHER READING" : "Agradecimentos e leituras"}</small>
        <p>{en ? "Thanks to the designer who called out those extra-wide bars, the design team who tried the interactions with me, my engineering manager who helped turn the work into deliverables, and the engineers who brought me combinations I hadn’t thought of." : "Agradeço ao designer que percebeu as barras largas demais, à equipe de design que testou as interações comigo, à minha gerente de engenharia que ajudou a organizar as entregas e aos engenheiros que trouxeram combinações que eu ainda não tinha imaginado."}</p>
        <p><a href="https://d3js.org/d3-scale/band">D3 · Band scales</a> · <a href="https://developer.mozilla.org/en-US/docs/Web/CSS/position">MDN · Position</a> · <a href="https://storybook.js.org/docs/writing-stories">Storybook · Writing stories</a></p>
        <p><a href="#weekly">{en ? "Back to the chart" : "Voltar ao gráfico"} ↑</a></p>
      </section>
    </div>
  );
}
