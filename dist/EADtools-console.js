/**
 * EADtools — pacote para o console (gerado por gerar-pacote-console.js).
 * Abra uma candidatura (ex.: Wikipédia:Escolha do artigo em destaque/…) ou um artigo
 * (para o "Candidatar…" do menu de ações), cole este
 * arquivo inteiro no console e pressione Enter.
 * Simulação ligada: nada é gravado. Para gravar de verdade, troque para dryRun: false.
 */
window.eadtoolsConfig = Object.assign( { dryRun: true }, window.eadtoolsConfig || {} );

mw.loader.using( ["jquery.ui","mediawiki.api","mediawiki.ForeignApi","mediawiki.util","mediawiki.user","mediawiki.storage","mediawiki.notification"] ).then( function () {
// Permite colar de novo sem duplicar a faixa
$( '#eadtools-faixa, #ca-eadtools, #ca-eadtools-candidatar, #eadtools-console-css' ).remove();
delete window.eadtools;
$( '<style id="eadtools-console-css"></style>' ).text( "/**\n * EADtools — estilo\n *\n * Faixa no topo da candidatura e layout mínimo dos diálogos. As cores usam as\n * variáveis do Codex (modo claro e escuro nativos), com o valor claro como\n * alternativa para skins sem elas.\n */\n\n/* ---------------- Faixa ---------------- */\n.eadtools-faixa {\n\tdisplay: flex;\n\tflex-wrap: wrap;\n\talign-items: center;\n\tgap: 6px 10px;\n\tmargin: 0 0 1em;\n\tpadding: 6px 10px;\n\tborder: 1px solid var( --border-color-base, #a2a9b1 );\n\tborder-left: 4px solid var( --border-color-progressive, #36c );\n\tborder-radius: 2px;\n\tbackground: var( --background-color-neutral-subtle, #f8f9fa );\n\tcolor: var( --color-base, #202122 );\n\tfont-size: 0.9em;\n\tline-height: 1.5;\n}\n\n.eadtools-marca {\n\tfont-weight: bold;\n\tcolor: var( --color-progressive, #36c );\n}\n\n.eadtools-faixa-texto {\n\tflex: 1 1 20em;\n}\n\n.eadtools-faixa .ui-button {\n\tfont-size: 0.95em;\n}\n\n.eadtools-faixa-prefs {\n\tfont-size: 0.9em;\n}\n\n.eadtools-simulacao {\n\tpadding: 0 6px;\n\tfont-size: 0.85em;\n}\n\n/* ---------------- Diálogos ---------------- */\n.eadtools-form {\n\tfont-size: 0.92em;\n\tline-height: 1.45;\n}\n\n.eadtools-form h3 {\n\tmargin: 1em 0 0.4em;\n\tpadding: 0;\n\tfont-size: 1.05em;\n\tfont-weight: bold;\n\tborder: 0;\n}\n\n.eadtools-form h3:first-child {\n\tmargin-top: 0;\n}\n\n.eadtools-row {\n\tmargin: 0.5em 0;\n}\n\n.eadtools-row > label {\n\tdisplay: block;\n\tfont-weight: bold;\n\tmargin-bottom: 2px;\n}\n\n.eadtools-input {\n\tbox-sizing: border-box;\n\twidth: 100%;\n\tpadding: 3px 5px;\n\tfont-family: inherit;\n\tfont-size: inherit;\n\tcolor: var( --color-base, #202122 );\n\tbackground: var( --background-color-base, #fff );\n}\n\ntextarea.eadtools-input {\n\tfont-family: monospace, monospace;\n\tfont-size: 0.95em;\n}\n\n.eadtools-help {\n\tcolor: var( --color-subtle, #54595d );\n\tfont-size: 0.9em;\n\tmargin: 2px 0 0;\n}\n\n.eadtools-check {\n\tmargin: 3px 0;\n}\n\n.eadtools-check input {\n\tmargin-right: 5px;\n\tvertical-align: middle;\n}\n\n.eadtools-msg {\n\tmargin: 0.5em 0;\n\tpadding: 0.4em 0.6em 0.4em 2em;\n\tposition: relative;\n}\n\n.eadtools-msg .ui-icon {\n\tposition: absolute;\n\tleft: 0.5em;\n\ttop: 0.5em;\n}\n\n.eadtools-situacao,\n.eadtools-avaliadores {\n\twidth: 100%;\n\tmargin: 0;\n\tfont-size: 0.95em;\n}\n\n.eadtools-situacao.wikitable th {\n\twidth: 13em;\n\ttext-align: left;\n}\n\n.eadtools-avaliadores-caixa {\n\tmax-height: 14em;\n\toverflow: auto;\n}\n\n.eadtools-verificacoes,\n.eadtools-lista-etapas,\n.eadtools-log {\n\tmargin: 0.3em 0 0.3em 0.2em;\n\tpadding: 0;\n\tlist-style: none;\n}\n\n.eadtools-verificacoes li,\n.eadtools-lista-etapas li,\n.eadtools-log li {\n\tmargin: 2px 0;\n}\n\n.eadtools-lista-etapas li input {\n\tmargin-right: 5px;\n\tvertical-align: middle;\n}\n\n.eadtools-manual {\n\tcolor: var( --color-subtle, #54595d );\n}\n\n.eadtools-etiqueta {\n\tdisplay: inline-block;\n\tpadding: 0 5px;\n\tborder-radius: 2px;\n\tfont-size: 0.85em;\n\tbackground: var( --background-color-warning-subtle, #fef6e7 );\n\tcolor: var( --color-base, #202122 );\n\tborder: 1px solid var( --border-color-warning, #fc3 );\n}\n\n.eadtools-mark {\n\tdisplay: inline-block;\n\twidth: 1.2em;\n\ttext-align: center;\n\tfont-weight: bold;\n}\n\n.eadtools-mark-ok {\n\tcolor: var( --color-success, #14866d );\n}\n\n.eadtools-mark-erro {\n\tcolor: var( --color-error, #d33 );\n}\n\n.eadtools-mark-aviso {\n\tcolor: var( --color-warning, #a66200 );\n}\n\n.eadtools-mark-talvez {\n\tcolor: var( --color-subtle, #54595d );\n}\n\n.eadtools-resultados .eadtools-check {\n\tdisplay: inline-block;\n\tmargin-right: 1.2em;\n}\n\n.eadtools-campos {\n\tmargin-top: 0.5em;\n}\n\n.eadtools-progresso {\n\theight: 1em;\n\tmargin: 0.5em 0;\n}\n\n/* ---------------- Avaliação e checklist ---------------- */\n.eadtools-criterio {\n\tmargin: 0.8em 0;\n\tpadding: 0.3em 0.7em 0.6em;\n\tborder: 1px solid var( --border-color-subtle, #c8ccd1 );\n\tborder-radius: 2px;\n}\n\n.eadtools-criterio legend {\n\tpadding: 0 4px;\n\tfont-weight: bold;\n}\n\n.eadtools-item-checklist {\n\tmargin: 0.5em 0;\n\tpadding-top: 0.4em;\n\tborder-top: 1px dotted var( --border-color-subtle, #c8ccd1 );\n}\n\n.eadtools-item-checklist:first-of-type {\n\tborder-top: 0;\n}\n\n.eadtools-item-texto .eadtools-etiqueta {\n\tmargin-left: 0.5em;\n}\n\n.eadtools-respostas .eadtools-check {\n\tdisplay: inline-block;\n\tmargin-right: 1.2em;\n}\n\n.eadtools-indicio {\n\tfont-size: 0.88em;\n\tcolor: var( --color-subtle, #54595d );\n}\n\n.eadtools-criterio textarea.eadtools-input {\n\tmargin-top: 0.3em;\n\tfont-family: inherit;\n}\n\n.eadtools-contador {\n\tposition: sticky;\n\ttop: 0;\n\tz-index: 1;\n\tpadding: 2px 0;\n\tbackground: var( --background-color-base, #fff );\n}\n\n.eadtools-acoes-checklist {\n\tdisplay: flex;\n\tflex-wrap: wrap;\n\tgap: 6px;\n\tmargin-top: 0.5em;\n}\n\n/* ---------------- Prévia ---------------- */\n.eadtools-previa-pagina {\n\tmargin-bottom: 1.2em;\n\tpadding-bottom: 0.6em;\n\tborder-bottom: 1px solid var( --border-color-subtle, #c8ccd1 );\n}\n\n.eadtools-previa-pagina h4 {\n\tmargin: 0 0 0.3em;\n\tfont-size: 1em;\n}\n\n.eadtools-diff {\n\twidth: 100%;\n\tfont-size: 0.85em;\n}\n\n.eadtools-pre {\n\tmax-height: 20em;\n\toverflow: auto;\n\twhite-space: pre-wrap;\n\tfont-size: 0.85em;\n}\n\n/* ---------------- Telas estreitas ---------------- */\n.eadtools-dialog-narrow .eadtools-situacao th {\n\twidth: auto;\n}\n\n@media screen and ( max-width: 600px ) {\n\t.eadtools-faixa {\n\t\tfont-size: 0.85em;\n\t}\n\n\t.eadtools-resultados .eadtools-check,\n\t.eadtools-respostas .eadtools-check {\n\t\tdisplay: block;\n\t}\n}\n\n/* ---------------- Modo escuro (o tema do jQuery UI só tem cores claras) ---------------- */\n@media screen {\n\thtml.skin-theme-clientpref-night .eadtools-dialog.ui-dialog,\n\thtml.skin-theme-clientpref-night .eadtools-dialog .ui-dialog-content,\n\thtml.skin-theme-clientpref-night .eadtools-dialog .ui-dialog-buttonpane {\n\t\tbackground: var( --background-color-base, #101418 );\n\t\tcolor: var( --color-base, #eaecf0 );\n\t\tborder-color: var( --border-color-base, #72777d );\n\t}\n\n\thtml.skin-theme-clientpref-night .eadtools-dialog .ui-dialog-titlebar {\n\t\tbackground: var( --background-color-neutral, #27292d );\n\t\tcolor: var( --color-emphasized, #f8f9fa );\n\t\tborder-color: var( --border-color-base, #72777d );\n\t}\n}\n\n@media screen and ( prefers-color-scheme: dark ) {\n\thtml.skin-theme-clientpref-os .eadtools-dialog.ui-dialog,\n\thtml.skin-theme-clientpref-os .eadtools-dialog .ui-dialog-content,\n\thtml.skin-theme-clientpref-os .eadtools-dialog .ui-dialog-buttonpane {\n\t\tbackground: var( --background-color-base, #101418 );\n\t\tcolor: var( --color-base, #eaecf0 );\n\t\tborder-color: var( --border-color-base, #72777d );\n\t}\n\n\thtml.skin-theme-clientpref-os .eadtools-dialog .ui-dialog-titlebar {\n\t\tbackground: var( --background-color-neutral, #27292d );\n\t\tcolor: var( --color-emphasized, #f8f9fa );\n\t\tborder-color: var( --border-color-base, #72777d );\n\t}\n}\n" ).appendTo( 'head' );

/* ===== EADtools-mensagens.js ===== */
/**
 * EADtools — mensagens de interface
 *
 * Todo texto que a interface mostra fica aqui, por chave, e é usado com
 * eadtools.msg( 'chave', parâmetros… ). $1, $2… são os parâmetros;
 * {{PLURAL:$1|singular|plural}} escolhe a forma pelo número.
 * Prefixos: core- (núcleo), faixa-, menu-, dlg-, sit-, ver-, av-, campo-,
 * etapa-, previa-, exec-, pref- (interface), passo-, aviso-, erro-, manual-
 * (etapas), voto-, wikidata-, aval- (avaliação), chk- (checklist) e abr-
 * (abertura de candidaturas).
 *
 * Não ficam aqui o conteúdo gravado na wiki (resumos de edição, predefinições,
 * comentário de conclusão sugerido): esses estão em EADtools-processos.js.
 *
 * Para mudar um texto só para você:
 *   window.eadtoolsConfig = { messages: { 'faixa-encerrar': 'Fechar…' } };
 */
window.eadtoolsMessages = {
	/* ---------------- Núcleo ---------------- */
	'core-nome': 'EADtools',
	'core-fechar': 'Fechar',
	'core-simulacao': 'Simulação',
	'core-erro-desconhecido': 'erro desconhecido',
	'core-erro-http': 'a wiki não respondeu (HTTP $1); tente de novo',
	'core-erro-429': 'a wiki recusou por excesso de pedidos (HTTP 429); espere um minuto e tente de novo',

	/* ---------------- Faixa e menu ---------------- */
	'faixa-prazo-passou': 'prazo mínimo terminou em $1 ($2)',
	'faixa-prazo-falta': 'prazo mínimo termina em $1 (faltam $2)',
	'faixa-dias': '{{PLURAL:$1|1 dia|$1 dias}}',
	'faixa-hoje': 'hoje',
	'faixa-ultimo-comentario': 'último comentário há $1',
	'faixa-contagem': '$1 apoio(s), $2 apoio(s) para bom, $3 não apoio(s)',
	'faixa-contagem-rad': '$1 manter, $2 remover, $3 mudar',
	'faixa-encerrar': 'Encerrar…',
	'faixa-preferencias': 'preferências',
	'menu-encerrar': 'Encerrar candidatura',
	'menu-encerrar-dica': 'Encerrar esta candidatura com o EADtools',

	/* ---------------- Diálogo ---------------- */
	'dlg-titulo': 'Encerrar $1',
	'dlg-carregando': 'Carregando…',
	'dlg-simulacao': 'Modo de simulação: nada será gravado. Cada edição aparece no console do navegador.',
	'dlg-sem-direito': 'Encerrar exige o estatuto de autorrevisor. Você pode ver as etapas e a prévia, mas não gravar (a não ser no modo de simulação).',
	'dlg-situacao': 'Situação',
	'dlg-quem-encerra': 'Quem encerra',
	'dlg-avaliadores': 'Avaliadores',
	'dlg-avaliadores-ajuda': 'Grupos atuais e parcela do conteúdo acrescentado até um mês antes do início (pelas diferenças de tamanho das versões; é uma estimativa). Avaliações riscadas não contam; de cada pessoa, conta a última.',
	'dlg-resultado': 'Resultado',
	'dlg-antes-do-prazo': 'O prazo mínimo ainda não terminou: só é possível interromper a candidatura.',
	'dlg-etapas': 'Etapas',
	'dlg-escolha-resultado': 'Escolha o resultado para ver as etapas.',
	'dlg-confirmo': 'Li a discussão inteira, determinei o consenso e cumpro os critérios para encerrar',
	'dlg-ajuda': 'Confira as etapas e use "Revisar alterações" para ver cada edição antes de gravar.',
	'dlg-instrucoes': 'instruções do processo',
	'dlg-documentacao': 'documentação',
	'dlg-relatar': 'relatar um problema',
	'dlg-previa': 'Revisar alterações',
	'dlg-encerrar': 'Encerrar',
	'dlg-cancelar': 'Cancelar',

	/* ---------------- Situação ---------------- */
	'sit-processo': 'Processo',
	'sit-pagina': 'Página avaliada',
	'sit-paginas': '$1 páginas',
	'sit-indicacao': 'Indicação',
	'sit-indicacao-destacado': 'destaque',
	'sit-indicacao-bom': 'bom',
	'sit-indicacao-indefinida': 'não escolhida na proposta',
	'sit-proponente': 'Proponente',
	'sit-prazo': 'Prazo mínimo ($1 dias)',
	'sit-prazo-passou': 'terminou há $1',
	'sit-prazo-falta': 'faltam $1',
	'sit-prazo-desconhecido': 'não encontrado na página',
	'sit-aproximado': '(data da marca da candidatura, sem a hora)',
	'sit-ultimo': 'Último comentário',
	'sit-ultimo-ok': '(sem comentários novos há $1 dias ou mais)',
	'sit-ultimo-recente': '(o debate pode estar ativo: o encerramento inconclusivo pede $1 dias sem comentários)',
	'sit-avaliacoes': 'Avaliações',
	'sit-riscados': '($1 riscada(s))',
	'sit-minimo': 'Participação mínima',
	'sit-minimo-texto': 'ao menos $1 avaliações favoráveis para aprovar',
	'sit-quorum': 'Quórum',
	'sit-quorum-texto': '$1 participante(s) sem contar o proponente (mínimo: $2)',

	/* ---------------- Quem encerra ---------------- */
	'ver-autorrevisor': 'tem o estatuto de autorrevisor',
	'ver-nao-proponente': 'não é o proponente',
	'ver-nao-participou': 'não participou da avaliação',
	'ver-aprovada-buscando': 'candidatou ao menos um verbete aprovado (buscando…)',
	'ver-aprovada-sim': 'candidatou ao menos um verbete aprovado:',
	'ver-aprovada-nao': 'candidatou ao menos um verbete aprovado: não encontrei pela busca (confira)',
	'ver-aprovada-erro': 'candidatou ao menos um verbete aprovado: a busca falhou (confira)',
	'ver-aprovada-da-lista': '(lista de proponentes de $1)',
	'ver-aprovada-nao-lista': 'candidatou ao menos um verbete aprovado: não está na lista de proponentes (de $1) nem na busca (confira)',
	'ver-aprovada-nao-lista-erro': 'candidatou ao menos um verbete aprovado: não está na lista de proponentes (de $1), e a busca falhou (confira)',
	'ver-contribuicoes-buscando': 'não tem contribuições significativas na página (buscando…)',
	'ver-contribuicoes-nenhuma': 'não tem contribuições na página',
	'ver-contribuicoes-algumas': 'tem $1 edição(ões) na página, com cerca de $2% do conteúdo (avalie se são significativas)',
	'ver-contribuicoes-nao-aplica': 'contribuições na página: confira manualmente',
	'ver-contribuicoes-contadas': 'tem $1 edição(ões) na página (avalie se são significativas)',
	'ver-parcial': '(histórico lido em parte)',
	'ver-sem-sessao': 'sem sessão iniciada: não há o que conferir',

	/* ---------------- Avaliadores ---------------- */
	'av-usuario': 'Usuário',
	'av-avaliacao': 'Avaliação',
	'av-estendido': 'Autoconfirmado estendido',
	'av-conteudo': 'Conteúdo acrescentado',
	'av-proponente': '(proponente)',
	'av-sem-avaliacao': 'comentário',
	'av-ninguem': 'Ninguém comentou.',
	'av-sim': 'sim',
	'av-nao': 'não',
	'av-parcela': 'cerca de $1% ($2 edição(ões))',
	'av-nenhuma': 'nenhuma edição',
	'voto-apoio': 'apoio',
	'voto-bom': 'apoio para bom',
	'voto-contra': 'não apoio',
	'voto-manter': 'manter',
	'voto-remover': 'remover',
	'voto-mudar': 'mudar',

	/* ---------------- Campos ---------------- */
	'campo-conclusao': 'Conclusão do consenso',
	'campo-conclusao-opcional': 'Comentário (opcional)',
	'campo-conclusao-ajuda': 'Vai para a seção "Conclusão do consenso", com a sua assinatura.',
	'campo-motivo': 'Motivo da interrupção',
	'campo-motivo-exemplo': 'Ex.: a pedido do proponente',
	'campo-motivo-ajuda': 'Vai para {{Candidatura interrompida}} e para a lista de candidaturas interrompidas.',
	'campo-forma': 'Como o título aparece nas listas',
	'campo-forma-ajuda': 'Usado no repertório e na NovoCD. Ex.: [[Título]], "[[Canção]]" ou [[Filme|\'\'Filme\'\']].',
	'campo-secao': 'Seção em $1',
	'campo-sub': 'Subtítulo',
	'campo-sub-inicio': '(no início da seção)',
	'campo-secao-nenhuma': '(não incluir; fica como tarefa manual)',
	'campo-carregando': 'carregando…',
	'campo-data-espera': 'Semana na página principal',
	'campo-data-espera-ajuda': 'A próxima data livre da lista de espera, uma semana depois da última. Pode ser trocada para coincidir com uma data significativa.',
	'campo-resumo': 'Resumo para a página de arquivo',
	'campo-resumo-ajuda': 'Tirado da introdução, sem referências e predefinições. Revise antes de gravar.',
	'campo-imagem': 'Imagem do arquivo',
	'campo-imagem-ajuda': 'Nome do ficheiro, sem "Ficheiro:". Vazio: o arquivo fica com o espaço da imagem para preencher.',
	'campo-imagem-portal': 'Imagem no portal destacado aleatório',
	'campo-imagem-portal-ajuda': 'Nome do ficheiro, sem "Ficheiro:". Vazio: a inclusão fica como tarefa manual.',
	'campo-wikidata': 'Atualizar o emblema no Wikidata',

	/* ---------------- Etapas ---------------- */
	'etapa-manual': 'manual',
	'passo-candidatura': 'Encerrar a página da candidatura (resultado no topo, conclusão e fecho)',
	'passo-lista': 'Retirar a candidatura da lista de candidaturas abertas',
	'passo-pagina-estatuto': 'Na página avaliada: tirar a marca de candidatura e acrescentar $1',
	'passo-pagina-marca': 'Na página avaliada: tirar a marca de candidatura',
	'passo-pagina-marca-de': 'Em $1: tirar a marca de revalidação',
	'passo-pagina-rebaixar': 'Em $1: trocar a predefinição de estatuto pela de bom e tirar a marca de revalidação',
	'passo-pagina-remover': 'Em $1: tirar a predefinição de estatuto e a marca de revalidação',
	'passo-discussao-promocao': 'Na discussão: registrar a promoção (caixa de estatuto ou História do artigo)',
	'passo-discussao-reprovacao': 'Na discussão: registrar a candidatura na História do artigo',
	'passo-discussao-revalidacao': 'Na discussão: registrar a revalidação na História do artigo',
	'passo-discussao-caixa': 'Na discussão: acrescentar {{$1}}',
	'passo-discussao-marca': 'Na discussão: tirar a marca de candidatura',
	'passo-repertorio': 'Incluir em $1',
	'passo-repertorio-remover': 'Retirar de $1',
	'passo-aleatorio': 'Incluir em $1',
	'passo-aleatorio-remover': 'Retirar de $1',
	'passo-novocd': 'Incluir na Predefinição:NovoCD (o mais recente primeiro)',
	'passo-listagem': 'Incluir na listagem $1',
	'passo-listagem-anterior': 'Na listagem de artigos bons: marcar "Elevado ou rebaixado de destaque"',
	'passo-listagem-revalidacao': 'Na listagem $1: marcar a coluna "Revalidação"',
	'passo-em-destaque': 'Incluir na Predefinição:Em destaque/listagem, com o número da listagem',
	'passo-arquivo': 'Criar o resumo de apresentação $1',
	'passo-wikidata': 'No Wikidata: emblema "$1"',
	'passo-wikidata-remover': 'No Wikidata: retirar o emblema "$1"',
	'passo-reprovadas': 'Incluir em $1',
	'passo-interrompidas': 'Incluir em $1',
	'passo-arquivo-revalidacao': 'Incluir no arquivo $1',
	'passo-arquivo-indice': 'Ligar o arquivo do ano em $1',
	'passo-topico': 'Criar a página do tópico $1 a partir da caixa da proposta',
	'passo-membro': 'Em $1: tirar a marca de tópico candidato',

	/* ---------------- Avisos das etapas ---------------- */
	'aviso-nao-esta-na-lista': 'A candidatura não foi encontrada na lista de candidaturas abertas.',
	'aviso-ja-no-repertorio': 'A página já está no repertório.',
	'aviso-secao-nao-encontrada': 'A seção "$1" não foi encontrada no repertório.',
	'aviso-nao-esta-no-repertorio': 'A página não foi encontrada no repertório.',
	'aviso-ja-no-aleatorio': 'A página já está na predefinição de aleatórios.',
	'aviso-nao-esta-no-aleatorio': 'A página não foi encontrada na predefinição de aleatórios.',
	'aviso-rand': 'O {{Rand|$1}} não corresponde ao maior número ($2); foi corrigido para o número novo.',
	'aviso-chave-duplicada': 'O número $1 aparece mais de uma vez na predefinição de aleatórios: confira.',
	'aviso-ja-na-novocd': 'A página já está na NovoCD.',
	'aviso-ja-na-listagem': 'A página já está na listagem.',
	'aviso-ja-em-destaque': 'A página já está na Predefinição:Em destaque/listagem.',
	'aviso-numero-em-destaque': 'O último número em Em destaque/listagem é $1, e o novo é $2: confira a sequência.',
	'aviso-pagina-nova': 'A página $1 ainda não existe e será criada a partir da do ano anterior.',
	'aviso-pagina-existe': 'A página já existe; não é sobrescrita.',
	'aviso-ja-registrada': 'A candidatura já está registrada nessa página.',
	'aviso-linha-nao-encontrada': 'A linha de $1 não foi encontrada na listagem.',

	/* ---------------- Erros ---------------- */
	'erro-ja-encerrada': 'Esta candidatura já está encerrada.',
	'erro-pagina-inexistente': 'A página $1 não existe.',
	'erro-destino-existe': 'A página $1 já existe; nada foi movido.',
	'erro-listagem-sem-base': 'Não há listagem anterior para criar $1.',
	'erro-tabela': 'A tabela de $1 não foi encontrada.',
	'erro-sem-numero': 'O número da listagem não foi calculado (a etapa da listagem não rodou).',
	'erro-sem-caixa-topico': 'A proposta não tem a caixa {{Tópico em destaque}}.',
	'erro-sem-item': '$1 não tem item no Wikidata.',
	'erro-sitelink': 'O item $1 não liga à página $2 na ptwiki.',

	/* ---------------- Tarefas manuais ---------------- */
	'manual-repertorio': 'Incluir em $1, na seção temática adequada: $2',
	'manual-coluna': 'Na listagem em que $2 foi promovida, preencher a coluna "$1" com: $3',
	'manual-portal-aleatorio': 'Incluir o portal em $1, com a imagem, e atualizar o "max".',
	'manual-portal-aleatorio-remover': 'Retirar $2 de $1 e atualizar o "max".',
	'manual-pagina-principal-rotulo': 'Conferir o tempo de permanência na página principal',
	'manual-pagina-principal': 'Diferença entre o novo destacado e o atual da página principal: $1. Se for menor que $2, peça a um administrador o aumento para 7 dias; se for maior que $3 (com 7 dias), a redução para 5 dias.',
	'manual-tema-repetido': 'Conferir se a lista de espera não ficou com dois artigos seguidos do mesmo tema.',
	'manual-arquivo': 'Completar o resumo e a imagem do arquivo $1.',
	'manual-topico-membros': 'Nas discussões das páginas do tópico "$1", acrescentar TDnome/TBnome (e tipoTD = 2 na página principal) à {{História do artigo}}.',
	'manual-sem-estatuto': 'Não encontrei a predefinição de estatuto em $1: faça as etapas desta página à mão.',
	'manual-sem-rebaixa': '$1 é $2 e não pode ser rebaixada a bom.',
	'manual-ex-varias': 'São $1 páginas: inclua cada uma na lista de ex-destacados (e na de bons, se rebaixadas), na seção temática adequada.',
	'manual-wikidata': 'No Wikidata, em $1, trocar o emblema da ptwiki para: $2.',
	'wikidata-nenhum': 'nenhum',

	/* ---------------- Avaliação ---------------- */
	'aval-botao': 'Avaliar…',
	'aval-menu': 'Avaliar a candidatura',
	'aval-menu-dica': 'Dar a sua avaliação com o EADtools',
	'aval-titulo': 'Avaliar $1',
	'aval-indicacao': 'Indicação: $1',
	'aval-quem': 'Quem avalia',
	'aval-sua': 'Sua avaliação',
	'aval-opcao-apoio': 'Apoiar para destaque',
	'aval-opcao-bom': 'Apoiar para bom',
	'aval-opcao-boa': 'Apoiar para boa',
	'aval-opcao-contra': 'Não apoiar',
	'aval-opcao-manter': 'Manter',
	'aval-opcao-mudar': 'Mudar para bom',
	'aval-opcao-remover': 'Remover',
	'aval-opcao-comentario': 'Só comentar (sem avaliação)',
	'aval-comentario': 'Comentário',
	'aval-comentario-ajuda': 'Wikitexto. A assinatura (~~~~) entra no fim automaticamente.',
	'aval-estendido': 'Autoconfirmado estendido (exigido para avaliar)',
	'aval-eld-buscando': 'Conferindo edições e idade da conta…',
	'aval-eld': 'Mais de $1 edições no domínio principal e primeira edição há mais de $2 dias, antes do início (aproximação pelo total de edições e pela data de registro: $3 edições)',
	'aval-terco-buscando': 'Conferindo a sua parcela do conteúdo do artigo…',
	'aval-terco-ok': 'Você acrescentou cerca de $1% do conteúdo até um mês antes do início (o limite é um terço; estimativa).',
	'aval-terco-acima': 'Você acrescentou cerca de $1% do conteúdo até um mês antes do início: acima de um terço, a avaliação não conta (estimativa; confira).',
	'aval-e-proponente': 'Você é o proponente: a avaliação de quem propõe costuma não contar (confira as instruções).',
	'aval-so-comentar': 'Você não cumpre um requisito para avaliar, mas pode comentar.',
	'aval-ja-avaliou': 'Você já avaliou ($1, em $2). Só conta a última avaliação de cada pessoa.',
	'aval-riscar': 'Riscar a avaliação anterior ({{subst:…}} e <s>…</s>, como pedem as instruções)',
	'aval-vigiar': 'Vigiar a candidatura',
	'aval-abrir-checklist': 'Fazer a checklist dos critérios antes…',
	'aval-publicar': 'Publicar',
	'aval-passo': 'Acrescentar a avaliação',
	'aval-gravada': 'Avaliação publicada.',
	'aval-simulada': 'Simulação: a avaliação ficou no console, nada foi gravado.',
	'aval-erro-encerrada': 'A candidatura já foi encerrada: não aceita novas avaliações.',

	/* ---------------- Checklist ---------------- */
	'chk-botao': 'Checklist…',
	'chk-menu': 'Checklist dos critérios',
	'chk-menu-dica': 'Conferir o artigo item por item (WP:OQAD e WP:OQAB)',
	'chk-titulo': 'Checklist $1',
	'chk-intro': 'Marque cada item dos critérios de $1. As respostas ficam salvas neste navegador por 30 dias. Os indícios automáticos ajudam, mas não respondem por você.',
	'chk-recandidatura': 'É uma recandidatura (inclui o critério 9)',
	'chk-contador': '$1 de $2 itens respondidos',
	'chk-resp-sim': 'cumpre',
	'chk-resp-nao': 'não cumpre',
	'chk-resp-na': 'não se aplica',
	'chk-recomendacao': 'recomendação',
	'chk-nota': 'Observação sobre este critério (vai para o comentário)',
	'chk-convertidos': '$1 item(ns) já preenchido(s) a partir das respostas da checklist de artigo destacado. Confira e mude se for preciso.',
	'chk-de-oqad': 'Preenchido porque cumpre OQAD $1.',
	'chk-pendente-oqad': 'Em OQAD, não cumpre $1: avalie este item.',
	'chk-faltam': 'Faltam responder: $1.',
	'chk-todos': 'Todos os critérios de $1 foram cumpridos.',
	'chk-nao-cumpridos': 'Itens não cumpridos dos critérios de $1:',
	'chk-recomendacoes': 'Recomendações não seguidas (não reprovam): $1.',
	'chk-usar': 'Usar na avaliação',
	'chk-fazer-oqab': 'Fazer a checklist de artigo bom',
	'chk-trocar-oqab': 'Ir para OQAB',
	'chk-trocar-oqad': 'Ir para OQAD',
	'chk-concluir': 'Ver resultado',
	'chk-limpar': 'Limpar',
	'chk-limpar-confirma': 'Apagar as respostas desta checklist?',

	/* ---------------- Prévia e execução ---------------- */
	'previa-titulo': 'Revisar alterações',
	'previa-nada': 'Nenhuma etapa marcada.',
	'previa-nova': '(página nova)',
	'previa-resumo': 'Resumo: $1',
	'previa-sem-mudanca': 'Sem alterações.',
	'previa-mover': '$1 será movida para $2 (com a página de discussão), deixando um redirecionamento.',
	'exec-titulo': 'Encerrando…',
	'exec-gravada': 'gravada',
	'exec-sem-mudanca': 'sem alterações',
	'exec-pulada': 'pulada',
	'exec-diff': 'diff',
	'exec-interrompido': 'Uma etapa essencial falhou; as seguintes não foram feitas.',
	'exec-fim-ok': 'Encerramento concluído.',
	'exec-fim-falhas': 'Encerramento concluído com $1 falha(s): confira o registro acima e faça essas etapas à mão.',
	'exec-manuais': 'Tarefas manuais',
	'exec-simulacao': 'Simulação: $1 escrita(s) registrada(s) no console, nenhuma enviada.',

	/* ---------------- Preferências ---------------- */
	'pref-titulo': 'Preferências do EADtools',
	'pref-simulacao': 'Modo de simulação (nada é gravado)',
	'pref-wikidata': 'Atualizar o emblema no Wikidata por padrão',
	'pref-vigiar': 'Páginas editadas',
	'pref-vigiar-preferences': 'seguir as preferências do MediaWiki',
	'pref-vigiar-watch': 'vigiar',
	'pref-vigiar-nochange': 'não mudar',
	'pref-vigiar-unwatch': 'deixar de vigiar',
	'pref-salvar': 'Salvar',
	'pref-versao': 'Versão $1.',

	/* ---------------- Abertura de candidaturas ---------------- */
	'abr-menu': 'Candidatar…',
	'abr-menu-dica': 'Apresentar este artigo como candidato a destaque ou a bom (EADtools)',
	'abr-titulo': 'Candidatar $1',
	'abr-ajuda': 'Apresenta o artigo à Escolha do artigo em destaque como pedem as instruções: cria a página da candidatura a partir do modelo oficial, inclui a candidatura na lista e põe o aviso no artigo.',
	'abr-verificacoes': 'Verificações',
	'abr-ver-autorrevisor': 'Você é autorrevisor (só autorrevisores podem apresentar candidaturas)',
	'abr-ver-autorrevisor-nao': 'Só autorrevisores podem apresentar candidaturas; você pode pedir a um autorrevisor que proponha o artigo',
	'abr-ver-artigo-ok': 'O artigo existe e não é redirecionamento nem desambiguação',
	'abr-ver-artigo-inexistente': 'O artigo $1 não existe',
	'abr-ver-artigo-redirecionamento': 'A página é um redirecionamento: candidate o artigo de destino',
	'abr-ver-artigo-desambiguacao': 'A página é uma desambiguação',
	'abr-ver-aviso-nao': 'O artigo não tem aviso de candidatura',
	'abr-ver-aviso-sim': 'O artigo já tem {{Candidato a destaque}} ou {{Candidato a bom}}: confira se há uma candidatura em andamento',
	'abr-ver-estatuto-nenhum': 'O artigo ainda não é destacado nem bom',
	'abr-ver-estatuto-bom': 'O artigo já é bom: só pode ser indicado para destaque',
	'abr-ver-estatuto-destacado': 'O artigo já é destacado',
	'abr-ver-livre': 'Não há candidatura anterior com este título',
	'abr-ver-livre-redirecionamento': 'O título da candidatura é um redirecionamento, que será substituído pela nova candidatura',
	'abr-ver-aberta': 'Já existe uma candidatura aberta para este artigo',
	'abr-ver-arquivar': 'A candidatura anterior será arquivada em $1 antes da nova, como pedem as instruções',
	'abr-ver-sem-numero': 'Não foi encontrado um número livre para arquivar a candidatura anterior: arquive-a à mão',
	'abr-ver-listado': 'O artigo já está na lista de candidaturas ($1)',
	'abr-ver-lista-ok': 'Lista de candidaturas lida',
	'abr-ver-lista-erro': 'Não foi possível ler os temas da lista de candidaturas',
	'abr-ver-prazo-ok': 'A candidatura anterior terminou em $1, há mais de um mês',
	'abr-ver-prazo-nao': 'A candidatura anterior terminou em $1: o artigo só pode ser recandidatado a partir de $2',
	'abr-ver-prazo-sem-data': 'Não foi possível ler a data do fim da candidatura anterior: confira se já passou um mês',
	'abr-anteriores': 'Candidaturas anteriores:',
	'abr-anterior-atual': 'atual',
	'abr-resultado-aberta': 'aberta',
	'abr-resultado-destacado': 'destacado',
	'abr-resultado-bom': 'bom',
	'abr-resultado-reprovada': 'reprovada',
	'abr-resultado-interrompida': 'interrompida',
	'abr-resultado-desconhecido': 'resultado não identificado',
	'abr-bloqueado': 'Há um impedimento acima: a candidatura não pode ser aberta.',
	'abr-candidatura': 'Candidatura',
	'abr-indicacao': 'Indicação para',
	'abr-indicacao-destacado': 'Artigo destacado',
	'abr-indicacao-bom': 'Artigo bom',
	'abr-tema': 'Tema',
	'abr-tema-escolha': '(escolha o tema)',
	'abr-tema-ajuda': 'Tabela da lista de candidaturas em que o artigo entra (no fim).',
	'abr-categoria': 'Categoria adicional (opcional)',
	'abr-categoria-nenhuma': '(nenhuma)',
	'abr-categoria-ajuda': 'Parâmetro do modelo da candidatura que recebe "sim", quando a candidatura se encaixa nele.',
	'abr-justificativa': 'Motivos da candidatura',
	'abr-justificativa-ajuda': 'Por que o artigo cumpre os critérios. Em wikitexto; a assinatura e o prazo de 40 dias entram sozinhos.',
	'abr-recandidatura-reprovada': 'A candidatura anterior foi reprovada: diga como cada problema apontado foi corrigido. Sem isso, a nova candidatura pode ser encerrada sumariamente.',
	'abr-escolha': 'Escolha a indicação e o tema para ver as etapas.',
	'abr-confirmo': 'Li os critérios e o artigo cumpre todos eles',
	'abr-publicar': 'Candidatar',
	'abr-passo-arquivar': 'Arquivar a candidatura anterior em $1',
	'abr-passo-candidatura': 'Criar a página da candidatura (modelo oficial, prazo e assinatura)',
	'abr-passo-lista': 'Incluir na lista de candidaturas ($1)',
	'abr-passo-aviso': 'Pôr $1 no topo do artigo',
	'abr-passo-discussao': 'Apontar as ligações da discussão do artigo para a candidatura arquivada ($1)',
	'abr-manual-afluentes': 'Confira as outras páginas que ligam ao título da candidatura: as que se referiam à anterior devem apontar para $1.',
	'abr-erro-modelo': 'O modelo $1 mudou e não tem mais os campos esperados (indicação e assinatura); abra a candidatura à mão.',
	'abr-erro-justificativa': 'Escreva os motivos da candidatura.',
	'abr-erro-categoria': 'O modelo não tem o parâmetro "$1".',
	'abr-erro-existe': 'A página $1 já existe e não é um redirecionamento; nada foi gravado.',
	'abr-erro-ja-listado': '$1 já está na lista de candidaturas.',
	'abr-erro-tema': 'O tema "$1" não foi encontrado na lista de candidaturas.',
	'abr-erro-tabela': 'Não foi possível identificar a tabela do tema "$1" na lista de candidaturas.',
	'abr-erro-aviso': 'O artigo já tem um aviso de candidatura.',
	'abr-exec-titulo': 'Abrindo a candidatura…',
	'abr-exec-ok': 'Candidatura aberta.',
	'abr-exec-falhas': 'Candidatura aberta com $1 falha(s): confira o registro acima e faça essas etapas à mão.',
	'abr-exec-interrompido': 'A candidatura não foi aberta: uma etapa essencial falhou.',
	'abr-exec-ver': 'Ver a candidatura'
};

/* ===== EADtools-core.js ===== */
/**
 * EADtools — núcleo
 *
 * Encerramento assistido das escolhas de conteúdo destacado da Wikipédia em
 * português: EAD (artigos), ELD (listas), EPD (portais), ETD (tópicos) e
 * revalidações (RAD).
 *
 * Este arquivo guarda a versão, a configuração, as mensagens de interface,
 * o acesso à API (leitura em lote, edição com detecção de conflito, modo de
 * simulação), as preferências e os componentes de interface. A análise das
 * páginas fica em EADtools-analise.js; as etapas de cada encerramento, em
 * EADtools-passos.js; o diálogo, em EADtools-encerrar.js; a avaliação e a checklist,
 * em EADtools-criterios.js e EADtools-avaliar.js; a abertura de candidaturas,
 * em EADtools-abrir.js.
 *
 * Interface: somente o módulo nativo "jquery.ui" do MediaWiki (jQuery UI
 * 1.9.2: dialog, button, progressbar), controles nativos do HTML e classes
 * nativas (ui-state-highlight, ui-state-error, ui-button-blue, wikitable),
 * como no Ronda. Não usar APIs do jQuery UI 1.10+.
 *
 * Definição do gadget (MediaWiki:Gadgets-definition), nesta ordem:
 * * EADtools[ResourceLoader|dependencies=jquery.ui,mediawiki.api,mediawiki.ForeignApi,mediawiki.util,mediawiki.user,mediawiki.storage,mediawiki.notification]|EADtools-mensagens.js|EADtools-core.js|EADtools-processos.js|EADtools-analise.js|EADtools-passos.js|EADtools-encerrar.js|EADtools-criterios.js|EADtools-avaliar.js|EADtools-abrir.js|EADtools.css
 */
/* global mw, $ */
( function () {
'use strict';

var uid = 0,
	api = new mw.Api( { parameters: { formatversion: 2 } } ),
	eadtools = window.eadtools = {
		version: '0.3.1',
		api: api,
		config: {
			// Acrescentado ao fim de todo resumo de edição. Fixo: não vem das preferências.
			summarySuffix: ' (via [[Usuário:Hyperxzy/EADtools|EADtools]] #EADtools)',
			// Etiqueta de alteração; precisa existir em Especial:Etiquetas. null = sem etiqueta.
			tag: null,
			// Simulação: as leituras vão para a API; nenhuma escrita é enviada.
			dryRun: false,
			// Vigilância das páginas editadas: 'preferences', 'watch', 'nochange' ou 'unwatch'
			watchlist: 'nochange',
			// Atualizar o emblema no Wikidata (pode ser desmarcado no diálogo)
			wikidata: true,
			wikidataApi: 'https://www.wikidata.org/w/api.php',
			// Pausa entre edições, em milissegundos (para não sobrecarregar a wiki)
			pausa: 400,
			// Limite de versões lidas para conferir as contribuições ao artigo
			maxVersoes: 2000,
			docPage: 'Usuário:Hyperxzy/EADtools',
			// Lista pronta de proponentes de candidaturas aprovadas (ferramentas/gerar-proponentes.js)
			proponentesPage: 'Usuário:Hyperxzy/Scripts/EADtools-proponentes.json',
			reportPage: 'Usuário Discussão:Hyperxzy/EADtools',
			github: 'https://github.com/eduardogott/EADtools'
		}
	};

/* ------------------------------------------------------------------ *
 * Mensagens de interface (EADtools-mensagens.js, carregado antes)
 * ------------------------------------------------------------------ */

eadtools.messages = $.extend( {}, window.eadtoolsMessages || {}, ( window.eadtoolsConfig && window.eadtoolsConfig.messages ) || {} );

/**
 * Texto de interface pela chave, com $1, $2… e {{PLURAL:$n|singular|plural}}.
 * Chave inexistente: ⧼chave⧽ e um aviso no console, como no MediaWiki.
 */
eadtools.msg = function ( key ) {
	var args = [].slice.call( arguments, 1 ),
		text = Object.prototype.hasOwnProperty.call( eadtools.messages, key ) ? eadtools.messages[ key ] : null;

	if ( text === null ) {
		// eslint-disable-next-line no-console
		console.warn( '[EADtools] mensagem inexistente: ' + key );
		return '⧼' + key + '⧽';
	}
	return String( text )
		.replace( /\{\{PLURAL:\$(\d+)\|([^|}]*)\|([^}]*)\}\}/g, function ( m, n, one, many ) {
			return Math.abs( Number( args[ n - 1 ] ) ) < 2 ? one : many;
		} )
		.replace( /\$(\d+)/g, function ( m, n ) {
			return args[ n - 1 ] === undefined ? m : String( args[ n - 1 ] );
		} );
};

/* ------------------------------------------------------------------ *
 * Preferências (opção de usuário userjs-eadtools) e window.eadtoolsConfig
 * ------------------------------------------------------------------ */

eadtools.PREFS = [ 'dryRun', 'wikidata', 'watchlist' ];

eadtools.savedPrefs = ( function () {
	var raw = mw.user.options.get( 'userjs-eadtools' ),
		saved = {};

	try {
		saved = raw ? JSON.parse( raw ) : {};
	} catch ( e ) {
		saved = {};
	}
	// Só as opções conhecidas; o sufixo do resumo e a etiqueta são fixos
	return eadtools.PREFS.reduce( function ( acc, key ) {
		if ( saved && Object.prototype.hasOwnProperty.call( saved, key ) ) {
			acc[ key ] = saved[ key ];
		}
		return acc;
	}, {} );
}() );

eadtools.defaults = $.extend( true, {}, eadtools.config );
$.extend( true, eadtools.config, eadtools.savedPrefs, window.eadtoolsConfig || {} );
eadtools.config.summarySuffix = eadtools.defaults.summarySuffix;
eadtools.config.tag = eadtools.defaults.tag;

/** Grava as preferências na conta (também na simulação, como no Ronda) */
eadtools.savePrefs = function ( changes ) {
	var current = $.extend( {}, eadtools.savedPrefs, changes );

	eadtools.savedPrefs = current;
	mw.user.options.set( 'userjs-eadtools', JSON.stringify( current ) );
	return api.saveOption( 'userjs-eadtools', JSON.stringify( current ) );
};

/* ------------------------------------------------------------------ *
 * Direitos
 * ------------------------------------------------------------------ */

eadtools.rights = [];

eadtools.can = function ( right ) {
	return eadtools.rights.indexOf( right ) !== -1;
};

/* ------------------------------------------------------------------ *
 * API
 * ------------------------------------------------------------------ */

/** Acrescenta o sufixo do resumo uma vez só */
eadtools.withSuffix = function ( text ) {
	var suffix = eadtools.config.summarySuffix;

	if ( !suffix || !text || text.slice( -suffix.length ) === suffix ) {
		return text;
	}
	return text + suffix;
};

/** Etiqueta, sufixo e vigilância nos parâmetros de escrita */
eadtools.params = function ( params ) {
	if ( eadtools.config.tag ) {
		params.tags = eadtools.config.tag;
	}
	if ( typeof params.summary === 'string' ) {
		params.summary = eadtools.withSuffix( params.summary.trim() );
	}
	if ( !params.watchlist && eadtools.config.watchlist ) {
		params.watchlist = eadtools.config.watchlist;
	}
	params.assert = 'user';
	return params;
};

eadtools.post = function ( params ) {
	return api.postWithToken( 'csrf', eadtools.params( params ) );
};

/**
 * Lê o texto atual de várias páginas, em lotes de 50.
 * @param {string[]} titles
 * @return {jQuery.Promise} resolve com { título: { title, exists, text, revid, timestamp, ns, pageprops } }
 *   (a chave é o título pedido, como foi passado)
 */
eadtools.read = function ( titles ) {
	var unique = [],
		result = {},
		batches = [];

	( titles || [] ).forEach( function ( t ) {
		if ( t && unique.indexOf( t ) === -1 ) {
			unique.push( t );
		}
	} );
	for ( var i = 0; i < unique.length; i += 50 ) {
		batches.push( unique.slice( i, i + 50 ) );
	}

	return batches.reduce( function ( prev, batch ) {
		return prev.then( function () {
			return eadtools.getComNovaTentativa( {
				action: 'query',
				prop: 'revisions|pageprops|info',
				titles: batch.join( '|' ),
				rvprop: 'content|ids|timestamp',
				rvslots: 'main',
				ppprop: 'wikibase_item|page_image_free|disambiguation',
				formatversion: 2
			} ).then( function ( data ) {
				var pages = ( data && data.query && data.query.pages ) || [],
					normalized = {};

				( ( data && data.query && data.query.normalized ) || [] ).forEach( function ( n ) {
					normalized[ n.to ] = n.from;
				} );
				pages.forEach( function ( p ) {
					var rev = p.revisions && p.revisions[ 0 ],
						asked = normalized[ p.title ] || p.title,
						entry = {
							title: p.title,
							ns: p.ns,
							exists: !p.missing && !p.invalid,
							text: rev ? ( rev.slots ? rev.slots.main.content : rev.content ) || '' : '',
							revid: rev ? rev.revid : null,
							timestamp: rev ? rev.timestamp : null,
							pageprops: p.pageprops || {},
							redirect: !!p.redirect
						};

					result[ asked ] = entry;
					result[ p.title ] = entry;
				} );
			} );
		} );
	}, $.Deferred().resolve().promise() ).then( function () {
		unique.forEach( function ( t ) {
			if ( !result[ t ] ) {
				result[ t ] = { title: t, exists: false, text: '', revid: null, timestamp: null, pageprops: {} };
			}
		} );
		return result;
	} );
};

/**
 * GET na API com uma nova tentativa, 5 segundos depois, se a wiki recusar por
 * excesso de pedidos (HTTP 429).
 */
eadtools.getComNovaTentativa = function ( params ) {
	return api.get( params ).then( null, function ( code, data ) {
		if ( code === 'http' && data && data.xhr && data.xhr.status === 429 ) {
			return eadtools.wait( 5000 ).then( function () {
				return api.get( params );
			} );
		}
		return $.Deferred().reject( code, data ).promise();
	} );
};

/**
 * Edita uma página já existente com mw.Api#edit, que relê a versão atual e
 * detecta conflitos de edição. transform( texto ) → { text, summary } ou null
 * (sem alteração).
 * @return {jQuery.Promise} resolve com { nochange, newrevid, oldrevid }
 */
eadtools.edit = function ( title, transform, novaTentativa ) {
	var NOCHANGE = 'eadtools-sem-alteracao';

	return api.edit( title, function ( rev ) {
		var r = transform( rev.content, rev );

		if ( !r || r.text === rev.content ) {
			// Sem mudança: nada é enviado
			return $.Deferred().reject( NOCHANGE ).promise();
		}
		return eadtools.params( {
			text: r.text,
			summary: r.summary,
			nocreate: true,
			minor: false,
			// A avaliação pode pedir para vigiar a candidatura
			watchlist: r.watchlist || undefined
		} );
	} ).then( function ( res ) {
		res = res || {};
		return {
			nochange: res.nochange !== undefined && res.nochange !== false,
			newrevid: res.newrevid || null,
			oldrevid: res.oldrevid || null
		};
	}, function ( code, data ) {
		if ( code === NOCHANGE ) {
			return $.Deferred().resolve( { nochange: true, newrevid: null, oldrevid: null } ).promise();
		}
		// Recusa por excesso de pedidos: nada foi gravado; uma nova tentativa depois de 5 s
		if ( code === 'http' && data && data.xhr && data.xhr.status === 429 && !novaTentativa ) {
			return eadtools.wait( 5000 ).then( function () {
				return eadtools.edit( title, transform, true );
			} );
		}
		return $.Deferred().reject( code, data ).promise();
	} );
};

/** Cria uma página nova (falha se ela já existir); watchlist opcional ('watch'…) */
eadtools.create = function ( title, text, summary, watchlist ) {
	return eadtools.post( {
		action: 'edit',
		title: title,
		text: text,
		summary: summary,
		createonly: true,
		watchlist: watchlist || undefined
	} ).then( function ( res ) {
		res = ( res && res.edit ) || {};
		return { nochange: false, newrevid: res.newrevid || null, created: true };
	} );
};

/** Mensagem de erro legível a partir da resposta da API */
eadtools.errorText = function ( code, data ) {
	// Falha de rede ou HTTP (mw.Api rejeita com "http" e o xhr)
	if ( code === 'http' ) {
		var status = data && data.xhr && data.xhr.status;

		return status === 429 ? eadtools.msg( 'core-erro-429' ) : eadtools.msg( 'core-erro-http', status || '?' );
	}
	if ( data && data.error && data.error.info ) {
		return data.error.info + ' (' + ( data.error.code || code ) + ')';
	}
	if ( data && data.errors && data.errors[ 0 ] ) {
		return ( data.errors[ 0 ][ '*' ] || data.errors[ 0 ].text || data.errors[ 0 ].code ) + ' (' + code + ')';
	}
	if ( code && typeof code === 'object' && code.message ) {
		return code.message;
	}
	return String( code || eadtools.msg( 'core-erro-desconhecido' ) );
};

eadtools.fail = function ( code, data ) {
	mw.notify( eadtools.errorText( code, data ), { type: 'error', title: eadtools.msg( 'core-nome' ), autoHide: false } );
};

/** Espera ms milissegundos (pausa entre edições) */
eadtools.wait = function ( ms ) {
	var d = $.Deferred();

	setTimeout( d.resolve, ms || 0 );
	return d.promise();
};

/** API do Wikidata (mw.ForeignApi, com a sessão central) */
eadtools.wikidataApi = function () {
	if ( !eadtools.foreign ) {
		eadtools.foreign = new mw.ForeignApi( eadtools.config.wikidataApi, { anonymous: false } );
		if ( eadtools.config.dryRun ) {
			simulate( eadtools.foreign, 'Wikidata' );
		}
	}
	return eadtools.foreign;
};

/* ------------------------------------------------------------------ *
 * Modo de simulação (window.eadtoolsConfig = { dryRun: true }):
 * leituras vão normalmente para a API; nenhuma escrita é enviada.
 * Os parâmetros aparecem no console e ficam em eadtools.simulated.
 * ------------------------------------------------------------------ */

eadtools.simulated = [];

function simulate( target, label ) {
	target.postWithToken = function ( tokenType, params ) {
		var p = $.extend( {}, params );

		eadtools.simulated.push( p );
		// eslint-disable-next-line no-console
		console.log( '[EADtools] SIMULAÇÃO (' + label + ') — ' + p.action + ( p.title ? ' em "' + p.title + '"' : '' ), p );
		return $.Deferred().resolve( {
			edit: { result: 'Success', newrevid: 0, oldrevid: 0 },
			success: 1,
			options: 'success'
		} ).promise();
	};
	target.saveOption = function () {
		return $.Deferred().resolve( {} ).promise();
	};
}

if ( eadtools.config.dryRun ) {
	simulate( api, 'pt.wiki' );
}

/* ------------------------------------------------------------------ *
 * Interface — apenas jQuery UI e HTML com classes nativas
 * ------------------------------------------------------------------ */

eadtools.ui = {};

eadtools.ui.id = function ( prefix ) {
	return 'eadtools-' + prefix + '-' + ( ++uid );
};

/**
 * Diálogo modal (jQuery UI dialog)
 * @param {Object} opts { title, content, buttons: [ { text, click, class } ], width, close }
 */
eadtools.ui.dialog = function ( opts ) {
	var $dlg = $( '<div class="eadtools-form"></div>' ).append( opts.content ),
		width = opts.width || 640,
		narrow = $( window ).width() < width + 32;

	$dlg.dialog( {
		// Altura fixa (fração da janela) para conteúdos que chegam depois de abrir, como a prévia
		height: opts.altura ? Math.round( $( window ).height() * opts.altura ) : 'auto',
		title: opts.title,
		dialogClass: 'eadtools-dialog' + ( narrow ? ' eadtools-dialog-narrow' : '' ),
		modal: true,
		width: narrow ? $( window ).width() - 16 : width,
		position: narrow ? { my: 'center top', at: 'center top+8', of: window } : { my: 'center', at: 'center', of: window },
		maxHeight: Math.round( $( window ).height() * ( narrow ? 0.92 : 0.88 ) ),
		buttons: opts.buttons || [ {
			text: eadtools.msg( 'core-fechar' ),
			click: function () {
				$( this ).dialog( 'close' );
			}
		} ],
		close: function () {
			if ( opts.close ) {
				opts.close();
			}
			$dlg.dialog( 'destroy' ).remove();
		}
	} );
	return $dlg;
};

eadtools.ui.close = function ( $dlg ) {
	$dlg.dialog( 'close' );
};

/** Desativa/ativa os botões do diálogo durante uma operação */
eadtools.ui.setBusy = function ( $dlg, busy ) {
	$dlg.closest( '.ui-dialog' ).find( '.ui-dialog-buttonpane button' ).each( function () {
		var $b = $( this );

		if ( $b.is( ':ui-button' ) ) {
			$b.button( busy ? 'disable' : 'enable' );
		} else {
			$b.prop( 'disabled', !!busy );
		}
	} );
};

/** Linha de formulário: rótulo + controle (+ ajuda) */
eadtools.ui.row = function ( label, $control, help ) {
	var id = $control.attr( 'id' ) || eadtools.ui.id( 'field' ),
		$row = $( '<div class="eadtools-row"></div>' );

	$control.attr( 'id', id );
	$row.append( $( '<label>' ).attr( 'for', id ).text( label ), $control );
	if ( help ) {
		$row.append( $( '<div class="eadtools-help"></div>' ).text( help ) );
	}
	return $row;
};

eadtools.ui.text = function ( value, placeholder ) {
	return $( '<input type="text" class="ui-widget ui-widget-content ui-corner-all eadtools-input">' )
		.val( value || '' )
		.attr( 'placeholder', placeholder || '' );
};

eadtools.ui.textarea = function ( value, rows ) {
	return $( '<textarea class="ui-widget ui-widget-content ui-corner-all eadtools-input"></textarea>' )
		.attr( 'rows', rows || 3 )
		.val( value || '' );
};

/**
 * Menu nativo
 * @param {Array} options [ { value, label, selected, disabled } ] ou [ { group, options } ]
 */
eadtools.ui.select = function ( options ) {
	var $select = $( '<select class="eadtools-input"></select>' );

	function add( $parent, o ) {
		$( '<option>' ).val( o.value ).text( o.label )
			.prop( 'selected', !!o.selected )
			.prop( 'disabled', !!o.disabled )
			.appendTo( $parent );
	}
	( options || [] ).forEach( function ( o ) {
		var $g;

		if ( o.group ) {
			$g = $( '<optgroup>' ).attr( 'label', o.group ).appendTo( $select );
			o.options.forEach( function ( x ) {
				add( $g, x );
			} );
		} else {
			add( $select, o );
		}
	} );
	return $select;
};

/** Caixa de seleção nativa com <label for> */
eadtools.ui.checkbox = function ( label, checked, type, name ) {
	var id = eadtools.ui.id( 'cb' ),
		$input = $( '<input>' ).attr( { type: type || 'checkbox', id: id } ).prop( 'checked', !!checked );

	if ( name ) {
		$input.attr( 'name', name );
	}
	return {
		$element: $( '<div class="eadtools-check"></div>' ).append( $input, $( '<label>' ).attr( 'for', id ).text( label ) ),
		$input: $input,
		isChecked: function () {
			return $input.prop( 'checked' );
		},
		setChecked: function ( value ) {
			$input.prop( 'checked', !!value );
		}
	};
};

/**
 * Texto puro para .append(): o jQuery interpreta como HTML qualquer string com
 * "<", e boa parte do que o EADtools mostra vem do wikitexto (nomes de usuário,
 * títulos, erros da API). Strings e números viram nós de texto; o resto passa.
 */
eadtools.ui.t = function ( x ) {
	if ( x === null || x === undefined || x === '' ) {
		return null;
	}
	if ( typeof x === 'string' || typeof x === 'number' ) {
		return document.createTextNode( String( x ) );
	}
	if ( Array.isArray( x ) ) {
		return x.map( eadtools.ui.t );
	}
	return x;
};

/**
 * Caixa de mensagem com as classes de estado do jQuery UI
 * @param {string} type 'highlight' (informação) ou 'error'
 */
eadtools.ui.message = function ( type, content ) {
	return $( '<div class="ui-state-' + type + ' ui-corner-all eadtools-msg"></div>' ).append(
		$( '<span class="ui-icon"></span>' ).addClass( type === 'error' ? 'ui-icon-alert' : 'ui-icon-info' ),
		eadtools.ui.t( content )
	);
};

/** Ligação interna (abre em outra aba) */
eadtools.ui.link = function ( title, text, params ) {
	return $( '<a target="_blank" rel="noopener"></a>' )
		.attr( 'href', mw.util.getUrl( title, params ) )
		.text( text || title );
};

/** Marcador ✓ / ✗ / ? / ⚠ com classe de estado */
eadtools.ui.mark = function ( state ) {
	var symbols = { ok: '✓', erro: '✗', aviso: '⚠', talvez: '?' };

	return $( '<span class="eadtools-mark"></span>' ).addClass( 'eadtools-mark-' + state ).text( symbols[ state ] || '•' );
};

/* ------------------------------------------------------------------ *
 * Erros recentes (para o relato de erro)
 * ------------------------------------------------------------------ */

eadtools.errors = [];

eadtools.noteError = function ( text ) {
	eadtools.errors.push( new Date().toISOString().slice( 11, 19 ) + ' ' + String( text ).slice( 0, 300 ) );
	if ( eadtools.errors.length > 10 ) {
		eadtools.errors.shift();
	}
};

/**
 * Novidades desta versão (até três frases curtas, para a faixa de novidades).
 * Atualize junto com eadtools.version.
 */
eadtools.news = [
	'Artigo destacado: o artigo entra na listagem do ano da semana em que será destaque (em dezembro, a do ano seguinte)'
];

/* ------------------------------------------------------------------ *
 * Inicialização: os demais arquivos registram o que fazer em
 * eadtools.starters; a lista roda quando o documento está pronto.
 * ------------------------------------------------------------------ */

eadtools.starters = [];

eadtools.start = function () {
	if ( eadtools.started ) {
		return;
	}
	eadtools.started = true;

	mw.user.getRights().then( function ( rights ) {
		eadtools.rights = rights || [];
		eadtools.starters.forEach( function ( fn ) {
			try {
				fn();
			} catch ( e ) {
				eadtools.noteError( e && e.message );
				// eslint-disable-next-line no-console
				console.error( '[EADtools]', e );
			}
		} );
		mw.hook( 'eadtools.ready' ).fire( eadtools );
	} );
};

// jQuery 3 executa isto depois do código síncrono: todos os arquivos já foram carregados
$( function () {
	eadtools.start();
} );

}() );

/* ===== EADtools-processos.js ===== */
/**
 * EADtools — catálogo dos processos
 *
 * Tudo o que depende das páginas da comunidade fica aqui, separado da lógica:
 * nomes das páginas, predefinições, prazos, formatos das listas de
 * reprovadas e interrompidas, listagens anuais, repertórios, aleatórios,
 * emblemas do Wikidata e resumos de edição.
 *
 * Fontes: as páginas de instruções de cada processo
 * (Wikipédia:Escolha do artigo em destaque/Instruções e equivalentes),
 * Módulo:ECD, Módulo:História do artigo/config e as páginas de destino,
 * conferidas em novembro de 2026. Detalhes em docs/processos.md.
 *
 * Variáveis nos textos: $titulo (página avaliada), $pagina (página da
 * candidatura), $nome (título sem "Portal:"/"Wikipédia:Tópicos destacados/"),
 * $data ("25 de novembro de 2026"), $dataCurta ("25 de novembro"),
 * $hora ("20h33min"), $ano, $motivo.
 */
( function ( eadtools ) {
'use strict';

/* ------------------------------------------------------------------ *
 * Estatutos: o que cada nível de qualidade usa nas páginas
 * ------------------------------------------------------------------ */
eadtools.estatutos = {
	AD: {
		id: 'AD',
		rotulo: 'artigo destacado',
		familia: 'artigo',
		nivel: 'destacado',
		predef: 'Artigo destacado',
		caixa: 'Destacado',
		repertorio: 'Wikipédia:Artigos destacados/Conteúdo',
		exPagina: 'Wikipédia:Ex-artigos destacados',
		aleatorio: 'Predefinição:AD aleatório',
		novocd: 'Artigos',
		listagem: 'Wikipédia:Escolha do artigo em destaque/Listagem $ano',
		listagemFormato: 'espera',
		arquivo: 'Wikipédia:Artigos destacados/arquivo/$titulo',
		arquivoFormato: 'AD',
		emblema: 'Q17437796',
		historia: true,
		acaoRevalidacao: 'RAD',
		rebaixa: 'AB',
		ex: 'ExAD'
	},
	AB: {
		id: 'AB',
		rotulo: 'artigo bom',
		familia: 'artigo',
		nivel: 'bom',
		predef: 'Artigo bom',
		caixa: 'Bom',
		repertorio: 'Wikipédia:Artigos bons/Conteúdo',
		exPagina: 'Wikipédia:Ex-artigos bons',
		aleatorio: 'Predefinição:Bom aleatório',
		listagem: 'Wikipédia:Artigos bons/Listagem $ano',
		listagemFormato: 'bom',
		arquivo: 'Wikipédia:Artigos bons/arquivo/$titulo',
		arquivoFormato: 'AB',
		emblema: 'Q17437798',
		historia: true,
		acaoRevalidacao: 'RAD',
		ex: 'ExAB'
	},
	LD: {
		id: 'LD',
		rotulo: 'lista destacada',
		familia: 'lista',
		nivel: 'destacado',
		predef: 'Lista destacada',
		caixa: 'Destacado',
		caixaTipo: 'lista',
		repertorio: 'Wikipédia:Listas destacadas/Conteúdo',
		exPagina: 'Wikipédia:Ex-listas destacadas',
		aleatorio: 'Predefinição:Lista destacada aleatória',
		novocd: 'Listas',
		listagem: 'Wikipédia:Escolha da lista em destaque/Listagem $ano',
		listagemFormato: 'lista',
		arquivo: 'Wikipédia:Listas destacadas/arquivo/$titulo',
		arquivoFormato: 'LD',
		emblema: 'Q17506997',
		historia: true,
		acaoRevalidacao: 'RLD',
		rebaixa: 'LB',
		ex: 'ExLD'
	},
	LB: {
		id: 'LB',
		rotulo: 'lista boa',
		familia: 'lista',
		nivel: 'bom',
		predef: 'Lista boa',
		caixa: 'Bom',
		caixaTipo: 'lista',
		repertorio: 'Wikipédia:Listas boas/Conteúdo',
		exPagina: 'Wikipédia:Ex-listas boas',
		aleatorio: 'Predefinição:Lista boa aleatória',
		listagem: 'Wikipédia:Listas boas/Listagem $ano',
		listagemFormato: 'listaBoa',
		arquivo: 'Wikipédia:Listas boas/arquivo/$titulo',
		arquivoFormato: 'LB',
		// Q17507019 é "artigo 'você sabia'"; o emblema de lista boa é Q51759403
		emblema: 'Q51759403',
		historia: true,
		acaoRevalidacao: 'RLD',
		ex: 'ExLB'
	},
	PD: {
		id: 'PD',
		rotulo: 'portal destacado',
		familia: 'portal',
		nivel: 'destacado',
		predef: 'Portal destacado',
		caixa: 'Destacado',
		repertorio: 'Wikipédia:Portais destacados/Conteúdo',
		exPagina: 'Wikipédia:Ex-portais destacados',
		aleatorioPortal: 'Predefinição:Portal destacado aleatório',
		novocd: 'Portais',
		listagem: 'Wikipédia:Escolha do portal em destaque/Listagem $ano',
		listagemFormato: 'portal',
		emblema: 'Q17580674',
		// Os portais usam {{Destacado}} e {{Ex-destacado}}, sem {{História do artigo}}
		historia: false,
		ex: 'ExPD'
	},
	TD: {
		id: 'TD',
		rotulo: 'tópico destacado',
		familia: 'topico',
		nivel: 'destacado',
		caixa: 'Destacado',
		repertorio: 'Wikipédia:Tópicos destacados',
		repertorioLinha: '{{Wikipédia:Tópicos destacados/$nome}}',
		exPagina: 'Wikipédia:Ex-tópicos destacados',
		novocd: 'Tópicos',
		listagem: 'Wikipédia:Escolha do tópico em destaque/Listagem',
		listagemFormato: 'topico',
		historia: false,
		rebaixa: 'TB',
		ex: 'ExTD'
	},
	TB: {
		id: 'TB',
		rotulo: 'tópico bom',
		familia: 'topico',
		nivel: 'bom',
		caixa: 'Bom',
		repertorio: 'Wikipédia:Tópicos bons',
		repertorioLinha: '{{Wikipédia:Tópicos destacados/$nome}}',
		listagem: 'Wikipédia:Tópicos bons/Listagem',
		listagemFormato: 'topicoBom',
		historia: false,
		ex: 'ExTB'
	}
};

/** Todos os emblemas de qualidade que o EADtools troca (os demais ficam como estão) */
eadtools.emblemasQualidade = [ 'Q17437796', 'Q17437798', 'Q17506997', 'Q51759403', 'Q17580674' ];

/** Predefinições de estatuto, por estatuto (para detectar o estatuto atual da página) */
eadtools.predefEstatuto = {
	'Artigo destacado': 'AD',
	'Artigo bom': 'AB',
	'Lista destacada': 'LD',
	'Lista boa': 'LB',
	'Portal destacado': 'PD'
};

/** Predefinições de candidatura e de revalidação que saem da página ao encerrar */
eadtools.marcasCandidatura = [
	'Candidato a destaque', 'Candidato a bom', 'Candidata a destaque', 'Candidata a boa',
	'Lista candidata a destaque', 'Lista candidata a boa',
	'Revalidação', 'Revalidação de artigo destacado', 'Revalidação de artigo bom',
	'Revalidação de lista destacada', 'Revalidação de lista boa', 'Revalidação de portal destacado',
	'Revalidação de tópico destacado', 'Revalidação de tópico bom'
];

/** Predefinições de cabeçalho de discussão (a caixa de estatuto entra logo depois delas) */
eadtools.cabecalhosDiscussao = [
	'Página de discussão', 'PD', 'Pd', 'Cabeçalho de discussão', 'Discussão de portal',
	'Portais-aviso', 'BPV', 'Bpv', 'PW-Alvo', 'Atalho', 'Atalho2', 'Arquivo de discussão', 'Arquivo'
];

/* ------------------------------------------------------------------ *
 * Formatos das listas de candidaturas reprovadas e interrompidas
 * (ano/mes: formato do título do grupo; posicao: onde entra a linha)
 * ------------------------------------------------------------------ */
var REGISTROS = {
	reprovadasEAD: {
		pagina: 'Wikipédia:Escolha do artigo em destaque/Candidaturas reprovadas $ano',
		mes: '== $1 ==',
		posicao: 'fim',
		linha: "* [[$pagina|$nome]] – terminada às $hora '''UTC''' de $data",
		anual: true
	},
	reprovadasELD: {
		pagina: 'Wikipédia:Escolha da lista em destaque/Candidaturas reprovadas $ano',
		mes: '== $1 ==',
		posicao: 'fim',
		linha: '* [[$pagina|$nome]] - terminou em $data',
		anual: true
	},
	reprovadasEPD: {
		pagina: 'Wikipédia:Escolha do portal em destaque/Candidaturas reprovadas',
		ano: '== $1 ==',
		posicao: 'inicio',
		linha: "* [[$pagina|$nome]] - terminou às $hora '''UTC''' de $data"
	},
	reprovadasETD: {
		pagina: 'Wikipédia:Escolha do tópico em destaque/Candidaturas reprovadas',
		ano: ';$1',
		posicao: 'inicio',
		linha: "* [[$pagina|$nome]] - terminou às $hora '''UTC''' de $data"
	},
	interrompidasEAD: {
		pagina: 'Wikipédia:Escolha do artigo em destaque/Candidaturas interrompidas',
		ano: '=== $1 ===',
		mes: ';$1',
		posicao: 'inicio',
		linha: '* [[$pagina|$nome]] - Motivo: $motivo Candidatura interrompida em $data.'
	},
	interrompidasELD: {
		pagina: 'Wikipédia:Escolha da lista em destaque/Candidaturas interrompidas',
		ano: '===$1===',
		posicao: 'inicio',
		linha: '* [[$pagina|$nome]] - Motivo: $motivo Discussão interrompida em $data.'
	},
	interrompidasEPD: {
		pagina: 'Wikipédia:Escolha do portal em destaque/Candidaturas interrompidas',
		ano: '===$1===',
		mes: ';$1',
		posicao: 'inicio',
		linha: '* [[$pagina|$nome]] - Motivo: $motivo Votação interrompida às $hora em $data.'
	},
	interrompidasETD: {
		pagina: 'Wikipédia:Escolha do tópico em destaque/Candidaturas interrompidas',
		ano: '=== $1 ===',
		mes: ';$1',
		posicao: 'inicio',
		linha: '* [[$pagina|$nome]] — Motivo: $motivo Votação interrompida às $hora de $data (UTC).'
	},
	// Arquivo anual da revalidação: seções fixas, uma linha numerada por página
	arquivoRAD: {
		pagina: 'Wikipédia:Revalidação/arquivo/$ano',
		indice: 'Wikipédia:Revalidação/arquivo',
		secoes: { mantido: 'Mantidos', rebaixado: 'Rebaixados a artigo bom', removido: 'Removidos', interrompida: 'Mantidos' },
		linha: '# [[$pagina|$nome]]'
	}
};

eadtools.registros = REGISTROS;

/* ------------------------------------------------------------------ *
 * Processos
 * ------------------------------------------------------------------ */
eadtools.processos = {
	EAD: {
		id: 'EAD',
		nome: 'Escolha do artigo em destaque',
		prefixo: 'Wikipédia:Escolha do artigo em destaque/',
		atalho: 'WP:EAD',
		instrucoes: 'Wikipédia:Escolha do artigo em destaque/Instruções',
		dias: 40,
		// Encerramento inconclusivo: sem comentários novos há 15 dias
		diasSemComentario: 15,
		apoiosMinimos: 2,
		lista: 'Wikipédia:Escolha do artigo em destaque/Lista',
		linhaLista: 'ecd',
		resultado: 'Resultado EAD',
		resultado2: 'Resultado EAD/2',
		parametroData: 'data',
		familia: 'artigo',
		resultados: [ 'destacado', 'bom', 'reprovada', 'interrompida' ],
		estatutoDe: { destacado: 'AD', bom: 'AB' },
		// Códigos da {{História do artigo}}
		acao: { destacado: 'EAD', bom: 'EAB' },
		exCandidatura: { destacado: 'ExEAD', bom: 'ExEAB' },
		reprovadas: REGISTROS.reprovadasEAD,
		interrompidas: REGISTROS.interrompidasEAD,
		temas: true
	},
	ELD: {
		id: 'ELD',
		nome: 'Escolha da lista em destaque',
		prefixo: 'Wikipédia:Escolha da lista em destaque/',
		atalho: 'WP:ELD',
		instrucoes: 'Wikipédia:Escolha da lista em destaque/Instruções',
		dias: 30,
		lista: 'Wikipédia:Escolha da lista em destaque/Lista',
		linhaLista: 'ecd',
		resultado: 'Resultado ELD',
		resultado2: 'Resultado EAD/2',
		parametroData: 'data',
		familia: 'lista',
		resultados: [ 'destacado', 'bom', 'reprovada', 'interrompida' ],
		estatutoDe: { destacado: 'LD', bom: 'LB' },
		acao: { destacado: 'ELD', bom: 'ELB' },
		exCandidatura: { destacado: 'ExELD', bom: 'ExELB' },
		reprovadas: REGISTROS.reprovadasELD,
		interrompidas: REGISTROS.interrompidasELD
	},
	EPD: {
		id: 'EPD',
		nome: 'Escolha do portal em destaque',
		prefixo: 'Wikipédia:Escolha do portal em destaque/',
		atalho: 'WP:EPD',
		instrucoes: 'Wikipédia:Escolha do portal em destaque/Instruções',
		dias: 30,
		lista: 'Wikipédia:Escolha do portal em destaque/Lista',
		linhaLista: 'ecd',
		resultado: 'Resultado EPD',
		resultado2: 'Resultado EPD/2',
		parametroData: 'data',
		// Reprovação: as instruções usam tipo=2
		tipoReprovada: '2',
		familia: 'portal',
		resultados: [ 'destacado', 'reprovada', 'interrompida' ],
		estatutoDe: { destacado: 'PD' },
		acao: { destacado: 'EPD' },
		exCandidatura: { destacado: 'ExEPD' },
		reprovadas: REGISTROS.reprovadasEPD,
		interrompidas: REGISTROS.interrompidasEPD
	},
	ETD: {
		id: 'ETD',
		nome: 'Escolha do tópico em destaque',
		prefixo: 'Wikipédia:Escolha do tópico em destaque/',
		atalho: 'WP:ETD',
		instrucoes: 'Wikipédia:Escolha do tópico em destaque/Instruções',
		dias: 30,
		lista: 'Wikipédia:Escolha do tópico em destaque/Lista',
		linhaLista: 'ecd',
		resultado: 'Resultado ETD',
		resultado2: 'Resultado ETD/2',
		parametroData: '1',
		familia: 'topico',
		resultados: [ 'destacado', 'bom', 'reprovada', 'interrompida' ],
		estatutoDe: { destacado: 'TD', bom: 'TB' },
		acao: { destacado: 'ETD', bom: 'ETB' },
		exCandidatura: { destacado: 'ExETD', bom: 'ExETB' },
		// Páginas que compõem o tópico levam {{CTD|Nome}} ou {{CTB|Nome}}
		marcasMembros: { destacado: 'CTD', bom: 'CTB' },
		categoriasMembros: { destacado: 'Categoria:!Candidatos a tópico destacado', bom: 'Categoria:!Candidatos a tópico bom' },
		paginaTopico: 'Wikipédia:Tópicos destacados/$nome',
		reprovadas: REGISTROS.reprovadasETD,
		interrompidas: REGISTROS.interrompidasETD
	},
	RAD: {
		id: 'RAD',
		nome: 'Revalidação',
		prefixo: 'Wikipédia:Revalidação/',
		atalho: 'WP:RAD',
		instrucoes: 'Wikipédia:Revalidação/Instruções',
		dias: 30,
		// Quórum: 3 participantes, sem contar o proponente
		quorum: 3,
		lista: 'Wikipédia:Revalidação/Lista',
		linhaLista: 'rad',
		resultado: 'Resultado RAD',
		resultado2: 'Resultado RAD/2',
		parametroData: '1',
		revalidacao: true,
		resultados: [ 'mantido', 'rebaixado', 'removido', 'interrompida' ],
		arquivo: REGISTROS.arquivoRAD
	}
};

/* ------------------------------------------------------------------ *
 * Avaliação das candidaturas: opções, predefinições (sem subst, para o
 * Módulo:ECD contar) e regras de quem pode avaliar
 * ------------------------------------------------------------------ */
eadtools.avaliacoes = {
	opcoes: {
		apoio: { codigo: '{{Apoio}}', resumo: 'apoio' },
		bom: { codigo: '{{Apoio|Apoio para bom}}', codigoLista: '{{Apoio|Apoio para boa}}', resumo: 'apoio para bom', resumoLista: 'apoio para boa' },
		contra: { codigo: '{{Não apoio}}', resumo: 'não apoio' },
		manter: { codigo: '{{Manter}}', resumo: 'manter' },
		mudar: { codigo: '{{Mudar|Mudar para bom}}', resumo: 'mudar para bom' },
		remover: { codigo: '{{Remover}}', resumo: 'remover' },
		comentario: { codigo: '{{Comentário}}', resumo: 'comentário' }
	},
	// Opções de cada processo, na ordem do diálogo
	porProcesso: {
		EAD: [ 'apoio', 'bom', 'contra', 'comentario' ],
		ELD: [ 'apoio', 'bom', 'contra', 'comentario' ],
		EPD: [ 'apoio', 'contra', 'comentario' ],
		ETD: [ 'apoio', 'bom', 'contra', 'comentario' ],
		RAD: [ 'manter', 'mudar', 'remover', 'comentario' ]
	},
	// Quem pode avaliar (WP:EAD: autoconfirmado estendido; WP:ELD: mais de 300 edições no
	// domínio principal e primeira edição há mais de 90 dias antes do início)
	regras: {
		EAD: { direito: 'extendedconfirmed', terco: true },
		ELD: { edicoes: 300, dias: 90 }
	},
	// Linha gravada: $codigo, $comentario e a assinatura
	linha: '$codigo $comentario ~~~~',
	resumo: 'Avaliação: $1',
	resumoRisco: 'Avaliação: $1 (a anterior foi riscada)',
	// Lista de critérios da checklist por processo (só artigos, por enquanto)
	checklist: { EAD: true }
};

/* ------------------------------------------------------------------ *
 * Abertura de candidaturas (WP:EAD, "Como apresentar uma candidatura" e
 * "Recandidatura de um artigo"): modelo oficial, aviso no artigo, linha da
 * lista de candidaturas e arquivamento da candidatura anterior
 * ------------------------------------------------------------------ */
eadtools.aberturas = {
	EAD: {
		processo: 'EAD',
		// Modelo que a caixa "Criar proposta" da lista pré-carrega
		modelo: 'Predefinição:EAD/Nova votação',
		indicacoes: [ 'destacado', 'bom' ],
		// Texto do campo "Indicação para:" do modelo
		textoIndicacao: { destacado: 'artigo destacado', bom: 'artigo bom' },
		// Aviso no topo do artigo
		aviso: { destacado: 'Candidato a destaque', bom: 'Candidato a bom' },
		// Estatuto atual do artigo (predefinição no artigo) e as indicações que ele ainda permite
		estatutos: { 'Artigo destacado': [], 'Artigo bom': [ 'destacado' ] },
		// Linha na tabela do tema, no fim, antes de {{fim}}
		linhaLista: '{{#invoke:ECD|linha|$titulo}}',
		marcaLista: '<!-- Liste as candidaturas abaixo desta linha -->',
		// Recandidatura: só um mês depois do fim da anterior; ela vai para "/N", o primeiro número livre
		mesesRecandidatura: 1,
		maxArquivos: 30,
		criterios: { destacado: 'Wikipédia:O que é um artigo em destaque?', bom: 'Wikipédia:O que é um artigo bom?' }
	}
};

/** Ordem de detecção pelo prefixo da página */
eadtools.ordemProcessos = [ 'EAD', 'ELD', 'EPD', 'ETD', 'RAD' ];

/**
 * Subpáginas dos processos que não são candidaturas. Nomes exatos: muitas
 * candidaturas começam por "Lista de…" ou "Listagem de…".
 */
eadtools.naoCandidatura = /^(?:(?:Lista|Instruções|Newsletter|Arquivo|arquivo|Percurso|Cabeçalho|Introdução)(?:\/.*)?|Listagem(?: \d{4})?(?:\/.*)?|arquivo\/.*|Candidaturas (?:interrompidas|reprovadas)(?: .*)?|Ferramentas(?: para artigos em destaque)?|Votações até .*)$/;

/* ------------------------------------------------------------------ *
 * Páginas comuns
 * ------------------------------------------------------------------ */
eadtools.paginas = {
	novocd: 'Predefinição:NovoCD',
	emDestaqueListagem: 'Predefinição:Em destaque/listagem',
	paginaPrincipal: 'Wikipédia:Página principal',
	pedidosProtegidas: 'Wikipédia:Pedidos/Páginas protegidas',
	// Busca de candidaturas aprovadas (critério "ter candidatado ao menos um verbete aprovado")
	categoriasAprovadas: [
		'!Candidaturas de artigos a destaque aprovadas',
		'!Candidaturas de artigos a destaque aprovadas como bom',
		'!Candidaturas de listas a destaque aprovadas',
		'!Candidaturas de listas a destaque aprovadas como boa'
	]
};

/** NovoCD: tamanho de cada bloco (o mais recente primeiro) */
eadtools.novocdLimites = { Artigos: 15, Listas: 15, Portais: 15, 'Tópicos': 10 };

/** Prazo de permanência na página principal (diferença de numeração da listagem de espera) */
eadtools.espera = {
	pedirSeteDias: 15,   // diferença menor que isto: pedir 7 dias de permanência
	pedirCincoDias: 30   // diferença maior que isto (com 7 dias): pedir 5 dias
};

/* ------------------------------------------------------------------ *
 * Resumos de edição ($1, $2… conforme o uso em EADtools-passos.js).
 * São conteúdo gravado na wiki, por isso ficam aqui e não nas mensagens.
 * ------------------------------------------------------------------ */
eadtools.resumos = {
	candidatura: 'Encerramento da candidatura: $1',
	revalidacao: 'Encerramento da revalidação: $1',
	estatuto: 'Estatuto: $1 ([[$2|consenso]])',
	estatutoRemovido: 'Estatuto removido: $1 ([[$2|revalidação]])',
	estatutoRebaixado: 'Estatuto rebaixado a $1 ([[$2|revalidação]])',
	marcaRemovida: 'Remoção da marcação de candidatura encerrada ([[$1|$2]])',
	discussao: 'Histórico de qualidade: $1 ([[$2|consenso]])',
	lista: 'Remoção da candidatura encerrada: [[$1]]',
	repertorio: 'Inclusão de [[$1]]',
	repertorioRemocao: 'Remoção de [[$1]] ($2)',
	aleatorio: 'Nova entrada: [[$1]]',
	aleatorioRemocao: 'Remoção de [[$1]] ($2)',
	novocd: 'Novo conteúdo destacado: [[$1]]',
	listagem: 'Inclusão na listagem: [[$1]]',
	listagemColuna: 'Atualização de [[$1]]: $2',
	emDestaque: 'Nova entrada: [[$1]] (n.º $2)',
	arquivo: 'Resumo de apresentação de [[$1]]',
	registro: 'Registro: [[$1]] ($2)',
	topico: 'Criação do tópico $1 ([[$2|consenso]])',
	membro: 'Remoção da marcação do tópico candidato "$1" ([[$2|consenso]])',
	wikidata: 'Emblema na ptwiki: $1 ([[:pt:$2|encerramento]]) #EADtools',
	// Abertura de candidaturas (EADtools-abrir.js)
	abertura: 'Nova candidatura: [[$1]] a $2',
	aberturaLista: 'Nova candidatura: [[$1|$2]] ($3)',
	aberturaAviso: 'Candidato a $1 ([[$2|candidatura]])',
	aberturaArquivo: 'Arquivamento da candidatura anterior, antes da nova candidatura',
	aberturaDiscussao: 'Ligação para a candidatura anterior, arquivada em [[$1]]'
};

/** Rótulos dos resultados (no texto dos resumos e do comentário de conclusão) */
eadtools.rotulosResultado = {
	destacado: { artigo: 'artigo destacado', lista: 'lista destacada', portal: 'portal destacado', topico: 'tópico destacado' },
	bom: { artigo: 'artigo bom', lista: 'lista boa', topico: 'tópico bom' },
	reprovada: 'candidatura reprovada',
	interrompida: 'candidatura interrompida',
	mantido: 'estatuto mantido',
	rebaixado: 'rebaixado a bom',
	removido: 'estatuto removido'
};

/** Comentário de conclusão sugerido (editável no diálogo) */
eadtools.conclusoes = {
	destacado: 'Decorrido o prazo mínimo de avaliação, houve consenso pela promoção a $1. Assim, encerro a candidatura como bem-sucedida.',
	bom: 'Decorrido o prazo mínimo de avaliação, houve consenso pela promoção a $1. Assim, encerro a candidatura como bem-sucedida.',
	reprovada: 'Decorrido o prazo mínimo de avaliação, não houve consenso pela promoção. Assim, encerro a candidatura como malsucedida.',
	mantido: 'Decorrido o prazo de discussão, houve consenso pela manutenção do estatuto.',
	rebaixado: 'Decorrido o prazo de discussão, houve consenso pelo rebaixamento a bom.',
	removido: 'Decorrido o prazo de discussão, houve consenso pela remoção do estatuto.'
};

}( window.eadtools ) );

/* ===== EADtools-analise.js ===== */
/**
 * EADtools — análise e transformação de wikitexto (funções puras)
 *
 * Nada aqui acessa a API nem a página: cada função recebe texto e devolve
 * texto ou dados. Isso permite testar tudo fora do navegador (tests/) e
 * mostrar a prévia de cada edição antes de gravar.
 *
 *   eadtools.datas        datas e horas em português (sempre em UTC)
 *   eadtools.wt           predefinições, parâmetros, títulos e máscaras
 *   eadtools.candidatura  leitura da página de candidatura (prazos, votos, participantes)
 *   eadtools.texto        transformações de cada página (encerramento, listas, tabelas…)
 */
( function ( eadtools ) {
'use strict';

var MESES = [ 'janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho',
		'agosto', 'setembro', 'outubro', 'novembro', 'dezembro' ],
	DIA = 24 * 60 * 60 * 1000;

function semAcento( s ) {
	return String( s || '' ).normalize( 'NFD' ).replace( /[̀-ͯ]/g, '' );
}

function escapeRegExp( s ) {
	return String( s ).replace( /[\\^$.*+?()[\]{}|]/g, '\\$&' );
}

function pad( n ) {
	return ( n < 10 ? '0' : '' ) + n;
}

/* ================================================================== *
 * Datas
 * ================================================================== */
var datas = eadtools.datas = {
	MESES: MESES,

	/** Índice do mês (0–11) pelo nome, sem distinguir acentos e maiúsculas; -1 se não for mês */
	mes: function ( nome ) {
		var n = semAcento( nome ).toLowerCase().trim();

		for ( var i = 0; i < MESES.length; i++ ) {
			if ( semAcento( MESES[ i ] ) === n ) {
				return i;
			}
		}
		return -1;
	},

	nomeMes: function ( i, maiuscula ) {
		var m = MESES[ i ];

		return maiuscula ? m.charAt( 0 ).toUpperCase() + m.slice( 1 ) : m;
	},

	/** "25 de novembro de 2026" */
	data: function ( d ) {
		return d.getUTCDate() + ' de ' + MESES[ d.getUTCMonth() ] + ' de ' + d.getUTCFullYear();
	},

	/** "25 de novembro" */
	dataCurta: function ( d ) {
		return d.getUTCDate() + ' de ' + MESES[ d.getUTCMonth() ];
	},

	/** "20h33min" */
	hora: function ( d ) {
		return pad( d.getUTCHours() ) + 'h' + pad( d.getUTCMinutes() ) + 'min';
	},

	/** "25 de novembro de 2026 às 20h33min (UTC)", como nos encerramentos recentes */
	dataHora: function ( d ) {
		return datas.data( d ) + ' às ' + datas.hora( d ) + ' (UTC)';
	},

	/** "20261125" */
	ymd: function ( d ) {
		return d.getUTCFullYear() + pad( d.getUTCMonth() + 1 ) + pad( d.getUTCDate() );
	},

	lerYmd: function ( s ) {
		var m = /^(\d{4})(\d{2})(\d{2})/.exec( String( s || '' ).trim() );

		return m ? new Date( Date.UTC( +m[ 1 ], +m[ 2 ] - 1, +m[ 3 ] ) ) : null;
	},

	/**
	 * Lê a primeira data por extenso de um texto, com a hora se ela vier antes:
	 * "02h01min '''UTC''' de 17 de novembro de 2025", "20h33min de 25 de novembro de 2026 (UTC)",
	 * "17 de novembro de 2025". Sem hora, 00h00 UTC.
	 * @return {Date|null}
	 */
	ler: function ( texto ) {
		var s = String( texto || '' ).replace( /'''/g, '' ),
			m = /(?:(\d{1,2})h(\d{2})(?:min)?\s*(?:\(?UTC\)?\s*)?(?:de\s+)?)?(\d{1,2})º?\s+de\s+([A-Za-zçÇãÃéÉêÊ]+)\s+de\s+(\d{4})/i.exec( s ),
			mes;

		if ( !m ) {
			return null;
		}
		mes = datas.mes( m[ 4 ] );
		if ( mes < 0 ) {
			return null;
		}
		return new Date( Date.UTC( +m[ 5 ], mes, +m[ 3 ], m[ 1 ] ? +m[ 1 ] : 0, m[ 2 ] ? +m[ 2 ] : 0 ) );
	},

	/** Data sem ano ("2 de janeiro", "{{Nowrap|22 de fevereiro}}") → { dia, mes } ou null */
	lerDiaMes: function ( texto ) {
		var m = /(\d{1,2})\s+de\s+([A-Za-zçÇ]+)/.exec( String( texto || '' ) ),
			mes = m ? datas.mes( m[ 2 ] ) : -1;

		return mes < 0 ? null : { dia: +m[ 1 ], mes: mes };
	},

	/** Expressão das assinaturas: "02h01min de 8 de outubro de 2025 (UTC)" */
	RE_ASSINATURA: /(\d{1,2})h(\d{2})min de (\d{1,2}) de ([a-zçA-ZÇ]+) de (\d{4}) \(UTC\)/g,

	/** Todas as datas de assinatura do texto, com a posição */
	assinaturas: function ( texto ) {
		var re = new RegExp( datas.RE_ASSINATURA.source, 'g' ),
			out = [],
			m,
			mes;

		while ( ( m = re.exec( texto ) ) ) {
			mes = datas.mes( m[ 4 ] );
			if ( mes >= 0 ) {
				out.push( {
					data: new Date( Date.UTC( +m[ 5 ], mes, +m[ 3 ], +m[ 1 ], +m[ 2 ] ) ),
					inicio: m.index,
					fim: m.index + m[ 0 ].length
				} );
			}
		}
		return out;
	},

	somarDias: function ( d, n ) {
		return new Date( d.getTime() + n * DIA );
	},

	/** Dias (com fração) de a até b */
	dias: function ( a, b ) {
		return ( b.getTime() - a.getTime() ) / DIA;
	}
};

/* ================================================================== *
 * Wikitexto: títulos, máscaras, predefinições e parâmetros
 * ================================================================== */

// Nomes do domínio Usuário e Usuário Discussão na pt.wiki (com os nomes alternativos)
var NOMES_USUARIO = [ 'Usuário(a)', 'Usuário', 'Usuária', 'Utilizador(a)', 'Utilizador', 'Utilizadora', 'User', 'U' ],
	NOMES_DISCUSSAO = [ 'Usuário(a) Discussão', 'Usuário Discussão', 'Usuária Discussão', 'Utilizador(a) Discussão',
		'Utilizador Discussão', 'Utilizadora Discussão', 'User talk', 'UD' ];

var wt = eadtools.wt = {
	escapeRegExp: escapeRegExp,
	semAcento: semAcento,

	/** Título normalizado: sem marcas de direção, _ vira espaço, primeira letra maiúscula */
	titulo: function ( t ) {
		var s = String( t || '' ).replace( /[‎‏‪-‮]/g, '' ).replace( /_/g, ' ' )
			.replace( /\s+/g, ' ' ).trim().replace( /^:/, '' );

		return s.charAt( 0 ).toUpperCase() + s.slice( 1 );
	},

	mesmoTitulo: function ( a, b ) {
		return wt.titulo( a ) === wt.titulo( b );
	},

	/** Nome de predefinição normalizado (sem subst:, sem "Predefinição:") */
	nomePredef: function ( n ) {
		return wt.titulo( String( n || '' ).replace( /^\s*(?:safe)?subst\s*:/i, '' )
			.replace( /^\s*(?:Predefinição|Template|Predefinicao)\s*:/i, '' ) );
	},

	/**
	 * Mesmo comprimento do texto, com comentários, <nowiki>, <pre>, <syntaxhighlight>,
	 * <math> e <source> trocados por espaços (as quebras de linha ficam): as posições
	 * continuam valendo no texto original.
	 */
	mascara: function ( texto ) {
		return String( texto || '' ).replace( /<!--[\s\S]*?(?:-->|$)|<(nowiki|pre|syntaxhighlight|source|math)\b[^>]*>[\s\S]*?<\/\1\s*>/gi, function ( m ) {
			return m.replace( /[^\n]/g, ' ' );
		} );
	},

	semComentarios: function ( texto ) {
		return String( texto || '' ).replace( /<!--[\s\S]*?(?:-->|$)/g, '' );
	},

	/**
	 * Todas as predefinições do texto (em qualquer nível), com a posição.
	 * @return {Array} [ { inicio, fim, texto, nome, interno, nivel } ]
	 */
	predefinicoes: function ( texto ) {
		var m = wt.mascara( texto ),
			out = [],
			stack = [],
			i = 0,
			n = m.length,
			inner,
			nome;

		while ( i < n - 1 ) {
			if ( m[ i ] === '{' && m[ i + 1 ] === '{' ) {
				stack.push( i );
				i += 2;
			} else if ( m[ i ] === '}' && m[ i + 1 ] === '}' && stack.length ) {
				var ini = stack.pop();

				inner = texto.slice( ini + 2, i );
				nome = inner.split( '|' )[ 0 ].split( '\n' )[ 0 ];
				out.push( {
					inicio: ini,
					fim: i + 2,
					texto: texto.slice( ini, i + 2 ),
					interno: inner,
					nome: /^\s*#/.test( nome ) ? nome.trim() : wt.nomePredef( nome ),
					nivel: stack.length
				} );
				i += 2;
			} else {
				i++;
			}
		}
		return out.sort( function ( a, b ) {
			return a.inicio - b.inicio;
		} );
	},

	/** Predefinições com algum dos nomes (primeira letra sem distinção de maiúscula) */
	encontrar: function ( texto, nomes, todosNiveis ) {
		var alvo = ( Array.isArray( nomes ) ? nomes : [ nomes ] ).map( wt.nomePredef );

		return wt.predefinicoes( texto ).filter( function ( p ) {
			return ( todosNiveis || p.nivel === 0 ) && alvo.indexOf( p.nome ) !== -1;
		} );
	},

	tem: function ( texto, nomes ) {
		return wt.encontrar( texto, nomes ).length > 0;
	},

	/**
	 * Parâmetros de uma predefinição (o conteúdo entre {{ e }}), respeitando
	 * ligações e predefinições aninhadas. Numerados e nomeados, sem espaços nas pontas.
	 */
	parametros: function ( interno ) {
		var partes = wt.dividir( interno ),
			out = {},
			pos = 0;

		partes.slice( 1 ).forEach( function ( p ) {
			var m = /^\s*([^=]+?)\s*=([\s\S]*)$/.exec( p );

			if ( m && !/[[{]/.test( m[ 1 ] ) ) {
				out[ m[ 1 ] ] = m[ 2 ].trim();
			} else {
				pos++;
				out[ String( pos ) ] = p.trim();
			}
		} );
		return out;
	},

	/** Divide pelos "|" de nível zero (fora de [[ ]] e {{ }}) */
	dividir: function ( s ) {
		var partes = [],
			atual = '',
			chaves = 0,
			colchetes = 0;

		for ( var i = 0; i < s.length; i++ ) {
			var c = s[ i ],
				d = s.slice( i, i + 2 );

			if ( d === '{{' ) {
				chaves++;
				atual += d;
				i++;
			} else if ( d === '}}' && chaves ) {
				chaves--;
				atual += d;
				i++;
			} else if ( d === '[[' ) {
				colchetes++;
				atual += d;
				i++;
			} else if ( d === ']]' && colchetes ) {
				colchetes--;
				atual += d;
				i++;
			} else if ( c === '|' && !chaves && !colchetes ) {
				partes.push( atual );
				atual = '';
			} else {
				atual += c;
			}
		}
		partes.push( atual );
		return partes;
	},

	/**
	 * Remove as predefinições com esses nomes (nível zero). Se a predefinição
	 * ocupava a linha inteira, a linha sai junto.
	 */
	remover: function ( texto, nomes ) {
		var achadas = wt.encontrar( texto, nomes ).sort( function ( a, b ) {
			return b.inicio - a.inicio;
		} );

		achadas.forEach( function ( p ) {
			var ini = p.inicio,
				fim = p.fim,
				iniLinha = texto.lastIndexOf( '\n', ini - 1 ) + 1,
				fimLinha = texto.indexOf( '\n', fim );

			if ( fimLinha === -1 ) {
				fimLinha = texto.length;
			}
			if ( !texto.slice( iniLinha, ini ).trim() && !wt.semComentarios( texto.slice( fim, fimLinha ) ).trim() ) {
				// A linha só tinha a predefinição (e talvez comentários): sai a linha
				texto = texto.slice( 0, iniLinha ) + texto.slice( Math.min( fimLinha + 1, texto.length ) );
			} else {
				texto = texto.slice( 0, ini ) + texto.slice( fim );
			}
		} );
		return texto;
	},

	/** Troca a primeira predefinição com esses nomes pelo texto novo (no mesmo lugar) */
	trocar: function ( texto, nomes, novo ) {
		var p = wt.encontrar( texto, nomes )[ 0 ];

		return p ? texto.slice( 0, p.inicio ) + novo + texto.slice( p.fim ) : texto;
	},

	/**
	 * Valor seguro para um parâmetro de predefinição: "|" fora de ligações e
	 * predefinições vira {{!}} e "}}" solto vira &#125;&#125;. Use parâmetros
	 * nomeados ("1=") quando o valor puder ter "=".
	 */
	seguro: function ( valor ) {
		var s = String( valor === undefined || valor === null ? '' : valor ),
			out = '',
			chaves = 0,
			colchetes = 0;

		for ( var i = 0; i < s.length; i++ ) {
			var d = s.slice( i, i + 2 );

			if ( d === '{{' ) {
				chaves++;
				out += d;
				i++;
			} else if ( d === '}}' ) {
				if ( chaves ) {
					chaves--;
					out += d;
				} else {
					out += '&#125;&#125;';
				}
				i++;
			} else if ( d === '[[' ) {
				colchetes++;
				out += d;
				i++;
			} else if ( d === ']]' && colchetes ) {
				colchetes--;
				out += d;
				i++;
			} else if ( s[ i ] === '|' && !chaves && !colchetes ) {
				out += '{{!}}';
			} else {
				out += s[ i ];
			}
		}
		// Predefinições ou ligações abertas e não fechadas: fecha para não engolir o resto da página
		return out + ( colchetes ? ']]'.repeat( colchetes ) : '' ) + ( chaves ? '}}'.repeat( chaves ) : '' );
	},

	/** Texto do usuário inserido numa linha de lista: sem quebras de linha */
	umaLinha: function ( valor ) {
		return String( valor || '' ).replace( /\s*\n+\s*/g, ' ' ).trim();
	},

	/** Ligação [[Título]] ou [[Título|texto]], com ":" para categorias e ficheiros */
	ligacao: function ( titulo, texto ) {
		var t = wt.titulo( titulo ),
			pre = /^(?:Categoria|Category|Ficheiro|Arquivo|File|Imagem|Image)\s*:/i.test( t ) ? ':' : '';

		return '[[' + pre + t + ( texto && texto !== t ? '|' + texto : '' ) + ']]';
	},

	/** Destinos das ligações internas de um trecho, na ordem */
	destinos: function ( texto ) {
		var re = /\[\[\s*:?([^\]|#\n]+)(?:#[^\]|\n]*)?(?:\|([^\]\n]*))?\]\]/g,
			out = [],
			m;

		while ( ( m = re.exec( texto ) ) ) {
			out.push( { alvo: wt.titulo( m[ 1 ] ), texto: m[ 2 ] !== undefined ? m[ 2 ] : m[ 1 ] } );
		}
		return out;
	},

	/** Expressão que encontra uma ligação de usuário ou de discussão de usuário e captura o nome */
	reUsuario: function ( nomes ) {
		var todos = ( nomes || NOMES_DISCUSSAO.concat( NOMES_USUARIO ) ).slice().sort( function ( a, b ) {
			return b.length - a.length;
		} ).map( function ( n ) {
			return escapeRegExp( n ).replace( /\\? /g, '[ _]+' );
		} );

		// Nome: só caracteres válidos em títulos (sem < > [ ] { } | #)
		return new RegExp( '\\[\\[\\s*:?\\s*(?:' + todos.join( '|' ) + ')\\s*:\\s*([^|\\]\\[\\/#\\n<>{}]+)', 'gi' );
	},

	NOMES_USUARIO: NOMES_USUARIO,
	NOMES_DISCUSSAO: NOMES_DISCUSSAO,

	/** Nomes dos domínios 2 e 3 a partir de wgNamespaceIds (no navegador) */
	nomesDeUsuario: function ( ids ) {
		var nomes = [];

		Object.keys( ids || {} ).forEach( function ( k ) {
			if ( ids[ k ] === 2 || ids[ k ] === 3 ) {
				nomes.push( k.replace( /_/g, ' ' ) );
			}
		} );
		return nomes.length ? nomes.concat( [ 'U', 'UD' ] ) : null;
	},

	/** Primeira imagem do texto: parâmetro de infocaixa ou [[Ficheiro:…]] */
	primeiraImagem: function ( texto ) {
		var t = wt.semComentarios( texto ),
			m = /\|\s*(?:imagem|image|img|imagem1|foto)\s*=\s*(?:\[\[\s*(?:Ficheiro|Arquivo|File|Imagem|Image)\s*:)?\s*([^|\]}\n]+?\.(?:jpe?g|png|gif|svg|tiff?|webp))/i.exec( t ) ||
				/\[\[\s*(?:Ficheiro|Arquivo|File|Imagem|Image)\s*:\s*([^|\]\n]+)/i.exec( t );

		return m ? wt.titulo( m[ 1 ] ) : '';
	},

	/**
	 * Resumo da introdução para a página de arquivo: o primeiro parágrafo da
	 * introdução (como nos resumos existentes), sem predefinições, ficheiros,
	 * referências, tabelas e comentários. Com todos: a introdução inteira.
	 */
	resumoIntroducao: function ( texto, todos ) {
		var intro = wt.introducaoLimpa( texto );

		return todos ? intro : intro.split( /\n\s*\n/ )[ 0 ].trim();
	},

	/** A introdução inteira, limpa (base do resumo) */
	introducaoLimpa: function ( texto ) {
		var t = wt.semComentarios( texto ),
			corte = t.search( /^==[^=]/m );

		if ( corte > 0 ) {
			t = t.slice( 0, corte );
		}
		// Predefinições (de dentro para fora)
		wt.predefinicoes( t ).filter( function ( p ) {
			return p.nivel === 0;
		} ).sort( function ( a, b ) {
			return b.inicio - a.inicio;
		} ).forEach( function ( p ) {
			t = t.slice( 0, p.inicio ) + t.slice( p.fim );
		} );
		t = t
			.replace( /<ref\b[^>/]*\/>/gi, '' )
			.replace( /<ref\b[^>]*>[\s\S]*?<\/ref\s*>/gi, '' )
			.replace( /<(gallery|imagemap|timeline|graph|mapframe|templatestyles)\b[\s\S]*?<\/\1\s*>/gi, '' )
			.replace( /^\{\|[\s\S]*?^\|\}/gm, '' )
			.replace( /__[A-ZÇÃÕÁÉÍÓÚ_]+__/g, '' );
		t = wt.removerFicheiros( t );
		return t.split( '\n' ).map( function ( l ) {
			return l.replace( /[ \t]+$/, '' );
		} ).join( '\n' ).replace( /\n{3,}/g, '\n\n' ).trim();
	},

	/** Remove [[Ficheiro:…]] (com ligações na legenda) */
	removerFicheiros: function ( t ) {
		var re = /\[\[\s*(?:Ficheiro|Arquivo|File|Imagem|Image)\s*:/gi,
			m;

		while ( ( m = re.exec( t ) ) ) {
			var i = m.index + 2,
				nivel = 1;

			while ( i < t.length && nivel ) {
				if ( t.slice( i, i + 2 ) === '[[' ) {
					nivel++;
					i += 2;
				} else if ( t.slice( i, i + 2 ) === ']]' ) {
					nivel--;
					i += 2;
				} else {
					i++;
				}
			}
			t = t.slice( 0, m.index ) + t.slice( i );
			re.lastIndex = m.index;
		}
		return t;
	}
};

/** Aplica $variáveis a um modelo de texto (valores inseridos como estão) */
eadtools.preencher = function ( modelo, vars ) {
	return String( modelo ).replace( /\$([a-zA-Z]+)/g, function ( m, k ) {
		return Object.prototype.hasOwnProperty.call( vars, k ) ? String( vars[ k ] ) : m;
	} );
};

/* ================================================================== *
 * Leitura da página de candidatura
 * ================================================================== */

var RE_ABERTA = /\{\{\s*E[ALPT]D[ _]não[ _]concluída\s*(?:\|[^{}]*)?\}\}/i,
	RE_FECHADA = /\{\{\s*(?:Resultado[ _]E[ALPT]D|Resultado[ _]RAD|Candidatura[ _]interrompida)\s*[|}]/i,
	RE_COMENTARIOS = /^(?:;|={2,4})\s*Comentários\s+e\s+sugestões/im,
	RE_CONCLUSAO = /^(={2,4})\s*Conclusão\s+d[oa]\s+(?:consenso|votação|discussão)\s*\1\s*$/im;

// Marcas de avaliação: predefinições e as versões já substituídas (imagem + texto em negrito)
var VOTOS_PREDEF = {
		'Apoio': 'apoio',
		'A favor': 'apoio',
		'Favor': 'apoio',
		'Não apoio': 'contra',
		'Nao apoio': 'contra',
		'Contra': 'contra',
		'Manter': 'manter',
		'Remover': 'remover',
		'Mudar': 'mudar'
	},
	VOTOS_IMAGEM = {
		support: 'apoio',
		oppose: 'contra',
		keep: 'manter',
		'delete': 'remover',
		redirect: 'mudar'
	};

var candidatura = eadtools.candidatura = {
	RE_ABERTA: RE_ABERTA,
	RE_FECHADA: RE_FECHADA,

	/** Trechos riscados (<s>, <strike>, <del>), como [ início, fim ] */
	riscados: function ( texto ) {
		var re = /<(s|strike|del)\b[^>]*>[\s\S]*?(?:<\/\1\s*>|$)/gi,
			out = [],
			m;

		while ( ( m = re.exec( texto ) ) ) {
			out.push( [ m.index, m.index + m[ 0 ].length ] );
		}
		// Risco aberto sem fechamento vale até o fim da linha
		return out;
	},

	/** Marcas de avaliação do texto, com a posição */
	marcas: function ( texto ) {
		var out = [],
			reImg = /\[\[\s*(?:Imagem|Ficheiro|Arquivo|File|Image)\s*:\s*Symbol[ _](support|oppose|keep|delete|redirect)[ _]vote\.svg[^\]]*\]\]\s*(?:'''([^'\n]*)''')?/gi,
			m;

		wt.predefinicoes( texto ).forEach( function ( p ) {
			var tipo = VOTOS_PREDEF[ p.nome ],
				params;

			if ( !tipo ) {
				return;
			}
			params = wt.parametros( p.interno );
			if ( tipo === 'apoio' && /bo[am]\b/i.test( params[ '1' ] || '' ) ) {
				tipo = 'bom';
			}
			out.push( { tipo: tipo, inicio: p.inicio, fim: p.fim } );
		} );
		while ( ( m = reImg.exec( texto ) ) ) {
			var t = VOTOS_IMAGEM[ m[ 1 ].toLowerCase() ];

			if ( t === 'apoio' && /bo[am]\b/i.test( m[ 2 ] || '' ) ) {
				t = 'bom';
			}
			out.push( { tipo: t, inicio: m.index, fim: m.index + m[ 0 ].length } );
		}
		return out.sort( function ( a, b ) {
			return a.inicio - b.inicio;
		} );
	},

	/**
	 * Assinaturas: cada data de assinatura com o último usuário ligado antes dela
	 * (desde a assinatura anterior).
	 */
	assinaturasComUsuario: function ( texto, nomes ) {
		var datasAss = datas.assinaturas( texto ),
			re = wt.reUsuario( nomes ),
			usuarios = [],
			m,
			out = [],
			anterior = 0;

		while ( ( m = re.exec( texto ) ) ) {
			usuarios.push( { nome: wt.titulo( m[ 1 ] ), pos: m.index } );
		}
		datasAss.forEach( function ( a ) {
			var u = null;

			usuarios.forEach( function ( x ) {
				if ( x.pos >= anterior && x.pos < a.inicio ) {
					u = x;
				}
			} );
			// Só conta se a ligação estiver perto da data (assinatura, não menção no texto)
			if ( u && a.inicio - u.pos <= 700 && texto.slice( u.pos, a.inicio ).indexOf( '\n' ) === -1 ) {
				out.push( { usuario: u.nome, data: a.data, inicio: u.pos, fim: a.fim } );
			}
			anterior = a.fim;
		} );
		return out;
	},

	/**
	 * Lê a página de candidatura.
	 * @param {string} texto
	 * @param {Object} [opts] { titulo, processo (EAD…), nomes (domínios de usuário) }
	 */
	ler: function ( texto, opts ) {
		opts = opts || {};
		var masc = wt.mascara( texto ),
			info = {
				titulo: opts.titulo || '',
				processo: opts.processo || null,
				aberta: RE_ABERTA.test( masc ),
				fechada: RE_FECHADA.test( masc ),
				prazo: null,
				prazoAproximado: false,
				inicio: null,
				indicacao: null,
				proponente: null,
				assuntos: [],
				votos: [],
				riscados: 0,
				contagem: { apoio: 0, bom: 0, contra: 0, manter: 0, remover: 0, mudar: 0 },
				participantes: [],
				ultimoComentario: null,
				temConclusao: RE_CONCLUSAO.test( masc ),
				topico: null
			},
			m,
			iniComent,
			fimComent,
			trecho,
			riscos,
			assinaturas,
			porUsuario = {};

		// Prazo: <onlyinclude>02h01min '''UTC''' de 17 de novembro de 2025</onlyinclude>
		m = /<onlyinclude>([\s\S]*?)<\/onlyinclude>/i.exec( texto );
		if ( m ) {
			info.prazo = datas.ler( m[ 1 ] );
		}
		if ( !info.prazo ) {
			m = RE_ABERTA.exec( masc );
			if ( m ) {
				info.prazo = datas.lerYmd( wt.parametros( m[ 0 ].slice( 2, -2 ) )[ '1' ] );
				info.prazoAproximado = !!info.prazo;
			}
		}
		// Início: "das 02h01min '''UTC''' de 8 de outubro de 2025 até"
		m = /\bdas\s+([\s\S]{0,80}?)\s+até/i.exec( texto );
		if ( m ) {
			info.inicio = datas.ler( m[ 1 ] );
		}

		// Indicação: "* Indicação para: artigo destacado / bom"
		m = /Indicação\s+para\s*:\s*([^\n]*)/i.exec( wt.semComentarios( texto ) );
		if ( m ) {
			var ind = m[ 1 ].toLowerCase(),
				dest = /destacad|destaque/.test( ind ),
				bom = /\bbo[am]\b/.test( ind );

			info.indicacao = dest && bom ? null : ( dest ? 'destacado' : ( bom ? 'bom' : null ) );
		}

		// Página(s) avaliada(s): {{Artigo|X}} antes do proponente, ou o título da seção "== [[X]] =="
		var antesProp = masc.split( /^;\s*Proponente/im )[ 0 ];

		wt.encontrar( antesProp, [ 'Artigo' ], true ).forEach( function ( p ) {
			var a = wt.parametros( p.interno )[ '1' ];

			if ( a && info.assuntos.indexOf( wt.titulo( a ) ) === -1 ) {
				info.assuntos.push( wt.titulo( a ) );
			}
		} );
		if ( !info.assuntos.length ) {
			m = /^==\s*\[\[\s*:?([^\]|\n]+)[^\]\n]*\]\][^=\n]*==\s*$/m.exec( masc );
			if ( m ) {
				info.assuntos.push( wt.titulo( m[ 1 ] ) );
			}
		}

		// Proponente: a primeira assinatura depois de ";Proponente"
		var posProp = masc.search( /^;\s*Proponente/im );

		assinaturas = candidatura.assinaturasComUsuario( texto, opts.nomes );
		if ( posProp >= 0 ) {
			for ( var i = 0; i < assinaturas.length; i++ ) {
				if ( assinaturas[ i ].inicio > posProp ) {
					info.proponente = assinaturas[ i ].usuario;
					if ( !info.inicio ) {
						info.inicio = assinaturas[ i ].data;
					}
					break;
				}
			}
		}

		// Comentários: de "Comentários e sugestões" até "Conclusão do consenso" (ou o fim)
		iniComent = masc.search( RE_COMENTARIOS );
		if ( iniComent < 0 ) {
			m = /^;\s*(?:Período|Prazo)[^\n]*$/im.exec( masc );
			iniComent = m ? m.index + m[ 0 ].length : 0;
		}
		fimComent = masc.slice( iniComent ).search( RE_CONCLUSAO );
		fimComent = fimComent < 0 ? texto.length : iniComent + fimComent;
		trecho = masc.slice( iniComent, fimComent );
		riscos = candidatura.riscados( trecho );

		function riscado( pos ) {
			return riscos.some( function ( r ) {
				return pos >= r[ 0 ] && pos < r[ 1 ];
			} );
		}

		var assTrecho = candidatura.assinaturasComUsuario( texto.slice( iniComent, fimComent ), opts.nomes ),
			marcas = candidatura.marcas( trecho );

		marcas.forEach( function ( v, k ) {
			var prox = marcas[ k + 1 ],
				ass = null;

			// A assinatura do voto é a primeira depois da marca (antes da próxima marca)
			for ( var j = 0; j < assTrecho.length; j++ ) {
				if ( assTrecho[ j ].fim > v.fim && ( !prox || assTrecho[ j ].inicio < prox.inicio || assTrecho[ j ].fim <= prox.inicio ) ) {
					ass = assTrecho[ j ];
					break;
				}
			}
			var voto = {
				tipo: v.tipo,
				usuario: ass ? ass.usuario : null,
				data: ass ? ass.data : null,
				// Posição da marca no texto inteiro (para riscar a avaliação depois)
				inicio: iniComent + v.inicio,
				fim: iniComent + v.fim,
				// Riscado: dentro de <s>…</s> ou com o comentário riscado logo depois ("{{subst:Apoio}} <s>…")
				riscado: riscado( v.inicio ) || /^[\s,.;:'"—–-]*<(?:s|strike|del)\b/i.test( trecho.slice( v.fim, v.fim + 40 ) )
			};

			info.votos.push( voto );
			if ( voto.riscado ) {
				info.riscados++;
			}
		} );

		// Só o último voto válido de cada usuário conta (quem muda de ideia risca ou vota de novo)
		var ultimoVoto = {};

		info.votos.forEach( function ( v, k ) {
			if ( !v.riscado ) {
				ultimoVoto[ v.usuario || ( '?' + k ) ] = v;
			}
		} );
		info.votos.forEach( function ( v ) {
			v.contado = !v.riscado && ultimoVoto[ v.usuario || '' ] === v;
			if ( !v.usuario && !v.riscado ) {
				v.contado = true;
			}
			if ( v.contado ) {
				info.contagem[ v.tipo ]++;
			}
		} );

		assTrecho.forEach( function ( a ) {
			var p = porUsuario[ a.usuario ];

			if ( !p ) {
				p = porUsuario[ a.usuario ] = { usuario: a.usuario, comentarios: 0, primeiro: a.data, ultimo: a.data, votos: [] };
				info.participantes.push( p );
			}
			p.comentarios++;
			if ( a.data > p.ultimo ) {
				p.ultimo = a.data;
			}
			if ( a.data < p.primeiro ) {
				p.primeiro = a.data;
			}
			if ( !info.ultimoComentario || a.data > info.ultimoComentario ) {
				info.ultimoComentario = a.data;
			}
		} );
		info.votos.forEach( function ( v ) {
			if ( v.usuario && porUsuario[ v.usuario ] && v.contado ) {
				porUsuario[ v.usuario ].votos.push( v.tipo );
			}
		} );

		// Tópico: a caixa {{Tópico em destaque}} da proposta
		var top = wt.encontrar( texto, [ 'Tópico em destaque' ] )[ 0 ];

		if ( top ) {
			info.topico = top.texto;
		}
		return info;
	}
};

/* ================================================================== *
 * Transformações
 * ================================================================== */

/** Índice da linha onde começa o rodapé da lista ({{Conteúdo destacado}}, categorias) */
function rodape( linhas, desde ) {
	for ( var i = desde || 0; i < linhas.length; i++ ) {
		if ( /^\s*(?:\{\{\s*(?:Conteúdo destacado|Candidaturas aprovadas)\s*\}\}|\[\[\s*Categoria\s*:|<noinclude>)/i.test( linhas[ i ] ) ) {
			return i;
		}
	}
	return linhas.length;
}

/** Expressão de um título de grupo ("=== $1 ===", ";$1") com o valor dado (ou o padrão) */
function reGrupo( formato, valor ) {
	var partes = String( formato ).split( '$1' );

	return new RegExp( '^\\s*' + partes.map( function ( p ) {
		return escapeRegExp( p.trim() ).replace( /\s+/g, '\\s*' );
	} ).join( '\\s*(?:' + valor + ')\\s*' ) + '\\s*$', 'i' );
}

var RE_MESES = '(?:' + MESES.map( function ( m ) {
	return m + '|' + semAcento( m );
} ).join( '|' ) + ')';

var texto = eadtools.texto = {

	/* ---------------- Página de candidatura ---------------- */

	/**
	 * Encerra a página de candidatura.
	 * @param {string} t
	 * @param {Object} o { topo, conclusao (texto já com ~~~~, ou ''), fecho ('Resultado EAD/2') }
	 */
	fecharCandidatura: function ( t, o ) {
		var masc = wt.mascara( t ),
			m = RE_ABERTA.exec( masc ),
			fecho = '{{' + o.fecho + '}}',
			linhas,
			idx,
			fimSecao,
			j;

		if ( m ) {
			var fim = m.index + m[ 0 ].length,
				fimLinha = t.indexOf( '\n', fim );

			if ( fimLinha === -1 ) {
				fimLinha = t.length;
			}
			// Comentários que seguem a marca na mesma linha ("Substitua por {{Resultado…}}") saem junto
			if ( !wt.semComentarios( t.slice( fim, fimLinha ) ).trim() ) {
				fim = fimLinha;
			}
			t = t.slice( 0, m.index ) + o.topo + t.slice( fim );
		} else {
			t = o.topo + '\n' + t.replace( /^\s+/, '' );
		}

		if ( new RegExp( '\\{\\{\\s*' + escapeRegExp( o.fecho ).replace( /\\? /g, '[ _]' ) + '\\s*\\}\\}', 'i' ).test( wt.mascara( t ) ) ) {
			// Já tem o fecho: só a conclusão, antes dele
			if ( o.conclusao ) {
				t = t.replace( new RegExp( '\\{\\{\\s*' + escapeRegExp( o.fecho ).replace( /\\? /g, '[ _]' ) + '\\s*\\}\\}', 'i' ), o.conclusao + '\n$&' );
			}
			return t;
		}

		linhas = t.split( '\n' );
		idx = -1;
		masc = wt.mascara( t ).split( '\n' );
		for ( j = 0; j < masc.length; j++ ) {
			if ( RE_CONCLUSAO.test( masc[ j ] ) ) {
				idx = j;
				break;
			}
		}
		if ( idx >= 0 ) {
			var nivel = /^(=+)/.exec( linhas[ idx ] )[ 1 ].length,
				corpo;

			fimSecao = linhas.length;
			for ( j = idx + 1; j < linhas.length; j++ ) {
				var h = /^(=+)[^=].*\1\s*$/.exec( masc[ j ] );

				if ( h && h[ 1 ].length <= nivel ) {
					fimSecao = j;
					break;
				}
			}
			// Linhas só com comentários (instruções do modelo) ou vazias saem
			corpo = linhas.slice( idx + 1, fimSecao ).filter( function ( l ) {
				return wt.semComentarios( l ).trim() !== '';
			} );
			var novo = corpo.concat( o.conclusao ? [ o.conclusao ] : [], [ fecho ] );

			linhas.splice.apply( linhas, [ idx + 1, fimSecao - idx - 1 ].concat( novo ) );
			if ( fimSecao < masc.length ) {
				linhas.splice( idx + 1 + novo.length, 0, '' );
			}
			return linhas.join( '\n' );
		}

		// Sem seção de conclusão: entra depois do comentário "INSIRA {{Resultado…/2}}" ou no fim
		var bloco = '=== Conclusão do consenso ===\n' + ( o.conclusao ? o.conclusao + '\n' : '' ) + fecho;

		for ( j = linhas.length - 1; j >= 0; j-- ) {
			if ( /<!--[^>]*INSIRA[^>]*Resultado[^>]*\/2/i.test( linhas[ j ] ) ) {
				linhas.splice( j, 1, bloco );
				return linhas.join( '\n' ).replace( /\s+$/, '' ) + '\n';
			}
		}
		return t.replace( /\s+$/, '' ) + '\n\n' + bloco + '\n';
	},

	/* ---------------- Página avaliada ---------------- */

	/** Acrescenta a predefinição de estatuto no fim (abaixo das categorias) */
	adicionarEstatuto: function ( t, predef ) {
		if ( wt.tem( t, predef ) ) {
			return t;
		}
		return t.replace( /\s+$/, '' ) + '\n\n{{' + predef + '}}';
	},

	/** Estatuto atual pela predefinição na página ('AD', 'AB', 'LD', 'LB', 'PD') ou null */
	estatutoDaPagina: function ( t ) {
		var achado = null;

		wt.predefinicoes( t ).some( function ( p ) {
			if ( p.nivel === 0 && eadtools.predefEstatuto[ p.nome ] ) {
				achado = eadtools.predefEstatuto[ p.nome ];
				return true;
			}
			return false;
		} );
		return achado;
	},

	/* ---------------- Página de discussão ---------------- */

	/** Insere um bloco logo depois dos cabeçalhos de discussão ({{Página de discussão}} etc.) */
	inserirNaDiscussao: function ( t, bloco ) {
		var pos = 0,
			prede = wt.predefinicoes( t ).filter( function ( p ) {
				return p.nivel === 0;
			} ),
			cab = eadtools.cabecalhosDiscussao.map( wt.nomePredef ),
			k = 0;

		if ( !t.trim() ) {
			return bloco;
		}
		while ( true ) {
			var resto = t.slice( pos ),
				espaco = /^\s*/.exec( resto )[ 0 ].length,
				p = prede[ k ];

			while ( p && p.inicio < pos + espaco ) {
				p = prede[ ++k ];
			}
			if ( p && p.inicio === pos + espaco && cab.indexOf( p.nome ) !== -1 ) {
				pos = p.fim;
				k++;
				continue;
			}
			break;
		}
		var resto = t.slice( pos ).replace( /^\s+/, '' );

		if ( !pos ) {
			return bloco + ( resto ? '\n\n' + resto : '' );
		}
		return t.slice( 0, pos ).replace( /\s+$/, '' ) + '\n' + bloco + ( resto ? '\n\n' + resto : '' );
	},

	/** Caixa {{Destacado|data=…|oldid=…}} ou {{Bom|…}} */
	caixaEstatuto: function ( nome, data, oldid, tipo ) {
		return '{{' + nome + '|data=' + data + ( oldid ? '|oldid=' + oldid : '' ) + ( tipo ? '|tipo=' + tipo : '' ) + '}}';
	},

	/**
	 * Lê a {{História do artigo}} da discussão
	 * @return {Object|null} { inicio, fim, acoes: [ { n, codigo, data, ligacao, resultado, oldid } ], estatuto, prefixo, nomeEstatuto }
	 */
	lerHistoria: function ( t ) {
		var p = wt.encontrar( t, [ 'História do artigo', 'Historia do artigo', 'ArticleHistory' ] )[ 0 ],
			params,
			acoes = {},
			prefixo = 'ação';

		if ( !p ) {
			return null;
		}
		params = wt.parametros( p.interno );
		Object.keys( params ).forEach( function ( k ) {
			var m = /^ac?ç[ãa]o(\d+)(.*)$/i.exec( k );

			if ( m ) {
				if ( /^acção/i.test( k ) ) {
					prefixo = 'acção';
				}
				acoes[ m[ 1 ] ] = acoes[ m[ 1 ] ] || { n: +m[ 1 ] };
				acoes[ m[ 1 ] ][ ( m[ 2 ] || 'codigo' ).toLowerCase() ] = params[ k ];
			}
		} );
		return {
			inicio: p.inicio,
			fim: p.fim,
			texto: p.texto,
			acoes: Object.keys( acoes ).map( function ( k ) {
				return acoes[ k ];
			} ).sort( function ( a, b ) {
				return a.n - b.n;
			} ),
			estatuto: params.estatutoatual || params.estatutoactual || '',
			nomeEstatuto: Object.prototype.hasOwnProperty.call( params, 'estatutoactual' ) ? 'estatutoactual' : 'estatutoatual',
			prefixo: prefixo
		};
	},

	/** Linhas de uma ação no estilo do modelo da {{História do artigo}} */
	linhasAcao: function ( n, a, prefixo ) {
		prefixo = prefixo || 'ação';
		// Alinha o "=" logo depois do nome mais longo ("ação1resultado"), como no modelo da documentação
		var largura = ( prefixo + n + 'resultado' ).length;

		function linha( suf, valor ) {
			var nome = prefixo + n + suf;

			return '| ' + nome + new Array( Math.max( 1, largura - nome.length + 1 ) ).join( ' ' ) + ' = ' + valor;
		}
		var out = [
			linha( '', a.codigo ),
			linha( 'data', a.data ),
			linha( 'ligação', a.ligacao ),
			linha( 'resultado', a.resultado )
		];

		if ( a.oldid ) {
			out.push( linha( 'oldid', a.oldid ) );
		}
		return out;
	},

	/** {{História do artigo}} nova, com as ações e o estatuto */
	novaHistoria: function ( acoes, estatuto ) {
		var linhas = [ '{{História do artigo' ];

		acoes.forEach( function ( a, i ) {
			if ( i ) {
				linhas.push( '' );
			}
			linhas = linhas.concat( texto.linhasAcao( i + 1, a ) );
		} );
		linhas.push( '', '| estatutoatual  = ' + estatuto, '}}' );
		return linhas.join( '\n' );
	},

	/** Acrescenta uma ação à {{História do artigo}} existente e troca o estatuto */
	acrescentarAcao: function ( t, acao, estatuto ) {
		var h = texto.lerHistoria( t ),
			bloco,
			linhas,
			ultima = -1,
			n,
			nomeEst,
			temEst = false;

		if ( !h ) {
			return t;
		}
		n = h.acoes.length ? h.acoes[ h.acoes.length - 1 ].n + 1 : 1;
		linhas = h.texto.split( '\n' );
		linhas.forEach( function ( l, i ) {
			if ( /^\s*\|\s*ac?ç[ãa]o\d+/i.test( l ) ) {
				ultima = i;
			}
		} );
		var novas = texto.linhasAcao( n, acao, h.prefixo );

		if ( ultima >= 0 ) {
			linhas.splice.apply( linhas, [ ultima + 1, 0, '' ].concat( novas ) );
		} else {
			linhas.splice.apply( linhas, [ 1, 0 ].concat( novas, [ '' ] ) );
		}
		nomeEst = h.nomeEstatuto;
		linhas = linhas.map( function ( l ) {
			var m = new RegExp( '^(\\s*\\|\\s*' + nomeEst + '\\s*=)\\s*([^|}]*?)(\\s*(?:\\}\\})?)$' ).exec( l );

			if ( m ) {
				temEst = true;
				return m[ 1 ] + ' ' + estatuto + m[ 3 ];
			}
			return l;
		} );
		bloco = linhas.join( '\n' );
		if ( !temEst ) {
			bloco = bloco.replace( /\s*\}\}$/, '\n| ' + nomeEst + '  = ' + estatuto + '\n}}' );
		}
		return t.slice( 0, h.inicio ) + bloco + t.slice( h.fim );
	},

	/**
	 * Ação equivalente a uma caixa {{Destacado}} ou {{Bom}} (para convertê-la em
	 * {{História do artigo}} sem perder a data e a versão).
	 */
	acaoDaCaixa: function ( caixa, assunto, familia ) {
		var p = wt.parametros( caixa.interno ),
			lista = p.tipo === 'lista' || familia === 'lista',
			portal = familia === 'portal',
			bom = caixa.nome === 'Bom',
			prefixo = portal ? 'Wikipédia:Escolha do portal em destaque/' :
				( lista ? 'Wikipédia:Escolha da lista em destaque/' : 'Wikipédia:Escolha do artigo em destaque/' );

		return {
			codigo: portal ? 'EPD' : ( lista ? ( bom ? 'ELB' : 'ELD' ) : ( bom ? 'EAB' : 'EAD' ) ),
			data: p.data || p[ '1' ] || '',
			ligacao: prefixo + wt.titulo( p.link || assunto ),
			resultado: 'promovido',
			oldid: p.oldid || '',
			estatuto: portal ? 'PD' : ( lista ? ( bom ? 'LB' : 'LD' ) : ( bom ? 'AB' : 'AD' ) )
		};
	},

	/**
	 * Registra o resultado na discussão.
	 * - com {{História do artigo}}: acrescenta a ação e troca o estatuto;
	 * - com {{Destacado}}/{{Bom}} e um estatuto novo: converte tudo numa {{História do artigo}};
	 * - promoção sem nada antes: a caixa {{Destacado}}/{{Bom}} (como pedem as instruções);
	 * - reprovação sem nada antes: {{História do artigo}} nova.
	 * @param {Object} o { acao: { codigo, data, ligacao, resultado, oldid }, estatuto, caixa: { nome, tipo }|null, assunto, familia, remover: [nomes] }
	 */
	registrarNaDiscussao: function ( t, o ) {
		var caixas;

		t = t || '';
		if ( o.remover && o.remover.length ) {
			t = wt.remover( t, o.remover );
		}
		if ( texto.lerHistoria( t ) ) {
			// A caixa antiga, se houver junto, sai (a História já registra tudo)
			return texto.acrescentarAcao( wt.remover( t, [ 'Destacado', 'Bom' ] ), o.acao, o.estatuto );
		}
		caixas = wt.encontrar( t, [ 'Destacado', 'Bom' ] );
		if ( caixas.length ) {
			var anteriores = caixas.map( function ( c ) {
					return texto.acaoDaCaixa( c, o.assunto, o.familia );
				} ),
				nova = texto.novaHistoria( anteriores.concat( [ o.acao ] ), o.estatuto );

			t = wt.remover( t, [ 'Destacado', 'Bom' ] );
			return texto.inserirNaDiscussao( t, nova );
		}
		if ( o.caixa ) {
			return texto.inserirNaDiscussao( t, texto.caixaEstatuto( o.caixa.nome, o.acao.data, o.acao.oldid, o.caixa.tipo ) );
		}
		return texto.inserirNaDiscussao( t, texto.novaHistoria( [ o.acao ], o.estatuto ) );
	},

	/* ---------------- Lista de candidaturas abertas ---------------- */

	/**
	 * Remove a linha da candidatura da lista ({{#invoke:ECD|linha|X}} ou {{LinkRAD|X}}).
	 * @return {Object} { texto, removida, tema }
	 */
	removerDaLista: function ( t, titulo, modo ) {
		var linhas = t.split( '\n' ),
			alvo = wt.titulo( titulo ),
			semPortal = alvo.replace( /^Portal:\s*/i, '' ),
			tema = null,
			removida = false;

		for ( var i = 0; i < linhas.length; i++ ) {
			var l = linhas[ i ],
				h = /^==\s*(.*?)\s*==\s*$/.exec( l ),
				m;

			if ( h ) {
				tema = texto.limparTitulo( h[ 1 ] );
			}
			if ( modo === 'rad' ) {
				m = /^\s*\{\{\s*LinkR[ALPT]D\d?\s*\|\s*([^|}]+?)\s*(?:\|[^}]*)?\}\}\s*$/i.exec( l );
			} else {
				m = /^\s*\{\{\s*#invoke:\s*ECD\s*\|\s*linha\s*\|\s*([^|}]+?)\s*\}\}\s*$/i.exec( l );
			}
			if ( m ) {
				var nome = wt.titulo( m[ 1 ] );

				if ( nome === alvo || nome === semPortal || 'Portal:' + nome === alvo ) {
					// Numa tabela com "|-" entre as linhas, o separador que sobraria sai junto
					if ( i > 0 && /^\s*\|-\s*$/.test( linhas[ i - 1 ] ) && ( i + 1 >= linhas.length || /^\s*\|[-}]/.test( linhas[ i + 1 ] ) ) ) {
						linhas.splice( i - 1, 2 );
					} else {
						linhas.splice( i, 1 );
					}
					removida = true;
					break;
				}
			}
		}
		return { texto: linhas.join( '\n' ), removida: removida, tema: removida ? tema : null };
	},

	/** Tema (seção) da candidatura na lista de candidaturas abertas */
	temaNaLista: function ( t, titulo ) {
		return texto.removerDaLista( t, titulo, 'ecd' ).tema;
	},

	/** Título de seção sem ficheiros, âncoras e contagens */
	limparTitulo: function ( s ) {
		var t = wt.removerFicheiros( String( s || '' ) );

		t = t.replace( /\{\{\s*âncora\s*\|[^}]*\}\}/gi, '' ).replace( /\(\d+\)\s*$/, '' )
			.replace( /'''?/g, '' ).replace( /\[\[(?:[^\]|]*\|)?([^\]]*)\]\]/g, '$1' );
		return t.replace( /\s+/g, ' ' ).trim();
	},

	/* ---------------- Repertórios (Artigos destacados/Conteúdo etc.) ---------------- */

	/**
	 * Seções e subtítulos do repertório.
	 * @return {Array} [ { titulo, linha, subs: [ { titulo, linha } ] } ]
	 */
	secoes: function ( t ) {
		var linhas = wt.mascara( t ).split( '\n' ),
			out = [],
			atual = null;

		linhas.forEach( function ( l, i ) {
			var h = /^==\s*([^=].*?)\s*==\s*$/.exec( l ),
				s;

			if ( h ) {
				atual = { titulo: texto.limparTitulo( h[ 1 ] ), linha: i, subs: [] };
				out.push( atual );
				return;
			}
			s = /^(?:===+\s*(.+?)\s*===+|'''([^'\n]+?)'''\s*:?|''([^'\n]+?)''\s*:?)\s*$/.exec( l );
			if ( atual && s ) {
				atual.subs.push( { titulo: texto.limparTitulo( s[ 1 ] || s[ 2 ] || s[ 3 ] ), linha: i } );
			}
		} );
		return out;
	},

	/** Chave de ordenação de um item ("* "[[A|B]]"" → "b") */
	chaveItem: function ( item ) {
		var s = String( item ).replace( /^\s*[*#:]+\s*/, '' ),
			m = /\[\[([^\]|]*)(?:\|([^\]]*))?\]\]/.exec( s ),
			base = m ? ( m[ 2 ] !== undefined ? m[ 2 ] : m[ 1 ] ) : s;

		base = base.replace( /^Portal:/i, '' ).replace( /\{\{[^}]*\|([^|}]+)\}\}/g, '$1' );
		return semAcento( base.replace( /['"“”‘’«»]/g, '' ).replace( /^[^0-9A-Za-zÀ-ÿ]+/, '' ) ).toLowerCase();
	},

	/**
	 * Insere um item no repertório, na seção e subtítulo escolhidos.
	 * @param {Object} o { secao (título), sub (título ou ''), linha ("* [[X]]"), ordenar }
	 * @return {Object} { texto, inserida, motivo }
	 */
	inserirNoRepertorio: function ( t, o ) {
		var linhas = t.split( '\n' ),
			secoes = texto.secoes( t ),
			sec = null,
			inicio,
			fim,
			k,
			alvo = texto.destinoItem( o.linha );

		secoes.forEach( function ( s ) {
			if ( !sec && texto.mesmoTema( s.titulo, o.secao ) ) {
				sec = s;
			}
		} );
		if ( !sec ) {
			return { texto: t, inserida: false, motivo: 'secao' };
		}
		if ( alvo && texto.encontrarItem( t, alvo ) >= 0 ) {
			return { texto: t, inserida: false, motivo: 'existe' };
		}
		var idx = secoes.indexOf( sec ),
			fimSec = idx + 1 < secoes.length ? secoes[ idx + 1 ].linha : rodape( linhas, sec.linha + 1 ),
			sub = null;

		if ( o.sub ) {
			sec.subs.forEach( function ( s ) {
				if ( !sub && texto.limparTitulo( s.titulo ) === texto.limparTitulo( o.sub ) ) {
					sub = s;
				}
			} );
		}
		inicio = ( sub ? sub.linha : sec.linha ) + 1;
		// O grupo vai até o próximo subtítulo (ou o fim da seção)
		fim = fimSec;
		sec.subs.forEach( function ( s ) {
			if ( s.linha >= inicio && s.linha < fim ) {
				fim = s.linha;
			}
		} );
		// Itens do grupo: linhas de lista (ou de transclusão, nos tópicos)
		var itens = [];

		for ( k = inicio; k < fim; k++ ) {
			if ( /^\s*(?:\*|#|\{\{)/.test( linhas[ k ] ) ) {
				itens.push( k );
			}
		}
		var pos;

		if ( !itens.length ) {
			pos = inicio;
		} else if ( o.ordenar === false ) {
			pos = itens[ itens.length - 1 ] + 1;
		} else {
			var chave = texto.chaveItem( o.linha );

			pos = itens[ itens.length - 1 ] + 1;
			for ( k = 0; k < itens.length; k++ ) {
				if ( texto.chaveItem( linhas[ itens[ k ] ] ).localeCompare( chave, 'pt' ) > 0 ) {
					pos = itens[ k ];
					break;
				}
			}
		}
		linhas.splice( pos, 0, o.linha );
		return { texto: linhas.join( '\n' ), inserida: true };
	},

	/** Destino do item de lista ("* "[[A|B]]"" → "A"; "{{Wikipédia:Tópicos destacados/X}}" → essa página) */
	destinoItem: function ( item ) {
		var d = wt.destinos( item )[ 0 ],
			m;

		if ( d ) {
			return d.alvo;
		}
		m = /\{\{\s*([^|}]+?)\s*\}\}/.exec( item );
		return m ? wt.titulo( m[ 1 ] ) : null;
	},

	/** Linha do item cujo destino é o título (-1 se não houver) */
	encontrarItem: function ( t, titulo ) {
		var linhas = wt.mascara( t ).split( '\n' ),
			alvo = wt.titulo( titulo );

		for ( var i = 0; i < linhas.length; i++ ) {
			if ( /^\s*(?:[*#]|\{\{)/.test( linhas[ i ] ) && texto.destinoItem( linhas[ i ] ) === alvo ) {
				return i;
			}
		}
		return -1;
	},

	/** Remove o item do repertório */
	removerDoRepertorio: function ( t, titulo ) {
		var i = texto.encontrarItem( t, titulo ),
			linhas;

		if ( i < 0 ) {
			return { texto: t, removida: false };
		}
		linhas = t.split( '\n' );
		linhas.splice( i, 1 );
		return { texto: linhas.join( '\n' ), removida: true };
	},

	/** Mesmo tema de seção ("Ciência naturais e exatas" × "Ciências naturais e exatas", "Desporto / Esporte" × "Desporto") */
	mesmoTema: function ( a, b ) {
		function norm( s ) {
			return semAcento( texto.limparTitulo( s ) ).toLowerCase().replace( /[^a-z0-9 ]+/g, ' ' ).replace( /\s+/g, ' ' ).trim();
		}
		var x = norm( a ),
			y = norm( b );

		if ( !x || !y ) {
			return false;
		}
		if ( x === y ) {
			return true;
		}
		// Primeira palavra igual (sem plural) e o restante igual, ou uma contida na outra
		var px = x.split( ' ' ),
			py = y.split( ' ' );

		return px[ 0 ].replace( /s$/, '' ) === py[ 0 ].replace( /s$/, '' ) &&
			( px.slice( 1 ).join( ' ' ) === py.slice( 1 ).join( ' ' ) || px.length === 1 || py.length === 1 );
	},

	/** Seção do repertório que corresponde ao tema (ou null) */
	secaoDoTema: function ( t, tema ) {
		var achada = null;

		texto.secoes( t ).forEach( function ( s ) {
			if ( !achada && tema && texto.mesmoTema( s.titulo, tema ) ) {
				achada = s.titulo;
			}
		} );
		return achada;
	},

	/* ---------------- Listas de reprovadas, interrompidas e arquivo da revalidação ---------------- */

	/**
	 * Insere uma linha num registro agrupado por ano e/ou mês.
	 * @param {Object} cfg { ano: '=== $1 ===', mes: ';$1', posicao: 'inicio'|'fim' }
	 * @param {Date} d
	 */
	registrar: function ( t, cfg, d, linha ) {
		var linhas = t.split( '\n' ),
			masc = wt.mascara( t ).split( '\n' ),
			ano = String( d.getUTCFullYear() ),
			mes = datas.nomeMes( d.getUTCMonth(), true ),
			ini = 0,
			fim = rodape( masc ),
			i,
			novo = [];

		function acha( re, de, ate ) {
			for ( var j = de; j < ate; j++ ) {
				if ( re.test( masc[ j ] ) ) {
					return j;
				}
			}
			return -1;
		}

		function inserir( pos, itens ) {
			linhas.splice.apply( linhas, [ pos, 0 ].concat( itens ) );
			masc.splice.apply( masc, [ pos, 0 ].concat( itens ) );
		}

		if ( cfg.ano ) {
			i = acha( reGrupo( cfg.ano, ano ), 0, masc.length );
			if ( i < 0 ) {
				// Ano novo: antes do primeiro ano já listado (o mais recente primeiro)
				var primeiro = acha( reGrupo( cfg.ano, '\\d{4}' ), 0, masc.length );

				novo = [ cfg.ano.replace( '$1', ano ) ];
				if ( cfg.mes ) {
					novo.push( cfg.mes.replace( '$1', mes ) );
				}
				novo.push( linha, '' );
				inserir( primeiro >= 0 ? primeiro : fim, novo );
				return linhas.join( '\n' );
			}
			ini = i + 1;
			var prox = acha( reGrupo( cfg.ano, '\\d{4}' ), ini, masc.length );

			fim = prox >= 0 ? prox : rodape( masc, ini );
		}
		if ( cfg.mes ) {
			i = acha( reGrupo( cfg.mes, mes + '|' + semAcento( mes ) ), ini, fim );
			if ( i < 0 ) {
				// Mês novo: antes do primeiro mês do grupo (o mais recente primeiro)
				var primeiroMes = acha( reGrupo( cfg.mes, RE_MESES ), ini, fim );

				novo = [ cfg.mes.replace( '$1', mes ), linha ];
				if ( primeiroMes >= 0 ) {
					novo.push( '' );
					inserir( primeiroMes, novo );
				} else {
					// Grupo vazio: logo depois do título do ano (ou no fim do texto livre)
					var pos = cfg.ano ? ini : fim;

					while ( !cfg.ano && pos > 0 && !linhas[ pos - 1 ].trim() ) {
						pos--;
					}
					if ( !cfg.ano ) {
						novo.unshift( '' );
						novo.push( '' );
					}
					inserir( pos, novo );
				}
				return linhas.join( '\n' );
			}
			ini = i + 1;
			var proxMes = acha( reGrupo( cfg.mes, RE_MESES ), ini, fim );

			if ( proxMes >= 0 ) {
				fim = proxMes;
			}
		}
		if ( cfg.posicao === 'fim' ) {
			var ult = ini - 1;

			for ( i = ini; i < fim; i++ ) {
				if ( /^\s*[*#]/.test( masc[ i ] ) ) {
					ult = i;
				}
			}
			inserir( ult + 1, [ linha ] );
		} else {
			// Logo depois do título (pulando comentários e linhas vazias de abertura)
			var p = ini;

			while ( p < fim && !/^\s*[*#;=]/.test( masc[ p ] ) && !wt.semComentarios( linhas[ p ] ).trim() ) {
				p++;
			}
			inserir( p < fim && /^\s*[*#]/.test( masc[ p ] ) ? p : ini, [ linha ] );
		}
		return linhas.join( '\n' );
	},

	/** Arquivo anual da revalidação: linha numerada na seção do resultado */
	registrarRevalidacao: function ( t, secao, linha ) {
		var linhas,
			idx = -1,
			fim,
			ult;

		if ( !t.trim() ) {
			t = [ '== Mantidos ==', '', '== Rebaixados a artigo bom ==', '', '== Removidos ==' ].join( '\n' );
		}
		linhas = t.split( '\n' );
		linhas.forEach( function ( l, i ) {
			if ( idx < 0 && new RegExp( '^==\\s*' + escapeRegExp( secao ) + '\\s*==\\s*$', 'i' ).test( l ) ) {
				idx = i;
			}
		} );
		if ( idx < 0 ) {
			return t.replace( /\s+$/, '' ) + '\n\n== ' + secao + ' ==\n' + linha;
		}
		fim = linhas.length;
		for ( var i = idx + 1; i < linhas.length; i++ ) {
			if ( /^==[^=]/.test( linhas[ i ] ) ) {
				fim = i;
				break;
			}
		}
		ult = idx;
		for ( i = idx + 1; i < fim; i++ ) {
			if ( /^\s*#/.test( linhas[ i ] ) ) {
				ult = i;
			}
		}
		linhas.splice( ult + 1, 0, linha );
		return linhas.join( '\n' );
	},

	/** Índice do arquivo da revalidação: "=== 2026 ===\n*[[/2026]]" no fim da lista de anos */
	indiceRevalidacao: function ( t, ano ) {
		if ( new RegExp( '\\[\\[\\s*/' + ano + '\\s*\\]\\]' ).test( t ) ) {
			return t;
		}
		var linhas = t.split( '\n' ),
			ult = -1;

		linhas.forEach( function ( l, i ) {
			if ( /^\s*\*\s*\[\[\s*\/\d{4}\s*\]\]/.test( l ) || /^===\s*\d{4}\s*===\s*$/.test( l ) ) {
				ult = i;
			}
		} );
		var bloco = [ '', '=== ' + ano + ' ===', '*[[/' + ano + ']]' ];

		if ( ult < 0 ) {
			return t.replace( /\s+$/, '' ) + '\n' + bloco.join( '\n' );
		}
		linhas.splice.apply( linhas, [ ult + 1, 0 ].concat( bloco ) );
		return linhas.join( '\n' );
	},

	/**
	 * Página anual nova a partir da do ano anterior: o cabeçalho e o rodapé
	 * ficam (com o ano trocado); as entradas ou as linhas da tabela saem.
	 */
	novaPaginaAnual: function ( anterior, anoAnterior, ano ) {
		var linhas = anterior.split( '\n' ),
			out = [],
			naTabela = false,
			trocar = function ( l ) {
				return l.replace( new RegExp( '\\b' + anoAnterior + '\\b', 'g' ), String( ano ) );
			};

		linhas.forEach( function ( l ) {
			if ( /^\s*\{\|/.test( l ) ) {
				naTabela = true;
				out.push( l );
				return;
			}
			if ( naTabela ) {
				// Da tabela ficam só a abertura, o cabeçalho ("!") e o fecho
				if ( /^\s*\|\}/.test( l ) ) {
					naTabela = false;
					out.push( l );
				} else if ( /^\s*!/.test( l ) ) {
					out.push( l );
				}
				return;
			}
			// Entradas de registro (linhas de lista e títulos de grupo) saem
			if ( /^\s*[*#]/.test( l ) || /^\s*(?:={2,4}[^=].*={2,4}|;\s*\S.*)\s*$/.test( l ) ) {
				return;
			}
			out.push( trocar( l ) );
		} );
		return out.join( '\n' ).replace( /\n{3,}/g, '\n\n' );
	},

	/* ---------------- Tabelas das listagens ---------------- */

	/**
	 * Primeira tabela do texto.
	 * @return {Object|null} { inicio, fim (linha do "|}"), cabecalho: [nomes], linhas: [ { inicio, fim, celulas: [ { linha, atributos, conteudo } ] } ] }
	 */
	tabela: function ( t ) {
		var linhas = t.split( '\n' ),
			tab = null,
			atual = null;

		for ( var i = 0; i < linhas.length; i++ ) {
			var l = linhas[ i ];

			if ( !tab ) {
				if ( /^\s*\{\|/.test( l ) ) {
					tab = { inicio: i, fim: -1, cabecalho: [], linhas: [] };
				}
				continue;
			}
			if ( /^\s*\|\}/.test( l ) ) {
				tab.fim = i;
				if ( atual ) {
					atual.fim = i;
				}
				break;
			}
			if ( /^\s*\|-/.test( l ) ) {
				if ( atual ) {
					atual.fim = i;
				}
				atual = { inicio: i, fim: -1, celulas: [] };
				tab.linhas.push( atual );
				continue;
			}
			if ( /^\s*!/.test( l ) ) {
				l.replace( /^\s*!/, '' ).split( '!!' ).forEach( function ( c ) {
					var partes = wt.dividir( c );

					tab.cabecalho.push( texto.limparTitulo( partes[ partes.length - 1 ].replace( /<br\s*\/?>/gi, ' ' ) ) );
				} );
				continue;
			}
			if ( atual && /^\s*\|/.test( l ) ) {
				var conteudo = l.replace( /^\s*\|/, '' ),
					partes = wt.dividir( conteudo ),
					attr = '';

				if ( partes.length > 1 && /=/.test( partes[ 0 ] ) && !/\[\[|\{\{/.test( partes[ 0 ] ) ) {
					attr = partes[ 0 ];
					conteudo = partes.slice( 1 ).join( '|' );
				}
				atual.celulas.push( { linha: i, atributos: attr.trim(), conteudo: conteudo.trim() } );
			}
		}
		return tab && tab.fim >= 0 ? tab : null;
	},

	/** Último número da tabela e a largura usada ("0650" → { numero: 650, largura: 4 }) */
	ultimoNumero: function ( t ) {
		var tab = texto.tabela( t ),
			ult = null;

		( tab ? tab.linhas : [] ).forEach( function ( r ) {
			var c = r.celulas[ 0 ],
				m = c && /^(\d+)$/.exec( c.conteudo );

			if ( m ) {
				ult = { numero: +m[ 1 ], largura: m[ 1 ].length };
			}
		} );
		return ult;
	},

	numeroFormatado: function ( n, largura ) {
		var s = String( n );

		while ( s.length < ( largura || 0 ) ) {
			s = '0' + s;
		}
		return s;
	},

	/** Insere uma linha (texto que começa em "|-") antes do "|}" da primeira tabela */
	inserirLinhaTabela: function ( t, linha ) {
		var tab = texto.tabela( t ),
			linhas;

		if ( !tab ) {
			return null;
		}
		linhas = t.split( '\n' );
		linhas.splice( tab.fim, 0, linha );
		return linhas.join( '\n' );
	},

	/** Linha da tabela cuja célula liga ao título */
	linhaDoTitulo: function ( tab, titulo ) {
		var alvo = wt.titulo( titulo ),
			achada = null;

		( tab ? tab.linhas : [] ).forEach( function ( r ) {
			if ( !achada && r.celulas.some( function ( c ) {
				return wt.destinos( c.conteudo ).some( function ( d ) {
					return d.alvo === alvo;
				} );
			} ) ) {
				achada = r;
			}
		} );
		return achada;
	},

	/**
	 * Troca o conteúdo de uma coluna (pelo nome do cabeçalho) na linha do título.
	 * @return {Object} { texto, trocada }
	 */
	atualizarColuna: function ( t, titulo, coluna, valor ) {
		var tab = texto.tabela( t ),
			r = texto.linhaDoTitulo( tab, titulo ),
			k = -1,
			linhas;

		if ( !r ) {
			return { texto: t, trocada: false };
		}
		tab.cabecalho.forEach( function ( c, i ) {
			if ( k < 0 && semAcento( c ).toLowerCase().indexOf( semAcento( coluna ).toLowerCase() ) === 0 ) {
				k = i;
			}
		} );
		if ( k < 0 || !r.celulas[ k ] ) {
			return { texto: t, trocada: false };
		}
		linhas = t.split( '\n' );
		var c = r.celulas[ k ];

		linhas[ c.linha ] = '| ' + ( c.atributos ? c.atributos + '|' : '' ) + valor;
		return { texto: linhas.join( '\n' ), trocada: true };
	},

	/**
	 * Datas da listagem de espera (coluna "Semana"), com o ano deduzido pela sequência.
	 * @return {Array} [ { numero, data: Date, titulo } ]
	 */
	datasDaEspera: function ( t, anoPagina ) {
		var tab = texto.tabela( t ),
			ano = anoPagina,
			mesAnterior = -1,
			out = [];

		( tab ? tab.linhas : [] ).forEach( function ( r ) {
			var num = r.celulas[ 0 ] && /^(\d+)$/.exec( r.celulas[ 0 ].conteudo ),
				dm = r.celulas[ 2 ] && datas.lerDiaMes( r.celulas[ 2 ].conteudo ),
				destino = r.celulas[ 1 ] && wt.destinos( r.celulas[ 1 ].conteudo ).pop();

			if ( !num || !dm ) {
				return;
			}
			if ( mesAnterior >= 0 && dm.mes < mesAnterior ) {
				ano++;
			}
			mesAnterior = dm.mes;
			out.push( { numero: +num[ 1 ], data: new Date( Date.UTC( ano, dm.mes, dm.dia ) ), titulo: destino ? destino.alvo : '' } );
		} );
		return out;
	},

	/* ---------------- Aleatórios ({{#switch: {{Rand|N}} |0 = A |1 = B …}}) ---------------- */

	/** Entradas numeradas do aleatório */
	entradasAleatorio: function ( t ) {
		var re = /^\|\s*(\d+)\s*=\s*(.*?)\s*$/gm,
			out = [],
			m;

		while ( ( m = re.exec( t ) ) ) {
			out.push( { chave: +m[ 1 ], titulo: m[ 2 ], inicio: m.index, fim: m.index + m[ 0 ].length } );
		}
		return out;
	},

	/**
	 * Acrescenta uma entrada no fim e atualiza o {{Rand|N}} (que fica com o maior número,
	 * como a comunidade já faz).
	 * @return {Object} { texto, chave, avisos: [] }
	 */
	adicionarAleatorio: function ( t, titulo ) {
		var ent = texto.entradasAleatorio( t ),
			avisos = [],
			max = -1,
			linhaMax = null,
			vistas = {},
			rand = /\{\{\s*Rand\s*\|\s*(\d+)\s*\}\}/i.exec( t );

		if ( ent.some( function ( e ) {
			return wt.mesmoTitulo( e.titulo, titulo );
		} ) ) {
			return { texto: t, chave: null, avisos: [ 'existe' ] };
		}
		ent.forEach( function ( e ) {
			if ( vistas[ e.chave ] ) {
				avisos.push( 'duplicada:' + e.chave );
			}
			vistas[ e.chave ] = true;
			if ( e.chave > max ) {
				max = e.chave;
			}
			if ( e.chave === max ) {
				linhaMax = e;
			}
		} );
		if ( rand && +rand[ 1 ] !== max ) {
			avisos.push( 'rand:' + rand[ 1 ] + ':' + max );
		}
		var chave = max + 1,
			nova = '|' + chave + ' = ' + titulo,
			pos = linhaMax ? linhaMax.fim : t.search( /\n?\}\}/ );

		t = t.slice( 0, pos ) + '\n' + nova + t.slice( pos );
		if ( rand ) {
			t = t.replace( /\{\{\s*Rand\s*\|\s*\d+\s*\}\}/i, '{{Rand|' + chave + '}}' );
		}
		return { texto: t, chave: chave, avisos: avisos };
	},

	/**
	 * Tira uma entrada: a última passa para o lugar dela (diferença mínima) e o
	 * {{Rand|N}} diminui.
	 */
	removerAleatorio: function ( t, titulo ) {
		var ent = texto.entradasAleatorio( t ),
			alvo = null,
			ultima = null;

		ent.forEach( function ( e ) {
			if ( !alvo && wt.mesmoTitulo( e.titulo, titulo ) ) {
				alvo = e;
			}
			if ( !ultima || e.chave >= ultima.chave ) {
				ultima = e;
			}
		} );
		if ( !alvo ) {
			return { texto: t, removida: false };
		}
		if ( alvo !== ultima ) {
			// Primeiro a última linha (mais abaixo), depois a do alvo
			var ini = t.lastIndexOf( '\n', ultima.inicio - 1 );

			t = t.slice( 0, ini < 0 ? ultima.inicio : ini ) + t.slice( ultima.fim );
			t = t.slice( 0, alvo.inicio ) + '|' + alvo.chave + ' = ' + ultima.titulo + t.slice( alvo.fim );
		} else {
			var ini2 = t.lastIndexOf( '\n', alvo.inicio - 1 );

			t = t.slice( 0, ini2 < 0 ? alvo.inicio : ini2 ) + t.slice( alvo.fim );
		}
		t = t.replace( /\{\{\s*Rand\s*\|\s*(\d+)\s*\}\}/i, function ( m, n ) {
			return '{{Rand|' + Math.max( 0, ultima.chave - 1 ) + '}}';
		} );
		return { texto: t, removida: true };
	},

	/**
	 * Portal destacado aleatório: entrada com imagem e o "max" atualizado.
	 */
	adicionarPortalAleatorio: function ( t, nome, imagem ) {
		var re = /<includeonly>\|<\/includeonly>(\d+)<includeonly>=<\/includeonly>/g,
			m,
			max = 0,
			fimUltima = -1;

		if ( t.indexOf( '[[Portal:' + nome + ']]' ) !== -1 ) {
			return { texto: t, chave: null, avisos: [ 'existe' ] };
		}
		while ( ( m = re.exec( t ) ) ) {
			max = Math.max( max, +m[ 1 ] );
		}
		var bigs = /<big>'''\[\[Portal:[^\]]+\]\]'''<\/big>/g;

		while ( ( m = bigs.exec( t ) ) ) {
			fimUltima = m.index + m[ 0 ].length;
		}
		if ( fimUltima < 0 ) {
			return { texto: t, chave: null, avisos: [ 'formato' ] };
		}
		var chave = max + 1,
			entrada = '\n<includeonly>|</includeonly>' + chave + '<includeonly>=</includeonly><imagemap>Ficheiro:' + imagem + '|100x100px|' + nome +
				'\nrect 0 0 9000 9000 [[Portal:' + nome + ']]\ndesc none</imagemap>\n<big>\'\'\'[[Portal:' + nome + '|' + nome + ']]\'\'\'</big>';

		t = t.slice( 0, fimUltima ) + entrada + t.slice( fimUltima );
		t = t.replace( /\{\{\{max\|\d+\}\}\}/, '{{{max|' + chave + '}}}' );
		return { texto: t, chave: chave, avisos: [] };
	},

	/* ---------------- NovoCD e Em destaque/listagem ---------------- */

	/**
	 * Põe o item no topo do bloco da NovoCD e tira o excedente do fim.
	 * @return {Object} { texto, anteriores: [itens antes da inclusão], inserida }
	 */
	adicionarNovoCD: function ( t, bloco, item, limite ) {
		var linhas = t.split( '\n' ),
			idx = -1,
			itens = [],
			alvo = texto.destinoItem( item );

		linhas.forEach( function ( l, i ) {
			if ( idx < 0 && new RegExp( '<!--\\s*' + escapeRegExp( bloco ) + '\\s*\\(' ).test( l ) ) {
				idx = i;
			}
		} );
		if ( idx < 0 ) {
			return { texto: t, anteriores: [], inserida: false };
		}
		for ( var i = idx + 1; i < linhas.length && /^\s*\*/.test( linhas[ i ] ); i++ ) {
			itens.push( linhas[ i ] );
		}
		var anteriores = itens.map( function ( l ) {
			return l.replace( /^\s*\*\s*/, '' );
		} );

		if ( alvo && itens.some( function ( l ) {
			return texto.destinoItem( l ) === alvo;
		} ) ) {
			return { texto: t, anteriores: anteriores, inserida: false };
		}
		var novos = [ '* ' + item ].concat( itens ).slice( 0, limite || 15 );

		linhas.splice.apply( linhas, [ idx + 1, itens.length ].concat( novos ) );
		return { texto: linhas.join( '\n' ), anteriores: anteriores, inserida: true };
	},

	/** Predefinição:Em destaque/listagem: "| N = Título" antes do fecho do #switch */
	adicionarEmDestaque: function ( t, numero, titulo ) {
		var re = /^\|\s*(\d+)\s*=\s*(.*?)\s*$/gm,
			m,
			ult = null,
			max = 0;

		while ( ( m = re.exec( t ) ) ) {
			if ( wt.mesmoTitulo( m[ 2 ], titulo ) ) {
				return { texto: t, inserida: false, aviso: 'existe' };
			}
			ult = m;
			max = Math.max( max, +m[ 1 ] );
		}
		var linha = '| ' + numero + ' = ' + titulo;

		if ( ult ) {
			var fim = ult.index + ult[ 0 ].length;

			return {
				texto: t.slice( 0, fim ) + '\n' + linha + t.slice( fim ),
				inserida: true,
				aviso: numero !== max + 1 ? 'numero:' + max : null
			};
		}
		return { texto: t.replace( /(\n?\s*\|?\s*\}\}\s*<\/includeonly>)/, '\n' + linha + '$1' ), inserida: true, aviso: null };
	},

	/* ---------------- Arquivos (resumos de apresentação) ---------------- */

	/**
	 * Texto da página de arquivo.
	 * @param {string} formato 'AD', 'AB', 'LD' ou 'LB'
	 * @param {Object} o { titulo, resumo, imagem, legenda, recentes: [itens] }
	 */
	paginaArquivo: function ( formato, o ) {
		var resumo = ( o.resumo || '' ).trim() || '<!-- Coloque aqui o resumo da introdução -->',
			cat = {
				AD: 'artigos destacados',
				AB: 'artigos bons',
				LD: 'listas destacadas',
				LB: 'listas boas'
			}[ formato ],
			rodapeCat = '<noinclude>\n[[Categoria:!Resumos de apresentação de ' + cat + '|{{SUBPAGENAME}}]]\n</noinclude>';

		if ( formato === 'AD' ) {
			var recentes = ( o.recentes || [] ).slice( 0, 3 );

			return [
				o.imagem ? '<imagemap>' : '<!-- <imagemap>',
				'Ficheiro:' + ( o.imagem || 'Coloque aqui o nome do ficheiro' ) + '|150px|borda|direita',
				'default [[' + o.titulo + ']]',
				o.imagem ? '</imagemap>' : '</imagemap> -->',
				resumo + ' {{ADCOMPLETO|' + o.titulo + '}}',
				'',
				'{{ADlistarecente|'
			].concat( recentes.map( function ( r ) {
				return '* ' + r;
			} ), [ '}}' + rodapeCat ] ).join( '\n' );
		}
		if ( formato === 'AB' ) {
			return resumo + '\n<div style="text-align:right;margin-right:10px;margin-bottom:4px;">\'\'\'[[' + o.titulo + '|Leia o conteúdo completo...]]\'\'\'</div>' + rodapeCat;
		}
		if ( formato === 'LD' ) {
			return ( o.imagem ? '[[Ficheiro:' + o.imagem + '|miniatura|direita|' + ( o.legenda || '' ) + ']]\n' : '' ) +
				resumo + '<div style="text-align:right;margin-right:10px;margin-bottom:4px;">\'\'\'[[' + o.titulo + '|Leia mais...]]\'\'\'</div>\n' + rodapeCat;
		}
		return ( o.imagem ? '[[Ficheiro:' + o.imagem + '|miniatura|direita|' + ( o.legenda || '' ) + ']]\n' : '' ) +
			resumo + " ('''[[" + o.titulo + "|leia mais...]]''') " + rodapeCat;
	},

	/* ---------------- Avaliação ---------------- */

	/**
	 * Insere uma avaliação no fim da seção de comentários (antes de "Conclusão do
	 * consenso" ou do comentário "INSIRA {{Resultado…/2}}"), num parágrafo novo.
	 */
	inserirAvaliacao: function ( t, linha ) {
		var linhas = t.split( '\n' ),
			masc = wt.mascara( t ).split( '\n' ),
			alvo = -1,
			i;

		for ( i = 0; i < masc.length; i++ ) {
			if ( RE_CONCLUSAO.test( masc[ i ] ) ) {
				alvo = i;
				break;
			}
		}
		if ( alvo < 0 ) {
			for ( i = linhas.length - 1; i >= 0; i-- ) {
				if ( /<!--[^>]*INSIRA[^>]*Resultado[^>]*\/2/i.test( linhas[ i ] ) ) {
					alvo = i;
					break;
				}
			}
		}
		if ( alvo < 0 ) {
			return t.replace( /\s+$/, '' ) + '\n\n' + linha + '\n';
		}
		// Depois da última linha com conteúdo antes do alvo, com uma linha vazia antes e depois
		var ult = alvo - 1;

		while ( ult >= 0 && !linhas[ ult ].trim() ) {
			ult--;
		}
		linhas.splice( ult + 1, alvo - ult - 1, '', linha, '' );
		return linhas.join( '\n' );
	},

	/**
	 * Risca uma avaliação como pedem as instruções: a predefinição passa a
	 * {{subst:…}} e o comentário da mesma linha fica entre <s> e </s>.
	 * @param {Object} voto { inicio, fim } (de eadtools.candidatura.ler)
	 */
	riscarAvaliacao: function ( t, voto ) {
		var iniLinha = t.lastIndexOf( '\n', voto.inicio - 1 ) + 1,
			fimLinha = t.indexOf( '\n', voto.fim ),
			marca = t.slice( voto.inicio, voto.fim ),
			resto;

		if ( fimLinha < 0 ) {
			fimLinha = t.length;
		}
		resto = t.slice( voto.fim, fimLinha );
		if ( /^\{\{/.test( marca ) && !/^\{\{\s*(?:safe)?subst:/i.test( marca ) ) {
			marca = marca.replace( /^\{\{\s*/, '{{subst:' );
		}
		// Já riscada: nada a fazer
		if ( /^\s*<(?:s|strike|del)\b/i.test( resto ) ) {
			return t;
		}
		return t.slice( 0, voto.inicio ) + marca + ( resto.trim() ? ' <s>' + resto.trim() + '</s>' : '' ) + t.slice( fimLinha );
	},

	/* ---------------- Tópicos ---------------- */

	/** Caixa {{Tópico em destaque}} da proposta, com o estatuto */
	paginaTopico: function ( caixa, estatuto ) {
		var t = String( caixa || '' ).replace( /^\{\{\s*subst:/i, '{{' );

		if ( /\|\s*estatuto\s*=/.test( t ) ) {
			return t.replace( /(\|\s*estatuto\s*=)[^|}\n]*/, '$1 ' + estatuto );
		}
		return t.replace( /\s*\}\}\s*$/, '\n |estatuto= ' + estatuto + '\n}}' );
	}
};

}( window.eadtools ) );

/* ===== EADtools-passos.js ===== */
/**
 * EADtools — etapas de cada encerramento
 *
 * eadtools.passos.planejar( dados, escolha ) devolve a lista de etapas de um
 * encerramento. Cada etapa diz qual página muda e como (aplicar: texto atual →
 * texto novo), sem acessar a API: o diálogo usa a mesma lista para a prévia
 * (diff de cada página) e para gravar, e os testes a usam com páginas reais.
 *
 * Etapa: {
 *   id, grupo, rotulo, titulo,
 *   tipo: 'editar' (página existente) | 'criar' (página nova; se existir, é pulada)
 *         | 'editarOuCriar' | 'wikidata' | 'manual',
 *   marcada (padrão), critica (se falhar, as seguintes não rodam),
 *   aplicar( texto, ctx, info ) → { texto, resumo, avisos } ou null (sem alteração),
 *   depois( resultado, ctx ), titulos (outras páginas que aplicar lê em ctx.paginas),
 *   wikidata: { item, titulo, emblemas, remover }, texto (etapa manual), ligacoes
 * }
 *
 * dados: { proc, pagina, subpagina, cand, assuntos: [ { titulo, nome, existe, texto, revid,
 *   estatuto, discussao: { titulo, existe, texto }, item, imagem } ], lista: { titulo, texto },
 *   membros: [títulos] (ETD), listagemAnterior: { titulo } }
 * escolha: { resultado, conclusao, motivo, secao, sub, forma, dataEspera (Date), resumo,
 *   imagem, legenda, wikidata, imagemPortal, exSecao, exSub, bomSecao, bomSub, conclusaoAssinada }
 */
/* global $ */
( function ( eadtools ) {
'use strict';

var wt = eadtools.wt,
	datas = eadtools.datas,
	tx = eadtools.texto;

function fmt( modelo ) {
	var args = [].slice.call( arguments, 1 );

	return String( modelo ).replace( /\$(\d+)/g, function ( m, n ) {
		return args[ n - 1 ] === undefined ? m : String( args[ n - 1 ] );
	} );
}

function resumo( chave ) {
	return fmt.apply( null, [ eadtools.resumos[ chave ] ].concat( [].slice.call( arguments, 1 ) ) );
}

/** Rótulo do resultado para a família ("artigo destacado", "lista boa"…) */
function rotulo( resultado, familia ) {
	var r = eadtools.rotulosResultado[ resultado ];

	return typeof r === 'object' ? ( r[ familia ] || r.artigo ) : r;
}

/** Página de discussão de um título (domínios usados pelos processos) */
function discussaoDe( titulo ) {
	var t = wt.titulo( titulo ),
		m = /^(Portal|Wikipédia|Predefinição|Categoria|Anexo)\s*:\s*(.*)$/.exec( t );

	if ( m ) {
		return m[ 1 ] + ' Discussão:' + m[ 2 ];
	}
	return 'Discussão:' + t;
}

/** "Portal:X" → "X"; "Wikipédia:Tópicos destacados/X" → "X" */
function nomeCurto( titulo ) {
	return wt.titulo( titulo ).replace( /^Portal:\s*/i, '' ).replace( /^Wikipédia:Tópicos (?:destacados|bons)\//i, '' );
}

/** URL de uma versão, como nas listagens ("Título_verde&oldid=73550237") */
function urlVersao( titulo, oldid ) {
	var t = encodeURIComponent( wt.titulo( titulo ).replace( / /g, '_' ) )
		.replace( /%2F/g, '/' ).replace( /%3A/g, ':' ).replace( /%28/g, '(' ).replace( /%29/g, ')' )
		.replace( /%2C/g, ',' ).replace( /%27/g, "'" );

	return 'https://pt.wikipedia.org/w/index.php?title=' + t + '&oldid=' + oldid;
}

function oldidDe( ctx, a ) {
	return ( ctx.oldid && ctx.oldid[ a.titulo ] ) || a.revid || '';
}

/* ------------------------------------------------------------------ *
 * Peças comuns
 * ------------------------------------------------------------------ */

/**
 * Situação da listagem de espera (AD): o próximo número, a próxima data (a última + 7 dias)
 * e o artigo que está agora na página principal (a última data já alcançada).
 * @param {Object} paginas { título: { exists, text } } com a listagem do ano e as anteriores
 * @return {Object} { proximaData, ultimo: { numero, data, titulo }, atual: { numero, … } , diferenca }
 */
function situacaoEspera( paginas, ano, agora, modelo ) {
	var linhas = [];

	modelo = modelo || eadtools.estatutos.AD.listagem;
	for ( var y = ano - 2; y <= ano; y++ ) {
		var p = paginas && paginas[ modelo.replace( '$ano', y ) ];

		if ( p && p.exists ) {
			linhas = linhas.concat( tx.datasDaEspera( p.text, y ) );
		}
	}
	if ( !linhas.length ) {
		return null;
	}
	var ultimo = linhas[ linhas.length - 1 ],
		atual = null;

	linhas.forEach( function ( l ) {
		if ( l.data <= agora ) {
			atual = l;
		}
	} );
	// Uma semana depois da última data; se a fila acabou, a próxima semana no mesmo ritmo
	var proxima = datas.somarDias( ultimo.data, 7 );

	while ( proxima < agora ) {
		proxima = datas.somarDias( proxima, 7 );
	}
	return {
		ultimo: ultimo,
		atual: atual,
		proximaData: proxima,
		diferenca: atual ? ultimo.numero + 1 - atual.numero : null
	};
}

/** Linha de topo da candidatura encerrada */
function topoCandidatura( proc, escolha, ctx, dados ) {
	var d = datas.dataHora( ctx.agora ),
		res = escolha.resultado,
		par = proc.parametroData === '1' ? '1=' : 'data=',
		tipo = '',
		ex = '';

	if ( proc.revalidacao ) {
		var bom = dados.assuntos.length && dados.assuntos.every( function ( a ) {
			return a.estatuto && eadtools.estatutos[ a.estatuto ] && eadtools.estatutos[ a.estatuto ].nivel === 'bom';
		} );

		ex = bom ? '|ex=bom' : '';
		tipo = { mantido: bom ? '2' : '1', rebaixado: '2', removido: '', interrompida: bom ? '2' : '1' }[ res ];
		tipo = '|tipo=' + tipo;
	} else if ( res === 'destacado' ) {
		tipo = '|tipo=1';
	} else if ( res === 'bom' ) {
		tipo = '|tipo=2';
	} else if ( res === 'reprovada' && proc.tipoReprovada ) {
		tipo = '|tipo=' + proc.tipoReprovada;
	}
	var topo = '{{' + proc.resultado + ex + '|' + par + d + tipo + '}}';

	if ( res === 'interrompida' ) {
		var motivo = wt.umaLinha( escolha.motivo );

		topo += '\n{{Candidatura interrompida|' + ( /=/.test( motivo ) ? '1=' + wt.seguro( motivo ) + '|2=' : wt.seguro( motivo ) + '|' ) + ctx.assinatura + '}}';
	}
	return topo;
}

/** Comentário de conclusão, com a assinatura */
function conclusaoAssinada( escolha, ctx ) {
	var c = String( escolha.conclusao || '' ).trim().replace( /\s*-*\s*~{3,5}\s*$/, '' );

	return c ? c + ' ' + ctx.assinatura : '';
}

function passoCandidatura( dados, escolha ) {
	var proc = dados.proc;

	return {
		id: 'candidatura',
		grupo: 'candidatura',
		titulo: dados.pagina,
		tipo: 'editar',
		critica: true,
		marcada: true,
		rotulo: eadtools.msg( 'passo-candidatura' ),
		aplicar: function ( t, ctx ) {
			if ( !eadtools.candidatura.RE_ABERTA.test( wt.mascara( t ) ) && eadtools.candidatura.RE_FECHADA.test( wt.mascara( t ) ) ) {
				throw new Error( eadtools.msg( 'erro-ja-encerrada' ) );
			}
			return {
				texto: tx.fecharCandidatura( t, {
					topo: topoCandidatura( proc, escolha, ctx, dados ),
					conclusao: conclusaoAssinada( escolha, ctx ),
					fecho: proc.resultado2
				} ),
				resumo: resumo( proc.revalidacao ? 'revalidacao' : 'candidatura', rotulo( escolha.resultado, proc.familia ) )
			};
		}
	};
}

function passoLista( dados ) {
	var proc = dados.proc,
		alvo = proc.revalidacao ? dados.subpagina : dados.assuntos[ 0 ].titulo;

	return {
		id: 'lista',
		grupo: 'listas',
		titulo: proc.lista,
		tipo: 'editar',
		marcada: true,
		rotulo: eadtools.msg( 'passo-lista' ),
		aplicar: function ( t ) {
			var r = tx.removerDaLista( t, alvo, proc.linhaLista );

			if ( !r.removida && proc.revalidacao ) {
				r = tx.removerDaLista( t, alvo.replace( /^Tópicos destacados\//, '' ), proc.linhaLista );
			}
			return r.removida ? { texto: r.texto, resumo: resumo( 'lista', dados.pagina ) } : { texto: t, avisos: [ eadtools.msg( 'aviso-nao-esta-na-lista' ) ] };
		}
	};
}

/** Remove as marcas de candidatura/revalidação da página avaliada e ajusta a predefinição de estatuto */
function passoPagina( dados, a, o ) {
	return {
		id: 'pagina:' + a.titulo,
		grupo: 'pagina',
		titulo: a.titulo,
		tipo: 'editar',
		marcada: true,
		rotulo: o.rotulo,
		aplicar: function ( t ) {
			var n = wt.remover( t, eadtools.marcasCandidatura );

			if ( o.remover ) {
				n = wt.remover( n, o.remover );
			}
			if ( o.trocar ) {
				n = wt.tem( n, o.trocar.de ) ? wt.trocar( n, o.trocar.de, '{{' + o.trocar.para + '}}' ) : tx.adicionarEstatuto( n, o.trocar.para );
			}
			if ( o.adicionar ) {
				n = tx.adicionarEstatuto( n, o.adicionar );
			}
			return n === t ? null : { texto: n, resumo: o.resumo };
		},
		depois: function ( r, ctx, info ) {
			ctx.oldid = ctx.oldid || {};
			ctx.oldid[ a.titulo ] = ( r && r.newrevid ) || ( info && info.revid ) || a.revid;
		}
	};
}

/** Registro na discussão (História do artigo ou caixa) */
function passoDiscussao( dados, a, o ) {
	var dt = a.discussao ? a.discussao.titulo : discussaoDe( a.titulo );

	return {
		id: 'discussao:' + a.titulo,
		grupo: 'discussao',
		titulo: dt,
		tipo: 'editarOuCriar',
		marcada: o.marcada !== false,
		rotulo: o.rotulo,
		aplicar: function ( t, ctx, info ) {
			var n = o.aplicar( t || '', ctx );

			if ( info && !info.exists && /^Discussão:/.test( dt ) && !/\{\{\s*(?:Página de discussão|PD)\b/i.test( n ) ) {
				n = '{{Página de discussão}}\n' + n;
			}
			return n === t ? null : { texto: n, resumo: o.resumo };
		}
	};
}

/** Inclusão num repertório (ou etapa manual, sem seção escolhida) */
function passoRepertorio( id, titulo, linha, secao, sub, rot ) {
	if ( !secao ) {
		return {
			id: id,
			grupo: 'listas',
			tipo: 'manual',
			titulo: titulo,
			rotulo: rot,
			texto: eadtools.msg( 'manual-repertorio', titulo, linha )
		};
	}
	return {
		id: id,
		grupo: 'listas',
		titulo: titulo,
		tipo: 'editar',
		marcada: true,
		rotulo: rot,
		aplicar: function ( t ) {
			var r = tx.inserirNoRepertorio( t, { secao: secao, sub: sub, linha: linha } );

			if ( !r.inserida ) {
				return { texto: t, avisos: [ eadtools.msg( r.motivo === 'existe' ? 'aviso-ja-no-repertorio' : 'aviso-secao-nao-encontrada', secao ) ] };
			}
			return { texto: r.texto, resumo: resumo( 'repertorio', tx.destinoItem( linha ) || titulo ) };
		}
	};
}

function passoRemoverRepertorio( id, titulo, assunto, motivo ) {
	return {
		id: id,
		grupo: 'listas',
		titulo: titulo,
		tipo: 'editar',
		marcada: true,
		rotulo: eadtools.msg( 'passo-repertorio-remover', titulo ),
		aplicar: function ( t ) {
			var r = tx.removerDoRepertorio( t, assunto );

			return r.removida ? { texto: r.texto, resumo: resumo( 'repertorioRemocao', assunto, motivo ) } : { texto: t, avisos: [ eadtools.msg( 'aviso-nao-esta-no-repertorio' ) ] };
		}
	};
}

function avisosAleatorio( lista ) {
	return ( lista || [] ).filter( function ( a ) {
		return a !== 'existe';
	} ).map( function ( a ) {
		var p = a.split( ':' );

		if ( p[ 0 ] === 'rand' ) {
			return eadtools.msg( 'aviso-rand', p[ 1 ], p[ 2 ] );
		}
		if ( p[ 0 ] === 'duplicada' ) {
			return eadtools.msg( 'aviso-chave-duplicada', p[ 1 ] );
		}
		return a;
	} );
}

function passoAleatorio( id, titulo, assunto, remover, motivo ) {
	return {
		id: id,
		grupo: 'listas',
		titulo: titulo,
		tipo: 'editar',
		marcada: true,
		rotulo: eadtools.msg( remover ? 'passo-aleatorio-remover' : 'passo-aleatorio', titulo ),
		aplicar: function ( t ) {
			var r;

			if ( remover ) {
				r = tx.removerAleatorio( t, assunto );
				return r.removida ? { texto: r.texto, resumo: resumo( 'aleatorioRemocao', assunto, motivo ) } : { texto: t, avisos: [ eadtools.msg( 'aviso-nao-esta-no-aleatorio' ) ] };
			}
			r = tx.adicionarAleatorio( t, assunto );
			if ( r.chave === null ) {
				return { texto: t, avisos: [ eadtools.msg( 'aviso-ja-no-aleatorio' ) ] };
			}
			return { texto: r.texto, resumo: resumo( 'aleatorio', assunto ), avisos: avisosAleatorio( r.avisos ) };
		}
	};
}

function passoWikidata( a, emblemaNovo, rot, rotuloEmblema ) {
	return {
		id: 'wikidata:' + a.titulo,
		grupo: 'wikidata',
		tipo: 'wikidata',
		titulo: a.item ? 'd:' + a.item : a.titulo,
		marcada: true,
		rotulo: rot,
		wikidata: { item: a.item || null, titulo: a.titulo, emblema: emblemaNovo || null, rotulo: rotuloEmblema || null },
		aplicar: function ( atuais ) {
			// atuais: emblemas do sitelink da ptwiki; os que não são de qualidade ficam
			var novos = ( atuais || [] ).filter( function ( b ) {
				return eadtools.emblemasQualidade.indexOf( b ) === -1;
			} );

			if ( emblemaNovo ) {
				novos.push( emblemaNovo );
			}
			return novos;
		}
	};
}

function manual( id, texto, ligacoes ) {
	return { id: id, grupo: 'manual', tipo: 'manual', rotulo: texto, texto: texto, ligacoes: ligacoes || [] };
}

/* ------------------------------------------------------------------ *
 * Listagens anuais
 * ------------------------------------------------------------------ */

/** Títulos da listagem do ano e dos anos anteriores (para continuar a numeração) */
function titulosListagem( modelo, ano ) {
	var out = [];

	for ( var i = 0; i <= 6; i++ ) {
		out.push( modelo.replace( '$ano', ano - i ) );
	}
	return out;
}

/** Listagem mais recente que existe entre as lidas: { titulo, texto, ano } */
function listagemBase( modelo, ano, ctx ) {
	for ( var i = 0; i <= 6; i++ ) {
		var t = modelo.replace( '$ano', ano - i ),
			p = ctx.paginas && ctx.paginas[ t ];

		if ( p && p.exists ) {
			return { titulo: t, texto: p.text, ano: ano - i };
		}
	}
	return null;
}

function linhaListagem( formato, o ) {
	var c = [];

	switch ( formato ) {
		case 'espera':
			c = [ o.num, 'align=left|[[' + o.arquivo + '|→]] [[' + o.titulo + ']]', o.dataCurta, 'a destacar', '[[' + o.pagina + '|consenso]]', "'''Não'''" ];
			break;
		case 'bom':
			c = [ o.num, 'align=left|[[' + o.arquivo + '|→]] [[' + o.titulo + ']]', o.dataCurta, '[' + o.url + ' em destaque]', '[[' + o.pagina + '|consenso]]', "'''Não'''", "'''Não'''" ];
			break;
		case 'lista':
			c = [ o.num, 'align=left|[[' + o.arquivo + '|→]] [[' + o.titulo + ']]', o.dataCurta, '[' + o.url + ' em destaque]', '[[' + o.pagina + '|consenso]]', "'''Não'''" ];
			break;
		case 'listaBoa':
			c = [ o.num, 'align=left|[[' + o.arquivo + '|→]] [[' + o.titulo + ']]', o.dataCurta, '[' + o.url + ' versão]', '[[' + o.pagina + '|consenso]]', "'''Não'''", "'''Não'''" ];
			break;
		case 'portal':
			c = [ o.num, 'align=left|[[' + o.titulo + '|' + o.nome + ']]', o.dataCurta, '[' + o.url + ' em destaque]', '[[' + o.pagina + '|votação]]', "'''Não'''" ];
			break;
		case 'topico':
			c = [ o.num, 'align=left|[[' + o.titulo + '|' + o.nome + ']]', '{{sort|' + o.numero + '|' + o.data + '}}', '[[' + o.pagina + '|consenso]]', "'''Não'''" ];
			break;
		case 'topicoBom':
			c = [ o.num, 'align=left|[[' + o.titulo + '|' + o.nome + ']]', '{{sort|' + o.numero + '|' + o.data + '}}', '[[' + o.pagina + '|consenso]]', "'''Não'''", "'''Não'''" ];
			break;
	}
	return '|-\n' + c.map( function ( x ) {
		return '| ' + x;
	} ).join( '\n' );
}

/**
 * Ano da listagem em que o assunto entra. Na lista de espera (AD) as páginas
 * anuais são as das semanas na página principal: um artigo encerrado em
 * dezembro para destacar em janeiro entra na listagem do ano seguinte.
 */
function anoListagem( est, escolha ) {
	var d = est.listagemFormato === 'espera' && escolha.dataEspera ? escolha.dataEspera : escolha.agora;

	return d.getUTCFullYear();
}

/**
 * Etapa da listagem (com página nova no ano novo, copiada da anterior).
 * o: { est, assunto, pagina, data (Date da coluna Data/Semana), arquivo }
 */
function passoListagem( dados, est, a, escolha ) {
	var ano = anoListagem( est, escolha ),
		anual = /\$ano/.test( est.listagem ),
		titulo = est.listagem.replace( '$ano', ano );

	return {
		id: 'listagem:' + a.titulo,
		grupo: 'listas',
		titulo: titulo,
		tipo: anual ? 'editarOuCriar' : 'editar',
		marcada: true,
		rotulo: eadtools.msg( 'passo-listagem', titulo ),
		titulos: anual ? titulosListagem( est.listagem, ano ) : [],
		aplicar: function ( t, ctx, info ) {
			var base = t,
				criada = false,
				ult;

			if ( anual && info && !info.exists ) {
				var ant = listagemBase( est.listagem, ano - 1, ctx );

				if ( !ant ) {
					throw new Error( eadtools.msg( 'erro-listagem-sem-base', titulo ) );
				}
				base = tx.novaPaginaAnual( ant.texto, ant.ano, ano );
				ult = tx.ultimoNumero( ant.texto );
				criada = true;
			} else {
				ult = tx.ultimoNumero( t );
				if ( !ult && anual ) {
					var ant2 = listagemBase( est.listagem, ano - 1, ctx );

					ult = ant2 && tx.ultimoNumero( ant2.texto );
				}
			}
			if ( tx.linhaDoTitulo( tx.tabela( base ), a.titulo ) ) {
				return { texto: t, avisos: [ eadtools.msg( 'aviso-ja-na-listagem' ) ] };
			}
			var numero = ( ult ? ult.numero : 0 ) + 1,
				dataLinha = est.listagemFormato === 'espera' && escolha.dataEspera ? escolha.dataEspera : ctx.agora,
				linha = linhaListagem( est.listagemFormato, {
					num: tx.numeroFormatado( numero, ult ? ult.largura : 4 ),
					numero: numero,
					titulo: a.titulo,
					nome: nomeCurto( a.titulo ),
					pagina: dados.pagina,
					arquivo: est.arquivo ? est.arquivo.replace( '$titulo', a.titulo ) : '',
					dataCurta: datas.dataCurta( dataLinha ),
					data: datas.data( dataLinha ),
					url: urlVersao( a.titulo, oldidDe( ctx, a ) )
				} ),
				novo = tx.inserirLinhaTabela( base, linha );

			if ( novo === null ) {
				throw new Error( eadtools.msg( 'erro-tabela', titulo ) );
			}
			ctx.numeroListagem = numero;
			if ( est.listagemFormato === 'espera' ) {
				var paginas = $.extend( {}, ctx.paginas );

				paginas[ titulo ] = { exists: true, text: base };
				var sit = situacaoEspera( paginas, ano, ctx.agora, est.listagem );

				if ( sit && sit.atual ) {
					ctx.diferencaEspera = numero - sit.atual.numero;
				}
			}
			return { texto: novo, resumo: resumo( 'listagem', a.titulo ), avisos: criada ? [ eadtools.msg( 'aviso-pagina-nova', titulo ) ] : [] };
		}
	};
}

/** Coluna de outra listagem (revalidação, "Elevado ou rebaixado de destaque") */
function passoColuna( id, pagina, a, coluna, valor, rot ) {
	if ( !pagina ) {
		return manual( id, eadtools.msg( 'manual-coluna', coluna, a.titulo, valor ) );
	}
	return {
		id: id,
		grupo: 'listas',
		titulo: pagina,
		tipo: 'editar',
		marcada: true,
		rotulo: rot,
		aplicar: function ( t ) {
			var r = tx.atualizarColuna( t, a.titulo, coluna, valor );

			return r.trocada ? { texto: r.texto, resumo: resumo( 'listagemColuna', a.titulo, coluna ) } : { texto: t, avisos: [ eadtools.msg( 'aviso-linha-nao-encontrada', a.titulo ) ] };
		}
	};
}

/* ------------------------------------------------------------------ *
 * Promoção (destacado/bom) — EAD, ELD, EPD, ETD
 * ------------------------------------------------------------------ */
function promocao( dados, escolha, passos ) {
	var proc = dados.proc,
		res = escolha.resultado,
		est = eadtools.estatutos[ proc.estatutoDe[ res ] ],
		a = dados.assuntos[ 0 ],
		eraBom = !!a.estatuto && eadtools.estatutos[ a.estatuto ] && eadtools.estatutos[ a.estatuto ].nivel === 'bom',
		anterior = eraBom ? eadtools.estatutos[ a.estatuto ] : null,
		forma = escolha.forma || ( proc.familia === 'portal' ? '[[' + a.titulo + '|' + nomeCurto( a.titulo ) + ']]' : '[[' + a.titulo + ']]' ),
		r = rotulo( res, proc.familia ),
		topico = proc.familia === 'topico',
		tituloTopico = topico ? proc.paginaTopico.replace( '$nome', a.nome ) : null;

	// Tópico: a página do tópico é criada a partir da caixa da proposta
	if ( topico ) {
		passos.push( {
			id: 'topico',
			grupo: 'pagina',
			titulo: tituloTopico,
			tipo: 'editarOuCriar',
			marcada: true,
			rotulo: eadtools.msg( 'passo-topico', tituloTopico ),
			aplicar: function ( t ) {
				if ( !dados.cand.topico ) {
					throw new Error( eadtools.msg( 'erro-sem-caixa-topico' ) );
				}
				var novo = tx.paginaTopico( dados.cand.topico, res === 'bom' ? 'bom' : 'destacado' );

				return t && t.trim() ? { texto: t, avisos: [ eadtools.msg( 'aviso-pagina-existe' ) ] } :
					{ texto: novo, resumo: resumo( 'topico', a.nome, dados.pagina ) };
			},
			depois: function ( x, ctx, info ) {
				ctx.oldid = ctx.oldid || {};
				ctx.oldid[ tituloTopico ] = ( x && x.newrevid ) || ( info && info.revid ) || '';
			}
		} );
		passos.push( {
			id: 'discussao:' + tituloTopico,
			grupo: 'discussao',
			titulo: discussaoDe( tituloTopico ),
			tipo: 'editarOuCriar',
			marcada: true,
			rotulo: eadtools.msg( 'passo-discussao-caixa', est.caixa ),
			aplicar: function ( t, ctx ) {
				var caixa = tx.caixaEstatuto( est.caixa, datas.data( ctx.agora ), ctx.oldid && ctx.oldid[ tituloTopico ] );

				return wt.tem( t || '', [ 'Destacado', 'Bom' ] ) ? null : { texto: tx.inserirNaDiscussao( t || '', caixa ), resumo: resumo( 'discussao', est.rotulo, dados.pagina ) };
			}
		} );
	} else {
		passos.push( passoPagina( dados, a, {
			rotulo: eadtools.msg( 'passo-pagina-estatuto', '{{' + est.predef + '}}' ),
			remover: anterior && anterior.predef ? [ anterior.predef ] : null,
			adicionar: est.predef,
			resumo: resumo( 'estatuto', est.rotulo, dados.pagina )
		} ) );
		if ( proc.familia === 'portal' ) {
			// Portais: a caixa {{Destacado}} na discussão, sem História do artigo
			passos.push( passoDiscussao( dados, a, {
				rotulo: eadtools.msg( 'passo-discussao-caixa', 'Destacado' ),
				resumo: resumo( 'discussao', est.rotulo, dados.pagina ),
				aplicar: function ( t, ctx ) {
					var n = wt.remover( t, eadtools.marcasCandidatura );

					return wt.tem( n, [ 'Destacado' ] ) ? n : tx.inserirNaDiscussao( n, tx.caixaEstatuto( 'Destacado', datas.data( ctx.agora ), oldidDe( ctx, a ) ) );
				}
			} ) );
		} else {
			passos.push( passoDiscussao( dados, a, {
				rotulo: eadtools.msg( 'passo-discussao-promocao' ),
				resumo: resumo( 'discussao', est.rotulo, dados.pagina ),
				aplicar: function ( t, ctx ) {
					var bomDeDestaque = res === 'bom' && dados.cand.indicacao !== 'bom',
						codigo = bomDeDestaque ? proc.acao.destacado : proc.acao[ res ];

					return tx.registrarNaDiscussao( t, {
						acao: {
							codigo: codigo,
							data: datas.data( ctx.agora ),
							ligacao: dados.pagina,
							resultado: bomDeDestaque ? ( proc.familia === 'lista' ? 'promovido a boa' : 'promovido a bom' ) : 'promovido',
							oldid: oldidDe( ctx, a )
						},
						estatuto: est.id,
						caixa: { nome: est.caixa, tipo: est.caixaTipo },
						assunto: a.titulo,
						familia: proc.familia,
						remover: eadtools.marcasCandidatura
					} );
				}
			} ) );
		}
	}

	passos.push( passoLista( dados ) );

	passos.push( passoRepertorio( 'repertorio', est.repertorio,
		est.repertorioLinha ? eadtools.preencher( est.repertorioLinha, { nome: a.nome } ) : '* ' + forma,
		escolha.secao, escolha.sub, eadtools.msg( 'passo-repertorio', est.repertorio ) ) );

	if ( anterior && res === 'destacado' ) {
		passos.push( passoRemoverRepertorio( 'repertorio-anterior', anterior.repertorio, a.titulo, est.rotulo ) );
		if ( anterior.aleatorio ) {
			passos.push( passoAleatorio( 'aleatorio-anterior', anterior.aleatorio, a.titulo, true, est.rotulo ) );
		}
	}

	if ( est.aleatorio ) {
		passos.push( passoAleatorio( 'aleatorio', est.aleatorio, a.titulo, false ) );
	} else if ( est.aleatorioPortal ) {
		if ( escolha.imagemPortal ) {
			passos.push( {
				id: 'aleatorio-portal',
				grupo: 'listas',
				titulo: est.aleatorioPortal,
				tipo: 'editar',
				marcada: true,
				rotulo: eadtools.msg( 'passo-aleatorio', est.aleatorioPortal ),
				aplicar: function ( t ) {
					var x = tx.adicionarPortalAleatorio( t, nomeCurto( a.titulo ), escolha.imagemPortal );

					return x.chave === null ? { texto: t, avisos: [ eadtools.msg( 'aviso-ja-no-aleatorio' ) ] } : { texto: x.texto, resumo: resumo( 'aleatorio', a.titulo ) };
				}
			} );
		} else {
			passos.push( manual( 'aleatorio-portal', eadtools.msg( 'manual-portal-aleatorio', est.aleatorioPortal ), [ est.aleatorioPortal ] ) );
		}
	}

	if ( est.novocd ) {
		passos.push( {
			id: 'novocd',
			grupo: 'listas',
			titulo: eadtools.paginas.novocd,
			tipo: 'editar',
			marcada: true,
			rotulo: eadtools.msg( 'passo-novocd' ),
			aplicar: function ( t, ctx ) {
				// Na NovoCD as canções vão sem as aspas do repertório ("[[X]]" → [[X]])
				var item = topico ? '[[' + tituloTopico + '|' + a.nome + ']]' : forma.replace( /^\s*["“]+\s*|\s*["”]+\s*$/g, '' ),
					x = tx.adicionarNovoCD( t, est.novocd, item, eadtools.novocdLimites[ est.novocd ] );

				ctx.recentes = x.anteriores.filter( function ( i ) {
					return tx.destinoItem( i ) !== a.titulo;
				} ).map( function ( i ) {
					// Itens com uma só ligação viram "[[Título]]", como nos arquivos existentes
					var d = wt.destinos( i );

					return d.length === 1 && /^\W*\[\[[^\]]+\]\]\W*$/.test( i ) ? '[[' + d[ 0 ].alvo + ']]' : i;
				} );
				return x.inserida ? { texto: x.texto, resumo: resumo( 'novocd', a.titulo ) } : { texto: t, avisos: [ eadtools.msg( 'aviso-ja-na-novocd' ) ] };
			}
		} );
	}

	passos.push( passoListagem( dados, est, a, escolha ) );

	if ( est.listagemFormato === 'espera' ) {
		passos.push( {
			id: 'em-destaque',
			grupo: 'listas',
			titulo: eadtools.paginas.emDestaqueListagem,
			tipo: 'editar',
			marcada: true,
			rotulo: eadtools.msg( 'passo-em-destaque' ),
			aplicar: function ( t, ctx ) {
				if ( !ctx.numeroListagem ) {
					throw new Error( eadtools.msg( 'erro-sem-numero' ) );
				}
				var x = tx.adicionarEmDestaque( t, ctx.numeroListagem, a.titulo );

				if ( !x.inserida ) {
					return { texto: t, avisos: [ eadtools.msg( 'aviso-ja-em-destaque' ) ] };
				}
				return {
					texto: x.texto,
					resumo: resumo( 'emDestaque', a.titulo, ctx.numeroListagem ),
					avisos: x.aviso ? [ eadtools.msg( 'aviso-numero-em-destaque', x.aviso.split( ':' )[ 1 ], ctx.numeroListagem ) ] : []
				};
			}
		} );
	}

	if ( est.arquivo ) {
		var tituloArquivo = est.arquivo.replace( '$titulo', a.titulo );

		passos.push( {
			id: 'arquivo',
			grupo: 'listas',
			titulo: tituloArquivo,
			tipo: 'criar',
			marcada: true,
			rotulo: eadtools.msg( 'passo-arquivo', tituloArquivo ),
			aplicar: function ( t, ctx ) {
				return {
					texto: tx.paginaArquivo( est.arquivoFormato, {
						titulo: a.titulo,
						resumo: escolha.resumo,
						imagem: escolha.imagem,
						legenda: escolha.legenda,
						recentes: ctx.recentes || []
					} ),
					resumo: resumo( 'arquivo', a.titulo )
				};
			}
		} );
	}

	if ( anterior && res === 'destacado' && anterior.listagem ) {
		passos.push( passoColuna( 'listagem-anterior', dados.listagemAnterior && dados.listagemAnterior.titulo, a,
			'Elevado', "'''Sim''' [[Imagem:Symbol support vote.svg|Destaque|15px]]",
			eadtools.msg( 'passo-listagem-anterior' ) ) );
	}

	if ( est.emblema ) {
		passos.push( passoWikidata( a, est.emblema, eadtools.msg( 'passo-wikidata', est.rotulo ), est.rotulo ) );
	}

	// Membros do tópico: tirar {{CTD|Nome}}/{{CTB|Nome}}
	if ( topico ) {
		membrosTopico( dados, res, passos );
		passos.push( manual( 'topico-membros', eadtools.msg( 'manual-topico-membros', a.nome ) ) );
	}

	if ( est.listagemFormato === 'espera' ) {
		passos.push( {
			id: 'pagina-principal',
			grupo: 'manual',
			tipo: 'manual',
			rotulo: eadtools.msg( 'manual-pagina-principal-rotulo' ),
			texto: function ( ctx ) {
				return eadtools.msg( 'manual-pagina-principal', ctx.diferencaEspera === undefined ? '?' : ctx.diferencaEspera,
					eadtools.espera.pedirSeteDias, eadtools.espera.pedirCincoDias );
			},
			ligacoes: [ eadtools.paginas.pedidosProtegidas, est.listagem.replace( '$ano', anoListagem( est, escolha ) ) ]
		} );
		passos.push( manual( 'tema-repetido', eadtools.msg( 'manual-tema-repetido' ) ) );
	}
	if ( est.arquivo && ( !escolha.resumo || ( est.arquivoFormato === 'AD' && !escolha.imagem ) ) ) {
		passos.push( manual( 'arquivo-revisar', eadtools.msg( 'manual-arquivo', est.arquivo.replace( '$titulo', a.titulo ) ),
			[ est.arquivo.replace( '$titulo', a.titulo ) ] ) );
	}
	return passos;
}

function membrosTopico( dados, res, passos ) {
	var proc = dados.proc,
		nome = dados.assuntos[ 0 ].nome;

	( dados.membros || [] ).forEach( function ( m ) {
		passos.push( {
			id: 'membro:' + m,
			grupo: 'pagina',
			titulo: m,
			tipo: 'editar',
			marcada: true,
			rotulo: eadtools.msg( 'passo-membro', m ),
			aplicar: function ( t ) {
				var achadas = wt.encontrar( t, [ 'CTD', 'CTB' ] ).filter( function ( p ) {
						return wt.mesmoTitulo( wt.parametros( p.interno )[ '1' ] || '', nome );
					} ),
					n = t;

				achadas.sort( function ( x, y ) {
					return y.inicio - x.inicio;
				} ).forEach( function ( p ) {
					n = n.slice( 0, p.inicio ) + n.slice( p.fim ).replace( /^[ \t]*\n/, '' );
				} );
				return n === t ? null : { texto: n, resumo: resumo( 'membro', nome, dados.pagina ) };
			}
		} );
	} );
	return proc;
}

/* ------------------------------------------------------------------ *
 * Reprovação e interrupção — EAD, ELD, EPD, ETD
 * ------------------------------------------------------------------ */
function semPromocao( dados, escolha, passos ) {
	var proc = dados.proc,
		res = escolha.resultado,
		a = dados.assuntos[ 0 ],
		reg = res === 'interrompida' ? proc.interrompidas : proc.reprovadas,
		ano = escolha.agora.getUTCFullYear(),
		tituloReg = reg.pagina.replace( '$ano', ano ),
		indicacaoBom = dados.cand.indicacao === 'bom' || ( !dados.cand.indicacao && a.estatuto && eadtools.estatutos[ a.estatuto ] && eadtools.estatutos[ a.estatuto ].nivel === 'bom' ),
		chave = indicacaoBom && proc.acao.bom ? 'bom' : 'destacado';

	if ( proc.familia === 'topico' ) {
		membrosTopico( dados, res, passos );
	} else {
		passos.push( passoPagina( dados, a, {
			rotulo: eadtools.msg( 'passo-pagina-marca' ),
			resumo: resumo( 'marcaRemovida', dados.pagina, rotulo( res, proc.familia ) )
		} ) );
		if ( proc.familia === 'portal' ) {
			passos.push( passoDiscussao( dados, a, {
				rotulo: eadtools.msg( 'passo-discussao-marca' ),
				resumo: resumo( 'marcaRemovida', dados.pagina, rotulo( res, proc.familia ) ),
				aplicar: function ( t ) {
					return wt.remover( t, eadtools.marcasCandidatura );
				}
			} ) );
		} else {
			passos.push( passoDiscussao( dados, a, {
				rotulo: eadtools.msg( 'passo-discussao-reprovacao' ),
				resumo: resumo( 'discussao', rotulo( res, proc.familia ), dados.pagina ),
				aplicar: function ( t, ctx ) {
					var atual = a.estatuto && eadtools.estatutos[ a.estatuto ];

					return tx.registrarNaDiscussao( t, {
						acao: {
							codigo: proc.acao[ chave ],
							data: datas.data( ctx.agora ),
							ligacao: dados.pagina,
							resultado: 'falhado'
						},
						// Quem já era bom e tentou destaque continua bom
						estatuto: atual && atual.familia === proc.familia ? atual.id : proc.exCandidatura[ chave ],
						caixa: null,
						assunto: a.titulo,
						familia: proc.familia,
						remover: eadtools.marcasCandidatura
					} );
				}
			} ) );
		}
	}

	passos.push( passoLista( dados ) );

	passos.push( {
		id: 'registro',
		grupo: 'listas',
		titulo: tituloReg,
		tipo: reg.anual ? 'editarOuCriar' : 'editar',
		marcada: true,
		rotulo: eadtools.msg( res === 'interrompida' ? 'passo-interrompidas' : 'passo-reprovadas', tituloReg ),
		titulos: reg.anual ? [ reg.pagina.replace( '$ano', ano - 1 ), reg.pagina.replace( '$ano', ano - 2 ) ] : [],
		aplicar: function ( t, ctx, info ) {
			var base = t,
				avisos = [];

			if ( info && !info.exists ) {
				var ant = [ ano - 1, ano - 2 ].map( function ( y ) {
					var p = ctx.paginas && ctx.paginas[ reg.pagina.replace( '$ano', y ) ];

					return p && p.exists ? { texto: p.text, ano: y } : null;
				} ).filter( Boolean )[ 0 ];

				base = ant ? tx.novaPaginaAnual( ant.texto, ant.ano, ano ) : '{{Conteúdo destacado}}';
				avisos.push( eadtools.msg( 'aviso-pagina-nova', tituloReg ) );
			}
			if ( tx.encontrarItem( base, dados.pagina ) >= 0 ) {
				return { texto: t, avisos: [ eadtools.msg( 'aviso-ja-registrada' ) ] };
			}
			var motivo = wt.umaLinha( escolha.motivo || '' ).replace( /([^.!?])$/, '$1.' ),
				linha = eadtools.preencher( reg.linha, {
					pagina: dados.pagina,
					nome: nomeCurto( a.titulo ),
					titulo: a.titulo,
					hora: datas.hora( ctx.agora ),
					data: datas.data( ctx.agora ),
					dataCurta: datas.dataCurta( ctx.agora ),
					motivo: motivo
				} );

			return {
				texto: tx.registrar( base, reg, ctx.agora, linha ),
				resumo: resumo( 'registro', dados.pagina, rotulo( res, proc.familia ) ),
				avisos: avisos
			};
		}
	} );
	return passos;
}

/* ------------------------------------------------------------------ *
 * Revalidação
 * ------------------------------------------------------------------ */
function revalidacao( dados, escolha, passos ) {
	var proc = dados.proc,
		res = escolha.resultado,
		ano = escolha.agora.getUTCFullYear(),
		unico = dados.assuntos.length === 1,
		reg = proc.arquivo;

	dados.assuntos.forEach( function ( a ) {
		var est = eadtools.estatutos[ a.estatuto ],
			novo = res === 'rebaixado' && est && est.rebaixa ? eadtools.estatutos[ est.rebaixa ] : null,
			rot = res === 'rebaixado' ? eadtools.msg( 'passo-pagina-rebaixar', a.titulo ) :
				( res === 'removido' ? eadtools.msg( 'passo-pagina-remover', a.titulo ) : eadtools.msg( 'passo-pagina-marca-de', a.titulo ) );

		if ( !est ) {
			passos.push( manual( 'sem-estatuto:' + a.titulo, eadtools.msg( 'manual-sem-estatuto', a.titulo ), [ a.titulo ] ) );
			return;
		}
		if ( res === 'rebaixado' && !novo ) {
			passos.push( manual( 'sem-rebaixa:' + a.titulo, eadtools.msg( 'manual-sem-rebaixa', a.titulo, est.rotulo ), [ a.titulo ] ) );
			return;
		}

		// Página: marcas de revalidação e predefinição de estatuto
		if ( est.familia !== 'topico' ) {
			passos.push( passoPagina( dados, a, {
				rotulo: rot,
				remover: res === 'removido' && est.predef ? [ est.predef ] : null,
				trocar: novo && est.predef ? { de: [ est.predef ], para: novo.predef } : null,
				resumo: res === 'removido' ? resumo( 'estatutoRemovido', est.rotulo, dados.pagina ) :
					( novo ? resumo( 'estatutoRebaixado', novo.rotulo, dados.pagina ) : resumo( 'marcaRemovida', dados.pagina, rotulo( res ) ) )
			} ) );
		} else {
			passos.push( {
				id: 'pagina:' + a.titulo,
				grupo: 'pagina',
				titulo: a.titulo,
				tipo: 'editar',
				marcada: res !== 'mantido',
				rotulo: rot,
				aplicar: function ( t ) {
					var n = wt.remover( t, eadtools.marcasCandidatura );

					if ( novo ) {
						n = n.replace( /(\|\s*estatuto\s*=)\s*destacado/i, '$1 bom' );
					}
					return n === t ? null : { texto: n, resumo: novo ? resumo( 'estatutoRebaixado', novo.rotulo, dados.pagina ) : resumo( 'marcaRemovida', dados.pagina, rotulo( res ) ) };
				}
			} );
		}

		// Discussão
		passos.push( passoDiscussao( dados, a, {
			rotulo: eadtools.msg( 'passo-discussao-revalidacao' ),
			resumo: resumo( 'discussao', rotulo( res ), dados.pagina ),
			aplicar: function ( t, ctx ) {
				var n = wt.remover( t, eadtools.marcasCandidatura );

				if ( !est.historia ) {
					// Portais e tópicos: {{Destacado}} → {{Ex-destacado}} na remoção; {{Bom}} no rebaixamento
					if ( res === 'removido' ) {
						return wt.tem( n, [ 'Destacado', 'Bom' ] ) ? wt.trocar( n, [ 'Destacado', 'Bom' ], '{{Ex-destacado}}' ) : tx.inserirNaDiscussao( n, '{{Ex-destacado}}' );
					}
					if ( novo ) {
						var cx = wt.encontrar( n, [ 'Destacado' ] )[ 0 ],
							p = cx ? wt.parametros( cx.interno ) : {};

						return cx ? wt.trocar( n, [ 'Destacado' ], tx.caixaEstatuto( 'Bom', p.data || datas.data( ctx.agora ), p.oldid ) ) : n;
					}
					return n;
				}
				return tx.registrarNaDiscussao( n, {
					acao: {
						codigo: est.acaoRevalidacao,
						data: datas.data( ctx.agora ),
						ligacao: dados.pagina,
						resultado: { mantido: 'mantido', rebaixado: 'rebaixado a bom', removido: 'removido', interrompida: 'mantido' }[ res ],
						oldid: res === 'interrompida' ? '' : oldidDe( ctx, a )
					},
					estatuto: res === 'removido' ? est.ex : ( novo ? novo.id : est.id ),
					caixa: null,
					assunto: a.titulo,
					familia: est.familia
				} );
			}
		} ) );

		if ( res === 'removido' || res === 'rebaixado' ) {
			passos.push( passoRemoverRepertorio( 'repertorio:' + a.titulo, est.repertorio, a.titulo, rotulo( res ) ) );
			// Lista de ex-destacados (seção escolhida só quando há uma página)
			if ( est.exPagina ) {
				passos.push( passoRepertorio( 'ex:' + a.titulo, est.exPagina, '* [[' + a.titulo + ']]',
					unico ? escolha.exSecao : null, unico ? escolha.exSub : null, eadtools.msg( 'passo-repertorio', est.exPagina ) ) );
			}
			if ( novo ) {
				passos.push( passoRepertorio( 'repertorio-novo:' + a.titulo, novo.repertorio,
					novo.repertorioLinha ? eadtools.preencher( novo.repertorioLinha, { nome: nomeCurto( a.titulo ) } ) : '* [[' + a.titulo + ']]',
					unico ? escolha.bomSecao : null, unico ? escolha.bomSub : null, eadtools.msg( 'passo-repertorio', novo.repertorio ) ) );
			}
			if ( est.aleatorio ) {
				passos.push( passoAleatorio( 'aleatorio:' + a.titulo, est.aleatorio, a.titulo, true, rotulo( res ) ) );
			} else if ( est.aleatorioPortal ) {
				passos.push( manual( 'aleatorio-portal:' + a.titulo, eadtools.msg( 'manual-portal-aleatorio-remover', est.aleatorioPortal, a.titulo ), [ est.aleatorioPortal ] ) );
			}
			if ( novo && novo.aleatorio ) {
				passos.push( passoAleatorio( 'aleatorio-novo:' + a.titulo, novo.aleatorio, a.titulo, false ) );
			}
			if ( novo && novo.arquivo ) {
				var tituloArq = novo.arquivo.replace( '$titulo', a.titulo );

				passos.push( {
					id: 'arquivo:' + a.titulo,
					grupo: 'listas',
					titulo: tituloArq,
					tipo: 'criar',
					marcada: true,
					rotulo: eadtools.msg( 'passo-arquivo', tituloArq ),
					aplicar: function () {
						return {
							texto: tx.paginaArquivo( novo.arquivoFormato, { titulo: a.titulo, resumo: wt.resumoIntroducao( a.texto || '' ) } ),
							resumo: resumo( 'arquivo', a.titulo )
						};
					}
				} );
			}
			if ( est.emblema ) {
				passos.push( passoWikidata( a, novo ? novo.emblema : null,
					eadtools.msg( novo ? 'passo-wikidata' : 'passo-wikidata-remover', novo ? novo.rotulo : est.rotulo ),
					novo ? novo.rotulo : null ) );
			}
		}

		// Coluna "Revalidação" da listagem em que a página foi promovida
		if ( res !== 'interrompida' ) {
			var valor = '[[' + dados.pagina + '|Sim]]' + ( res === 'mantido' ? '' : ' {{Ícone|REB}}' );

			passos.push( passoColuna( 'listagem-revalidacao:' + a.titulo, a.listagemOriginal, a, 'Revalidação', valor,
				eadtools.msg( 'passo-listagem-revalidacao', a.listagemOriginal || '' ) ) );
		}
	} );

	passos.push( passoLista( dados ) );

	// Arquivo anual da revalidação
	var tituloArquivo = reg.pagina.replace( '$ano', ano );

	passos.push( {
		id: 'arquivo-revalidacao',
		grupo: 'listas',
		titulo: tituloArquivo,
		tipo: 'editarOuCriar',
		marcada: res !== 'interrompida',
		rotulo: eadtools.msg( 'passo-arquivo-revalidacao', tituloArquivo ),
		aplicar: function ( t, ctx, info ) {
			if ( tx.encontrarItem( t || '', dados.pagina ) >= 0 ) {
				return { texto: t, avisos: [ eadtools.msg( 'aviso-ja-registrada' ) ] };
			}
			ctx.arquivoNovo = info && !info.exists;
			return {
				texto: tx.registrarRevalidacao( t || '', reg.secoes[ res ], eadtools.preencher( reg.linha, { pagina: dados.pagina, nome: dados.subpagina } ) ),
				resumo: resumo( 'registro', dados.pagina, rotulo( res ) )
			};
		}
	} );
	passos.push( {
		id: 'arquivo-revalidacao-indice',
		grupo: 'listas',
		titulo: reg.indice,
		tipo: 'editar',
		marcada: res !== 'interrompida',
		rotulo: eadtools.msg( 'passo-arquivo-indice', reg.indice ),
		aplicar: function ( t ) {
			var n = tx.indiceRevalidacao( t, ano );

			return n === t ? null : { texto: n, resumo: resumo( 'registro', tituloArquivo, String( ano ) ) };
		}
	} );
	if ( !unico && ( res === 'removido' || res === 'rebaixado' ) ) {
		passos.push( manual( 'ex-varios', eadtools.msg( 'manual-ex-varias', dados.assuntos.length ) ) );
	}
	return passos;
}

/* ------------------------------------------------------------------ *
 * Plano
 * ------------------------------------------------------------------ */
eadtools.passos = {
	situacaoEspera: situacaoEspera,
	titulosListagem: titulosListagem,
	discussaoDe: discussaoDe,
	nomeCurto: nomeCurto,
	urlVersao: urlVersao,
	linhaListagem: linhaListagem,
	topoCandidatura: topoCandidatura,
	rotulo: rotulo,

	/**
	 * Etapas do encerramento, na ordem em que são gravadas.
	 * @param {Object} dados
	 * @param {Object} escolha { resultado, agora (Date), … }
	 */
	planejar: function ( dados, escolha ) {
		var passos = [ passoCandidatura( dados, escolha ) ],
			res = escolha.resultado;

		if ( dados.proc.revalidacao ) {
			revalidacao( dados, escolha, passos );
		} else if ( res === 'destacado' || res === 'bom' ) {
			promocao( dados, escolha, passos );
		} else {
			semPromocao( dados, escolha, passos );
		}
		if ( escolha.wikidata === false ) {
			passos.forEach( function ( p ) {
				if ( p.tipo === 'wikidata' ) {
					p.marcada = false;
				}
			} );
		}
		return passos;
	},

	/** Resultados possíveis para a candidatura (pela regra do prazo e pela indicação) */
	resultadosPossiveis: function ( dados, agora, ignorarPrazo ) {
		var proc = dados.proc,
			a = dados.assuntos[ 0 ] || {},
			est = a.estatuto && eadtools.estatutos[ a.estatuto ],
			prazoOk = ignorarPrazo || !dados.cand.prazo || agora >= dados.cand.prazo;

		return proc.resultados.filter( function ( r ) {
			if ( !prazoOk && r !== 'interrompida' ) {
				return false;
			}
			if ( r === 'destacado' && dados.cand.indicacao === 'bom' ) {
				return false;
			}
			// Quem já é bom não volta a ser promovido a bom
			if ( r === 'bom' && est && est.nivel === 'bom' && est.familia === proc.familia ) {
				return false;
			}
			if ( r === 'rebaixado' ) {
				return dados.assuntos.some( function ( x ) {
					var e = x.estatuto && eadtools.estatutos[ x.estatuto ];

					return e && e.rebaixa;
				} );
			}
			return true;
		} );
	}
};

}( window.eadtools ) );

/* ===== EADtools-encerrar.js ===== */
/**
 * EADtools — encerramento (interface)
 *
 * Numa página de candidatura aberta (EAD, ELD, EPD, ETD ou revalidação):
 * - uma faixa no topo resume a situação (prazo, último comentário, avaliações)
 *   e abre o diálogo pelo botão "Encerrar…" (também no menu de ações);
 * - o diálogo mostra as verificações de quem encerra e de quem avaliou, os
 *   resultados permitidos, os campos de cada resultado e a lista de etapas;
 * - "Revisar alterações" mostra o diff de cada página; "Encerrar" grava as
 *   etapas marcadas, uma a uma, com registro, e termina com as tarefas manuais.
 */
/* global mw, $ */
( function ( eadtools ) {
'use strict';

var wt = eadtools.wt,
	datas = eadtools.datas,
	tx = eadtools.texto,
	P = eadtools.passos;

function msg() {
	return eadtools.msg.apply( null, arguments );
}

/* ------------------------------------------------------------------ *
 * Detecção
 * ------------------------------------------------------------------ */

/**
 * A página é uma candidatura de algum processo?
 * @return {Object|null} { proc, pagina, subpagina }
 */
eadtools.detectar = function ( pagina ) {
	var t = wt.titulo( pagina ),
		achado = null;

	eadtools.ordemProcessos.some( function ( id ) {
		var proc = eadtools.processos[ id ],
			sub;

		if ( t.indexOf( proc.prefixo ) !== 0 && t.indexOf( proc.prefixo.replace( /^Wikipédia:/, 'Wikipedia:' ) ) !== 0 ) {
			return false;
		}
		sub = t.slice( proc.prefixo.length );
		if ( !sub || eadtools.naoCandidatura.test( sub ) ) {
			return true;
		}
		achado = { proc: proc, pagina: proc.prefixo + sub, subpagina: sub };
		return true;
	} );
	return achado;
};

/** Páginas avaliadas a partir da candidatura */
eadtools.assuntosDe = function ( det, cand ) {
	var proc = det.proc,
		sub = det.subpagina.replace( /\/\d+$/, '' );

	if ( proc.id === 'ETD' ) {
		return [ { titulo: proc.paginaTopico.replace( '$nome', sub ), nome: sub } ];
	}
	if ( proc.revalidacao ) {
		// Tópicos: "Tópicos destacados/X" (como aparece em {{Artigo}} e na subpágina) é do domínio Wikipédia
		var completo = function ( t ) {
			return wt.titulo( /^Tópicos (?:destacados|bons)\//.test( t ) ? 'Wikipédia:' + t : t );
		};

		return ( cand.assuntos.length ? cand.assuntos : [ sub ] ).map( function ( t ) {
			return { titulo: completo( t ), nome: P.nomeCurto( completo( t ) ) };
		} );
	}
	var titulo = cand.assuntos[ 0 ] || sub;

	if ( proc.familia === 'portal' && !/^Portal:/i.test( titulo ) ) {
		titulo = 'Portal:' + titulo;
	}
	return [ { titulo: wt.titulo( titulo ), nome: P.nomeCurto( titulo ) } ];
};

/* ------------------------------------------------------------------ *
 * Leituras auxiliares
 * ------------------------------------------------------------------ */

function nomesUsuario() {
	return wt.nomesDeUsuario( mw.config.get( 'wgNamespaceIds' ) );
}

/** Página da listagem em que o título está (busca + conferência na tabela) */
eadtools.localizarListagem = function ( titulo, prefixo ) {
	return eadtools.api.get( {
		action: 'query',
		list: 'search',
		srsearch: '"' + titulo.replace( /"/g, ' ' ) + '" prefix:' + prefixo,
		srnamespace: 4,
		srlimit: 10,
		srwhat: 'text',
		srprop: '',
		formatversion: 2
	} ).then( function ( r ) {
		var titulos = ( ( r && r.query && r.query.search ) || [] ).map( function ( s ) {
			return s.title;
		} );

		if ( !titulos.length ) {
			return null;
		}
		return eadtools.read( titulos ).then( function ( pags ) {
			var achada = null;

			titulos.some( function ( t ) {
				var p = pags[ t ];

				if ( p && p.exists && tx.linhaDoTitulo( tx.tabela( p.text ), titulo ) ) {
					achada = t;
					return true;
				}
				return false;
			} );
			return achada;
		} );
	}, function () {
		return null;
	} );
};

/** Membros de um tópico candidato ({{CTD|Nome}} ou {{CTB|Nome}}) */
eadtools.membrosTopico = function ( proc, nome ) {
	var cats = [ proc.categoriasMembros.destacado, proc.categoriasMembros.bom ];

	return $.when.apply( $, cats.map( function ( c ) {
		return eadtools.api.get( {
			action: 'query',
			list: 'categorymembers',
			cmtitle: c,
			cmprop: 'title|sortkeyprefix',
			cmlimit: 500,
			formatversion: 2
		} ).then( function ( r ) {
			return ( ( r && r.query && r.query.categorymembers ) || [] ).filter( function ( m ) {
				return wt.mesmoTitulo( m.sortkeyprefix || '', nome );
			} ).map( function ( m ) {
				return m.title;
			} );
		}, function () {
			return [];
		} );
	} ) ).then( function () {
		var todos = [];

		[].slice.call( arguments ).forEach( function ( l ) {
			( Array.isArray( l ) ? l : [] ).forEach( function ( t ) {
				if ( todos.indexOf( t ) === -1 ) {
					todos.push( t );
				}
			} );
		} );
		return todos;
	} );
};

/**
 * Versões da página (do início até agora), para conferir as contribuições.
 * @return {jQuery.Promise} [ { user, size, timestamp } ] em ordem cronológica, e .parcial
 */
eadtools.versoes = function ( titulo ) {
	var todas = [],
		d = $.Deferred();

	( function pedir( cont ) {
		eadtools.getComNovaTentativa( $.extend( {
			action: 'query',
			prop: 'revisions',
			titles: titulo,
			rvprop: 'user|size|timestamp',
			rvlimit: 'max',
			rvdir: 'newer',
			formatversion: 2
		}, cont || {} ) ).then( function ( r ) {
			var p = r && r.query && r.query.pages && r.query.pages[ 0 ];

			todas = todas.concat( ( p && p.revisions ) || [] );
			if ( r && r.continue && todas.length < eadtools.config.maxVersoes ) {
				// Uma pausa curta entre as páginas do histórico, para não sobrecarregar a API
				eadtools.wait( 250 ).then( function () {
					pedir( r.continue );
				} );
			} else {
				todas.parcial = !!( r && r.continue );
				d.resolve( todas );
			}
		}, function () {
			todas.parcial = true;
			d.resolve( todas );
		} );
	}() );
	return d.promise();
};

/**
 * Bytes acrescentados por usuário até uma data (só diferenças positivas) e o tamanho da página nela.
 * Aproximação do critério "não ter adicionado mais de um terço do conteúdo".
 */
eadtools.contribuicoes = function ( versoes, ate ) {
	var porUsuario = {},
		anterior = 0,
		tamanho = 0;

	( versoes || [] ).forEach( function ( v ) {
		var t = new Date( v.timestamp );

		if ( ate && t > ate ) {
			return;
		}
		var delta = ( v.size || 0 ) - anterior,
			u = wt.titulo( v.user || '' );

		anterior = v.size || 0;
		tamanho = anterior;
		porUsuario[ u ] = porUsuario[ u ] || { edicoes: 0, bytes: 0 };
		porUsuario[ u ].edicoes++;
		if ( delta > 0 ) {
			porUsuario[ u ].bytes += delta;
		}
	} );
	return { porUsuario: porUsuario, tamanho: tamanho };
};

/**
 * Lista pronta de proponentes de candidaturas aprovadas (gerada por
 * ferramentas/gerar-proponentes.js e publicada em eadtools.config.proponentesPage).
 * Resolve com { atualizado, proponentes: { usuário: [ páginas ] } } ou null
 * (página ausente ou inválida). Lida uma vez por carregamento.
 */
eadtools.listaProponentes = function () {
	if ( !eadtools.listaProponentesPromessa ) {
		eadtools.listaProponentesPromessa = eadtools.read( [ eadtools.config.proponentesPage ] ).then( function ( pags ) {
			var p = pags[ eadtools.config.proponentesPage ];

			return p && p.exists ? eadtools.lerListaProponentes( p.text ) : null;
		}, function () {
			return $.Deferred().resolve( null ).promise();
		} );
	}
	return eadtools.listaProponentesPromessa;
};

/** JSON da lista → { atualizado, proponentes } com os nomes normalizados (os "manuais" somados), ou null */
eadtools.lerListaProponentes = function ( texto ) {
	var dados,
		out = {};

	try {
		dados = JSON.parse( texto );
	} catch ( e ) {
		return null;
	}
	if ( !dados || typeof dados.proponentes !== 'object' ) {
		return null;
	}
	var renomeacoes = {};

	// Nomes antigos (renomeações que o gerador encontrou) passam para o atual, em cadeia
	Object.keys( dados.renomeacoes || {} ).forEach( function ( u ) {
		renomeacoes[ wt.titulo( u ) ] = wt.titulo( dados.renomeacoes[ u ] );
	} );
	function atual( nome ) {
		var n = wt.titulo( nome ),
			passos = 0;

		while ( renomeacoes[ n ] && renomeacoes[ n ] !== n && passos++ < 20 ) {
			n = renomeacoes[ n ];
		}
		return n;
	}
	[ dados.proponentes, dados.manuais || {} ].forEach( function ( grupo ) {
		Object.keys( grupo ).forEach( function ( u ) {
			var k = atual( u ),
				v = grupo[ u ];

			out[ k ] = ( out[ k ] || [] ).concat( Array.isArray( v ) ? v : [ v ] );
		} );
	} );
	return { atualizado: dados.atualizado || null, proponentes: out };
};

/**
 * O usuário propôs alguma candidatura aprovada? Primeiro na lista pronta de
 * proponentes; se não estiver lá, na busca das categorias de aprovadas.
 * Resolve com { pagina, fonte: 'lista'|'busca'|'guardada', atualizado }, null
 * (não encontrado; { lista } diz se a lista foi lida) ou undefined (a busca falhou).
 */
eadtools.propostasAprovadas = function ( usuario ) {
	var chave = 'eadtools-aprovada-' + usuario,
		guardada = mw.storage.get( chave );

	if ( guardada ) {
		return $.Deferred().resolve( { pagina: guardada, fonte: 'guardada' } ).promise();
	}
	return eadtools.listaProponentes().then( function ( lista ) {
		var naLista = lista && lista.proponentes[ wt.titulo( usuario ) ];

		if ( naLista && naLista.length ) {
			return { pagina: naLista[ 0 ], fonte: 'lista', atualizado: lista.atualizado };
		}
		return buscarAprovada( usuario ).then( function ( pagina ) {
			if ( pagina ) {
				mw.storage.set( chave, pagina, 30 * 24 * 60 * 60 );
				return { pagina: pagina, fonte: 'busca' };
			}
			// Sem a lista, como antes: null (nada) ou undefined (a busca falhou)
			return lista ? { nenhuma: true, lista: lista, buscaFalhou: pagina === undefined } : pagina;
		} );
	} );
};

/** Busca nas categorias de candidaturas aprovadas: título, null (nada) ou undefined (falha) */
function buscarAprovada( usuario ) {
	return eadtools.api.get( {
		action: 'query',
		list: 'search',
		srsearch: 'insource:"' + usuario.replace( /"/g, ' ' ) + '" incategory:' + eadtools.paginas.categoriasAprovadas.map( function ( c ) {
			return '"' + c.replace( / /g, '_' ) + '"';
		} ).join( '|' ),
		srnamespace: 4,
		srlimit: 50,
		srprop: '',
		formatversion: 2
	} ).then( function ( r ) {
		var titulos = ( ( r && r.query && r.query.search ) || [] ).map( function ( s ) {
			return s.title;
		} );

		if ( !titulos.length ) {
			return null;
		}
		return eadtools.read( titulos ).then( function ( pags ) {
			var achada = null;

			titulos.some( function ( t ) {
				var p = pags[ t ],
					c = p && p.exists && eadtools.candidatura.ler( p.text, { nomes: nomesUsuario() } );

				if ( c && c.proponente && wt.mesmoTitulo( c.proponente, usuario ) ) {
					achada = t;
					return true;
				}
				return false;
			} );
			return achada;
		} );
	}, function () {
		return $.Deferred().resolve( undefined ).promise();
	} );
}

/* ------------------------------------------------------------------ *
 * Preparação dos dados da candidatura
 * ------------------------------------------------------------------ */

eadtools.preparar = function ( det, textoCandidatura ) {
	var proc = det.proc,
		cand = eadtools.candidatura.ler( textoCandidatura, { titulo: det.pagina, processo: proc.id, nomes: nomesUsuario() } ),
		assuntos = eadtools.assuntosDe( det, cand ),
		titulos = [ proc.lista ];

	assuntos.forEach( function ( a ) {
		titulos.push( a.titulo, P.discussaoDe( a.titulo ) );
	} );

	return eadtools.read( titulos ).then( function ( pags ) {
		var dados = {
			proc: proc,
			pagina: det.pagina,
			subpagina: det.subpagina,
			cand: cand,
			textoCandidatura: textoCandidatura,
			lista: pags[ proc.lista ],
			assuntos: assuntos.map( function ( a ) {
				var p = pags[ a.titulo ] || {},
					d = pags[ P.discussaoDe( a.titulo ) ] || {},
					estatuto = p.exists ? tx.estatutoDaPagina( p.text ) : null;

				if ( !estatuto && p.exists && /^Wikipédia:Tópicos destacados\//.test( a.titulo ) ) {
					estatuto = /\|\s*estatuto\s*=\s*bom/i.test( p.text ) ? 'TB' : 'TD';
				}
				return $.extend( a, {
					existe: !!p.exists,
					texto: p.text || '',
					revid: p.revid,
					estatuto: estatuto,
					item: p.pageprops && p.pageprops.wikibase_item,
					imagem: ( p.pageprops && p.pageprops.page_image_free ) || wt.primeiraImagem( p.text || '' ),
					discussao: { titulo: d.title || P.discussaoDe( a.titulo ), existe: !!d.exists, texto: d.text || '' }
				} );
			} )
		};

		dados.tema = proc.temas && dados.lista && dados.lista.exists ? tx.temaNaLista( dados.lista.text, dados.assuntos[ 0 ].titulo ) : null;

		if ( proc.id === 'ETD' ) {
			return eadtools.membrosTopico( proc, dados.assuntos[ 0 ].nome ).then( function ( m ) {
				dados.membros = m;
				return dados;
			} );
		}
		return dados;
	} );
};

/* ------------------------------------------------------------------ *
 * Faixa no topo da candidatura
 * ------------------------------------------------------------------ */

function diasTexto( d, agora ) {
	var dias = Math.floor( Math.abs( datas.dias( d, agora ) ) );

	return dias === 0 ? msg( 'faixa-hoje' ) : msg( 'faixa-dias', dias );
}

function resumoContagem( cand, proc ) {
	var c = cand.contagem;

	if ( proc.revalidacao ) {
		return msg( 'faixa-contagem-rad', c.manter, c.remover, c.mudar );
	}
	return msg( 'faixa-contagem', c.apoio, c.bom, c.contra );
}

/**
 * Botões extras da faixa: { rotulo, acao( det, cand ), mostrar( det, cand ), classe,
 * menu: { rotulo, dica, id } } (o menu entra no menu de ações da página)
 */
eadtools.botoesFaixa = eadtools.botoesFaixa || [];

eadtools.faixa = function ( det, cand ) {
	var agora = new Date(),
		$f = $( '<div id="eadtools-faixa" class="eadtools-faixa"></div>' ),
		partes = [];

	if ( cand.prazo ) {
		partes.push( agora >= cand.prazo ?
			msg( 'faixa-prazo-passou', datas.data( cand.prazo ), diasTexto( cand.prazo, agora ) ) :
			msg( 'faixa-prazo-falta', datas.data( cand.prazo ), diasTexto( cand.prazo, agora ) ) );
	}
	if ( cand.ultimoComentario ) {
		partes.push( msg( 'faixa-ultimo-comentario', diasTexto( cand.ultimoComentario, agora ) ) );
	}
	partes.push( resumoContagem( cand, det.proc ) );

	$f.append(
		$( '<span class="eadtools-marca"></span>' ).text( msg( 'core-nome' ) ),
		eadtools.config.dryRun ? $( '<span class="ui-state-highlight ui-corner-all eadtools-simulacao"></span>' ).text( msg( 'core-simulacao' ) ) : null,
		$( '<span class="eadtools-faixa-texto"></span>' ).text( det.proc.nome + ' · ' + partes.join( ' · ' ) ),
		$( '<button type="button" class="eadtools-botao-encerrar"></button>' ).text( msg( 'faixa-encerrar' ) ).on( 'click', function () {
			eadtools.abrir( det );
		} ),
		$( '<a class="eadtools-faixa-prefs" href="#"></a>' ).text( msg( 'faixa-preferencias' ) ).on( 'click', function ( e ) {
			e.preventDefault();
			eadtools.abrirPreferencias();
		} )
	);
	// Outros módulos (como a avaliação) acrescentam botões antes do "Encerrar…"
	eadtools.botoesFaixa.forEach( function ( b ) {
		if ( !b.mostrar || b.mostrar( det, cand ) ) {
			$( '<button type="button"></button>' ).addClass( 'eadtools-botao-faixa ' + ( b.classe || '' ) ).text( b.rotulo ).on( 'click', function () {
				b.acao( det, cand );
			} ).insertBefore( $f.find( '.eadtools-botao-encerrar' ) );
		}
	} );
	$( '#eadtools-faixa' ).remove();
	$( '#mw-content-text' ).first().prepend( $f );
	$f.find( '.eadtools-botao-faixa' ).button();
	$f.find( '.eadtools-botao-encerrar' ).button().addClass( 'ui-button-blue' );
	return $f;
};

/* ------------------------------------------------------------------ *
 * Diálogo
 * ------------------------------------------------------------------ */

/** Tabela "Situação" */
function tabelaSituacao( dados, agora ) {
	var cand = dados.cand,
		proc = dados.proc,
		$t = $( '<table class="wikitable eadtools-situacao"></table>' ),
		$b = $( '<tbody></tbody>' ).appendTo( $t );

	function linha( rot, conteudo, estado ) {
		$( '<tr></tr>' ).append(
			$( '<th scope="row"></th>' ).text( rot ),
			$( '<td></td>' ).append( estado ? eadtools.ui.mark( estado ) : null, ' ', eadtools.ui.t( conteudo ) )
		).appendTo( $b );
	}

	linha( msg( 'sit-processo' ), proc.nome );
	linha( msg( 'sit-pagina' ), dados.assuntos.length > 3 ?
		msg( 'sit-paginas', dados.assuntos.length ) :
		$( '<span></span>' ).append( dados.assuntos.reduce( function ( acc, a, i ) {
			// Lista plana: o jQuery não aceita listas aninhadas em .append()
			return acc.concat( eadtools.ui.t( [ i ? ', ' : '', eadtools.ui.link( a.titulo ), a.estatuto ? ' (' + a.estatuto + ')' : '' ] ).filter( Boolean ) );
		}, [] ) ) );
	if ( !proc.revalidacao ) {
		linha( msg( 'sit-indicacao' ), cand.indicacao ? msg( 'sit-indicacao-' + cand.indicacao ) : msg( 'sit-indicacao-indefinida' ), cand.indicacao ? null : 'aviso' );
	}
	linha( msg( 'sit-proponente' ), cand.proponente || '?' );
	if ( cand.prazo ) {
		linha( msg( 'sit-prazo', proc.dias ),
			datas.dataHora( cand.prazo ) + ' — ' + ( agora >= cand.prazo ? msg( 'sit-prazo-passou', diasTexto( cand.prazo, agora ) ) : msg( 'sit-prazo-falta', diasTexto( cand.prazo, agora ) ) ) +
			( cand.prazoAproximado ? ' ' + msg( 'sit-aproximado' ) : '' ),
			agora >= cand.prazo ? 'ok' : 'erro' );
	} else {
		linha( msg( 'sit-prazo', proc.dias ), msg( 'sit-prazo-desconhecido' ), 'aviso' );
	}
	if ( cand.ultimoComentario ) {
		var dias = datas.dias( cand.ultimoComentario, agora ),
			lim = proc.diasSemComentario;

		linha( msg( 'sit-ultimo' ), datas.dataHora( cand.ultimoComentario ) + ' — ' + diasTexto( cand.ultimoComentario, agora ) +
			( lim ? ' ' + msg( dias >= lim ? 'sit-ultimo-ok' : 'sit-ultimo-recente', lim ) : '' ), lim ? ( dias >= lim ? 'ok' : 'aviso' ) : null );
	}
	var apoios = cand.contagem.apoio + cand.contagem.bom;

	linha( msg( 'sit-avaliacoes' ), resumoContagem( cand, proc ) + ( cand.riscados ? ' ' + msg( 'sit-riscados', cand.riscados ) : '' ),
		proc.apoiosMinimos ? ( apoios >= proc.apoiosMinimos ? 'ok' : 'aviso' ) : null );
	if ( proc.apoiosMinimos ) {
		linha( msg( 'sit-minimo' ), msg( 'sit-minimo-texto', proc.apoiosMinimos ), apoios >= proc.apoiosMinimos ? 'ok' : 'aviso' );
	}
	if ( proc.quorum ) {
		var part = cand.participantes.filter( function ( p ) {
			return !cand.proponente || !wt.mesmoTitulo( p.usuario, cand.proponente );
		} ).length;

		linha( msg( 'sit-quorum' ), msg( 'sit-quorum-texto', part, proc.quorum ), part >= proc.quorum ? 'ok' : 'erro' );
	}
	return $t;
}

/** Lista de verificações de quem encerra (preenchida aos poucos) */
function verificacoesEncerrador( dados, $alvo ) {
	var usuario = mw.user.getName() || '',
		cand = dados.cand,
		$ul = $( '<ul class="eadtools-verificacoes"></ul>' ).appendTo( $alvo ),
		itens = {};

	function item( id, texto, estado ) {
		var $li = itens[ id ] || $( '<li></li>' ).appendTo( $ul );

		itens[ id ] = $li;
		$li.empty().append( eadtools.ui.mark( estado ), ' ', eadtools.ui.t( texto ) );
	}

	item( 'direito', msg( 'ver-autorrevisor' ), eadtools.can( 'autopatrol' ) ? 'ok' : 'erro' );
	item( 'proponente', msg( 'ver-nao-proponente' ), cand.proponente && wt.mesmoTitulo( cand.proponente, usuario ) ? 'erro' : ( cand.proponente ? 'ok' : 'talvez' ) );
	item( 'participou', msg( 'ver-nao-participou' ), cand.participantes.some( function ( p ) {
		return wt.mesmoTitulo( p.usuario, usuario );
	} ) ? 'erro' : 'ok' );
	item( 'aprovada', msg( 'ver-aprovada-buscando' ), 'talvez' );
	item( 'contribuicoes', msg( 'ver-contribuicoes-buscando' ), 'talvez' );

	if ( !usuario ) {
		// Sem sessão (só faz sentido no modo de simulação): nada a buscar
		item( 'aprovada', msg( 'ver-sem-sessao' ), 'talvez' );
		return item;
	}
	eadtools.propostasAprovadas( usuario ).then( function ( r ) {
		if ( r && r.pagina ) {
			item( 'aprovada', $( '<span></span>' ).append(
				eadtools.ui.t( msg( 'ver-aprovada-sim' ) ), ' ',
				eadtools.ui.link( r.pagina, wt.titulo( r.pagina ).replace( /^Wikipédia:Escolha d[oa] \S+ em destaque\//, '' ) ),
				r.fonte === 'lista' ? eadtools.ui.t( ' ' + msg( 'ver-aprovada-da-lista', r.atualizado || '?' ) ) : null
			), 'ok' );
		} else if ( r && r.lista ) {
			item( 'aprovada', msg( r.buscaFalhou ? 'ver-aprovada-nao-lista-erro' : 'ver-aprovada-nao-lista', r.lista.atualizado || '?' ), 'aviso' );
		} else {
			item( 'aprovada', msg( r === undefined ? 'ver-aprovada-erro' : 'ver-aprovada-nao' ), 'aviso' );
		}
	} );
	return item;
}

/** Tabela dos avaliadores: avaliação, grupo e parcela do conteúdo (preenchida depois) */
function tabelaAvaliadores( dados, $alvo, itemEncerrador ) {
	var cand = dados.cand,
		usuario = mw.user.getName() || '',
		nomes = cand.participantes.map( function ( p ) {
			return p.usuario;
		} ),
		$t = $( '<table class="wikitable eadtools-avaliadores"></table>' ).appendTo( $alvo ),
		$b = $( '<tbody></tbody>' ),
		linhas = {};

	$t.append( $( '<thead></thead>' ).append( $( '<tr></tr>' ).append(
		$( '<th></th>' ).text( msg( 'av-usuario' ) ),
		$( '<th></th>' ).text( msg( 'av-avaliacao' ) ),
		$( '<th></th>' ).text( msg( 'av-estendido' ) ),
		$( '<th></th>' ).text( msg( 'av-conteudo' ) )
	) ), $b );

	cand.participantes.forEach( function ( p ) {
		var votos = p.votos.map( function ( v ) {
			return msg( 'voto-' + v );
		} ).join( ', ' );

		linhas[ p.usuario ] = {
			$grupo: $( '<td></td>' ).append( eadtools.ui.mark( 'talvez' ) ),
			$conteudo: $( '<td></td>' ).append( eadtools.ui.mark( 'talvez' ) )
		};
		$( '<tr></tr>' ).append(
			$( '<td></td>' ).append( eadtools.ui.link( 'Especial:Contribuições/' + p.usuario, p.usuario ),
				eadtools.ui.t( cand.proponente && wt.mesmoTitulo( p.usuario, cand.proponente ) ? ' ' + msg( 'av-proponente' ) : '' ) ),
			$( '<td></td>' ).text( votos || msg( 'av-sem-avaliacao' ) ),
			linhas[ p.usuario ].$grupo,
			linhas[ p.usuario ].$conteudo
		).appendTo( $b );
	} );
	if ( !nomes.length ) {
		$b.append( $( '<tr></tr>' ).append( $( '<td colspan="4"></td>' ).text( msg( 'av-ninguem' ) ) ) );
	}

	// Grupos (autoconfirmado estendido = direito "extendedconfirmed")
	if ( nomes.length ) {
		eadtools.api.get( {
			action: 'query',
			list: 'users',
			ususers: nomes.slice( 0, 50 ).join( '|' ),
			usprop: 'rights|editcount|registration',
			formatversion: 2
		} ).then( function ( r ) {
			( ( r && r.query && r.query.users ) || [] ).forEach( function ( u ) {
				var l = linhas[ wt.titulo( u.name ) ],
					ok = ( u.rights || [] ).indexOf( 'extendedconfirmed' ) !== -1;

				if ( l ) {
					l.$grupo.empty().append( eadtools.ui.mark( ok ? 'ok' : 'erro' ), ' ', ok ? msg( 'av-sim' ) : msg( 'av-nao' ) );
				}
			} );
		} );
	}

	// Conteúdo acrescentado ao artigo (até um mês antes do início, para quem avaliou)
	var a = dados.assuntos[ 0 ];

	if ( !a || !a.existe || dados.assuntos.length > 1 ) {
		Object.keys( linhas ).forEach( function ( k ) {
			linhas[ k ].$conteudo.empty().text( '—' );
		} );
		itemEncerrador( 'contribuicoes', msg( 'ver-contribuicoes-nao-aplica' ), 'talvez' );
		return;
	}
	eadtools.versoes( a.titulo ).then( function ( versoes ) {
		var corte = cand.inicio ? datas.somarDias( cand.inicio, -30 ) : null,
			ate = eadtools.contribuicoes( versoes, corte ),
			total = eadtools.contribuicoes( versoes, null ),
			eu = total.porUsuario[ wt.titulo( usuario ) ];

		Object.keys( linhas ).forEach( function ( k ) {
			var c = ate.porUsuario[ k ],
				parcela = c && ate.tamanho ? c.bytes / ate.tamanho : 0;

			linhas[ k ].$conteudo.empty().append(
				eadtools.ui.mark( parcela > 1 / 3 ? 'erro' : 'ok' ), ' ',
				eadtools.ui.t( c ? msg( 'av-parcela', Math.round( parcela * 100 ), c.edicoes ) : msg( 'av-nenhuma' ) ) );
		} );
		if ( !usuario ) {
			itemEncerrador( 'contribuicoes', msg( 'ver-sem-sessao' ), 'talvez' );
		} else if ( !eu && versoes.parcial ) {
			// Histórico lido em parte: as edições de quem encerra são contadas direto (rvuser)
			eadtools.getComNovaTentativa( { action: 'query', prop: 'revisions', titles: a.titulo, rvuser: usuario, rvprop: 'ids', rvlimit: 'max', formatversion: 2 } ).then( function ( r ) {
				var pg = r && r.query && r.query.pages && r.query.pages[ 0 ],
					n = ( ( pg && pg.revisions ) || [] ).length;

				itemEncerrador( 'contribuicoes', n ? msg( 'ver-contribuicoes-contadas', n ) : msg( 'ver-contribuicoes-nenhuma' ), n ? 'aviso' : 'ok' );
			}, function () {
				itemEncerrador( 'contribuicoes', msg( 'ver-contribuicoes-nao-aplica' ), 'talvez' );
			} );
		} else if ( !eu ) {
			itemEncerrador( 'contribuicoes', msg( 'ver-contribuicoes-nenhuma' ) + ( versoes.parcial ? ' ' + msg( 'ver-parcial' ) : '' ), 'ok' );
		} else {
			var p = total.tamanho ? eu.bytes / total.tamanho : 0;

			itemEncerrador( 'contribuicoes', msg( 'ver-contribuicoes-algumas', eu.edicoes, Math.round( p * 100 ) ) + ( versoes.parcial ? ' ' + msg( 'ver-parcial' ) : '' ),
				p >= 0.1 ? 'erro' : 'aviso' );
		}
	} );
}

/** Seções e subtítulos de um repertório, para os menus */
function menusRepertorio( titulo, temaPadrao ) {
	var $sec = eadtools.ui.select( [ { value: '', label: msg( 'campo-carregando' ) } ] ),
		$sub = eadtools.ui.select( [ { value: '', label: msg( 'campo-sub-inicio' ) } ] ),
		secoes = [];

	function preencherSubs() {
		var s = secoes.filter( function ( x ) {
			return x.titulo === $sec.val();
		} )[ 0 ];

		$sub.empty();
		$( '<option>' ).val( '' ).text( msg( 'campo-sub-inicio' ) ).appendTo( $sub );
		( s ? s.subs : [] ).forEach( function ( x ) {
			$( '<option>' ).val( x.titulo ).text( x.titulo ).appendTo( $sub );
		} );
	}

	var pronto = eadtools.read( [ titulo ] ).then( function ( pags ) {
		var p = pags[ titulo ],
			padrao = p && p.exists && temaPadrao ? tx.secaoDoTema( p.text, temaPadrao ) : null;

		secoes = p && p.exists ? tx.secoes( p.text ) : [];
		$sec.empty();
		$( '<option>' ).val( '' ).text( msg( 'campo-secao-nenhuma' ) ).appendTo( $sec );
		secoes.forEach( function ( s ) {
			$( '<option>' ).val( s.titulo ).text( s.titulo ).prop( 'selected', s.titulo === padrao ).appendTo( $sec );
		} );
		preencherSubs();
	} );

	$sec.on( 'change', preencherSubs );
	return { $sec: $sec, $sub: $sub, pronto: pronto };
}

/** Lê "25 de novembro" (ano deduzido: a data mais próxima a partir de hoje) */
function lerDataCurta( s, agora ) {
	var dm = datas.lerDiaMes( s ),
		d;

	if ( !dm ) {
		return null;
	}
	d = new Date( Date.UTC( agora.getUTCFullYear(), dm.mes, dm.dia ) );
	if ( datas.dias( d, agora ) > 60 ) {
		d = new Date( Date.UTC( agora.getUTCFullYear() + 1, dm.mes, dm.dia ) );
	}
	return d;
}

/**
 * Abre o diálogo de encerramento.
 * @param {Object} det { proc, pagina, subpagina }
 */
eadtools.abrir = function ( det ) {
	var $carregando = eadtools.ui.dialog( {
		title: msg( 'dlg-titulo', det.proc.id ),
		content: $( '<p></p>' ).text( msg( 'dlg-carregando' ) ),
		buttons: []
	} );

	eadtools.read( [ det.pagina ] ).then( function ( pags ) {
		var p = pags[ det.pagina ];

		if ( !p || !p.exists ) {
			throw new Error( msg( 'erro-pagina-inexistente', det.pagina ) );
		}
		return eadtools.preparar( det, p.text );
	} ).then( function ( dados ) {
		eadtools.ui.close( $carregando );
		formulario( dados );
	}, function ( code, data ) {
		eadtools.ui.close( $carregando );
		eadtools.noteError( eadtools.errorText( code, data ) );
		eadtools.fail( code, data );
	} );
};

function formulario( dados ) {
	var proc = dados.proc,
		cand = dados.cand,
		agora = new Date(),
		a = dados.assuntos[ 0 ],
		possiveis = P.resultadosPossiveis( dados, agora ),
		$form = $( '<div class="eadtools-encerrar"></div>' ),
		$campos = $( '<div class="eadtools-campos"></div>' ),
		$etapas = $( '<div class="eadtools-etapas"></div>' ),
		campos = {},
		desmarcadas = {},
		$dlg,
		radios = [],
		espera = null,
		passosAtuais = [];

	if ( cand.fechada && !cand.aberta ) {
		$form.append( eadtools.ui.message( 'error', msg( 'erro-ja-encerrada' ) ) );
	}
	if ( eadtools.config.dryRun ) {
		$form.append( eadtools.ui.message( 'highlight', msg( 'dlg-simulacao' ) ) );
	}

	// Situação, verificações e avaliadores
	$form.append( $( '<h3></h3>' ).text( msg( 'dlg-situacao' ) ), tabelaSituacao( dados, agora ) );
	var $ver = $( '<div></div>' );

	$form.append( $( '<h3></h3>' ).text( msg( 'dlg-quem-encerra' ) ), $ver );
	var itemEnc = verificacoesEncerrador( dados, $ver );

	$form.append( $( '<h3></h3>' ).text( msg( 'dlg-avaliadores' ) ) );
	var $av = $( '<div class="eadtools-avaliadores-caixa"></div>' ).appendTo( $form );

	tabelaAvaliadores( dados, $av, itemEnc );
	$form.append( $( '<p class="eadtools-help"></p>' ).text( msg( 'dlg-avaliadores-ajuda' ) ) );

	// Resultado
	$form.append( $( '<h3></h3>' ).text( msg( 'dlg-resultado' ) ) );
	if ( cand.prazo && agora < cand.prazo ) {
		$form.append( eadtools.ui.message( 'highlight', msg( 'dlg-antes-do-prazo' ) ) );
	}
	var $res = $( '<div class="eadtools-resultados"></div>' ).appendTo( $form ),
		nomeGrupo = eadtools.ui.id( 'res' );

	possiveis.forEach( function ( r ) {
		var cb = eadtools.ui.checkbox( P.rotulo( r, proc.familia ).replace( /^./, function ( c ) {
			return c.toUpperCase();
		} ), false, 'radio', nomeGrupo );

		cb.$input.val( r ).on( 'change', mudarResultado );
		radios.push( cb );
		$res.append( cb.$element );
	} );
	$form.append( $campos, $( '<h3></h3>' ).text( msg( 'dlg-etapas' ) ), $etapas );

	var confirma = eadtools.ui.checkbox( msg( 'dlg-confirmo' ), false );

	confirma.$input.on( 'change', atualizarBotoes );
	$form.append( confirma.$element,
		$( '<p class="eadtools-help"></p>' ).append( msg( 'dlg-ajuda' ), ' ', eadtools.ui.link( proc.instrucoes, msg( 'dlg-instrucoes' ) ),
			' · ', eadtools.ui.link( eadtools.config.docPage, msg( 'dlg-documentacao' ) ),
			' · ', eadtools.ui.link( eadtools.config.reportPage, msg( 'dlg-relatar' ), { action: 'edit', section: 'new' } ) ) );

	function resultado() {
		var r = null;

		radios.forEach( function ( cb ) {
			if ( cb.isChecked() ) {
				r = cb.$input.val();
			}
		} );
		return r;
	}

	function campo( id, rot, $c, ajuda ) {
		campos[ id ] = $c;
		$campos.append( eadtools.ui.row( rot, $c, ajuda ) );
		$c.on( 'change input', replanejar );
		return $c;
	}

	function mudarResultado() {
		var r = resultado(),
			est = proc.estatutoDe && proc.estatutoDe[ r ] && eadtools.estatutos[ proc.estatutoDe[ r ] ],
			promo = r === 'destacado' || r === 'bom';

		$campos.empty();
		campos = {};
		desmarcadas = {};
		if ( !r ) {
			return;
		}
		if ( r !== 'interrompida' ) {
			var sug = eadtools.conclusoes[ r ] ? eadtools.conclusoes[ r ].replace( '$1', P.rotulo( r, proc.familia ) ) : '';

			campo( 'conclusao', msg( 'campo-conclusao' ), eadtools.ui.textarea( sug, 3 ), msg( 'campo-conclusao-ajuda' ) );
		} else {
			campo( 'motivo', msg( 'campo-motivo' ), eadtools.ui.text( '', msg( 'campo-motivo-exemplo' ) ), msg( 'campo-motivo-ajuda' ) );
			campo( 'conclusao', msg( 'campo-conclusao-opcional' ), eadtools.ui.textarea( '', 2 ) );
		}
		if ( promo && proc.familia !== 'topico' ) {
			campo( 'forma', msg( 'campo-forma' ), eadtools.ui.text( proc.familia === 'portal' ? '[[' + a.titulo + '|' + a.nome + ']]' : '[[' + a.titulo + ']]' ), msg( 'campo-forma-ajuda' ) );
		}
		if ( promo && est ) {
			var m = menusRepertorio( est.repertorio, dados.tema );

			campo( 'secao', msg( 'campo-secao', est.repertorio ), m.$sec );
			campo( 'sub', msg( 'campo-sub' ), m.$sub );
			m.pronto.then( replanejar );
		}
		if ( r === 'destacado' && est && est.listagemFormato === 'espera' ) {
			// As semanas da espera podem já estar na listagem do ano seguinte
			var ano = agora.getUTCFullYear() + 1;

			campo( 'dataEspera', msg( 'campo-data-espera' ), eadtools.ui.text( '', msg( 'campo-carregando' ) ), msg( 'campo-data-espera-ajuda' ) );
			eadtools.read( P.titulosListagem( est.listagem, ano ).slice( 0, 4 ) ).then( function ( pags ) {
				espera = P.situacaoEspera( pags, ano, agora, est.listagem );
				if ( espera && campos.dataEspera && !campos.dataEspera.val() ) {
					campos.dataEspera.val( datas.dataCurta( espera.proximaData ) );
					replanejar();
				}
			} );
		}
		if ( promo && est && est.arquivo ) {
			campo( 'resumo', msg( 'campo-resumo' ), eadtools.ui.textarea( wt.resumoIntroducao( a.texto ), 6 ), msg( 'campo-resumo-ajuda' ) );
			campo( 'imagem', msg( 'campo-imagem' ), eadtools.ui.text( est.arquivoFormato === 'AD' || est.arquivoFormato === 'LB' ? a.imagem : '' ), msg( 'campo-imagem-ajuda' ) );
		}
		if ( promo && est && est.aleatorioPortal ) {
			campo( 'imagemPortal', msg( 'campo-imagem-portal' ), eadtools.ui.text( a.imagem ), msg( 'campo-imagem-portal-ajuda' ) );
		}
		if ( proc.revalidacao && ( r === 'removido' || r === 'rebaixado' ) && dados.assuntos.length === 1 ) {
			var e0 = eadtools.estatutos[ a.estatuto ];

			if ( e0 && e0.exPagina ) {
				var mx = menusRepertorio( e0.exPagina, null );

				campo( 'exSecao', msg( 'campo-secao', e0.exPagina ), mx.$sec );
				campo( 'exSub', msg( 'campo-sub' ), mx.$sub );
			}
			if ( r === 'rebaixado' && e0 && e0.rebaixa ) {
				var mb = menusRepertorio( eadtools.estatutos[ e0.rebaixa ].repertorio, null );

				campo( 'bomSecao', msg( 'campo-secao', eadtools.estatutos[ e0.rebaixa ].repertorio ), mb.$sec );
				campo( 'bomSub', msg( 'campo-sub' ), mb.$sub );
			}
		}
		var temWikidata = ( promo && est && est.emblema ) || ( proc.revalidacao && r !== 'mantido' && r !== 'interrompida' );

		if ( temWikidata ) {
			var wd = eadtools.ui.checkbox( msg( 'campo-wikidata' ), eadtools.config.wikidata );

			campos.wikidata = wd.$input;
			wd.$input.on( 'change', replanejar );
			$campos.append( wd.$element );
		}
		preparoExtra( r ).then( replanejar );
		replanejar();
	}

	/** Leituras que dependem do resultado (listagem antiga do AB, listagens originais da revalidação) */
	var extras = {};

	function preparoExtra( r ) {
		var promessas = [];

		if ( r === 'destacado' && a.estatuto && eadtools.estatutos[ a.estatuto ] && eadtools.estatutos[ a.estatuto ].nivel === 'bom' && !extras.anterior ) {
			var ab = eadtools.estatutos[ a.estatuto ];

			extras.anterior = eadtools.localizarListagem( a.titulo, ab.listagem.replace( ' $ano', '' ) ).then( function ( t ) {
				dados.listagemAnterior = t ? { titulo: t } : null;
			} );
		}
		if ( extras.anterior ) {
			promessas.push( extras.anterior );
		}
		if ( proc.revalidacao && r !== 'interrompida' && !extras.originais ) {
			extras.originais = dados.assuntos.slice( 0, 15 ).reduce( function ( prev, x ) {
				return prev.then( function () {
					var e = eadtools.estatutos[ x.estatuto ];

					if ( !e || !e.listagem ) {
						return null;
					}
					return eadtools.localizarListagem( x.titulo, e.listagem.replace( ' $ano', '' ) ).then( function ( t ) {
						x.listagemOriginal = t;
					} );
				} );
			}, $.Deferred().resolve().promise() );
		}
		if ( extras.originais ) {
			promessas.push( extras.originais );
		}
		return $.when.apply( $, promessas );
	}

	function escolha() {
		var r = resultado(),
			v = function ( id ) {
				return campos[ id ] ? String( campos[ id ].val() || '' ) : '';
			};

		return {
			resultado: r,
			agora: agora,
			conclusao: v( 'conclusao' ),
			motivo: v( 'motivo' ),
			forma: v( 'forma' ) || null,
			secao: v( 'secao' ) || null,
			sub: v( 'sub' ) || null,
			dataEspera: campos.dataEspera ? lerDataCurta( v( 'dataEspera' ), agora ) : null,
			resumo: v( 'resumo' ),
			imagem: v( 'imagem' ).replace( /^(?:Ficheiro|Arquivo|File|Imagem|Image):/i, '' ).trim(),
			imagemPortal: v( 'imagemPortal' ).replace( /^(?:Ficheiro|Arquivo|File|Imagem|Image):/i, '' ).trim(),
			exSecao: v( 'exSecao' ) || null,
			exSub: v( 'exSub' ) || null,
			bomSecao: v( 'bomSecao' ) || null,
			bomSub: v( 'bomSub' ) || null,
			wikidata: campos.wikidata ? campos.wikidata.prop( 'checked' ) : false
		};
	}

	function replanejar() {
		var e = escolha();

		$etapas.empty();
		passosAtuais = [];
		if ( !e.resultado ) {
			$etapas.append( $( '<p class="eadtools-help"></p>' ).text( msg( 'dlg-escolha-resultado' ) ) );
			atualizarBotoes();
			return;
		}
		passosAtuais = P.planejar( dados, e );
		var $ul = $( '<ul class="eadtools-lista-etapas"></ul>' ).appendTo( $etapas );

		passosAtuais.forEach( function ( p ) {
			var $li = $( '<li></li>' ).appendTo( $ul );

			if ( p.tipo === 'manual' ) {
				$li.addClass( 'eadtools-manual' ).append( $( '<span class="eadtools-etiqueta"></span>' ).text( msg( 'etapa-manual' ) ), ' ', eadtools.ui.t( typeof p.rotulo === 'function' ? p.rotulo( {} ) : p.rotulo ) );
				return;
			}
			if ( desmarcadas[ p.id ] !== undefined ) {
				p.marcada = !desmarcadas[ p.id ];
			}
			var cb = eadtools.ui.checkbox( p.rotulo, p.marcada );

			cb.$input.prop( 'disabled', !!p.critica ).on( 'change', function () {
				desmarcadas[ p.id ] = !cb.isChecked();
				p.marcada = cb.isChecked();
			} );
			$li.append( cb.$element.children() );
			if ( p.titulo && p.tipo !== 'wikidata' ) {
				$li.append( ' ', eadtools.ui.link( p.titulo, '↗' ).attr( 'title', p.titulo ) );
			}
		} );
		atualizarBotoes();
	}

	function podeGravar() {
		return eadtools.config.dryRun || eadtools.can( 'autopatrol' );
	}

	function atualizarBotoes() {
		var ok = !!resultado() && confirma.isChecked() && podeGravar() &&
			( resultado() !== 'interrompida' || !!( campos.motivo && campos.motivo.val().trim() ) );

		if ( !$dlg ) {
			return;
		}
		$dlg.closest( '.ui-dialog' ).find( '.eadtools-btn-encerrar' ).button( ok ? 'enable' : 'disable' );
		$dlg.closest( '.ui-dialog' ).find( '.eadtools-btn-previa' ).button( resultado() ? 'enable' : 'disable' );
	}

	if ( !podeGravar() ) {
		$form.prepend( eadtools.ui.message( 'error', msg( 'dlg-sem-direito' ) ) );
	}

	$dlg = eadtools.ui.dialog( {
		title: msg( 'dlg-titulo', proc.id ) + ' — ' + ( dados.assuntos.length > 1 ? msg( 'sit-paginas', dados.assuntos.length ) : a.titulo ),
		content: $form,
		width: 860,
		buttons: [ {
			text: msg( 'dlg-previa' ),
			'class': 'eadtools-btn-previa',
			click: function () {
				eadtools.previa( passosAtuais, novoContexto( dados ) );
			}
		}, {
			text: msg( 'dlg-encerrar' ),
			'class': 'ui-priority-primary ui-button-blue eadtools-btn-encerrar',
			click: function () {
				if ( campos.motivo ) {
					campos.motivo.val( campos.motivo.val().trim() );
				}
				executarDialogo( $dlg, passosAtuais, novoContexto( dados ) );
			}
		}, {
			text: msg( 'dlg-cancelar' ),
			click: function () {
				eadtools.ui.close( $dlg );
			}
		} ]
	} );
	if ( possiveis.length === 1 ) {
		radios[ 0 ].setChecked( true );
		mudarResultado();
	} else {
		replanejar();
	}
	$campos.on( 'input change', 'input, textarea, select', atualizarBotoes );
	atualizarBotoes();
	return $dlg;
}

function novoContexto( dados ) {
	return {
		agora: new Date(),
		assinatura: '~~~~',
		oldid: {},
		paginas: {},
		dados: dados
	};
}

/* ------------------------------------------------------------------ *
 * Prévia
 * ------------------------------------------------------------------ */

/** Simula as etapas marcadas sobre o texto atual: [ { passo, antes, depois, avisos, erro, nova } ] */
eadtools.simular = function ( passos, ctx ) {
	var marcadas = passos.filter( function ( p ) {
			return p.tipo !== 'manual' && p.tipo !== 'wikidata' && p.marcada;
		} ),
		titulos = [];

	marcadas.forEach( function ( p ) {
		titulos.push( p.titulo );
		( p.titulos || [] ).forEach( function ( t ) {
			titulos.push( t );
		} );
	} );
	return eadtools.read( titulos ).then( function ( pags ) {
		ctx.paginas = pags;
		ctx.movidas = {};
		return marcadas.map( function ( p ) {
			// Página movida por uma etapa anterior: o título fica livre para a página nova
			var info = ctx.movidas[ wt.titulo( p.titulo ) ] && p.tipo !== 'mover' ? { exists: false, text: '' } : ( pags[ p.titulo ] || { exists: false, text: '' } ),
				out = { passo: p, antes: info.exists ? info.text : '', nova: !info.exists, avisos: [] };

			if ( p.tipo === 'mover' ) {
				ctx.movidas[ wt.titulo( p.titulo ) ] = p.destino;
				out.mover = true;
				out.depois = out.antes;
				out.avisos.push( msg( 'previa-mover', p.titulo, p.destino ) );
				if ( !info.exists ) {
					out.erro = msg( 'erro-pagina-inexistente', p.titulo );
				}
				return out;
			}
			try {
				if ( p.tipo === 'editar' && !info.exists ) {
					throw new Error( msg( 'erro-pagina-inexistente', p.titulo ) );
				}
				if ( p.tipo === 'criar' && info.exists ) {
					out.depois = out.antes;
					out.avisos.push( msg( 'aviso-pagina-existe' ) );
				} else {
					var r = p.aplicar( out.antes, ctx, info );

					out.depois = r ? r.texto : out.antes;
					out.resumo = r && r.resumo;
					out.avisos = ( r && r.avisos ) || [];
				}
				if ( p.depois ) {
					p.depois( null, ctx, info );
				}
			} catch ( e ) {
				out.erro = e.message || String( e );
				out.depois = out.antes;
			}
			return out;
		} );
	} );
};

eadtools.previa = function ( passos, ctx ) {
	var $c = $( '<div class="eadtools-previa"></div>' ).append( $( '<p></p>' ).text( msg( 'dlg-carregando' ) ) ),
		$dlg = eadtools.ui.dialog( { title: msg( 'previa-titulo' ), content: $c, width: 1000, altura: 0.85 } );

	mw.loader.using( 'mediawiki.diff.styles' ).always( function () {
		eadtools.simular( passos, ctx ).then( function ( res ) {
			$c.empty();
			if ( !res.length ) {
				$c.text( msg( 'previa-nada' ) );
			}
			return res.reduce( function ( prev, r ) {
				return prev.then( function () {
					var $sec = $( '<div class="eadtools-previa-pagina"></div>' ).appendTo( $c );

					$sec.append( $( '<h4></h4>' ).append( eadtools.ui.link( r.passo.titulo ), eadtools.ui.t( r.nova && r.depois ? ' ' + msg( 'previa-nova' ) : '' ) ) );
					if ( r.resumo ) {
						$sec.append( $( '<p class="eadtools-help"></p>' ).text( msg( 'previa-resumo', eadtools.withSuffix( r.resumo ) ) ) );
					}
					r.avisos.forEach( function ( x ) {
						$sec.append( eadtools.ui.message( 'highlight', x ) );
					} );
					if ( r.erro ) {
						$sec.append( eadtools.ui.message( 'error', r.erro ) );
						return null;
					}
					if ( r.mover ) {
						return null;
					}
					if ( r.depois === r.antes ) {
						$sec.append( $( '<p></p>' ).text( msg( 'previa-sem-mudanca' ) ) );
						return null;
					}
					return eadtools.api.post( $.extend( {
						action: 'compare',
						toslots: 'main',
						'totext-main': r.depois,
						'tocontentmodel-main': 'wikitext',
						topst: true,
						prop: 'diff',
						formatversion: 2
					}, r.nova ? { fromslots: 'main', 'fromtext-main': '', 'fromcontentmodel-main': 'wikitext' } : { fromtitle: r.passo.titulo } ) ).then( function ( data ) {
						var body = data && data.compare && data.compare.body;

						$sec.append( body ?
							$( '<table class="diff eadtools-diff"></table>' ).append( '<colgroup><col class="diff-marker"><col class="diff-content"><col class="diff-marker"><col class="diff-content"></colgroup>', body ) :
							$( '<pre class="eadtools-pre"></pre>' ).text( r.depois ) );
					}, function () {
						$sec.append( $( '<pre class="eadtools-pre"></pre>' ).text( r.depois ) );
					} );
				} );
			}, $.Deferred().resolve().promise() );
		}, function ( code, data ) {
			$c.empty().append( eadtools.ui.message( 'error', eadtools.errorText( code, data ) ) );
		} );
	} );
	return $dlg;
};

/* ------------------------------------------------------------------ *
 * Execução
 * ------------------------------------------------------------------ */

/** Grava uma etapa de edição. Resolve com { estado: 'gravada'|'sem-mudanca'|'pulada', newrevid, avisos } */
eadtools.executarEdicao = function ( p, ctx ) {
	var titulos = [ p.titulo ].concat( p.titulos || [] ),
		avisos = [];

	return eadtools.read( titulos ).then( function ( pags ) {
		var info = pags[ p.titulo ];

		$.extend( ctx.paginas, pags );
		if ( p.tipo === 'editar' && !info.exists ) {
			return $.Deferred().reject( msg( 'erro-pagina-inexistente', p.titulo ) ).promise();
		}
		if ( p.tipo === 'criar' && info.exists ) {
			return { estado: 'pulada', avisos: [ msg( 'aviso-pagina-existe' ) ], info: info };
		}
		if ( !info.exists ) {
			var r = p.aplicar( '', ctx, info );

			if ( !r || !r.texto ) {
				return { estado: 'sem-mudanca', avisos: ( r && r.avisos ) || [], info: info };
			}
			return eadtools.create( p.titulo, r.texto, r.resumo, r.watchlist ).then( function ( x ) {
				return { estado: 'gravada', newrevid: x.newrevid, avisos: r.avisos || [], info: info, criada: true };
			} );
		}
		return eadtools.edit( p.titulo, function ( conteudo ) {
			var r = p.aplicar( conteudo, ctx, info );

			avisos = ( r && r.avisos ) || [];
			return r && r.texto !== conteudo ? { text: r.texto, summary: r.resumo, watchlist: r.watchlist } : null;
		} ).then( function ( x ) {
			return { estado: x.nochange ? 'sem-mudanca' : 'gravada', newrevid: x.newrevid, avisos: avisos, info: info };
		} );
	} ).then( function ( res ) {
		if ( p.depois ) {
			p.depois( res, ctx, res.info );
		}
		return res;
	} );
};

/**
 * Move uma página (com a discussão), deixando o redirecionamento. Resolve com
 * { estado, avisos } ou rejeita com a mensagem. Etapa: { titulo, destino, resumo }.
 */
eadtools.executarMover = function ( p, ctx ) {
	return eadtools.read( [ p.titulo, p.destino ] ).then( function ( pags ) {
		if ( !pags[ p.titulo ].exists ) {
			return $.Deferred().reject( msg( 'erro-pagina-inexistente', p.titulo ) ).promise();
		}
		if ( pags[ p.destino ].exists ) {
			return $.Deferred().reject( msg( 'erro-destino-existe', p.destino ) ).promise();
		}
		return eadtools.post( {
			action: 'move',
			from: p.titulo,
			to: p.destino,
			reason: eadtools.withSuffix( p.resumo || '' ),
			movetalk: 1
		} ).then( function () {
			ctx.movidas = ctx.movidas || {};
			ctx.movidas[ wt.titulo( p.titulo ) ] = p.destino;
			return { estado: 'gravada', avisos: [] };
		} );
	} );
};

/** Emblema no Wikidata. Resolve com { estado, avisos } ou rejeita com a mensagem */
eadtools.executarWikidata = function ( p ) {
	var w = p.wikidata,
		api = eadtools.wikidataApi();

	if ( !w.item ) {
		return $.Deferred().reject( msg( 'erro-sem-item', w.titulo ) ).promise();
	}
	return api.get( {
		action: 'wbgetentities',
		ids: w.item,
		props: 'sitelinks',
		sitefilter: 'ptwiki',
		formatversion: 2
	} ).then( function ( r ) {
		var ent = r && r.entities && r.entities[ w.item ],
			link = ent && ent.sitelinks && ent.sitelinks.ptwiki,
			atuais = ( link && link.badges ) || [],
			novos;

		if ( !link || !wt.mesmoTitulo( link.title, w.titulo ) ) {
			return $.Deferred().reject( msg( 'erro-sitelink', w.item, w.titulo ) ).promise();
		}
		novos = p.aplicar( atuais );
		if ( novos.slice().sort().join( '|' ) === atuais.slice().sort().join( '|' ) ) {
			return { estado: 'sem-mudanca', avisos: [] };
		}
		return api.postWithToken( 'csrf', {
			action: 'wbsetsitelink',
			id: w.item,
			linksite: 'ptwiki',
			linktitle: link.title,
			badges: novos.join( '|' ),
			summary: eadtools.resumos.wikidata.replace( '$1', w.rotulo || msg( 'wikidata-nenhum' ) ).replace( '$2', p.paginaCandidatura || w.titulo ),
			assert: 'user'
		} ).then( function () {
			return { estado: 'gravada', avisos: [] };
		} );
	} );
};

function linkVersao( titulo, revid ) {
	return revid ? eadtools.ui.link( 'Especial:Diff/' + revid, msg( 'exec-diff' ) ) : eadtools.ui.link( titulo, '↗' );
}

/** Executa as etapas marcadas, com progresso e registro, e mostra as tarefas manuais no fim */
eadtools.executar = function ( passos, ctx, $log, $progresso ) {
	var marcadas = passos.filter( function ( p ) {
			return p.tipo !== 'manual' && p.marcada;
		} ),
		manuais = passos.filter( function ( p ) {
			return p.tipo === 'manual';
		} ),
		feitas = 0,
		falhas = [],
		d = $.Deferred();

	function log( estado, texto, $extra ) {
		$( '<li></li>' ).addClass( 'eadtools-log-' + estado ).append( eadtools.ui.mark( { gravada: 'ok', 'sem-mudanca': 'ok', pulada: 'aviso', erro: 'erro' }[ estado ] || 'talvez' ), ' ', eadtools.ui.t( texto ), $extra || null ).appendTo( $log );
	}

	if ( $progresso ) {
		$progresso.show().progressbar( { value: 0 } );
	}
	( function proxima( i ) {
		var p = marcadas[ i ],
			promessa;

		if ( !p ) {
			d.resolve( { falhas: falhas, manuais: manuais } );
			return;
		}
		p.paginaCandidatura = ctx.dados && ctx.dados.pagina;
		try {
			promessa = p.tipo === 'wikidata' ? eadtools.executarWikidata( p ) :
				( p.tipo === 'mover' ? eadtools.executarMover( p, ctx ) : eadtools.executarEdicao( p, ctx ) );
		} catch ( e ) {
			promessa = $.Deferred().reject( e.message || String( e ) ).promise();
		}
		promessa.then( function ( r ) {
			var texto = p.rotulo + ( p.titulo && p.tipo !== 'wikidata' ? ' — ' + p.titulo : '' );

			log( r.estado, texto + ': ' + msg( 'exec-' + r.estado ), r.estado === 'gravada' && p.tipo !== 'wikidata' ?
				$( '<span></span>' ).append( ' (', p.tipo === 'mover' ? eadtools.ui.link( p.destino, '↗' ) : linkVersao( p.titulo, r.newrevid ), ')' ) : null );
			( r.avisos || [] ).forEach( function ( x ) {
				log( 'pulada', x );
			} );
			return true;
		}, function ( code, data ) {
			var erro = typeof code === 'string' && !data ? code : eadtools.errorText( code, data );

			eadtools.noteError( p.titulo + ': ' + erro );
			falhas.push( { passo: p, erro: erro } );
			log( 'erro', p.rotulo + ( p.titulo ? ' — ' + p.titulo : '' ) + ': ' + erro );
			if ( p.tipo === 'wikidata' && p.wikidata.item ) {
				manuais.push( {
					id: 'wikidata-manual',
					tipo: 'manual',
					texto: msg( 'manual-wikidata', p.wikidata.item, p.wikidata.emblema || msg( 'wikidata-nenhum' ) ),
					ligacoes: [ 'd:' + p.wikidata.item ]
				} );
			}
			return !p.critica;
		} ).then( function ( continuar ) {
			feitas++;
			if ( $progresso ) {
				$progresso.progressbar( 'value', Math.round( feitas / marcadas.length * 100 ) );
			}
			if ( !continuar ) {
				log( 'erro', msg( 'exec-interrompido' ) );
				d.resolve( { falhas: falhas, manuais: manuais, interrompido: true } );
				return;
			}
			eadtools.wait( eadtools.config.dryRun ? 0 : eadtools.config.pausa ).then( function () {
				proxima( i + 1 );
			} );
		} );
	}( 0 ) );
	return d.promise();
};

function executarDialogo( $dlg, passos, ctx ) {
	var $log = $( '<ul class="eadtools-log"></ul>' ),
		$prog = $( '<div class="eadtools-progresso"></div>' ).hide(),
		$fim = $( '<div class="eadtools-fim"></div>' );

	$dlg.empty().append( $( '<h3></h3>' ).text( msg( 'exec-titulo' ) ), $prog, $log, $fim );
	eadtools.ui.setBusy( $dlg, true );
	eadtools.executar( passos, ctx, $log, $prog ).then( function ( r ) {
		var $ul = $( '<ul></ul>' );

		r.manuais.forEach( function ( m ) {
			var texto = typeof m.texto === 'function' ? m.texto( ctx ) : m.texto,
				$li = $( '<li></li>' ).text( texto ).appendTo( $ul );

			( m.ligacoes || [] ).forEach( function ( l ) {
				$li.append( ' ', /^d:/.test( l ) ?
					$( '<a target="_blank" rel="noopener"></a>' ).attr( 'href', 'https://www.wikidata.org/wiki/' + l.slice( 2 ) + '#sitelinks-wikipedia' ).text( l.slice( 2 ) ) :
					eadtools.ui.link( l ) );
			} );
		} );
		$fim.append(
			eadtools.ui.message( r.falhas.length ? 'error' : 'highlight', r.falhas.length ? msg( 'exec-fim-falhas', r.falhas.length ) : msg( 'exec-fim-ok' ) ),
			r.manuais.length ? $( '<h3></h3>' ).text( msg( 'exec-manuais' ) ) : null,
			r.manuais.length ? $ul : null,
			eadtools.config.dryRun ? eadtools.ui.message( 'highlight', msg( 'exec-simulacao', eadtools.simulated.length ) ) : null
		);
		$dlg.dialog( 'option', 'buttons', [ {
			text: msg( 'core-fechar' ),
			'class': 'ui-priority-primary ui-button-blue',
			click: function () {
				eadtools.ui.close( $dlg );
				if ( !eadtools.config.dryRun ) {
					location.reload();
				}
			}
		} ] );
	} );
}

/* ------------------------------------------------------------------ *
 * Preferências
 * ------------------------------------------------------------------ */

eadtools.abrirPreferencias = function () {
	var sim = eadtools.ui.checkbox( msg( 'pref-simulacao' ), eadtools.config.dryRun ),
		wd = eadtools.ui.checkbox( msg( 'pref-wikidata' ), eadtools.config.wikidata ),
		$vig = eadtools.ui.select( [ 'preferences', 'watch', 'nochange', 'unwatch' ].map( function ( v ) {
			return { value: v, label: msg( 'pref-vigiar-' + v ), selected: eadtools.config.watchlist === v };
		} ) ),
		$dlg = eadtools.ui.dialog( {
			title: msg( 'pref-titulo' ),
			width: 480,
			content: $( '<div></div>' ).append(
				sim.$element, wd.$element, eadtools.ui.row( msg( 'pref-vigiar' ), $vig ),
				$( '<p class="eadtools-help"></p>' ).text( msg( 'pref-versao', eadtools.version ) )
			),
			buttons: [ {
				text: msg( 'pref-salvar' ),
				'class': 'ui-priority-primary ui-button-blue',
				click: function () {
					eadtools.savePrefs( { dryRun: sim.isChecked(), wikidata: wd.isChecked(), watchlist: $vig.val() } ).always( function () {
						location.reload();
					} );
				}
			}, {
				text: msg( 'dlg-cancelar' ),
				click: function () {
					eadtools.ui.close( $dlg );
				}
			} ]
		} );

	return $dlg;
};

/* ------------------------------------------------------------------ *
 * Início: numa candidatura aberta, a faixa e o link no menu de ações
 * ------------------------------------------------------------------ */

eadtools.starters.push( function () {
	var det = eadtools.detectar( mw.config.get( 'wgPageName' ) );

	if ( !det || mw.config.get( 'wgNamespaceNumber' ) !== 4 || mw.config.get( 'wgAction' ) !== 'view' ||
		( mw.config.get( 'wgRevisionId' ) && mw.config.get( 'wgRevisionId' ) !== mw.config.get( 'wgCurRevisionId' ) ) ) {
		return;
	}
	eadtools.read( [ det.pagina ] ).then( function ( pags ) {
		var p = pags[ det.pagina ],
			cand;

		if ( !p || !p.exists ) {
			return;
		}
		cand = eadtools.candidatura.ler( p.text, { nomes: nomesUsuario() } );
		if ( !cand.aberta ) {
			return;
		}
		eadtools.faixa( det, cand );
		var link = mw.util.addPortletLink( 'p-cactions', '#', msg( 'menu-encerrar' ), 'ca-eadtools', msg( 'menu-encerrar-dica' ) );

		$( link ).on( 'click', function ( e ) {
			e.preventDefault();
			eadtools.abrir( det );
		} );
		eadtools.botoesFaixa.forEach( function ( b ) {
			if ( b.menu && ( !b.mostrar || b.mostrar( det, cand ) ) ) {
				$( mw.util.addPortletLink( 'p-cactions', '#', b.menu.rotulo, b.menu.id, b.menu.dica ) ).on( 'click', function ( e ) {
					e.preventDefault();
					b.acao( det, cand );
				} );
			}
		} );
	}, function ( code, data ) {
		// Sem a faixa, o motivo fica no console (ex.: limite de pedidos da API)
		eadtools.noteError( eadtools.errorText( code, data ) );
		// eslint-disable-next-line no-console
		console.warn( '[EADtools] não foi possível ler a candidatura:', eadtools.errorText( code, data ) );
	} );
} );

}( window.eadtools ) );

/* ===== EADtools-criterios.js ===== */
/**
 * EADtools — critérios de avaliação (WP:OQAD e WP:OQAB) e a lógica da checklist
 *
 * Os itens seguem a numeração das páginas
 * [[Wikipédia:O que é um artigo em destaque?]] e [[Wikipédia:O que é um artigo bom?]]
 * (conferidas em novembro de 2026). Os subitens que são só orientação (como os
 * exemplos de imagens para temas abstratos) aparecem como ajuda do item.
 *
 * Tipos de item:
 *   'criterio'     — exigido; "não cumpre" entra na lista de itens não cumpridos;
 *   'condicional'  — só vale em certos casos (aceita "não se aplica");
 *   'recomendacao' — aconselhado pela página; não reprova, aparece à parte.
 *
 * A conversão de OQAD para OQAB vai num sentido só: cumprir os itens de AD
 * correspondentes garante o item de AB (AD é mais exigente). Um item de AD não
 * cumprido não reprova o de AB, que fica para avaliar.
 *
 * Funções puras (sem API): eadtools.checklist.*
 */
( function ( eadtools ) {
'use strict';

var OQAD = {
	id: 'OQAD',
	sigla: 'AD',
	titulo: 'Artigo destacado',
	pagina: 'Wikipédia:O que é um artigo em destaque?',
	criterios: [
		{
			id: '1', titulo: 'Redação', ancora: 'Redação',
			texto: 'Escrito de maneira clara e seguindo a norma culta do português',
			itens: [
				{ id: '1.1', texto: 'Adequado às normas do português — culto, formal e imparcial — e ao livro de estilo (normas de estilo para escrita), sem termos coloquiais ou informais' },
				{ id: '1.1.2', tipo: 'condicional', texto: 'Se for técnico, bem redigido e acessível ao leitor leigo (WP:Torne os artigos técnicos acessíveis)' },
				{ id: '1.2', tipo: 'condicional', texto: 'Na introdução, as variações linguísticas de palavras ou expressões são citadas' },
				{ id: '1.3', texto: 'Linguagem enciclopédica dissertativo-objetiva, sem trechos narrativos mal empregados ou argumentativos' }
			]
		},
		{
			id: '2', titulo: 'Estabilidade', ancora: 'Estabilidade',
			texto: 'O artigo deve ser estável',
			itens: [
				{ id: '2.1', texto: 'Não é objeto de disputas de conteúdo que comprometam outros critérios (vandalismos sem fundamento não contam)' }
			]
		},
		{
			id: '3', titulo: 'Imagens', ancora: 'Imagens',
			texto: 'Contém ao menos uma imagem relacionada ao tema, sempre que possível e de acordo com a política de imagens',
			ajuda: 'Temas abstratos: símbolos (3.1) ou expressões e cenas (3.2); biografados sem rosto: uma obra famosa, devidamente legendada (3.3). Exceções: artigos no plano das ideias sem como ilustrar e biografados sem rosto nem ilustração possível.',
			itens: [
				{ id: '3', tipo: 'condicional', texto: 'Há ao menos uma imagem relacionada ao tema, conforme a política de imagens (não se aplica só nas exceções do critério)' },
				{ id: '3.4', texto: 'A imagem principal é estritamente ligada ao tema e não há imagens descontextualizadas' }
			]
		},
		{
			id: '4', titulo: 'Completo', ancora: 'Completo',
			texto: 'Deve ser completo sobre o assunto em questão',
			ajuda: 'Falha grave é falta de conteúdo que prejudica a informação (ex.: num país, faltar seções inteiras de clima ou economia). Faltar informações dentro dos tópicos, ou um ou dois tópicos, não é falha grave.',
			itens: [
				{ id: '4.1', texto: 'Aborda tudo o que é possível sobre o assunto, de modo objetivo e não resumido, sem falhas graves de conteúdo' },
				{ id: '4.1t', rotulo: '4.1 (tamanho)', texto: 'O wikitexto tem até 190 kB (194 560 bytes); acima disso, o artigo deveria ser desmembrado (exceções são analisadas na candidatura)' }
			]
		},
		{
			id: '5', titulo: 'Wikificação', ancora: 'Wikificação',
			texto: 'Deve ter uma wikificação perfeita, sem falhas',
			ajuda: 'Exceções: negrito para destacar nomes importantes; cores em partes de tabelas.',
			itens: [
				{ id: '5.1', texto: 'Texto bem formatado, notas de rodapé ajustadas (ou com ref name) numa seção de notas e os demais casos de wikificação' },
				{ id: '5.2', texto: 'Palavras estrangeiras em itálico' },
				{ id: '5.3', texto: 'Uso comedido de negritos, sublinhados e cores' }
			]
		},
		{
			id: '6', titulo: 'Ligações internas', ancora: 'Ligações internas',
			texto: 'Ligações internas conforme o guia de edição',
			ajuda: 'Exceções: repetir ligações na infocaixa, imagem, texto e tabela; ligações azuis completivas, levemente ligadas ao tema.',
			itens: [
				{ id: '6.1', texto: 'Todas as palavras dignas de verbete e relevantes ao assunto estão ligadas, sem repetições' },
				{ id: '6.2', texto: 'As ligações vermelhas que restam se justificam (avaliadas caso a caso)' },
				{ id: '6.3', texto: 'A introdução não tem ligações vermelhas' }
			]
		},
		{
			id: '7', titulo: 'Verificabilidade', ancora: 'Verificabilidade',
			texto: 'Deve ter todas as referências e/ou bibliografia necessárias para a verificação',
			ajuda: 'Referências na introdução são desnecessárias se a informação estiver referenciada no corpo do texto (7.6.1).',
			itens: [
				{ id: '7.1', texto: 'Fontes secundárias e primárias conforme as regras; fontes terciárias só enciclopédicas' },
				{ id: '7.2', texto: 'A bibliografia está ligada ao texto (ref, Harvnb ou citar livro), com as páginas específicas' },
				{ id: '7.3', texto: 'Jornais, revistas, páginas da web e DOI aparecem junto às informações, na seção apropriada' },
				{ id: '7.4', texto: 'As referências corroboram todas as informações, sem gerar parcialidade' },
				{ id: '7.5', texto: 'Não há a mesma referência repetida (usa ref name; páginas diferentes de um livro não são repetição)' },
				{ id: '7.6', texto: 'As fontes seguem as regras do livro de estilo (Cite as fontes)' },
				{ id: '7.7', texto: 'O artigo usa uma só forma de referenciação' }
			]
		},
		{
			id: '8', titulo: 'Layout', ancora: 'Layout',
			texto: "Deve ter um layout simples e limpo, encaixando 'redondo' o texto",
			ajuda: 'Exceções: posição das imagens (gosto pessoal); galerias quando o tema as exige; infocaixas em temas abstratos, conceituais, artísticos e históricos (desaconselhadas).',
			itens: [
				{ id: '8.1', texto: 'Estrutura organizada e limpa (ordem cronológica; em biografias, vida pessoal separada da carreira)' },
				{ id: '8.2', texto: 'Imagens, tabelas e caixas não invadem outras seções nem desestruturam a página' },
				{ id: '8.3', tipo: 'condicional', texto: 'Tem infocaixa, se o tipo de artigo tem uso aceito (álbuns, fauna e flora, lugares, seleções, equipes, biografias…)' },
				{ id: '8.4', texto: 'Não há seção de curiosidades (as informações estão incorporadas ao texto, com referências)' },
				{ id: '8.5', tipo: 'recomendacao', texto: 'Usa as predefinições habituais: citações, artigos principais, desambiguações, portais e navcaixas' }
			]
		},
		{
			id: '9', titulo: 'Recandidatura', ancora: 'Recandidatura',
			texto: 'Só para artigos que já foram candidatos e não foram eleitos',
			recandidatura: true,
			itens: [
				{ id: '9.1', tipo: 'condicional', texto: 'O artigo mudou em conteúdo e forma conforme as sugestões da candidatura anterior' },
				{ id: '9.2', tipo: 'condicional', texto: 'O proponente apresentou, na proposta, as mudanças relevantes que fez' },
				{ id: '9.3', tipo: 'condicional', texto: 'Passaram ao menos trinta dias desde o fim da candidatura anterior' }
			]
		}
	]
};

var OQAB = {
	id: 'OQAB',
	sigla: 'AB',
	titulo: 'Artigo bom',
	pagina: 'Wikipédia:O que é um artigo bom?',
	criterios: [
		{ id: '1', titulo: 'Redação', ancora: 'Redação', itens: [
			{ id: '1', texto: 'Redação clara, interessante, com tom enciclopédico e sem erros gramaticais e ortográficos' }
		] },
		{ id: '2', titulo: 'Abrangência', ancora: 'Abrangência', itens: [
			{ id: '2', texto: 'Trata de todos os aspectos importantes do tema, focado no tópico, sem detalhes desnecessários' }
		] },
		{ id: '3', titulo: 'Credibilidade', ancora: 'Credibilidade', itens: [
			{ id: '3', texto: 'Informações corretas e alegações (sobretudo as controversas) sustentadas por fontes credíveis, com referências que permitam confirmá-las' }
		] },
		{ id: '4', titulo: 'Imparcialidade', ancora: 'Imparcialidade', itens: [
			{ id: '4', texto: 'Apresenta o tema sem tomar partido (princípio da imparcialidade)' }
		] },
		{ id: '5', titulo: 'Estabilidade', ancora: 'Estabilidade', itens: [
			{ id: '5', texto: 'O conteúdo não muda constantemente por disputas e guerras de edição' }
		] },
		{ id: '6', titulo: 'Estilo', ancora: 'Estilo', texto: 'Em concordância com o livro de estilo', itens: [
			{ id: '6.1', texto: 'Uma pequena introdução que resume o conteúdo e prepara o leitor' },
			{ id: '6.2', texto: 'Uma clara divisão em seções e subseções' },
			{ id: '6.3', texto: 'Um sumário significativo, mas não excessivo' },
			{ id: '6.4', texto: 'As referências estão formatadas' }
		] },
		{ id: '7', titulo: 'Ilustração', ancora: 'Ilustração',
			ajuda: 'Sem imagem livre possível, excepcionalmente, conteúdo restrito; as exceções para a falta de ilustração são as mesmas dos artigos destacados.',
			itens: [
				{ id: '7', tipo: 'condicional', texto: 'Tem imagens livres, legendadas e relacionadas com o assunto' }
			] },
		{ id: '8', titulo: 'Tamanho', ancora: 'Tamanho', itens: [
			{ id: '8', texto: 'Tamanho condizente com o assunto, sem pormenores fastidiosos, remetendo a artigos relacionados para aprofundar' }
		] }
	]
};

/**
 * Item de OQAB → itens de OQAD que o garantem (todos cumpridos ou "não se aplica").
 * Pela comparação de critérios (WP:DVB): AD 1 → AB 1 (e 4), AD 4 → AB 2 e 8,
 * AD 7 → AB 3, AD 2 → AB 5, AD 5 e 8 → AB 6, AD 3 → AB 7.
 */
var CONVERSAO = {
	'1': [ '1.1', '1.1.2', '1.2', '1.3' ],
	'2': [ '4.1' ],
	'3': [ '7.1', '7.2', '7.3', '7.4', '7.5', '7.6', '7.7' ],
	'4': [ '1.1', '1.3' ],
	'5': [ '2.1' ],
	'6.1': [ '1.2', '8.1' ],
	'6.2': [ '8.1' ],
	'6.3': [ '8.1', '8.2' ],
	'6.4': [ '5.1', '7.2', '7.6', '7.7' ],
	'7': [ '3', '3.4' ],
	'8': [ '4.1', '4.1t' ]
};

eadtools.criterios = { OQAD: OQAD, OQAB: OQAB, conversao: CONVERSAO };

/** Respostas: 'sim' (cumpre), 'nao' (não cumpre), 'na' (não se aplica) ou ausente */
eadtools.checklist = {

	/** Todos os itens de uma lista de critérios, com o critério de cada um */
	itens: function ( lista, opts ) {
		var out = [];

		lista.criterios.forEach( function ( c ) {
			if ( c.recandidatura && !( opts && opts.recandidatura ) ) {
				return;
			}
			c.itens.forEach( function ( i ) {
				out.push( {
					id: i.id,
					rotulo: i.rotulo || i.id,
					texto: i.texto,
					tipo: i.tipo || 'criterio',
					criterio: c
				} );
			} );
		} );
		return out;
	},

	/**
	 * Resultado da checklist.
	 * @param {Object} lista OQAD ou OQAB
	 * @param {Object} respostas { id: 'sim'|'nao'|'na' }
	 * @return {Object} { completa, faltam: [itens sem resposta], naoCumpridos, recomendacoes, cumpridos, aprovado }
	 */
	resultado: function ( lista, respostas, opts ) {
		var r = { faltam: [], naoCumpridos: [], recomendacoes: [], cumpridos: [] };

		eadtools.checklist.itens( lista, opts ).forEach( function ( i ) {
			var v = respostas[ i.id ];

			if ( !v ) {
				// Recomendações sem resposta não impedem a conclusão
				if ( i.tipo !== 'recomendacao' ) {
					r.faltam.push( i );
				}
			} else if ( v === 'nao' ) {
				( i.tipo === 'recomendacao' ? r.recomendacoes : r.naoCumpridos ).push( i );
			} else if ( v === 'na' && i.tipo === 'criterio' ) {
				// "Não se aplica" num critério exigido conta como resposta faltando
				r.faltam.push( i );
			} else {
				r.cumpridos.push( i );
			}
		} );
		r.completa = !r.faltam.length;
		r.aprovado = r.completa && !r.naoCumpridos.length;
		return r;
	},

	/**
	 * Converte as respostas de OQAD em respostas de OQAB.
	 * @return {Object} { respostas: { idAB: 'sim' }, origem: { idAB: [ids AD] }, pendentes: { idAB: [ids AD não cumpridos] } }
	 */
	converter: function ( respostasAD, anterioresAB ) {
		var out = { respostas: {}, origem: {}, pendentes: {} };

		Object.keys( CONVERSAO ).forEach( function ( ab ) {
			var ad = CONVERSAO[ ab ],
				ok = ad.every( function ( id ) {
					return respostasAD[ id ] === 'sim' || respostasAD[ id ] === 'na';
				} ),
				// Ao menos um respondido de fato (só "não se aplica" não garante nada)
				algum = ad.some( function ( id ) {
					return respostasAD[ id ] === 'sim';
				} ),
				falhos = ad.filter( function ( id ) {
					return respostasAD[ id ] === 'nao';
				} );

			if ( anterioresAB && anterioresAB[ ab ] ) {
				out.respostas[ ab ] = anterioresAB[ ab ];
			} else if ( ok && algum ) {
				out.respostas[ ab ] = 'sim';
				out.origem[ ab ] = ad;
			}
			if ( falhos.length ) {
				out.pendentes[ ab ] = falhos;
			}
		} );
		return out;
	},

	/**
	 * Texto do comentário a partir do resultado (para a avaliação).
	 * @param {Object} lista
	 * @param {Object} res eadtools.checklist.resultado(…)
	 * @param {Object} notas { idCriterio: 'observação' }
	 */
	comentario: function ( lista, res, notas ) {
		var partes = [],
			sigla = lista.id;

		notas = notas || {};
		if ( res.aprovado ) {
			partes.push( 'Checklist de [[' + lista.pagina + '|' + sigla + ']]: todos os critérios cumpridos.' );
		} else {
			partes.push( 'Checklist de [[' + lista.pagina + '|' + sigla + ']]: não cumpre ' + res.naoCumpridos.map( function ( i ) {
				return i.rotulo + ' (' + i.criterio.titulo.toLowerCase() + ')';
			} ).join( ', ' ) + '.' );
		}
		Object.keys( notas ).forEach( function ( c ) {
			var n = String( notas[ c ] || '' ).replace( /\s+/g, ' ' ).trim(),
				crit = lista.criterios.filter( function ( x ) {
					return x.id === c;
				} )[ 0 ];

			if ( n && crit ) {
				partes.push( "'''" + sigla + ' ' + c + ' (' + crit.titulo + ")''': " + n );
			}
		} );
		if ( res.recomendacoes.length ) {
			partes.push( 'Recomendação: ' + res.recomendacoes.map( function ( i ) {
				return i.rotulo;
			} ).join( ', ' ) + '.' );
		}
		return partes.join( ' ' );
	},

	/** Números tirados do wikitexto do artigo (base dos indícios) */
	estatisticas: function ( texto ) {
		var wt = eadtools.wt,
			t = String( texto || '' ),
			semCom = wt.semComentarios( t ),
			refs = semCom.match( /<ref\b[^>/]*>[\s\S]*?<\/ref\s*>/gi ) || [],
			conteudos = {},
			repetidas = 0;

		refs.forEach( function ( r ) {
			var corpo = r.replace( /^<ref\b[^>]*>/i, '' ).replace( /<\/ref\s*>$/i, '' ).replace( /\s+/g, ' ' ).trim();

			if ( corpo ) {
				conteudos[ corpo ] = ( conteudos[ corpo ] || 0 ) + 1;
			}
		} );
		Object.keys( conteudos ).forEach( function ( k ) {
			if ( conteudos[ k ] > 1 ) {
				repetidas += conteudos[ k ] - 1;
			}
		} );
		return {
			bytes: typeof TextEncoder !== 'undefined' ? new TextEncoder().encode( t ).length : unescape( encodeURIComponent( t ) ).length,
			refs: refs.length,
			refsNomeadas: ( semCom.match( /<ref\s+name\s*=[^>]*\/>/gi ) || [] ).length,
			repetidas: repetidas,
			harv: ( semCom.match( /\{\{\s*(?:Harvnb|Harv|Sfn|Harvref)\b/gi ) || [] ).length,
			imagens: ( semCom.match( /\[\[\s*(?:Ficheiro|Arquivo|File|Imagem|Image)\s*:/gi ) || [] ).length +
				( /\|\s*(?:imagem|image|img|foto|capa)\s*=\s*[^|}\n]*\.(?:jpe?g|png|gif|svg|tiff?|webp)/i.test( semCom ) ? 1 : 0 ),
			secoes: ( semCom.match( /^==[^=].*==\s*$/gm ) || [] ).length,
			infocaixa: wt.predefinicoes( semCom ).some( function ( p ) {
				return p.nivel === 0 && /^(?:Info|Infobox|Infocaixa)\b/i.test( p.nome );
			} ),
			curiosidades: /^==+\s*(?:Curiosidades?|Trivia|Fatos curiosos)\s*==+\s*$/im.test( semCom )
		};
	},

	/**
	 * Indícios automáticos para os itens de uma lista (não respondem por ninguém).
	 * @param {Object} lista OQAD ou OQAB
	 * @param {string} texto wikitexto do artigo
	 * @param {Object} [extras] { vermelhasIntro: [títulos], reversoes: número }
	 * @return {Object} { idItem: [ { estado: 'ok'|'aviso'|'talvez', texto } ] }
	 */
	indicios: function ( lista, texto, extras ) {
		var e = eadtools.checklist.estatisticas( texto ),
			ad = lista.id === 'OQAD',
			out = {},
			kb = Math.round( e.bytes / 1024 ),
			grande = e.bytes > 194560;

		extras = extras || {};
		function add( idAD, idAB, estado, txt ) {
			var id = ad ? idAD : idAB;

			if ( id ) {
				( out[ id ] = out[ id ] || [] ).push( { estado: estado, texto: txt } );
			}
		}

		add( '4.1t', '8', grande ? 'aviso' : 'ok', 'Wikitexto com ' + kb + ' kB (o limite dos destacados é 190 kB).' );
		add( '3', '7', e.imagens ? 'ok' : 'aviso', e.imagens ? e.imagens + ' imagem(ns) no wikitexto (confira licenças e legendas).' : 'Não há imagens no wikitexto.' );
		add( '8.3', null, e.infocaixa ? 'ok' : 'talvez', e.infocaixa ? 'Há uma infocaixa.' : 'Não há infocaixa.' );
		add( '8.4', null, e.curiosidades ? 'aviso' : 'ok', e.curiosidades ? 'Há uma seção de curiosidades.' : 'Não há seção de curiosidades.' );
		add( null, '6.2', e.secoes ? 'ok' : 'aviso', e.secoes + ' seção(ões) de primeiro nível.' );
		add( null, '6.3', e.secoes > 2 ? 'ok' : 'talvez', e.secoes > 2 ? 'O sumário aparece (' + e.secoes + ' seções).' : 'Com menos de quatro títulos, o sumário não aparece.' );
		add( '7.4', '3', e.refs ? 'talvez' : 'aviso', e.refs + ' referência(s) e ' + e.refsNomeadas + ' reutilização(ões) por ref name.' );
		add( '7.5', null, e.repetidas ? 'aviso' : 'ok', e.repetidas ? e.repetidas + ' referência(s) repetida(s) com o mesmo texto (poderiam usar ref name).' : 'Nenhuma referência repetida com o mesmo texto.' );
		add( '7.7', '6.4', e.harv && e.refs > e.harv ? 'aviso' : 'talvez',
			e.harv ? e.harv + ' Harvnb/Sfn junto de ' + e.refs + ' <ref>: confira se é uma só forma de referenciação.' : 'Referências por <ref> (' + e.refs + ').' );
		if ( extras.vermelhasIntro ) {
			add( '6.3', null, extras.vermelhasIntro.length ? 'aviso' : 'ok', extras.vermelhasIntro.length ?
				'Ligações vermelhas na introdução: ' + extras.vermelhasIntro.slice( 0, 8 ).join( ', ' ) + ( extras.vermelhasIntro.length > 8 ? '…' : '' ) + '.' :
				'Nenhuma ligação vermelha na introdução.' );
		}
		if ( typeof extras.reversoes === 'number' ) {
			add( '2.1', '5', extras.reversoes > 2 ? 'aviso' : 'ok', extras.reversoes + ' edição(ões) revertida(s) ou desfeita(s) nos últimos 30 dias.' );
		}
		return out;
	}
};

}( window.eadtools ) );

/* ===== EADtools-avaliar.js ===== */
/**
 * EADtools — avaliação das candidaturas e checklist dos critérios
 *
 * Numa candidatura aberta, a faixa ganha:
 * - "Avaliar…": apoio para destaque (só quando a indicação é para destaque),
 *   apoio para bom, não apoio ou só um comentário, com o texto e a assinatura,
 *   no fim da seção de comentários. Confere quem pode avaliar e oferece riscar
 *   a avaliação anterior da mesma pessoa.
 * - "Checklist…" (EAD): os itens de WP:OQAD um a um, com indícios tirados do
 *   artigo; no fim, os itens não cumpridos. Daí, a checklist de WP:OQAB já com os
 *   itens garantidos pelas respostas de OQAD, e "Usar na avaliação".
 * O progresso da checklist fica salvo no navegador, por candidatura.
 */
/* global mw, $ */
( function ( eadtools ) {
'use strict';

var wt = eadtools.wt,
	datas = eadtools.datas,
	tx = eadtools.texto,
	CK = eadtools.checklist,
	AV = eadtools.avaliacoes;

function msg() {
	return eadtools.msg.apply( null, arguments );
}

function nomesUsuario() {
	return wt.nomesDeUsuario( mw.config.get( 'wgNamespaceIds' ) );
}

/* ------------------------------------------------------------------ *
 * Avaliação (funções puras usadas pelo diálogo e pelos testes)
 * ------------------------------------------------------------------ */

eadtools.avaliacao = {

	/** Opções permitidas: o apoio a destaque só quando a indicação não é para bom */
	opcoes: function ( proc, cand, assuntos ) {
		return ( AV.porProcesso[ proc.id ] || [] ).filter( function ( o ) {
			if ( o === 'apoio' && cand.indicacao === 'bom' ) {
				return false;
			}
			if ( o === 'mudar' ) {
				return ( assuntos || [] ).some( function ( a ) {
					var e = a.estatuto && eadtools.estatutos[ a.estatuto ];

					return e && e.rebaixa;
				} );
			}
			return true;
		} );
	},

	/** Predefinição da opção ("Apoio para boa" nas listas) */
	codigo: function ( opcao, proc ) {
		var o = AV.opcoes[ opcao ];

		return proc.familia === 'lista' && o.codigoLista ? o.codigoLista : o.codigo;
	},

	/** Linha gravada: predefinição, comentário e assinatura */
	linha: function ( opcao, proc, comentario ) {
		var c = String( comentario || '' ).replace( /\s*-*\s*~{3,5}\s*$/, '' ).replace( /\n{3,}/g, '\n\n' ).trim();

		return eadtools.preencher( AV.linha, { codigo: eadtools.avaliacao.codigo( opcao, proc ), comentario: c } )
			.replace( /^\s+/, '' ).replace( /\s{2,}~~~~$/, ' ~~~~' );
	},

	/** Resumo de edição */
	resumo: function ( opcao, proc, riscou ) {
		var o = AV.opcoes[ opcao ],
			r = proc.familia === 'lista' && o.resumoLista ? o.resumoLista : o.resumo;

		return ( riscou ? AV.resumoRisco : AV.resumo ).replace( '$1', r );
	},

	/** A última avaliação válida da pessoa (ou null) */
	anterior: function ( cand, usuario ) {
		var achada = null;

		( cand.votos || [] ).forEach( function ( v ) {
			if ( v.contado && v.usuario && usuario && wt.mesmoTitulo( v.usuario, usuario ) ) {
				achada = v;
			}
		} );
		return achada;
	},

	/**
	 * Texto novo da candidatura com a avaliação (e, se pedido, a anterior riscada).
	 * Relê a candidatura do texto recebido: as posições valem para a versão atual.
	 */
	aplicar: function ( texto, o ) {
		var cand = eadtools.candidatura.ler( texto, { nomes: o.nomes } ),
			ant = o.riscar ? eadtools.avaliacao.anterior( cand, o.usuario ) : null,
			t = texto;

		if ( !cand.aberta ) {
			throw new Error( msg( 'aval-erro-encerrada' ) );
		}
		if ( ant ) {
			t = tx.riscarAvaliacao( t, ant );
		}
		return {
			texto: tx.inserirAvaliacao( t, eadtools.avaliacao.linha( o.opcao, o.proc, o.comentario ) ),
			riscou: !!ant
		};
	}
};

/* ------------------------------------------------------------------ *
 * Quem pode avaliar
 * ------------------------------------------------------------------ */

function elegibilidade( dados, $alvo ) {
	var proc = dados.proc,
		regra = AV.regras[ proc.id ],
		usuario = mw.user.getName() || '',
		$ul = $( '<ul class="eadtools-verificacoes"></ul>' ).appendTo( $alvo ),
		estado = { bloqueado: false };

	function item( texto, e ) {
		return $( '<li></li>' ).append( eadtools.ui.mark( e ), ' ', eadtools.ui.t( texto ) ).appendTo( $ul );
	}

	if ( !usuario ) {
		item( msg( 'ver-sem-sessao' ), 'talvez' );
		estado.bloqueado = !eadtools.config.dryRun;
		return estado;
	}
	if ( dados.cand.proponente && wt.mesmoTitulo( dados.cand.proponente, usuario ) ) {
		item( msg( 'aval-e-proponente' ), 'aviso' );
	}
	if ( regra && regra.direito ) {
		var ok = eadtools.can( regra.direito );

		item( msg( 'aval-estendido' ), ok ? 'ok' : 'erro' );
		if ( !ok ) {
			estado.bloqueado = true;
		}
	}
	if ( regra && regra.edicoes ) {
		var $li = item( msg( 'aval-eld-buscando' ), 'talvez' );

		eadtools.api.get( { action: 'query', list: 'users', ususers: usuario, usprop: 'editcount|registration', formatversion: 2 } ).then( function ( r ) {
			var u = r && r.query && r.query.users && r.query.users[ 0 ],
				reg = u && u.registration ? new Date( u.registration ) : null,
				inicio = dados.cand.inicio || new Date(),
				ok = u && u.editcount > regra.edicoes && reg && datas.dias( reg, inicio ) > regra.dias;

			$li.empty().append( eadtools.ui.mark( ok ? 'ok' : 'aviso' ), ' ', eadtools.ui.t( msg( 'aval-eld', regra.edicoes, regra.dias, u && u.editcount !== undefined ? u.editcount : '?' ) ) );
		}, function () {
			$li.empty().append( eadtools.ui.mark( 'talvez' ), ' ', eadtools.ui.t( msg( 'aval-eld', regra.edicoes, regra.dias, '?' ) ) );
		} );
	}
	if ( regra && regra.terco && dados.assuntos[ 0 ] && dados.assuntos[ 0 ].existe ) {
		var $t = item( msg( 'aval-terco-buscando' ), 'talvez' );

		eadtools.versoes( dados.assuntos[ 0 ].titulo ).then( function ( versoes ) {
			var corte = dados.cand.inicio ? datas.somarDias( dados.cand.inicio, -30 ) : null,
				c = eadtools.contribuicoes( versoes, corte ),
				eu = c.porUsuario[ wt.titulo( usuario ) ],
				parcela = eu && c.tamanho ? eu.bytes / c.tamanho : 0;

			$t.empty().append( eadtools.ui.mark( parcela > 1 / 3 ? 'erro' : 'ok' ), ' ',
				eadtools.ui.t( msg( parcela > 1 / 3 ? 'aval-terco-acima' : 'aval-terco-ok', Math.round( parcela * 100 ) ) + ( versoes.parcial ? ' ' + msg( 'ver-parcial' ) : '' ) ) );
		} );
	}
	return estado;
}

/* ------------------------------------------------------------------ *
 * Diálogo de avaliação
 * ------------------------------------------------------------------ */

/**
 * @param {Object} det { proc, pagina, subpagina }
 * @param {Object} [pre] { opcao, comentario } (vindos da checklist)
 */
eadtools.abrirAvaliacao = function ( det, pre ) {
	var $carregando = eadtools.ui.dialog( { title: msg( 'aval-titulo', '' ), content: $( '<p></p>' ).text( msg( 'dlg-carregando' ) ), buttons: [] } );

	eadtools.read( [ det.pagina ] ).then( function ( pags ) {
		var p = pags[ det.pagina ];

		if ( !p || !p.exists ) {
			throw new Error( msg( 'erro-pagina-inexistente', det.pagina ) );
		}
		return eadtools.preparar( det, p.text );
	} ).then( function ( dados ) {
		eadtools.ui.close( $carregando );
		formularioAvaliacao( det, dados, pre || {} );
	}, function ( code, data ) {
		eadtools.ui.close( $carregando );
		eadtools.fail( code, data );
	} );
};

function formularioAvaliacao( det, dados, pre ) {
	var proc = dados.proc,
		cand = dados.cand,
		usuario = mw.user.getName() || '',
		opcoes = eadtools.avaliacao.opcoes( proc, cand, dados.assuntos ),
		$form = $( '<div class="eadtools-avaliar"></div>' ),
		nome = eadtools.ui.id( 'aval' ),
		radios = {},
		ant = eadtools.avaliacao.anterior( cand, usuario ),
		riscar = eadtools.ui.checkbox( msg( 'aval-riscar' ), true ),
		vigiar = eadtools.ui.checkbox( msg( 'aval-vigiar' ), true ),
		$coment = eadtools.ui.textarea( pre.comentario || '', 5 ),
		$dlg,
		estado;

	if ( !cand.aberta ) {
		$form.append( eadtools.ui.message( 'error', msg( 'aval-erro-encerrada' ) ) );
	}
	if ( eadtools.config.dryRun ) {
		$form.append( eadtools.ui.message( 'highlight', msg( 'dlg-simulacao' ) ) );
	}
	$form.append( $( '<p class="eadtools-help"></p>' ).append(
		eadtools.ui.t( msg( 'aval-indicacao', cand.indicacao ? msg( 'sit-indicacao-' + cand.indicacao ) : msg( 'sit-indicacao-indefinida' ) ) ),
		' · ', eadtools.ui.link( proc.instrucoes, msg( 'dlg-instrucoes' ) ),
		AV.checklist[ proc.id ] ? [ ' · ', eadtools.ui.link( eadtools.criterios.OQAD.pagina, 'WP:OQAD' ), ' · ', eadtools.ui.link( eadtools.criterios.OQAB.pagina, 'WP:OQAB' ) ] : null
	) );

	$form.append( $( '<h3></h3>' ).text( msg( 'aval-quem' ) ) );
	estado = elegibilidade( dados, $form );

	$form.append( $( '<h3></h3>' ).text( msg( 'aval-sua' ) ) );
	var $op = $( '<div class="eadtools-resultados"></div>' ).appendTo( $form );

	opcoes.forEach( function ( o ) {
		var cb = eadtools.ui.checkbox( msg( 'aval-opcao-' + ( o === 'bom' && proc.familia === 'lista' ? 'boa' : o ) ), pre.opcao === o, 'radio', nome );

		cb.$input.val( o ).on( 'change', atualizar );
		// Quem não pode avaliar ainda pode comentar
		if ( estado.bloqueado && o !== 'comentario' && !eadtools.config.dryRun ) {
			cb.$input.prop( 'disabled', true );
		}
		radios[ o ] = cb;
		$op.append( cb.$element );
	} );
	if ( estado.bloqueado ) {
		$form.append( eadtools.ui.message( 'highlight', msg( 'aval-so-comentar' ) ) );
	}
	if ( ant ) {
		$form.append( eadtools.ui.message( 'highlight', msg( 'aval-ja-avaliou', msg( 'voto-' + ant.tipo ), ant.data ? datas.data( ant.data ) : '?' ) ), riscar.$element );
	}
	$form.append( eadtools.ui.row( msg( 'aval-comentario' ), $coment, msg( 'aval-comentario-ajuda' ) ) );
	if ( AV.checklist[ proc.id ] ) {
		$form.append( $( '<p></p>' ).append( $( '<a href="#"></a>' ).text( msg( 'aval-abrir-checklist' ) ).on( 'click', function ( e ) {
			e.preventDefault();
			eadtools.ui.close( $dlg );
			eadtools.abrirChecklist( det );
		} ) ) );
	}
	$form.append( vigiar.$element );
	$coment.on( 'input', atualizar );

	function escolhida() {
		var r = null;

		Object.keys( radios ).forEach( function ( k ) {
			if ( radios[ k ].isChecked() ) {
				r = k;
			}
		} );
		return r;
	}

	function opts() {
		return {
			opcao: escolhida(),
			comentario: $coment.val(),
			proc: proc,
			usuario: usuario,
			riscar: !!ant && riscar.isChecked(),
			nomes: nomesUsuario()
		};
	}

	function atualizar() {
		var o = escolhida(),
			ok = !!o && cand.aberta && ( o !== 'comentario' || !!$coment.val().trim() ) && ( !!usuario || eadtools.config.dryRun );

		if ( $dlg ) {
			$dlg.closest( '.ui-dialog' ).find( '.eadtools-btn-publicar, .eadtools-btn-previa' ).button( ok ? 'enable' : 'disable' );
		}
	}

	/** A avaliação como etapa, para reaproveitar a prévia e a gravação do encerramento */
	function passo() {
		var o = opts();

		return {
			id: 'avaliacao',
			titulo: det.pagina,
			tipo: 'editar',
			marcada: true,
			rotulo: msg( 'aval-passo' ),
			aplicar: function ( t ) {
				var r = eadtools.avaliacao.aplicar( t, o );

				return {
					texto: r.texto,
					resumo: eadtools.avaliacao.resumo( o.opcao, proc, r.riscou ),
					watchlist: vigiar.isChecked() ? 'watch' : undefined
				};
			}
		};
	}

	$dlg = eadtools.ui.dialog( {
		title: msg( 'aval-titulo', dados.assuntos.length === 1 ? dados.assuntos[ 0 ].titulo : det.subpagina ),
		content: $form,
		width: 720,
		buttons: [ {
			text: msg( 'dlg-previa' ),
			'class': 'eadtools-btn-previa',
			click: function () {
				eadtools.previa( [ passo() ], { agora: new Date(), assinatura: '~~~~', oldid: {}, paginas: {} } );
			}
		}, {
			text: msg( 'aval-publicar' ),
			'class': 'ui-priority-primary ui-button-blue eadtools-btn-publicar',
			click: function () {
				var p = passo();

				eadtools.ui.setBusy( $dlg, true );
				eadtools.edit( det.pagina, function ( t ) {
					var r = p.aplicar( t );

					return { text: r.texto, summary: r.resumo, watchlist: r.watchlist };
				} ).then( function () {
					mw.notify( msg( eadtools.config.dryRun ? 'aval-simulada' : 'aval-gravada' ), { title: msg( 'core-nome' ), type: 'success' } );
					eadtools.ui.close( $dlg );
					try {
						mw.storage.remove( 'eadtools-checklist-' + det.pagina );
					} catch ( e ) {}
					if ( !eadtools.config.dryRun ) {
						location.reload();
					}
				}, function ( code, data ) {
					eadtools.ui.setBusy( $dlg, false );
					eadtools.fail( code instanceof Error ? code.message : code, data );
				} );
			}
		}, {
			text: msg( 'dlg-cancelar' ),
			click: function () {
				eadtools.ui.close( $dlg );
			}
		} ]
	} );
	atualizar();
	return $dlg;
}

/* ------------------------------------------------------------------ *
 * Checklist
 * ------------------------------------------------------------------ */

/** Rola o diálogo até o elemento (sem scrollIntoView, não faz nada) */
function rolarAte( $el ) {
	if ( $el[ 0 ] && typeof $el[ 0 ].scrollIntoView === 'function' ) {
		$el[ 0 ].scrollIntoView( { block: 'nearest' } );
	}
}

function chaveChecklist( det ) {
	return 'eadtools-checklist-' + det.pagina;
}

function lerProgresso( det ) {
	try {
		return JSON.parse( mw.storage.get( chaveChecklist( det ) ) || '{}' ) || {};
	} catch ( e ) {
		return {};
	}
}

function salvarProgresso( det, prog ) {
	try {
		// Guardado por 30 dias
		mw.storage.set( chaveChecklist( det ), JSON.stringify( prog ), 30 * 24 * 60 * 60 );
	} catch ( e ) {}
}

/** Ligações vermelhas da introdução (action=parse da seção 0) e reversões recentes */
function extrasDoArtigo( titulo ) {
	var extras = {},
		desde = new Date( Date.now() - 30 * 24 * 60 * 60 * 1000 ).toISOString();

	return $.when(
		eadtools.api.get( { action: 'parse', page: titulo, section: 0, prop: 'links', formatversion: 2 } ).then( function ( r ) {
			extras.vermelhasIntro = ( ( r && r.parse && r.parse.links ) || [] ).filter( function ( l ) {
				return l.ns === 0 && l.exists === false;
			} ).map( function ( l ) {
				return l.title;
			} );
		}, function () {
			return $.Deferred().resolve().promise();
		} ),
		eadtools.api.get( { action: 'query', prop: 'revisions', titles: titulo, rvprop: 'tags|timestamp', rvlimit: 100, rvend: desde, formatversion: 2 } ).then( function ( r ) {
			var p = r && r.query && r.query.pages && r.query.pages[ 0 ];

			extras.reversoes = ( ( p && p.revisions ) || [] ).filter( function ( v ) {
				return ( v.tags || [] ).some( function ( t ) {
					return /^mw-(?:undo|rollback|manual-revert|reverted)$/.test( t );
				} );
			} ).length;
		}, function () {
			return $.Deferred().resolve().promise();
		} )
	).then( function () {
		return extras;
	} );
}

/**
 * Abre a checklist. Sem lista indicada: OQAB quando a indicação é para bom; senão, OQAD.
 * @param {Object} det
 * @param {string} [qual] 'OQAD' ou 'OQAB'
 */
eadtools.abrirChecklist = function ( det, qual ) {
	var $carregando = eadtools.ui.dialog( { title: msg( 'chk-titulo', '' ), content: $( '<p></p>' ).text( msg( 'dlg-carregando' ) ), buttons: [] } );

	eadtools.read( [ det.pagina ] ).then( function ( pags ) {
		var p = pags[ det.pagina ];

		if ( !p || !p.exists ) {
			throw new Error( msg( 'erro-pagina-inexistente', det.pagina ) );
		}
		return eadtools.preparar( det, p.text );
	} ).then( function ( dados ) {
		var a = dados.assuntos[ 0 ];

		return ( a && a.existe ? extrasDoArtigo( a.titulo ) : $.Deferred().resolve( {} ).promise() ).then( function ( extras ) {
			eadtools.ui.close( $carregando );
			formularioChecklist( det, dados, qual || ( dados.cand.indicacao === 'bom' ? 'OQAB' : 'OQAD' ), extras );
		} );
	} ).then( null, function ( code, data ) {
		eadtools.ui.close( $carregando );
		eadtools.fail( code, data );
	} );
};

function formularioChecklist( det, dados, qual, extras ) {
	var lista = eadtools.criterios[ qual ],
		a = dados.assuntos[ 0 ] || {},
		prog = lerProgresso( det ),
		recand = /\/\d+$/.test( det.subpagina ) || prog.recandidatura === true,
		estado = prog[ qual ] || { respostas: {}, notas: {} },
		indicios = CK.indicios( lista, a.texto || '', extras ),
		conv = null,
		$form = $( '<div class="eadtools-checklist"></div>' ),
		$cont = $( '<div class="eadtools-contador eadtools-help"></div>' ),
		$res = $( '<div class="eadtools-resultado-checklist"></div>' ),
		$dlg;

	// OQAB: os itens garantidos pelas respostas de OQAD vêm preenchidos. Só as
	// respostas dadas aqui são gravadas; as convertidas acompanham a OQAD.
	if ( qual === 'OQAB' && prog.OQAD && prog.OQAD.respostas ) {
		conv = CK.converter( prog.OQAD.respostas, estado.respostas );
	}
	var atuais = $.extend( {}, conv ? conv.respostas : {}, estado.respostas );

	function salvar() {
		prog[ qual ] = estado;
		prog.recandidatura = recand;
		salvarProgresso( det, prog );
	}

	function contar() {
		var itens = CK.itens( lista, { recandidatura: recand } ),
			feitos = itens.filter( function ( i ) {
				return atuais[ i.id ];
			} ).length;

		$cont.text( msg( 'chk-contador', feitos, itens.length ) );
	}

	$form.append( $( '<p class="eadtools-help"></p>' ).append(
		eadtools.ui.t( msg( 'chk-intro', lista.titulo.toLowerCase() ) ), ' ',
		eadtools.ui.link( lista.pagina, lista.id === 'OQAD' ? 'WP:OQAD' : 'WP:OQAB' ), ' · ',
		a.titulo ? eadtools.ui.link( a.titulo, a.titulo ) : null
	) );
	if ( conv && Object.keys( conv.origem ).length ) {
		$form.append( eadtools.ui.message( 'highlight', msg( 'chk-convertidos', Object.keys( conv.origem ).length ) ) );
	}
	var recCb = eadtools.ui.checkbox( msg( 'chk-recandidatura' ), recand );

	if ( qual === 'OQAD' ) {
		recCb.$input.on( 'change', function () {
			recand = recCb.isChecked();
			salvar();
			eadtools.ui.close( $dlg );
			formularioChecklist( det, dados, qual, extras );
		} );
		$form.append( recCb.$element );
	}
	$form.append( $cont );

	lista.criterios.forEach( function ( c ) {
		if ( c.recandidatura && !recand ) {
			return;
		}
		var $c = $( '<fieldset class="eadtools-criterio"></fieldset>' ).appendTo( $form );

		$c.append( $( '<legend></legend>' ).append(
			eadtools.ui.link( lista.pagina + '#' + c.ancora, c.id + '. ' + c.titulo ),
			c.texto ? eadtools.ui.t( ' — ' + c.texto ) : null
		) );
		if ( c.ajuda ) {
			$c.append( $( '<p class="eadtools-help"></p>' ).text( c.ajuda ) );
		}
		c.itens.forEach( function ( i ) {
			var tipo = i.tipo || 'criterio',
				nomeGrupo = eadtools.ui.id( 'chk' ),
				$item = $( '<div class="eadtools-item-checklist"></div>' ).appendTo( $c ),
				valores = [ 'sim', 'nao' ].concat( tipo === 'criterio' ? [] : [ 'na' ] );

			$item.append( $( '<div class="eadtools-item-texto"></div>' ).append(
				$( '<b></b>' ).text( ( i.rotulo || i.id ) + ' ' ),
				eadtools.ui.t( i.texto ),
				tipo === 'recomendacao' ? $( '<span class="eadtools-etiqueta"></span>' ).text( msg( 'chk-recomendacao' ) ) : null
			) );
			var $resp = $( '<div class="eadtools-respostas"></div>' ).appendTo( $item );

			valores.forEach( function ( v ) {
				var cb = eadtools.ui.checkbox( msg( 'chk-resp-' + v ), atuais[ i.id ] === v, 'radio', nomeGrupo );

				cb.$input.val( v ).on( 'change', function () {
					estado.respostas[ i.id ] = atuais[ i.id ] = v;
					salvar();
					contar();
				} );
				$resp.append( cb.$element );
			} );
			if ( conv && conv.origem[ i.id ] && !estado.respostas[ i.id ] ) {
				$item.append( $( '<div class="eadtools-help"></div>' ).text( msg( 'chk-de-oqad', conv.origem[ i.id ].join( ', ' ) ) ) );
			}
			if ( conv && conv.pendentes[ i.id ] ) {
				$item.append( $( '<div class="eadtools-help"></div>' ).text( msg( 'chk-pendente-oqad', conv.pendentes[ i.id ].join( ', ' ) ) ) );
			}
			( indicios[ i.id ] || [] ).forEach( function ( x ) {
				$item.append( $( '<div class="eadtools-indicio"></div>' ).append( eadtools.ui.mark( x.estado ), ' ', eadtools.ui.t( x.texto ) ) );
			} );
		} );
		var $nota = eadtools.ui.textarea( estado.notas[ c.id ] || '', 1 ).attr( 'placeholder', msg( 'chk-nota' ) );

		$nota.on( 'input', function () {
			estado.notas[ c.id ] = $nota.val();
			salvar();
		} );
		$c.append( $nota );
	} );
	$form.append( $res );
	contar();

	function concluir() {
		var r = CK.resultado( lista, atuais, { recandidatura: recand } ),
			podeBom = AV.porProcesso[ dados.proc.id ].indexOf( 'bom' ) !== -1,
			botoes = [];

		$res.empty();
		if ( !r.completa ) {
			$res.append( eadtools.ui.message( 'highlight', msg( 'chk-faltam', r.faltam.map( function ( i ) {
				return i.rotulo;
			} ).join( ', ' ) ) ) );
			rolarAte( $res );
			return;
		}
		if ( r.aprovado ) {
			$res.append( eadtools.ui.message( 'highlight', msg( 'chk-todos', lista.titulo.toLowerCase() ) ) );
		} else {
			$res.append( eadtools.ui.message( 'error', $( '<div></div>' ).append(
				$( '<p></p>' ).text( msg( 'chk-nao-cumpridos', lista.titulo.toLowerCase() ) ),
				$( '<ul></ul>' ).append( r.naoCumpridos.map( function ( i ) {
					return $( '<li></li>' ).text( i.rotulo + ' (' + i.criterio.titulo + '): ' + i.texto );
				} ) )
			) ) );
		}
		if ( r.recomendacoes.length ) {
			$res.append( $( '<p class="eadtools-help"></p>' ).text( msg( 'chk-recomendacoes', r.recomendacoes.map( function ( i ) {
				return i.rotulo;
			} ).join( ', ' ) ) ) );
		}
		// Sugestão de avaliação: AD cumprido → apoio; AB cumprido → apoio para bom; senão, não apoio
		var sugestao = r.aprovado ? ( qual === 'OQAD' ? 'apoio' : 'bom' ) : 'contra';

		if ( sugestao === 'apoio' && dados.cand.indicacao === 'bom' ) {
			sugestao = 'bom';
		}
		botoes.push( $( '<button type="button"></button>' ).text( msg( 'chk-usar' ) ).on( 'click', function () {
			var comentario = CK.comentario( lista, r, estado.notas ),
				rAD;

			// Vindo de uma OQAD não cumprida, o comentário explica as duas: por que não destaque e o resultado para bom
			if ( qual === 'OQAB' && prog.OQAD && prog.OQAD.respostas ) {
				rAD = CK.resultado( eadtools.criterios.OQAD, prog.OQAD.respostas, { recandidatura: recand } );
				if ( rAD.completa && !rAD.aprovado ) {
					comentario = CK.comentario( eadtools.criterios.OQAD, rAD, prog.OQAD.notas ) + ' ' + comentario;
				}
			}
			salvar();
			eadtools.ui.close( $dlg );
			eadtools.abrirAvaliacao( det, { opcao: sugestao, comentario: comentario } );
		} ) );
		if ( !r.aprovado && qual === 'OQAD' && podeBom ) {
			botoes.push( $( '<button type="button"></button>' ).text( msg( 'chk-fazer-oqab' ) ).on( 'click', function () {
				salvar();
				eadtools.ui.close( $dlg );
				formularioChecklist( det, dados, 'OQAB', extras );
			} ) );
		}
		$res.append( $( '<div class="eadtools-acoes-checklist"></div>' ).append( botoes ) );
		$res.find( 'button' ).button();
		rolarAte( $res );
	}

	$dlg = eadtools.ui.dialog( {
		title: msg( 'chk-titulo', lista.id ) + ( a.titulo ? ' — ' + a.titulo : '' ),
		content: $form,
		width: 860,
		altura: 0.88,
		buttons: [ {
			text: msg( 'chk-concluir' ),
			'class': 'ui-priority-primary ui-button-blue',
			click: concluir
		}, {
			text: qual === 'OQAD' ? msg( 'chk-trocar-oqab' ) : msg( 'chk-trocar-oqad' ),
			click: function () {
				salvar();
				eadtools.ui.close( $dlg );
				formularioChecklist( det, dados, qual === 'OQAD' ? 'OQAB' : 'OQAD', extras );
			}
		}, {
			text: msg( 'chk-limpar' ),
			click: function () {
				if ( window.confirm( msg( 'chk-limpar-confirma' ) ) ) {
					estado = { respostas: {}, notas: {} };
					salvar();
					eadtools.ui.close( $dlg );
					formularioChecklist( det, dados, qual, extras );
				}
			}
		}, {
			text: msg( 'core-fechar' ),
			click: function () {
				salvar();
				eadtools.ui.close( $dlg );
			}
		} ]
	} );
	return $dlg;
}

/* ------------------------------------------------------------------ *
 * Botões na faixa e no menu de ações
 * ------------------------------------------------------------------ */

eadtools.botoesFaixa = eadtools.botoesFaixa || [];

eadtools.botoesFaixa.push( {
	rotulo: msg( 'aval-botao' ),
	classe: 'eadtools-botao-avaliar',
	menu: { rotulo: msg( 'aval-menu' ), dica: msg( 'aval-menu-dica' ), id: 'ca-eadtools-avaliar' },
	acao: function ( det ) {
		eadtools.abrirAvaliacao( det );
	}
}, {
	rotulo: msg( 'chk-botao' ),
	classe: 'eadtools-botao-checklist',
	menu: { rotulo: msg( 'chk-menu' ), dica: msg( 'chk-menu-dica' ), id: 'ca-eadtools-checklist' },
	mostrar: function ( det ) {
		return !!AV.checklist[ det.proc.id ];
	},
	acao: function ( det ) {
		eadtools.abrirChecklist( det );
	}
} );

}( window.eadtools ) );

/* ===== EADtools-abrir.js ===== */
/**
 * EADtools — abertura de candidaturas
 *
 * No artigo, o menu de ações ganha "Candidatar…", que abre o diálogo para
 * apresentar o artigo à Escolha do artigo em destaque, como pedem as
 * instruções (WP:EAD, "Como apresentar uma candidatura"):
 * - confere quem propõe (autorrevisor), o artigo (existe, não é
 *   redirecionamento nem desambiguação, sem aviso de candidatura, estatuto
 *   atual), a lista de candidaturas e as candidaturas anteriores (prazo de um
 *   mês para recandidatar);
 * - pede a indicação (destaque ou bom), o tema da lista, a categoria opcional
 *   do modelo e a justificativa;
 * - grava, com prévia de cada edição: a candidatura anterior arquivada em
 *   "/N", a página da candidatura (a partir do modelo oficial, com o prazo e a
 *   assinatura), a linha na tabela do tema, o aviso no topo do artigo e, na
 *   discussão do artigo, a ligação para a candidatura arquivada.
 */
/* global mw, $ */
( function ( eadtools ) {
'use strict';

var wt = eadtools.wt,
	datas = eadtools.datas;

function msg() {
	return eadtools.msg.apply( null, arguments );
}

/** Resumo de edição de eadtools.resumos, com $1, $2… */
function resumo( chave ) {
	var args = [].slice.call( arguments, 1 );

	return String( eadtools.resumos[ chave ] ).replace( /\$(\d+)/g, function ( m, n ) {
		return args[ n - 1 ] === undefined ? m : String( args[ n - 1 ] );
	} );
}

/** Expressão de um título, aceitando espaço ou "_" e a primeira letra em qualquer caixa */
function reTitulo( titulo ) {
	var t = wt.titulo( titulo ),
		primeira = t.charAt( 0 ),
		resto = wt.escapeRegExp( t.slice( 1 ) ).replace( /\\? /g, '[ _]+' );

	return ( primeira.toLowerCase() !== primeira.toUpperCase() ?
		'[' + wt.escapeRegExp( primeira.toUpperCase() ) + wt.escapeRegExp( primeira.toLowerCase() ) + ']' :
		wt.escapeRegExp( primeira ) ) + resto;
}

/** Data do {{Resultado EAD}}: "25 de novembro de 2026 às 20h33min (UTC)" (a hora vem depois) */
function lerFim( texto ) {
	var d = datas.ler( texto ),
		h = /(?:^|\s)às\s+(\d{1,2})h(\d{2})/.exec( String( texto || '' ) );

	if ( d && h && !d.getUTCHours() && !d.getUTCMinutes() ) {
		d.setUTCHours( +h[ 1 ], +h[ 2 ] );
	}
	return d;
}

var RE_REDIRECT = /^\s*#(?:REDIRECIONAMENTO|REDIRECT|REDIRECIONA)\s*:?\s*\[\[/i;

/* ------------------------------------------------------------------ *
 * Funções puras (usadas pelo diálogo e pelos testes)
 * ------------------------------------------------------------------ */

var AB = eadtools.abertura = {

	/** Configuração do processo (eadtools.aberturas) */
	config: function ( id ) {
		return eadtools.aberturas[ id || 'EAD' ];
	},

	/** Temas da lista de candidaturas: as seções "==" que têm a marca da tabela */
	temas: function ( textoLista, cfg ) {
		cfg = cfg || AB.config();
		return AB.secoes( textoLista ).filter( function ( s ) {
			return s.texto.indexOf( cfg.marcaLista ) !== -1;
		} ).map( function ( s ) {
			return s.nome;
		} );
	},

	/** Seções de nível 2 da lista: [ { nome, inicio, fim, texto } ] (o nome sem ficheiros nem ligações) */
	secoes: function ( texto ) {
		var re = /^==(?!=)[ \t]*(.*?)[ \t]*==[ \t]*$/gm,
			masc = wt.mascara( texto ),
			achadas = [],
			m;

		while ( ( m = re.exec( masc ) ) ) {
			achadas.push( { inicio: m.index, titulo: texto.slice( m.index, m.index + m[ 0 ].length ) } );
		}
		return achadas.map( function ( s, i ) {
			var fim = achadas[ i + 1 ] ? achadas[ i + 1 ].inicio : texto.length,
				nome = /^==[ \t]*(.*?)[ \t]*==[ \t]*$/.exec( s.titulo )[ 1 ]
					.replace( /\[\[\s*(?:Ficheiro|Arquivo|File|Imagem|Image)\s*:[^\]]*\]\]/gi, '' )
					.replace( /\[\[(?:[^|\]]*\|)?([^\]]*)\]\]/g, '$1' )
					.replace( /'{2,}/g, '' )
					.trim();

			return { nome: nome, inicio: s.inicio, fim: fim, texto: texto.slice( s.inicio, fim ) };
		} );
	},

	/** Títulos já listados ({{#invoke:ECD|linha|Título}}) */
	listados: function ( textoLista ) {
		var re = /\{\{\s*#invoke\s*:\s*ECD\s*\|\s*linha\s*\|\s*([^|}]+)/gi,
			masc = wt.mascara( textoLista ),
			out = [],
			m;

		while ( ( m = re.exec( masc ) ) ) {
			out.push( wt.titulo( m[ 1 ] ) );
		}
		return out;
	},

	/** Tema em que o título já está listado, ou null */
	temaListado: function ( textoLista, titulo ) {
		var achado = null;

		AB.secoes( textoLista ).some( function ( s ) {
			if ( AB.listados( s.texto ).indexOf( wt.titulo( titulo ) ) !== -1 ) {
				achado = s.nome;
				return true;
			}
			return false;
		} );
		if ( !achado && AB.listados( textoLista ).indexOf( wt.titulo( titulo ) ) !== -1 ) {
			achado = '?';
		}
		return achado;
	},

	/** Acrescenta a linha no fim da tabela do tema (antes de {{fim}} ou "|}") */
	inserirNaLista: function ( textoLista, tema, titulo, cfg ) {
		cfg = cfg || AB.config();
		var secao = null,
			linha = eadtools.preencher( cfg.linhaLista, { titulo: wt.titulo( titulo ) } ),
			marca,
			re = /^[ \t]*(?:\{\{\s*[Ff]im\s*\}\}|\|\})[ \t]*$/gm,
			m;

		if ( AB.temaListado( textoLista, titulo ) ) {
			throw new Error( msg( 'abr-erro-ja-listado', wt.titulo( titulo ) ) );
		}
		AB.secoes( textoLista ).some( function ( s ) {
			if ( s.nome === tema ) {
				secao = s;
				return true;
			}
			return false;
		} );
		if ( !secao ) {
			throw new Error( msg( 'abr-erro-tema', tema ) );
		}
		marca = secao.texto.indexOf( cfg.marcaLista );
		if ( marca === -1 ) {
			throw new Error( msg( 'abr-erro-tabela', tema ) );
		}
		re.lastIndex = marca;
		m = re.exec( wt.mascara( secao.texto ) );
		if ( !m ) {
			throw new Error( msg( 'abr-erro-tabela', tema ) );
		}
		var pos = secao.inicio + m.index;

		return textoLista.slice( 0, pos ) + linha + '\n' + textoLista.slice( pos );
	},

	/** Categorias opcionais do modelo: os parâmetros nomeados vazios de {{EAD não concluída}} */
	categoriasExtras: function ( modelo ) {
		var p = wt.encontrar( AB.modeloLimpo( modelo ), [ 'EAD não concluída' ] )[ 0 ],
			params;

		if ( !p ) {
			return [];
		}
		params = wt.parametros( p.interno );
		return Object.keys( params ).filter( function ( k ) {
			return !/^\d+$/.test( k ) && !params[ k ];
		} );
	},

	/** Modelo sem <noinclude> e com o conteúdo de <includeonly> (como no pré-carregamento) */
	modeloLimpo: function ( modelo ) {
		return String( modelo || '' )
			.replace( /<noinclude\b[^>]*>[\s\S]*?<\/noinclude\s*>/gi, '' )
			.replace( /<\/?includeonly\s*>/gi, '' );
	},

	/**
	 * Texto da página da candidatura a partir do modelo oficial.
	 * @param {string} modelo wikitexto de Predefinição:EAD/Nova votação
	 * @param {Object} o { titulo, indicacao ('destacado'|'bom'), justificativa, categoria }
	 */
	paginaCandidatura: function ( modelo, o, cfg ) {
		cfg = cfg || AB.config();
		var t = AB.modeloLimpo( modelo ),
			assinatura = '~~~~',
			reIndicacao = /artigo destacado\s*\/\s*bom[ \t]*(?:<!--[\s\S]*?-->)?/i,
			reAssinatura = /^([ \t]*:?[ \t]*)~~~~[ \t]*$/m,
			reNome = /\{\{\s*subst\s*:\s*#titleparts\s*:\s*\{\{\s*subst\s*:\s*PAGENAME\s*\}\}\s*\|\s*1\s*\|\s*2\s*\}\}/gi,
			justificativa = String( o.justificativa || '' ).replace( /\s*(?:--|—|–)?\s*~{3,5}\s*$/, '' ).trim(),
			titulo = wt.titulo( o.titulo );

		if ( !reIndicacao.test( t ) || !reAssinatura.test( t ) || !wt.tem( t, [ 'EAD não concluída' ] ) ) {
			throw new Error( msg( 'abr-erro-modelo', cfg.modelo ) );
		}
		if ( !justificativa ) {
			throw new Error( msg( 'abr-erro-justificativa' ) );
		}
		t = t.replace( reIndicacao, function () {
			return cfg.textoIndicacao[ o.indicacao ];
		} );
		// O título vem do artigo, e não do nome da página: funciona com "/" no título
		t = t.replace( reNome, function () {
			return titulo;
		} );
		if ( o.categoria ) {
			var p = wt.encontrar( t, [ 'EAD não concluída' ] )[ 0 ],
				re = new RegExp( '(\\|\\s*' + wt.escapeRegExp( o.categoria ) + '\\s*=)[ \\t]*(?=\\||\\}\\}$)' ),
				novo = p.texto.replace( re, '$1sim' );

			if ( novo === p.texto ) {
				throw new Error( msg( 'abr-erro-categoria', o.categoria ) );
			}
			t = t.slice( 0, p.inicio ) + novo + t.slice( p.fim );
		}
		return t.replace( reAssinatura, function ( m, prefixo ) {
			return prefixo + justificativa + ' ' + assinatura;
		} );
	},

	/** Aviso de candidatura já presente no artigo? */
	temAviso: function ( texto, cfg ) {
		cfg = cfg || AB.config();
		return wt.encontrar( texto, Object.keys( cfg.aviso ).map( function ( k ) {
			return cfg.aviso[ k ];
		} ), true ).length > 0;
	},

	/** Aviso no topo do artigo */
	inserirAviso: function ( texto, indicacao, cfg ) {
		cfg = cfg || AB.config();
		if ( AB.temAviso( texto, cfg ) ) {
			throw new Error( msg( 'abr-erro-aviso' ) );
		}
		return '{{' + cfg.aviso[ indicacao ] + '}}\n' + String( texto ).replace( /^\s+/, '' );
	},

	/** Estatuto atual do artigo pela predefinição ({{Artigo destacado}}, {{Artigo bom}}), ou null */
	estatuto: function ( texto, cfg ) {
		cfg = cfg || AB.config();
		var achado = null;

		Object.keys( cfg.estatutos ).some( function ( predef ) {
			if ( wt.encontrar( texto, [ predef ], true ).length ) {
				achado = predef;
				return true;
			}
			return false;
		} );
		return achado;
	},

	/** Indicações permitidas pelo estatuto atual */
	indicacoesPermitidas: function ( estatuto, cfg ) {
		cfg = cfg || AB.config();
		return estatuto ? cfg.estatutos[ estatuto ].slice() : cfg.indicacoes.slice();
	},

	/**
	 * Candidatura anterior: { aberta, resultado ('destacado'|'bom'|'reprovada'|'interrompida'|null), fim }
	 * O fim é a data do {{Resultado EAD}}; sem ela, a última assinatura da página.
	 */
	anterior: function ( texto ) {
		var cand = eadtools.candidatura.ler( texto ),
			res = wt.encontrar( texto, [ 'Resultado EAD', 'Resultado ELD', 'Resultado EPD', 'Resultado ETD' ], true ).filter( function ( p ) {
				return !/\/2$/.test( p.nome );
			} )[ 0 ],
			interrompida = wt.encontrar( texto, [ 'Candidatura interrompida' ], true )[ 0 ],
			params = res ? wt.parametros( res.interno ) : {},
			ass = datas.assinaturas( texto ),
			out = { aberta: cand.aberta && !cand.fechada, resultado: null, fim: null, indicacao: cand.indicacao };

		if ( interrompida ) {
			out.resultado = 'interrompida';
		} else if ( res ) {
			out.resultado = { 1: 'destacado', 2: 'bom' }[ String( params.tipo || '' ).trim() ] || 'reprovada';
		}
		out.fim = lerFim( params.data || params[ '1' ] || '' ) || ( ass.length ? ass[ ass.length - 1 ].data : null );
		return out;
	},

	/** Data a partir da qual se pode recandidatar (o fim da anterior + N meses) */
	liberadaEm: function ( fim, cfg ) {
		cfg = cfg || AB.config();
		if ( !fim ) {
			return null;
		}
		var d = new Date( fim.getTime() ),
			dia = d.getUTCDate();

		d.setUTCMonth( d.getUTCMonth() + cfg.mesesRecandidatura );
		// 31 de janeiro + 1 mês = 28/29 de fevereiro, e não 3 de março
		if ( d.getUTCDate() !== dia ) {
			d.setUTCDate( 0 );
		}
		return d;
	},

	/** Primeiro número livre para arquivar a candidatura ("/1", "/2"…), pelas páginas lidas */
	numeroArquivo: function ( pagina, pags, cfg ) {
		cfg = cfg || AB.config();
		for ( var n = 1; n <= cfg.maxArquivos; n++ ) {
			var p = pags[ pagina + '/' + n ];

			if ( !p || !p.exists ) {
				return n;
			}
		}
		return null;
	},

	/**
	 * Troca, na discussão do artigo, as ligações para a candidatura que foi
	 * arquivada (ex.: |acção1ligação= da {{História do artigo}}) pelo novo título.
	 * Só troca o título inteiro (não "…/Título/1").
	 */
	atualizarLigacoes: function ( texto, pagina, destino ) {
		var proc = /^(.*\/)([^/]*)$/.exec( wt.titulo( pagina ) ),
			prefixo = proc[ 1 ].replace( /^Wikipédia:/, '' ),
			re = new RegExp( '((?:Wikip[ée]dia|WP|Project)\\s*:\\s*' + wt.escapeRegExp( prefixo ).replace( /\\? /g, '[ _]+' ) + ')(' +
				reTitulo( proc[ 2 ] ) + ')(?=[ \\t]*(?:\\||\\}\\}|\\]\\]|#|\\n|$))', 'g' ),
			sufixo = destino.slice( wt.titulo( pagina ).length );

		return String( texto ).replace( re, function ( m, a, b ) {
			return a + b + sufixo;
		} );
	},

	/** Páginas que a abertura lê de uma vez */
	titulosParaLer: function ( titulo, cfg ) {
		cfg = cfg || AB.config();
		var proc = eadtools.processos[ cfg.processo ],
			pagina = proc.prefixo + wt.titulo( titulo ),
			out = [ wt.titulo( titulo ), 'Discussão:' + wt.titulo( titulo ), proc.lista, cfg.modelo, pagina ];

		for ( var n = 1; n <= cfg.maxArquivos; n++ ) {
			out.push( pagina + '/' + n );
		}
		return out;
	},

	/**
	 * Dados da abertura a partir das páginas lidas.
	 * @return {Object} { cfg, proc, titulo, pagina, artigo, discussao, lista, modelo, existente,
	 *   anterior, anteriores: [ { pagina, n, resultado, fim, aberta } ], numero, destino, temas,
	 *   categorias, estatuto, permitidas, temaListado }
	 */
	dados: function ( titulo, pags, cfg ) {
		cfg = cfg || AB.config();
		var proc = eadtools.processos[ cfg.processo ],
			t = wt.titulo( titulo ),
			pagina = proc.prefixo + t,
			get = function ( x ) {
				return pags[ x ] || { exists: false, text: '', pageprops: {} };
			},
			d = {
				cfg: cfg,
				proc: proc,
				titulo: t,
				pagina: pagina,
				artigo: get( t ),
				discussao: get( 'Discussão:' + t ),
				lista: get( proc.lista ),
				modelo: get( cfg.modelo ),
				existente: get( pagina ),
				anteriores: []
			};

		d.redirecionamento = d.existente.exists && ( d.existente.redirect || RE_REDIRECT.test( d.existente.text ) );
		d.anterior = d.existente.exists && !d.redirecionamento ? AB.anterior( d.existente.text ) : null;
		for ( var n = 1; n <= cfg.maxArquivos; n++ ) {
			var p = get( pagina + '/' + n );

			if ( p.exists && !p.redirect && !RE_REDIRECT.test( p.text ) ) {
				d.anteriores.push( $.extend( { pagina: pagina + '/' + n, n: n }, AB.anterior( p.text ) ) );
			}
		}
		if ( d.anterior ) {
			d.numero = AB.numeroArquivo( pagina, pags, cfg );
			d.destino = d.numero ? pagina + '/' + d.numero : null;
		}
		d.temas = d.lista.exists ? AB.temas( d.lista.text, cfg ) : [];
		d.temaListado = d.lista.exists ? AB.temaListado( d.lista.text, t ) : null;
		d.categorias = d.modelo.exists ? AB.categoriasExtras( d.modelo.text ) : [];
		d.estatuto = d.artigo.exists ? AB.estatuto( d.artigo.text, cfg ) : null;
		d.permitidas = AB.indicacoesPermitidas( d.estatuto, cfg );
		return d;
	},

	/** A candidatura mais recente já encerrada (a do título principal ou o maior "/N") */
	ultimaEncerrada: function ( d ) {
		if ( d.anterior && !d.anterior.aberta ) {
			return d.anterior;
		}
		var lista = d.anteriores.filter( function ( a ) {
			return !a.aberta;
		} );

		return lista.length ? lista[ lista.length - 1 ] : null;
	},

	/**
	 * Verificações antes de abrir: [ { id, estado ('ok'|'aviso'|'erro'|'talvez'), texto, bloqueia } ]
	 * @param {Object} d dados
	 * @param {Object} o { agora, podePropor }
	 */
	verificar: function ( d, o ) {
		var out = [],
			agora = o.agora || new Date(),
			ultima = AB.ultimaEncerrada( d );

		function item( id, estado, texto ) {
			out.push( { id: id, estado: estado, texto: texto, bloqueia: estado === 'erro' } );
		}

		item( 'direito', o.podePropor ? 'ok' : 'erro', msg( o.podePropor ? 'abr-ver-autorrevisor' : 'abr-ver-autorrevisor-nao' ) );
		if ( !d.artigo.exists ) {
			item( 'artigo', 'erro', msg( 'abr-ver-artigo-inexistente', d.titulo ) );
		} else if ( d.artigo.redirect || RE_REDIRECT.test( d.artigo.text ) ) {
			item( 'artigo', 'erro', msg( 'abr-ver-artigo-redirecionamento' ) );
		} else if ( d.artigo.pageprops && d.artigo.pageprops.disambiguation !== undefined ) {
			item( 'artigo', 'erro', msg( 'abr-ver-artigo-desambiguacao' ) );
		} else {
			item( 'artigo', 'ok', msg( 'abr-ver-artigo-ok' ) );
		}
		if ( d.artigo.exists && AB.temAviso( d.artigo.text, d.cfg ) ) {
			item( 'aviso', 'erro', msg( 'abr-ver-aviso-sim' ) );
		} else {
			item( 'aviso', 'ok', msg( 'abr-ver-aviso-nao' ) );
		}
		if ( !d.permitidas.length ) {
			item( 'estatuto', 'erro', msg( 'abr-ver-estatuto-destacado' ) );
		} else if ( d.estatuto ) {
			item( 'estatuto', 'aviso', msg( 'abr-ver-estatuto-bom' ) );
		} else {
			item( 'estatuto', 'ok', msg( 'abr-ver-estatuto-nenhum' ) );
		}
		if ( d.anterior && d.anterior.aberta ) {
			item( 'aberta', 'erro', msg( 'abr-ver-aberta' ) );
		} else if ( d.anterior && !d.destino ) {
			item( 'aberta', 'erro', msg( 'abr-ver-sem-numero' ) );
		} else if ( d.anterior ) {
			item( 'aberta', 'aviso', msg( 'abr-ver-arquivar', d.destino ) );
		} else {
			item( 'aberta', 'ok', msg( d.redirecionamento ? 'abr-ver-livre-redirecionamento' : 'abr-ver-livre' ) );
		}
		if ( d.temaListado ) {
			item( 'lista', 'erro', msg( 'abr-ver-listado', d.temaListado ) );
		} else if ( !d.lista.exists || !d.temas.length ) {
			item( 'lista', 'erro', msg( 'abr-ver-lista-erro' ) );
		} else {
			item( 'lista', 'ok', msg( 'abr-ver-lista-ok' ) );
		}
		if ( !d.modelo.exists ) {
			item( 'modelo', 'erro', msg( 'abr-erro-modelo', d.cfg.modelo ) );
		}
		if ( ultima ) {
			var liberada = AB.liberadaEm( ultima.fim, d.cfg );

			if ( !liberada ) {
				item( 'prazo', 'aviso', msg( 'abr-ver-prazo-sem-data' ) );
			} else if ( liberada > agora ) {
				item( 'prazo', 'erro', msg( 'abr-ver-prazo-nao', datas.data( ultima.fim ), datas.data( liberada ) ) );
			} else {
				item( 'prazo', 'ok', msg( 'abr-ver-prazo-ok', datas.data( ultima.fim ) ) );
			}
		}
		return out;
	},

	/**
	 * Etapas da abertura, no formato das etapas do encerramento.
	 * @param {Object} d dados
	 * @param {Object} e { indicacao, tema, justificativa, categoria }
	 */
	planejar: function ( d, e ) {
		var cfg = d.cfg,
			passos = [],
			rotuloInd = cfg.textoIndicacao[ e.indicacao ] || '?';

		if ( d.anterior && d.destino ) {
			passos.push( {
				id: 'arquivar',
				titulo: d.pagina,
				destino: d.destino,
				tipo: 'mover',
				marcada: true,
				critica: true,
				rotulo: msg( 'abr-passo-arquivar', d.destino ),
				resumo: resumo( 'aberturaArquivo' )
			} );
		}
		passos.push( {
			id: 'candidatura',
			titulo: d.pagina,
			tipo: 'editarOuCriar',
			marcada: true,
			critica: true,
			titulos: [ cfg.modelo ],
			rotulo: msg( 'abr-passo-candidatura' ),
			aplicar: function ( texto, ctx ) {
				var movida = ctx && ctx.movidas && ctx.movidas[ wt.titulo( d.pagina ) ];

				// Só sobre página nova, redirecionamento ou a que a etapa anterior acabou de mover
				if ( texto && !RE_REDIRECT.test( texto ) && !movida ) {
					throw new Error( msg( 'abr-erro-existe', d.pagina ) );
				}
				var modelo = ctx && ctx.paginas && ctx.paginas[ cfg.modelo ] && ctx.paginas[ cfg.modelo ].exists ?
					ctx.paginas[ cfg.modelo ].text : d.modelo.text;

				return {
					texto: AB.paginaCandidatura( modelo, { titulo: d.titulo, indicacao: e.indicacao, justificativa: e.justificativa, categoria: e.categoria }, cfg ),
					resumo: resumo( 'abertura', d.titulo, rotuloInd ),
					watchlist: 'watch'
				};
			}
		} );
		passos.push( {
			id: 'lista',
			titulo: d.proc.lista,
			tipo: 'editar',
			marcada: true,
			rotulo: msg( 'abr-passo-lista', e.tema || '?' ),
			aplicar: function ( texto ) {
				return {
					texto: AB.inserirNaLista( texto, e.tema, d.titulo, cfg ),
					resumo: resumo( 'aberturaLista', d.pagina, d.titulo, e.tema )
				};
			}
		} );
		passos.push( {
			id: 'aviso',
			titulo: d.titulo,
			tipo: 'editar',
			marcada: true,
			rotulo: msg( 'abr-passo-aviso', '{{' + ( cfg.aviso[ e.indicacao ] || '?' ) + '}}' ),
			aplicar: function ( texto ) {
				return {
					texto: AB.inserirAviso( texto, e.indicacao, cfg ),
					resumo: resumo( 'aberturaAviso', rotuloInd, d.pagina )
				};
			}
		} );
		if ( d.anterior && d.destino && d.discussao.exists &&
			AB.atualizarLigacoes( d.discussao.text, d.pagina, d.destino ) !== d.discussao.text ) {
			passos.push( {
				id: 'discussao',
				titulo: 'Discussão:' + d.titulo,
				tipo: 'editar',
				marcada: true,
				rotulo: msg( 'abr-passo-discussao', d.destino ),
				aplicar: function ( texto ) {
					return {
						texto: AB.atualizarLigacoes( texto, d.pagina, d.destino ),
						resumo: resumo( 'aberturaDiscussao', d.destino )
					};
				}
			} );
		}
		if ( d.anterior && d.destino ) {
			passos.push( {
				id: 'afluentes',
				tipo: 'manual',
				rotulo: msg( 'abr-manual-afluentes', d.destino ),
				texto: msg( 'abr-manual-afluentes', d.destino ),
				ligacoes: [ 'Especial:Páginas afluentes/' + d.pagina ]
			} );
		}
		return passos;
	}
};

/* ------------------------------------------------------------------ *
 * Diálogo
 * ------------------------------------------------------------------ */

function podePropor() {
	return eadtools.can( 'autopatrol' );
}

eadtools.abrirCandidatura = function ( titulo ) {
	var cfg = AB.config(),
		$carregando = eadtools.ui.dialog( { title: msg( 'abr-titulo', wt.titulo( titulo ) ), content: $( '<p></p>' ).text( msg( 'dlg-carregando' ) ), buttons: [] } );

	return eadtools.read( AB.titulosParaLer( titulo, cfg ) ).then( function ( pags ) {
		eadtools.ui.close( $carregando );
		return formulario( AB.dados( titulo, pags, cfg ) );
	}, function ( code, data ) {
		eadtools.ui.close( $carregando );
		eadtools.fail( code, data );
	} );
};

function formulario( d ) {
	var cfg = d.cfg,
		$form = $( '<div class="eadtools-abrir"></div>' ),
		nome = eadtools.ui.id( 'ind' ),
		radios = {},
		$tema = eadtools.ui.select( [ { value: '', label: msg( 'abr-tema-escolha' ) } ].concat( d.temas.map( function ( t ) {
			return { value: t, label: t };
		} ) ) ),
		$categoria = eadtools.ui.select( [ { value: '', label: msg( 'abr-categoria-nenhuma' ) } ].concat( d.categorias.map( function ( c ) {
			return { value: c, label: c.charAt( 0 ).toUpperCase() + c.slice( 1 ) };
		} ) ) ),
		$just = eadtools.ui.textarea( '', 7 ),
		confirmo = eadtools.ui.checkbox( msg( 'abr-confirmo' ), false ),
		$etapas = $( '<div class="eadtools-etapas"></div>' ),
		desmarcadas = {},
		passosAtuais = [],
		verif = AB.verificar( d, { agora: new Date(), podePropor: podePropor() } ),
		bloqueado = verif.some( function ( v ) {
			// Sem o estatuto, a simulação ainda funciona
			return v.bloqueia && !( v.id === 'direito' && eadtools.config.dryRun );
		} ),
		ultima = AB.ultimaEncerrada( d ),
		$dlg;

	if ( eadtools.config.dryRun ) {
		$form.append( eadtools.ui.message( 'highlight', msg( 'dlg-simulacao' ) ) );
	}
	$form.append( $( '<p class="eadtools-help"></p>' ).append(
		eadtools.ui.t( msg( 'abr-ajuda' ) ), ' ',
		eadtools.ui.link( d.proc.instrucoes, msg( 'dlg-instrucoes' ) ), ' · ',
		eadtools.ui.link( cfg.criterios.destacado, 'WP:OQAD' ), ' · ',
		eadtools.ui.link( cfg.criterios.bom, 'WP:OQAB' )
	) );

	// Verificações
	$form.append( $( '<h3></h3>' ).text( msg( 'abr-verificacoes' ) ) );
	var $ul = $( '<ul class="eadtools-verificacoes"></ul>' ).appendTo( $form );

	verif.forEach( function ( v ) {
		$( '<li></li>' ).append( eadtools.ui.mark( v.estado ), ' ', eadtools.ui.t( v.texto ) ).appendTo( $ul );
	} );
	if ( d.anteriores.length || d.anterior ) {
		var $ant = $( '<li></li>' ).append( eadtools.ui.mark( 'talvez' ), ' ', eadtools.ui.t( msg( 'abr-anteriores' ) ), ' ' ).appendTo( $ul );

		( d.anterior ? d.anteriores.concat( [ $.extend( { pagina: d.pagina }, d.anterior ) ] ) : d.anteriores ).forEach( function ( a, i ) {
			$ant.append( i ? ' · ' : '', eadtools.ui.link( a.pagina, a.pagina.slice( d.pagina.length ) || msg( 'abr-anterior-atual' ) ),
				eadtools.ui.t( ' (' + ( a.aberta ? msg( 'abr-resultado-aberta' ) : msg( 'abr-resultado-' + ( a.resultado || 'desconhecido' ) ) ) +
					( a.fim && !a.aberta ? ', ' + datas.data( a.fim ) : '' ) + ')' ) );
		} );
	}
	if ( bloqueado ) {
		$form.append( eadtools.ui.message( 'error', msg( 'abr-bloqueado' ) ) );
	}

	// Campos
	$form.append( $( '<h3></h3>' ).text( msg( 'abr-candidatura' ) ) );
	var $ind = $( '<div class="eadtools-resultados"></div>' );

	cfg.indicacoes.forEach( function ( i ) {
		var cb = eadtools.ui.checkbox( msg( 'abr-indicacao-' + i ), d.permitidas.length === 1 && d.permitidas[ 0 ] === i, 'radio', nome );

		cb.$input.val( i ).prop( 'disabled', d.permitidas.indexOf( i ) === -1 ).on( 'change', atualizar );
		radios[ i ] = cb;
		$ind.append( cb.$element );
	} );
	$form.append(
		$( '<div class="eadtools-row"></div>' ).append( $( '<label></label>' ).text( msg( 'abr-indicacao' ) ), $ind ),
		eadtools.ui.row( msg( 'abr-tema' ), $tema, msg( 'abr-tema-ajuda' ) )
	);
	if ( d.categorias.length ) {
		$form.append( eadtools.ui.row( msg( 'abr-categoria' ), $categoria, msg( 'abr-categoria-ajuda' ) ) );
	}
	if ( ultima && ultima.resultado === 'reprovada' ) {
		$form.append( eadtools.ui.message( 'highlight', msg( 'abr-recandidatura-reprovada' ) ) );
	}
	$form.append( eadtools.ui.row( msg( 'abr-justificativa' ), $just, msg( 'abr-justificativa-ajuda' ) ) );

	$form.append( $( '<h3></h3>' ).text( msg( 'dlg-etapas' ) ), $etapas, confirmo.$element );
	$tema.on( 'change', atualizar );
	$categoria.on( 'change', atualizar );
	$just.on( 'input', atualizarBotoes );
	confirmo.$input.on( 'change', atualizarBotoes );

	function indicacao() {
		var r = null;

		Object.keys( radios ).forEach( function ( k ) {
			if ( radios[ k ].isChecked() ) {
				r = k;
			}
		} );
		return r;
	}

	function escolha() {
		return { indicacao: indicacao(), tema: $tema.val(), categoria: $categoria.val() || '', justificativa: $just.val() };
	}

	function completo() {
		var e = escolha();

		return !!e.indicacao && !!e.tema && !!e.justificativa.trim();
	}

	function atualizarBotoes() {
		if ( !$dlg ) {
			return;
		}
		var $p = $dlg.closest( '.ui-dialog' );

		$p.find( '.eadtools-btn-previa' ).button( completo() && !bloqueado ? 'enable' : 'disable' );
		$p.find( '.eadtools-btn-publicar' ).button( completo() && !bloqueado && confirmo.isChecked() &&
			( podePropor() || eadtools.config.dryRun ) ? 'enable' : 'disable' );
	}

	function atualizar() {
		var e = escolha();

		$etapas.empty();
		passosAtuais = [];
		if ( !e.indicacao || !e.tema ) {
			$etapas.append( $( '<p class="eadtools-help"></p>' ).text( msg( 'abr-escolha' ) ) );
			atualizarBotoes();
			return;
		}
		passosAtuais = AB.planejar( d, e );
		var $lista = $( '<ul class="eadtools-lista-etapas"></ul>' ).appendTo( $etapas );

		passosAtuais.forEach( function ( p ) {
			var $li = $( '<li></li>' ).appendTo( $lista );

			if ( p.tipo === 'manual' ) {
				$li.addClass( 'eadtools-manual' ).append( $( '<span class="eadtools-etiqueta"></span>' ).text( msg( 'etapa-manual' ) ), ' ', eadtools.ui.t( p.rotulo ) );
				return;
			}
			if ( desmarcadas[ p.id ] !== undefined ) {
				p.marcada = !desmarcadas[ p.id ];
			}
			var cb = eadtools.ui.checkbox( p.rotulo, p.marcada );

			cb.$input.prop( 'disabled', !!p.critica ).on( 'change', function () {
				desmarcadas[ p.id ] = !cb.isChecked();
				p.marcada = cb.isChecked();
			} );
			$li.append( cb.$element.children(), ' ', eadtools.ui.link( p.titulo, '↗' ).attr( 'title', p.titulo ) );
		} );
		atualizarBotoes();
	}

	/** Etapas com o texto atual dos campos e as caixas que a pessoa desmarcou */
	function passosAgora() {
		return AB.planejar( d, escolha() ).map( function ( p ) {
			if ( !p.critica && desmarcadas[ p.id ] !== undefined ) {
				p.marcada = !desmarcadas[ p.id ];
			}
			return p;
		} );
	}

	function contexto() {
		return { agora: new Date(), assinatura: '~~~~', oldid: {}, paginas: {}, movidas: {}, dados: { pagina: d.pagina } };
	}

	$dlg = eadtools.ui.dialog( {
		title: msg( 'abr-titulo', d.titulo ),
		content: $form,
		width: 760,
		buttons: [ {
			text: msg( 'dlg-previa' ),
			'class': 'eadtools-btn-previa',
			click: function () {
				eadtools.previa( passosAgora(), contexto() );
			}
		}, {
			text: msg( 'abr-publicar' ),
			'class': 'ui-priority-primary ui-button-blue eadtools-btn-publicar',
			click: function () {
				executar( $dlg, passosAgora(), contexto(), d );
			}
		}, {
			text: msg( 'dlg-cancelar' ),
			click: function () {
				eadtools.ui.close( $dlg );
			}
		} ]
	} );
	atualizar();
	return $dlg;
}

function executar( $dlg, passos, ctx, d ) {
	var $log = $( '<ul class="eadtools-log"></ul>' ),
		$prog = $( '<div class="eadtools-progresso"></div>' ).hide(),
		$fim = $( '<div class="eadtools-fim"></div>' );

	$dlg.empty().append( $( '<h3></h3>' ).text( msg( 'abr-exec-titulo' ) ), $prog, $log, $fim );
	eadtools.ui.setBusy( $dlg, true );
	eadtools.executar( passos, ctx, $log, $prog ).then( function ( r ) {
		var $ul = $( '<ul></ul>' ),
			ok = !r.interrompido;

		r.manuais.forEach( function ( m ) {
			var $li = $( '<li></li>' ).text( m.texto ).appendTo( $ul );

			( m.ligacoes || [] ).forEach( function ( l ) {
				$li.append( ' ', eadtools.ui.link( l ) );
			} );
		} );
		$fim.append(
			eadtools.ui.message( r.falhas.length ? 'error' : 'highlight', r.interrompido ? msg( 'abr-exec-interrompido' ) :
				( r.falhas.length ? msg( 'abr-exec-falhas', r.falhas.length ) : msg( 'abr-exec-ok' ) ) ),
			ok ? $( '<p></p>' ).append( eadtools.ui.link( d.pagina, msg( 'abr-exec-ver' ) ) ) : null,
			r.manuais.length ? $( '<h3></h3>' ).text( msg( 'exec-manuais' ) ) : null,
			r.manuais.length ? $ul : null,
			eadtools.config.dryRun ? eadtools.ui.message( 'highlight', msg( 'exec-simulacao', eadtools.simulated.length ) ) : null
		);
		$dlg.dialog( 'option', 'buttons', [ {
			text: msg( 'core-fechar' ),
			'class': 'ui-priority-primary ui-button-blue',
			click: function () {
				eadtools.ui.close( $dlg );
				if ( ok && !eadtools.config.dryRun ) {
					location.href = mw.util.getUrl( d.pagina );
				}
			}
		} ] );
	} );
}

/* ------------------------------------------------------------------ *
 * Início: no artigo (versão atual, leitura), o item no menu de ações
 * ------------------------------------------------------------------ */

eadtools.starters.push( function () {
	var titulo = mw.config.get( 'wgPageName' );

	if ( mw.config.get( 'wgNamespaceNumber' ) !== 0 || mw.config.get( 'wgAction' ) !== 'view' ||
		!mw.config.get( 'wgArticleId' ) || mw.config.get( 'wgIsRedirect' ) ||
		( mw.config.get( 'wgRevisionId' ) && mw.config.get( 'wgRevisionId' ) !== mw.config.get( 'wgCurRevisionId' ) ) ||
		!( podePropor() || eadtools.config.dryRun ) ) {
		return;
	}
	$( mw.util.addPortletLink( 'p-cactions', '#', msg( 'abr-menu' ), 'ca-eadtools-candidatar', msg( 'abr-menu-dica' ) ) ).on( 'click', function ( e ) {
		e.preventDefault();
		eadtools.abrirCandidatura( titulo );
	} );
} );

}( window.eadtools ) );

console.log( '[EADtools] carregado (simulação: ' + window.eadtools.config.dryRun + ')', window.eadtools );
} );
