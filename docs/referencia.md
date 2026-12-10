# EADtools — referência técnica

Como o EADtools funciona por dentro: princípios, fluxo, etapas, configuração, mensagens e a API interna. Para gerar, testar e publicar, veja [desenvolvimento.md](desenvolvimento.md); para o que cada encerramento faz, [processos.md](processos.md).

## Princípios

- **Seguir as instruções da comunidade.** Cada etapa corresponde a um passo das páginas de instruções (ou à prática corrente, quando as instruções não dizem, como tirar a marca de candidatura da página numa reprovação). Os formatos de cada lista vêm das próprias páginas, e os testes de regressão comparam o resultado com encerramentos reais.
- **Quem decide é quem encerra.** O EADtools mostra prazos, avaliações e critérios, mas não escolhe o resultado nem bloqueia por eles, exceto o prazo mínimo (antes dele, só a interrupção). Pede a confirmação "Li a discussão inteira, determinei o consenso e cumpro os critérios".
- **Ver antes de gravar.** Todas as etapas aparecem com caixa de seleção; "Revisar alterações" mostra o diff de cada página.
- **Edição segura.** Cada gravação relê a página (`mw.Api#edit`, com detecção de conflito); páginas novas usam `createonly` e nunca sobrescrevem; a etapa da candidatura é essencial (se falhar, nada mais é feito) e recusa uma candidatura já encerrada.
- **Interface nativa.** Só o módulo `jquery.ui` do MediaWiki (jQuery UI 1.9.2), controles nativos do HTML e classes nativas, como no Ronda. Cores do Codex, também no modo escuro.
- **Texto da wiki é texto.** Tudo o que vem do wikitexto ou da API entra no diálogo como texto (`.text()`, `eadtools.ui.t()`).
- **Rastreável.** Todo resumo leva `(via [[Usuário:Hyperxzy/EADtools|EADtools]] #EADtools)` no fim; esse texto não pode ser alterado pelas preferências.

## Fluxo

1. **Detecção** (`eadtools.detectar`). Na leitura de uma subpágina de `Wikipédia:Escolha do artigo/da lista/do portal/do tópico em destaque/` ou `Wikipédia:Revalidação/` (exceto `Lista`, `Listagem…`, `Candidaturas…`, `Instruções`, `arquivo/…` e semelhantes), o EADtools lê o wikitexto. Se houver `{{EAD não concluída}}` (ou `{{EPD não concluída}}`), mostra a faixa (**Avaliar…**, **Checklist…** e **Encerrar…**) e os mesmos itens no menu de ações.
2. **Preparação** (`eadtools.preparar`). Lê a candidatura (`eadtools.candidatura.ler`), as páginas avaliadas e as discussões, a lista de candidaturas (para o tema) e, nos tópicos, as páginas com `{{CTD}}`/`{{CTB}}`.
3. **Diálogo.** Situação, quem encerra, avaliadores, resultados possíveis (`eadtools.passos.resultadosPossiveis`), campos do resultado e a lista de etapas (`eadtools.passos.planejar`), refeita a cada mudança.
4. **Prévia** (`eadtools.previa`, sobre `eadtools.simular`). Lê as páginas, aplica as etapas marcadas e pede o diff (`action=compare`, com `topst` para mostrar a assinatura).
5. **Execução** (`eadtools.executar`). Grava as etapas marcadas na ordem, com pausa entre elas, registro com o diff de cada edição e, no fim, as tarefas manuais.

## Etapas

`eadtools.passos.planejar( dados, escolha )` devolve uma lista de etapas. Cada etapa:

| Campo | Descrição |
|---|---|
| `id` | Identificador (`candidatura`, `pagina:<título>`, `discussao:<título>`, `lista`, `repertorio`, `aleatorio`, `novocd`, `listagem:<título>`, `em-destaque`, `arquivo`, `registro`, `wikidata:<título>`…) |
| `titulo` | Página editada |
| `tipo` | `editar` (página existente), `criar` (página nova; se existir, é pulada), `editarOuCriar`, `wikidata` ou `manual` |
| `rotulo` | Texto da etapa no diálogo |
| `marcada` | Vem marcada? (o diálogo deixa desmarcar) |
| `critica` | Se falhar, as seguintes não rodam (só a da candidatura) |
| `aplicar( texto, ctx, info )` | Função pura: devolve `{ texto, resumo, avisos }` ou `null` (sem alteração). Pode lançar um erro, que vira falha da etapa |
| `depois( resultado, ctx, info )` | Guarda o que outras etapas usam (ex.: `ctx.oldid[ título ]`) |
| `titulos` | Outras páginas que `aplicar` lê em `ctx.paginas` (ex.: a listagem do ano anterior) |
| `wikidata` | `{ item, titulo, emblema, rotulo }`; `aplicar( emblemasAtuais )` devolve os novos |
| `texto`, `ligacoes` | Etapas manuais (o texto pode ser uma função de `ctx`) |

`ctx`: `{ agora, assinatura: '~~~~', oldid: {}, paginas: {}, dados }`. As etapas deixam nele `numeroListagem` (para a Em destaque/listagem), `recentes` (para o resumo de apresentação) e `diferencaEspera` (para a tarefa da página principal).

`dados` (de `eadtools.preparar`): `{ proc, pagina, subpagina, cand, textoCandidatura, lista, tema, assuntos: [ { titulo, nome, existe, texto, revid, estatuto, item, imagem, discussao, listagemOriginal } ], membros, listagemAnterior }`.

`escolha` (do diálogo): `{ resultado, agora, conclusao, motivo, forma, secao, sub, dataEspera, resumo, imagem, imagemPortal, exSecao, exSub, bomSecao, bomSub, wikidata }`.

## Leitura da candidatura

`eadtools.candidatura.ler( texto, { nomes } )` devolve `{ aberta, fechada, prazo, prazoAproximado, inicio, indicacao ('destacado' | 'bom' | null), proponente, assuntos, votos, riscados, contagem: { apoio, bom, contra, manter, remover, mudar }, participantes: [ { usuario, comentarios, primeiro, ultimo, votos } ], ultimoComentario, temConclusao, topico }`.

- Assinaturas: a data `HHhMMmin de D de mês de AAAA (UTC)` com a última ligação de usuário ou discussão de usuário da mesma linha antes dela. Os nomes dos domínios vêm de `wgNamespaceIds` (com os nomes alternativos da pt.wiki).
- Comentários: de "Comentários e sugestões" até "Conclusão do consenso" (ou o fim). A assinatura de um voto é a primeira depois da marca.

## Configuração

Todos os valores são opcionais. As principais opções podem ser mudadas pelas **preferências** (link na faixa; salvas na conta, opção `userjs-eadtools`). Também podem ser definidas no `common.js`, antes do carregador; o `common.js` vale por cima das preferências:

```js
window.eadtoolsConfig = {
	dryRun: false,          // true = simulação: nenhuma escrita é enviada
	wikidata: true,         // marcar por padrão a etapa do emblema no Wikidata
	watchlist: 'nochange',  // 'preferences', 'watch', 'nochange' ou 'unwatch'
	pausa: 400,             // milissegundos entre as edições
	maxVersoes: 2000,       // versões lidas para conferir as contribuições (o resto é marcado como parcial)
	proponentesPage: 'Usuário:Hyperxzy/Scripts/EADtools-proponentes.json',  // lista pronta de proponentes de aprovadas
	messages: { 'faixa-encerrar': 'Fechar…' }  // trocar textos da interface
};
```

O sufixo do resumo e a etiqueta (`summarySuffix`, `tag`) são fixos.

## Mensagens de interface

Os textos da interface ficam em `src/EADtools-mensagens.js`, num objeto `chave: texto` com prefixos por parte (`core-`, `faixa-`, `dlg-`, `sit-`, `ver-`, `av-`, `campo-`, `passo-`, `aviso-`, `erro-`, `manual-`, `previa-`, `exec-`, `pref-`, `aval-` para a avaliação, `chk-` para a checklist). O código chama `eadtools.msg( 'chave', parâmetros… )`.

- `$1`, `$2`… são os parâmetros; `{{PLURAL:$1|singular|plural}}` escolhe a forma pelo número.
- Uma chave que não existe aparece como `⧼chave⧽`, com aviso no console; o `npm run verificar` acusa antes.
- O conteúdo gravado na wiki (resumos de edição, comentários de conclusão sugeridos) fica em `src/EADtools-processos.js` (`eadtools.resumos`, `eadtools.conclusoes`).

## Catálogo

`src/EADtools-processos.js`:

| Objeto | Conteúdo |
|---|---|
| `eadtools.processos` | Um por processo (`EAD`, `ELD`, `EPD`, `ETD`, `RAD`): prefixo, prazo, lista de candidaturas, predefinições de resultado, resultados permitidos, estatuto de cada resultado, códigos da História do artigo, registros de reprovadas e interrompidas |
| `eadtools.estatutos` | Um por estatuto (`AD`, `AB`, `LD`, `LB`, `PD`, `TD`, `TB`): predefinição, caixa da discussão, repertório, lista de ex-destacados, aleatório, bloco da NovoCD, listagem e formato, resumo de apresentação, emblema, rebaixamento |
| `eadtools.registros` | Formatos das listas de reprovadas e interrompidas e do arquivo da revalidação (título de ano, de mês, posição da linha, modelo da linha) |
| `eadtools.emblemasQualidade` | Emblemas que o EADtools troca no Wikidata |
| `eadtools.resumos`, `eadtools.conclusoes`, `eadtools.rotulosResultado` | Resumos de edição, comentários de conclusão sugeridos e rótulos |

Para mudar o formato de uma lista, altere o catálogo e acrescente um teste com o texto real da página.

## Utilitários

| Função | Uso |
|---|---|
| `eadtools.read( títulos )` | Lê várias páginas (texto, versão, `pageprops`), em lotes de 50 |
| `eadtools.getComNovaTentativa( params )` | GET com uma nova tentativa depois de 5 s se a wiki responder 429 |
| `eadtools.edit( título, transform )` | Edita com `mw.Api#edit`; `transform( texto )` → `{ text, summary }` ou `null` |
| `eadtools.create( título, texto, resumo )` | Cria com `createonly` |
| `eadtools.post( params )` | POST com token, sufixo do resumo, etiqueta, vigilância e `assert=user` |
| `eadtools.wikidataApi()` | `mw.ForeignApi` do Wikidata (simulada no modo de simulação) |
| `eadtools.datas` | `data`, `dataCurta`, `hora`, `dataHora`, `ler`, `lerDiaMes`, `assinaturas`, `somarDias`, `dias` |
| `eadtools.wt` | `titulo`, `mascara`, `predefinicoes`, `encontrar`, `parametros`, `remover`, `trocar`, `seguro`, `ligacao`, `destinos`, `resumoIntroducao`, `primeiraImagem` |
| `eadtools.texto` | `inserirAvaliacao`, `riscarAvaliacao`, `fecharCandidatura`, `registrarNaDiscussao`, `removerDaLista`, `secoes`, `inserirNoRepertorio`, `removerDoRepertorio`, `registrar`, `registrarRevalidacao`, `indiceRevalidacao`, `novaPaginaAnual`, `tabela`, `inserirLinhaTabela`, `atualizarColuna`, `adicionarAleatorio`, `removerAleatorio`, `adicionarPortalAleatorio`, `adicionarNovoCD`, `adicionarEmDestaque`, `paginaArquivo`, `paginaTopico` |
| `eadtools.passos` | `planejar`, `resultadosPossiveis`, `situacaoEspera` |
| `eadtools.ui` | `dialog`, `row`, `text`, `textarea`, `select`, `checkbox`, `message`, `link`, `mark`, `t` |

O EADtools expõe `window.eadtools` e dispara o hook `eadtools.ready` com ele.

## Avaliação

`src/EADtools-avaliar.js` acrescenta à faixa (por `eadtools.botoesFaixa`, que também põe os itens no menu de ações) o **Avaliar…** e, nas candidaturas de artigos, o **Checklist…**.

| Função | Uso |
|---|---|
| `eadtools.avaliacao.opcoes( proc, cand, assuntos )` | Opções do diálogo: as de `eadtools.avaliacoes.porProcesso`, sem o apoio a destaque quando a indicação é para bom e sem "mudar" quando nenhuma página pode ser rebaixada |
| `eadtools.avaliacao.linha( opcao, proc, comentario )` | Linha gravada: `{{Apoio}} comentário ~~~~` (tira uma assinatura que a pessoa tenha posto no fim) |
| `eadtools.avaliacao.anterior( cand, usuario )` | A última avaliação válida da pessoa, ou `null` |
| `eadtools.avaliacao.aplicar( texto, { opcao, comentario, proc, usuario, riscar, nomes } )` | Relê a candidatura, risca a anterior (se pedido) e insere a nova; devolve `{ texto, riscou }`. Lança erro se a candidatura já foi encerrada |
| `eadtools.texto.inserirAvaliacao( texto, linha )` | Insere a linha depois do último comentário, antes de "Conclusão do consenso" (ou do comentário `INSIRA {{Resultado…/2}}`, ou no fim), com uma linha vazia antes e depois |
| `eadtools.texto.riscarAvaliacao( texto, voto )` | `{{Apoio}}` → `{{subst:Apoio}}` e o resto da linha entre `<s>` e `</s>`; nada muda se já estiver riscada |
| `eadtools.abrirAvaliacao( det, { opcao, comentario } )` | Abre o diálogo (com a opção e o comentário já preenchidos, quando vêm da checklist) |

O catálogo fica em `eadtools.avaliacoes` (`src/EADtools-processos.js`): o código e o resumo de cada opção, as opções por processo, as regras de quem avalia (`EAD`: `extendedconfirmed` e um terço do conteúdo; `ELD`: 300 edições e 90 dias) e os resumos (`Avaliação: apoio`, `Avaliação: não apoio (a anterior foi riscada)`).

## Abertura

`src/EADtools-abrir.js` põe **Candidatar…** no menu de ações dos artigos (domínio principal, leitura da versão atual, sem redirecionamento) para quem tem `autopatrol` (ou no modo de simulação). O catálogo fica em `eadtools.aberturas.EAD` (`src/EADtools-processos.js`): modelo, texto de cada indicação, avisos, estatutos que ainda permitem indicação, linha e marca da lista, meses para recandidatar e quantos `/N` procurar.

| Função (`eadtools.abertura`) | Uso |
|---|---|
| `temas( lista )`, `secoes( lista )`, `listados( lista )`, `temaListado( lista, título )` | Temas (seções `==` com a marca da tabela), seções com posição, títulos já listados e o tema em que um título está |
| `inserirNaLista( lista, tema, título )` | A linha no fim da tabela do tema; erro se o título já estiver listado ou o tema não existir |
| `categoriasExtras( modelo )`, `modeloLimpo( modelo )`, `paginaCandidatura( modelo, { titulo, indicacao, justificativa, categoria } )` | O texto da página da candidatura a partir do modelo oficial (erro se o modelo mudar) |
| `temAviso( texto )`, `inserirAviso( texto, indicacao )`, `estatuto( texto )`, `indicacoesPermitidas( estatuto )` | Aviso e estatuto do artigo |
| `anterior( texto )`, `liberadaEm( fim )`, `numeroArquivo( pagina, pags )`, `atualizarLigacoes( texto, pagina, destino )` | Candidaturas anteriores: resultado e fim, data em que se pode recandidatar, número para arquivar e ligações na discussão |
| `titulosParaLer( título )`, `dados( título, pags )`, `verificar( dados, { agora, podePropor } )`, `planejar( dados, { indicacao, tema, justificativa, categoria } )` | Leitura de uma vez, dados, verificações (`{ id, estado, texto, bloqueia }`) e etapas |

As etapas usam o mesmo formato e a mesma prévia e execução do encerramento. A abertura acrescentou o tipo `mover` (`{ titulo, destino, resumo }`, gravado por `eadtools.executarMover` com `movetalk`); na prévia, o título movido é tratado como página nova, e `ctx.movidas` diz às etapas seguintes o que foi movido. `eadtools.create( título, texto, resumo, watchlist )` aceita a vigilância, e o `aplicar` de uma etapa pode devolver `watchlist`.

`eadtools.abrirCandidatura( título )` abre o diálogo.

## Checklist

`src/EADtools-criterios.js` guarda os critérios e a lógica pura; `src/EADtools-avaliar.js`, o diálogo.

- `eadtools.criterios.OQAD` e `.OQAB`: `{ id, sigla, titulo, pagina, criterios: [ { id, titulo, ancora, texto, ajuda, recandidatura, itens: [ { id, rotulo, texto, tipo } ] } ] }`. Tipos: `criterio` (exigido), `condicional` (aceita "não se aplica") e `recomendacao` (não reprova).
- `eadtools.criterios.conversao`: item de OQAB → itens de OQAD que o garantem.
- `eadtools.checklist.itens( lista, { recandidatura } )`, `.resultado( lista, respostas )` → `{ completa, aprovado, faltam, naoCumpridos, recomendacoes, cumpridos }` (respostas `sim`, `nao`, `na`; `na` num item exigido conta como sem resposta).
- `eadtools.checklist.converter( respostasAD, respostasAB )` → `{ respostas, origem, pendentes }`: um item de AB vem como "cumpre" quando todos os itens de AD correspondentes estão cumpridos ou não se aplicam (e ao menos um cumprido). As respostas já dadas em AB ficam. A conversão só vai de AD para AB: AD é mais exigente.
- `eadtools.checklist.comentario( lista, resultado, notas )`: texto para o comentário da avaliação.
- `eadtools.checklist.estatisticas( texto )` e `.indicios( lista, texto, { vermelhasIntro, reversoes } )`: indícios automáticos por item (tamanho, imagens, infocaixa, curiosidades, referências, ligações vermelhas na introdução, reversões).

O progresso fica em `mw.storage`, na chave `eadtools-checklist-<candidatura>` (30 dias): `{ OQAD: { respostas, notas }, OQAB: { respostas, notas }, recandidatura }`. As respostas convertidas não são gravadas: acompanham a OQAD.
