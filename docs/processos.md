# EADtools — o que cada encerramento faz

As etapas seguem as páginas de instruções de cada processo (conferidas em novembro de 2026) e a forma como os encerramentos recentes foram feitos. Todas as páginas, predefinições e formatos ficam em [`src/EADtools-processos.js`](../src/EADtools-processos.js); as transformações, em [`src/EADtools-analise.js`](../src/EADtools-analise.js) e [`src/EADtools-passos.js`](../src/EADtools-passos.js).

Fontes: [WP:EAD/Instruções](https://pt.wikipedia.org/wiki/Wikipédia:Escolha_do_artigo_em_destaque/Instruções), [WP:ELD/Instruções](https://pt.wikipedia.org/wiki/Wikipédia:Escolha_da_lista_em_destaque/Instruções), [WP:EPD/Instruções](https://pt.wikipedia.org/wiki/Wikipédia:Escolha_do_portal_em_destaque/Instruções), [WP:ETD/Instruções](https://pt.wikipedia.org/wiki/Wikipédia:Escolha_do_tópico_em_destaque/Instruções), [WP:Revalidação/Instruções](https://pt.wikipedia.org/wiki/Wikipédia:Revalidação/Instruções), [Módulo:ECD](https://pt.wikipedia.org/wiki/Módulo:ECD) e [Módulo:História do artigo/config](https://pt.wikipedia.org/wiki/Módulo:História_do_artigo/config).

## Regras conferidas antes de encerrar

| Regra | Processo | Como o EADtools mostra |
|---|---|---|
| Prazo mínimo (40 dias no EAD; 30 nos demais) | todos | Data do `<onlyinclude>` da página (ou da marca `{{EAD não concluída}}`, sem a hora). Antes do prazo, só **Interrompida** fica disponível |
| Sem comentários novos há 15 dias para o encerramento inconclusivo | EAD | Data da última assinatura na seção de comentários |
| Ao menos 2 avaliações favoráveis para aprovar | EAD | Contagem de `{{Apoio}}` e `{{Apoio\|Apoio para bom}}` válidos |
| Quórum de 3 participantes, sem o proponente | Revalidação | Assinaturas distintas na seção de comentários |
| Quem avalia é autoconfirmado estendido e não acrescentou mais de um terço do conteúdo até um mês antes do início | EAD | Direito `extendedconfirmed` (grupos atuais) e estimativa pelas diferenças de tamanho das versões |
| Quem avalia tem mais de 300 edições no domínio principal e a primeira edição há mais de 90 dias, antes do início | ELD | Na avaliação, pelo total de edições e pela data de registro (aproximação) |
| Quem encerra é autorrevisor, já candidatou um verbete aprovado, não é o proponente, não participou e não contribuiu significativamente | EAD (as demais pedem autorrevisor) | Direito `autopatrol`; busca nas categorias de candidaturas aprovadas; assinaturas; versões da página |

**Avaliações válidas:** as predefinições (`{{Apoio}}`, `{{Não apoio}}`, `{{Contra}}`, `{{Manter}}`, `{{Remover}}`, `{{Mudar}}`) e as versões substituídas (a imagem *Symbol … vote.svg* com o texto em negrito). Não contam as riscadas (`<s>`, `<strike>`, `<del>`, inclusive a forma recomendada "`{{subst:Apoio}} <s>comentário</s>`"); de cada pessoa, conta a última. A conclusão é de quem encerra: os números são um apoio, não uma decisão.

## EAD, ELD, EPD e ETD

### Promoção (destacado ou bom)

| Etapa | Página | O que muda |
|---|---|---|
| Candidatura | a própria | `{{EAD não concluída}}` (e os comentários da mesma linha) → `{{Resultado EAD\|data=25 de novembro de 2026 às 20h33min (UTC)\|tipo=1}}` (`tipo=2` para bom; `Resultado ELD`, `Resultado EPD`, `Resultado ETD\|1=…`); a conclusão assinada na seção "Conclusão do consenso" (criada se faltar), sem os comentários de instrução; `{{Resultado EAD/2}}` (`EPD/2`, `ETD/2`) no fim |
| Página avaliada | artigo, lista ou portal | Sai `{{Candidato a destaque}}`/`{{Candidato a bom}}` (e as variantes de lista); se era bom e virou destacado, sai `{{Artigo bom}}`/`{{Lista boa}}`; entra `{{Artigo destacado}}`, `{{Artigo bom}}`, `{{Lista destacada}}`, `{{Lista boa}}` ou `{{Portal destacado}}` no fim (abaixo das categorias) |
| Discussão | `Discussão:`/`Portal Discussão:` | Sem histórico: `{{Destacado\|data=…\|oldid=…}}` ou `{{Bom\|…}}` (`\|tipo=lista` nas listas) logo depois dos cabeçalhos. Com `{{História do artigo}}`: uma ação nova (EAD/EAB/ELD/ELB, no estilo da predefinição existente, inclusive "acção") e o estatuto. Com uma caixa `{{Bom}}` anterior: as duas viram uma `{{História do artigo}}`, sem perder a data e a versão. O `oldid` é o da edição que pôs a predefinição de estatuto |
| Lista de candidaturas | `…/Lista` | Sai a linha `{{#invoke:ECD\|linha\|…}}` (o tema da seção é usado para sugerir a seção do repertório) |
| Repertório | `Wikipédia:Artigos destacados/Conteúdo`, `Artigos bons/Conteúdo`, `Listas destacadas/Conteúdo`, `Listas boas/Conteúdo`, `Portais destacados/Conteúdo`, `Tópicos destacados`, `Tópicos bons` | `* [[Título]]` (ou a forma escolhida, ex.: `"[[Canção]]"`) na seção e no subtítulo escolhidos, em ordem alfabética. Sem seção escolhida, vira tarefa manual |
| Repertório anterior | `…bons/Conteúdo` | Na promoção de bom a destacado, a página sai do repertório dos bons |
| Aleatório | `Predefinição:AD aleatório`, `Bom aleatório`, `Lista destacada aleatória`, `Lista boa aleatória` | `\|N = Título` com N = maior número + 1 e `{{Rand\|N}}` atualizado; avisa se o `{{Rand}}` não correspondia ou se há números repetidos. Na promoção de bom a destacado, sai do aleatório dos bons (a última entrada vai para o lugar dela) |
| Portal aleatório | `Predefinição:Portal destacado aleatório` | Entrada com a imagem e o `{{{max\|N}}}` atualizado; sem imagem, tarefa manual |
| NovoCD | `Predefinição:NovoCD` | No topo do bloco (Artigos, Listas, Portais, Tópicos), tirando o excedente do fim (15; 10 nos tópicos) |
| Listagem | `Wikipédia:Escolha do artigo em destaque/Listagem <ano>` (lista de espera), `Wikipédia:Artigos bons/Listagem <ano>`, `Wikipédia:Escolha da lista em destaque/Listagem <ano>`, `Wikipédia:Listas boas/Listagem <ano>`, `Wikipédia:Escolha do portal em destaque/Listagem <ano>`, `Wikipédia:Escolha do tópico em destaque/Listagem`, `Wikipédia:Tópicos bons/Listagem` | Linha nova antes do `\|}`, com a numeração seguida e a mesma largura (`0152`). No ano novo, a página é criada a partir da do último ano existente (cabeçalho e rodapé, com o ano trocado). Na lista de espera, a semana é a última + 7 dias (editável) e a versão fica "a destacar" |
| Em destaque/listagem | `Predefinição:Em destaque/listagem` | `\| N = Título`, com o número da lista de espera (só artigos destacados) |
| Resumo de apresentação | `Wikipédia:Artigos destacados/arquivo/<título>` e equivalentes de AB, LD e LB | Criado (nunca sobrescrito) com a introdução já resumida (sem predefinições, ficheiros e referências), a imagem e, nos destacados, `{{ADCOMPLETO}}` e `{{ADlistarecente}}` com os três destacados anteriores da NovoCD |
| Listagem dos bons | `Wikipédia:Artigos bons/Listagem <ano da promoção>` | Na promoção de bom a destacado, a coluna "Elevado ou rebaixado de destaque" recebe `'''Sim''' [[Imagem:Symbol support vote.svg\|Destaque\|15px]]` (a página é achada pela busca) |
| Wikidata | o item da página | Emblema do sitelink da ptwiki: artigo destacado Q17437796, artigo bom Q17437798, lista destacada Q17506997, lista boa Q51759403, portal destacado Q17580674. Os emblemas que não são de qualidade (ex.: Q17507019, "você sabia") ficam |
| Tópico | `Wikipédia:Tópicos destacados/<nome>` e a discussão | A página do tópico é criada com a caixa `{{Tópico em destaque}}` da proposta e o `estatuto`; na discussão, `{{Destacado}}`/`{{Bom}}` com o `oldid` da página criada; nas páginas do tópico, sai `{{CTD\|<nome>}}`/`{{CTB\|<nome>}}` (as de outros tópicos ficam) |

Tarefas manuais no fim: o tempo de permanência na página principal (a diferença entre o número novo e o do artigo atual; menos de 15 → pedir 7 dias; mais de 30 com 7 dias → pedir 5 dias, em WP:Pedidos/Páginas protegidas), conferir dois temas seguidos na lista de espera, completar o resumo de apresentação quando ficou sem texto ou imagem e, nos tópicos, acrescentar `TDnome`/`TBnome` às discussões das páginas.

### Reprovada

| Etapa | Página | O que muda |
|---|---|---|
| Candidatura | a própria | `{{Resultado EAD\|data=…}}` (sem `tipo`; no EPD, `tipo=2`), conclusão e fecho |
| Página avaliada | artigo, lista ou portal | Sai a marca de candidatura |
| Discussão | `Discussão:` | `{{História do artigo}}` com a ação (EAD ou EAB pela indicação; ELD ou ELB) e o resultado `falhado`; estatuto `ExEAD`/`ExEAB`/`ExELD`/`ExELB`, ou o estatuto que a página já tinha (um artigo bom que tentou destaque continua `AB`). Nos portais, só sai a marca |
| Lista de candidaturas | `…/Lista` | Sai a linha |
| Reprovadas | EAD: `…/Candidaturas reprovadas <ano>` (por mês, em ordem cronológica); ELD: `…/Candidaturas reprovadas <ano>` (por mês); EPD: `…/Candidaturas reprovadas` (por ano, a mais recente primeiro); ETD: `…/Candidaturas reprovadas` (`;ano`, a mais recente primeiro) | A linha no formato da página; o mês ou o ano novo entra no topo; a página do ano novo é criada a partir da anterior |

### Interrompida

Disponível a qualquer momento. A candidatura recebe `{{Resultado EAD\|data=…}}` e `{{Candidatura interrompida\|<motivo>\|~~~~}}` no topo (o motivo é escapado: `|` vira `{{!}}`, `}}` solto vira `&#125;&#125;`); a linha sai da lista; entra em `…/Candidaturas interrompidas` (EAD: `=== ano ===` › `;Mês`; ELD: `===ano===`; EPD: `===ano===` › `;Mês`; ETD: `=== ano ===` › `;Mês`, sempre a mais recente primeiro); sai a marca da página avaliada; a discussão registra a candidatura como `falhado`, como numa reprovação.

## Revalidação

A revalidação pode tratar de uma página ou de várias (`{{Artigo|…}}` antes do proponente, como em "Verbetes desenvolvidos por…"). O estatuto de cada página vem da predefinição dela (`{{Artigo destacado}}` etc.).

| Resultado | `{{Resultado RAD}}` | Página | Discussão | Listas |
|---|---|---|---|---|
| Mantido | `tipo=1` (bons: `\|ex=bom\|tipo=2`) | Sai `{{Revalidação de …}}` | `{{História do artigo}}`: RAD (RLD nas listas) `mantido`, estatuto igual | Coluna "Revalidação" da listagem original: `[[Wikipédia:Revalidação/…\|Sim]]`; arquivo do ano, "Mantidos" |
| Rebaixado a bom | `tipo=2` | `{{Artigo destacado}}` → `{{Artigo bom}}` (`Lista destacada` → `Lista boa`; tópico: `estatuto=bom`) | RAD `rebaixado a bom`, estatuto AB/LB | Sai do repertório e do aleatório dos destacados; entra na lista de ex-destacados, no repertório e no aleatório dos bons; resumo de apresentação de bom criado se faltar; emblema de bom; coluna "Revalidação" `… {{Ícone\|REB}}`; arquivo do ano, "Rebaixados a artigo bom" |
| Removido | `tipo=` (bons: `\|ex=bom\|tipo=`) | Sai a predefinição de estatuto | RAD `removido`, estatuto ExAD/ExAB/ExLD/ExLB; portais: `{{Destacado}}` → `{{Ex-destacado}}` | Sai do repertório e do aleatório; entra na lista de ex-destacados; emblema retirado; coluna "Revalidação" `… {{Ícone\|REB}}`; arquivo do ano, "Removidos" |
| Interrompida | o do estatuto atual | Sai `{{Revalidação de …}}` | registro `mantido`, sem versão | Sai da lista; o registro no arquivo fica desmarcado |

O arquivo do ano é `Wikipédia:Revalidação/arquivo/<ano>` (seções Mantidos, Rebaixados a artigo bom e Removidos, linhas numeradas); quando é criado, o ano entra no índice `Wikipédia:Revalidação/arquivo`. Com várias páginas, as seções da lista de ex-destacados e do repertório dos bons ficam como tarefa manual, e a busca da listagem original vale para até 15 páginas.

## Diferenças em relação ao Assistente de Encerramento de Candidaturas

O EADtools foi escrito do zero, mas o AEC é como boa parte dos encerramentos é feita hoje. Diferenças que valem conferir:

- **Emblemas do Wikidata.** O código do AEC (versão de 26/11/2026) usa Q17507019 para "lista boa" (é o emblema "artigo 'você sabia'") e Q17505953 para "portal destacado" (é um item de categoria). Os corretos, pela lista do próprio Wikidata (`wbavailablebadges`), são **Q51759403** e **Q17580674**. As listas e portais promovidos em 2026 que conferi (Lista de prefeitos de Pelotas, Lista de prefeitos de Diadema, Portal:Studio Ghibli) estão com o emblema certo. O AEC também troca todos os emblemas do sitelink; o EADtools mantém os que não são de qualidade.
- **Arquivo da revalidação.** O código do AEC grava em `Wikipédia:Revalidação/arquivo 2026`; as páginas existentes são `Wikipédia:Revalidação/arquivo/2025` (com barra).
- **Gravação.** O AEC lê cada página e grava o texto inteiro sem `basetimestamp`: uma edição feita por outra pessoa entre a leitura e a gravação seria sobrescrita sem aviso. O EADtools grava com `mw.Api#edit`, que relê a versão atual e detecta o conflito.
- **Prévia e simulação.** O EADtools mostra o diff de cada página antes de gravar e tem o modo de simulação para qualquer página.
- **Repertório.** O AEC deixa a inclusão no repertório temático como tarefa manual; o EADtools inclui na seção escolhida, em ordem alfabética.
- **Revalidação de várias páginas.** O AEC trata a página da revalidação como uma página só.

## Limitações conhecidas

- O conteúdo acrescentado por cada pessoa é estimado pelas diferenças de tamanho entre versões (reversões e mudanças de conteúdo entram como diferenças); o critério exato é o do XTools.
- Os grupos dos avaliadores são os atuais, não os do momento da avaliação.
- A busca "candidatou ao menos um verbete aprovado" usa a busca da wiki nas categorias de candidaturas aprovadas e pode não achar candidaturas antigas.
- O EADtools não reorganiza a lista de espera para evitar temas seguidos nem pede o ajuste do tempo na página principal: as duas coisas ficam como tarefas manuais.
- Nas listas de candidaturas reprovadas o formato da linha variou ao longo do tempo; o EADtools usa o das entradas feitas à mão mais recentes de cada página.
- Na `{{Predefinição:AD aleatório}}` e equivalentes, o `{{Rand|N}}` sorteia de 0 a N−1; como a comunidade mantém N igual ao maior número, a entrada mais nova só entra no sorteio depois da próxima. O EADtools segue essa convenção.

## Abertura de candidaturas (EAD)

Fonte: [WP:EAD/Instruções](https://pt.wikipedia.org/wiki/Wikipédia:Escolha_do_artigo_em_destaque/Instruções), seções "Como apresentar uma candidatura" e "Recandidatura de um artigo", conferidas em dezembro de 2026. Configuração em `eadtools.aberturas` ([`src/EADtools-processos.js`](../src/EADtools-processos.js)); código em [`src/EADtools-abrir.js`](../src/EADtools-abrir.js).

| Regra | Como o EADtools confere |
|---|---|
| Só autorrevisores apresentam candidaturas | Direito `autopatrol`. Sem ele, o diálogo mostra o erro e só grava no modo de simulação |
| O artigo cumpre todos os critérios (AD ou AB) | Confirmação "Li os critérios e o artigo cumpre todos eles", com links para WP:OQAD e WP:OQAB |
| Uma candidatura anterior é arquivada antes: "…/NOMEDOARTIGO" vai para "…/NOMEDOARTIGO/1" (ou o primeiro número livre) | Lê o título e `/1` a `/30`; a etapa de arquivamento move a página (com a discussão) e é essencial |
| Recandidatura só um mês depois do fim da anterior | Fim: a data do `{{Resultado EAD\|data=…}}` ou, sem ela, a última assinatura da página; mês de calendário (31/1 → 28/2) |
| Recandidatura depois de reprovação deve dizer como cada problema foi corrigido | Aviso no diálogo |
| Um artigo bom pode ser candidatado a destaque; um destacado, não | `{{Artigo bom}}`/`{{Artigo destacado}}` no artigo |

| Etapa | Página | O que muda |
|---|---|---|
| Arquivar (só na recandidatura) | `Wikipédia:Escolha do artigo em destaque/Título` | Movida para `…/Título/N`, com a discussão, deixando um redirecionamento |
| Candidatura (essencial) | `Wikipédia:Escolha do artigo em destaque/Título` | O modelo `Predefinição:EAD/Nova votação` como a caixa "Criar proposta" o pré-carrega (sem `<noinclude>`, com o conteúdo de `<includeonly>`): `{{EAD não concluída|{{subst:#time:Ymd|+40 days}}…}}`, o título do artigo no lugar de `{{subst:#titleparts:{{subst:PAGENAME}}|1|2}}`, "Indicação para: artigo destacado" ou "artigo bom", a categoria adicional com `sim` e os motivos com `~~~~` no lugar da linha da assinatura. A substituição na gravação preenche o prazo e a assinatura. Só cria sobre título livre, redirecionamento ou a página que a etapa anterior acabou de mover. Vigiada |
| Lista | `Wikipédia:Escolha do artigo em destaque/Lista` | `{{#invoke:ECD\|linha\|Título}}` no fim da tabela do tema (antes do `{{fim}}` depois da marca `<!-- Liste as candidaturas abaixo desta linha -->`) |
| Aviso | O artigo | `{{Candidato a destaque}}` ou `{{Candidato a bom}}` na primeira linha |
| Discussão (só na recandidatura, quando há ligações) | `Discussão:Título` | As ligações para o título exato da candidatura (como o `ação1ligação` da `{{História do artigo}}`) passam para `…/Título/N` |
| Páginas afluentes | — | Tarefa manual: conferir as outras páginas que ligavam à candidatura anterior |

Resumos: `Nova candidatura: [[Título]] a artigo destacado`, `Nova candidatura: [[Wikipédia:…/Título|Título]] (Tema)`, `Candidato a artigo destacado ([[Wikipédia:…/Título|candidatura]])`, `Arquivamento da candidatura anterior, antes da nova candidatura` e `Ligação para a candidatura anterior, arquivada em [[…/Título/1]]`, todos com o sufixo do EADtools.

**Diferenças em relação ao [AAC](https://pt.wikipedia.org/wiki/Usuário:Heylenny/AAC.js)** (Assistente de Abertura de Candidaturas, de Heylenny), que serviu de inspiração: o EADtools arquiva a candidatura anterior em vez de recusar, confere o prazo de um mês e o estatuto atual, lê os temas e as categorias adicionais das próprias páginas, mostra o diff de cada edição antes de gravar, usa a interface e os resumos do EADtools e grava com detecção de conflito.

## Avaliação e checklist

O botão **Avaliar…** grava uma linha no fim da seção de comentários, depois do último comentário e antes de "Conclusão do consenso" (ou do comentário `<!-- INSIRA {{Resultado…/2}} … -->`), como parágrafo próprio:

| Opção | Linha gravada | Resumo | Onde aparece |
|---|---|---|---|
| Apoiar para destaque | `{{Apoio}} comentário ~~~~` | `Avaliação: apoio` | EAD, ELD, EPD, ETD; não aparece quando a indicação é para bom |
| Apoiar para bom | `{{Apoio\|Apoio para bom}} comentário ~~~~` (`Apoio para boa` nas listas) | `Avaliação: apoio para bom` | EAD, ELD, ETD |
| Não apoiar | `{{Não apoio}} comentário ~~~~` | `Avaliação: não apoio` | EAD, ELD, EPD, ETD |
| Manter / Mudar para bom / Remover | `{{Manter}}`, `{{Mudar\|Mudar para bom}}`, `{{Remover}}` | `Avaliação: manter`… | Revalidação ("mudar" só para destacados) |
| Só comentar | `{{Comentário}} comentário ~~~~` | `Avaliação: comentário` | todos |

As predefinições ficam sem `subst:`, para o Módulo:ECD contar as avaliações na lista de candidaturas. Quem já avaliou pode riscar a avaliação anterior na mesma edição: `{{Apoio}} comentário` vira `{{subst:Apoio}} <s>comentário</s>`, como pedem as instruções; o resumo termina em "(a anterior foi riscada)".

A **checklist** segue a numeração de [WP:OQAD](https://pt.wikipedia.org/wiki/Wikipédia:O_que_é_um_artigo_em_destaque%3F) (critérios 1 a 9; o 9 só nas recandidaturas) e de [WP:OQAB](https://pt.wikipedia.org/wiki/Wikipédia:O_que_é_um_artigo_bom%3F) (1 a 8), conferidas em novembro de 2026. A correspondência de destaque para bom vem da [comparação de critérios](https://pt.wikipedia.org/wiki/Wikipédia:Comparação_de_critérios_entre_artigos_destacados_e_bons):

| OQAB | Garantido por (OQAD) |
|---|---|
| 1 Redação | 1.1, 1.1.2, 1.2, 1.3 |
| 2 Abrangência | 4.1 |
| 3 Credibilidade | 7.1 a 7.7 |
| 4 Imparcialidade | 1.1, 1.3 |
| 5 Estabilidade | 2.1 |
| 6.1 Introdução | 1.2, 8.1 |
| 6.2 Seções | 8.1 |
| 6.3 Sumário | 8.1, 8.2 |
| 6.4 Referências formatadas | 5.1, 7.2, 7.6, 7.7 |
| 7 Ilustração | 3, 3.4 |
| 8 Tamanho | 4.1, 4.1 (tamanho) |

Um item de OQAB vem como "cumpre" quando todos os itens de OQAD da linha estão cumpridos ou não se aplicam (e ao menos um cumprido). Um item de OQAD não cumprido não reprova o de OQAB: ele fica para avaliar, com o motivo ao lado.

