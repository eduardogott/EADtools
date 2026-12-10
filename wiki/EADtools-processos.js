// @target Usuário:Hyperxzy/Scripts/EADtools-loader.js
// EADtools — catálogo dos processos (EAD, ELD, EPD, ETD, Revalidação)
// Documentação: [[Usuário:Hyperxzy/EADtools]]
// Código-fonte: https://github.com/eduardogott/EADtools
// [[Usuário:Hyperxzy/Scripts/EADtools-loader.js]]
// [[Usuário:Hyperxzy/Scripts/EADtools-mensagens.js]]
// [[Usuário:Hyperxzy/Scripts/EADtools-core.js]]
// [[Usuário:Hyperxzy/Scripts/EADtools-processos.js]]
// [[Usuário:Hyperxzy/Scripts/EADtools-analise.js]]
// [[Usuário:Hyperxzy/Scripts/EADtools-passos.js]]
// [[Usuário:Hyperxzy/Scripts/EADtools-encerrar.js]]
// [[Usuário:Hyperxzy/Scripts/EADtools-criterios.js]]
// [[Usuário:Hyperxzy/Scripts/EADtools-avaliar.js]]
// [[Usuário:Hyperxzy/Scripts/EADtools-abrir.js]]
// [[Usuário:Hyperxzy/Scripts/EADtools.css]]
//<nowiki>
( function ( eadtools ) {
'use strict';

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

eadtools.emblemasQualidade = [ 'Q17437796', 'Q17437798', 'Q17506997', 'Q51759403', 'Q17580674' ];

eadtools.predefEstatuto = {
	'Artigo destacado': 'AD',
	'Artigo bom': 'AB',
	'Lista destacada': 'LD',
	'Lista boa': 'LB',
	'Portal destacado': 'PD'
};

eadtools.marcasCandidatura = [
	'Candidato a destaque', 'Candidato a bom', 'Candidata a destaque', 'Candidata a boa',
	'Lista candidata a destaque', 'Lista candidata a boa',
	'Revalidação', 'Revalidação de artigo destacado', 'Revalidação de artigo bom',
	'Revalidação de lista destacada', 'Revalidação de lista boa', 'Revalidação de portal destacado',
	'Revalidação de tópico destacado', 'Revalidação de tópico bom'
];

eadtools.cabecalhosDiscussao = [
	'Página de discussão', 'PD', 'Pd', 'Cabeçalho de discussão', 'Discussão de portal',
	'Portais-aviso', 'BPV', 'Bpv', 'PW-Alvo', 'Atalho', 'Atalho2', 'Arquivo de discussão', 'Arquivo'
];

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
	arquivoRAD: {
		pagina: 'Wikipédia:Revalidação/arquivo/$ano',
		indice: 'Wikipédia:Revalidação/arquivo',
		secoes: { mantido: 'Mantidos', rebaixado: 'Rebaixados a artigo bom', removido: 'Removidos', interrompida: 'Mantidos' },
		linha: '# [[$pagina|$nome]]'
	}
};

eadtools.registros = REGISTROS;

eadtools.processos = {
	EAD: {
		id: 'EAD',
		nome: 'Escolha do artigo em destaque',
		prefixo: 'Wikipédia:Escolha do artigo em destaque/',
		atalho: 'WP:EAD',
		instrucoes: 'Wikipédia:Escolha do artigo em destaque/Instruções',
		dias: 40,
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
	porProcesso: {
		EAD: [ 'apoio', 'bom', 'contra', 'comentario' ],
		ELD: [ 'apoio', 'bom', 'contra', 'comentario' ],
		EPD: [ 'apoio', 'contra', 'comentario' ],
		ETD: [ 'apoio', 'bom', 'contra', 'comentario' ],
		RAD: [ 'manter', 'mudar', 'remover', 'comentario' ]
	},
	regras: {
		EAD: { direito: 'extendedconfirmed', terco: true },
		ELD: { edicoes: 300, dias: 90 }
	},
	linha: '$codigo $comentario ~~~~',
	resumo: 'Avaliação: $1',
	resumoRisco: 'Avaliação: $1 (a anterior foi riscada)',
	checklist: { EAD: true }
};

eadtools.aberturas = {
	EAD: {
		processo: 'EAD',
		modelo: 'Predefinição:EAD/Nova votação',
		indicacoes: [ 'destacado', 'bom' ],
		textoIndicacao: { destacado: 'artigo destacado', bom: 'artigo bom' },
		aviso: { destacado: 'Candidato a destaque', bom: 'Candidato a bom' },
		estatutos: { 'Artigo destacado': [], 'Artigo bom': [ 'destacado' ] },
		linhaLista: '{{#invoke:ECD|linha|$titulo}}',
		marcaLista: '<!-- Liste as candidaturas abaixo desta linha -->',
		mesesRecandidatura: 1,
		maxArquivos: 30,
		criterios: { destacado: 'Wikipédia:O que é um artigo em destaque?', bom: 'Wikipédia:O que é um artigo bom?' }
	}
};

eadtools.ordemProcessos = [ 'EAD', 'ELD', 'EPD', 'ETD', 'RAD' ];

eadtools.naoCandidatura = /^(?:(?:Lista|Instruções|Newsletter|Arquivo|arquivo|Percurso|Cabeçalho|Introdução)(?:\/.*)?|Listagem(?: \d{4})?(?:\/.*)?|arquivo\/.*|Candidaturas (?:interrompidas|reprovadas)(?: .*)?|Ferramentas(?: para artigos em destaque)?|Votações até .*)$/;

eadtools.paginas = {
	novocd: 'Predefinição:NovoCD',
	emDestaqueListagem: 'Predefinição:Em destaque/listagem',
	paginaPrincipal: 'Wikipédia:Página principal',
	pedidosProtegidas: 'Wikipédia:Pedidos/Páginas protegidas',
	categoriasAprovadas: [
		'!Candidaturas de artigos a destaque aprovadas',
		'!Candidaturas de artigos a destaque aprovadas como bom',
		'!Candidaturas de listas a destaque aprovadas',
		'!Candidaturas de listas a destaque aprovadas como boa'
	]
};

eadtools.novocdLimites = { Artigos: 15, Listas: 15, Portais: 15, 'Tópicos': 10 };

eadtools.espera = {
	pedirSeteDias: 15,
	pedirCincoDias: 30
};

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
	abertura: 'Nova candidatura: [[$1]] a $2',
	aberturaLista: 'Nova candidatura: [[$1|$2]] ($3)',
	aberturaAviso: 'Candidato a $1 ([[$2|candidatura]])',
	aberturaArquivo: 'Arquivamento da candidatura anterior, antes da nova candidatura',
	aberturaDiscussao: 'Ligação para a candidatura anterior, arquivada em [[$1]]'
};

eadtools.rotulosResultado = {
	destacado: { artigo: 'artigo destacado', lista: 'lista destacada', portal: 'portal destacado', topico: 'tópico destacado' },
	bom: { artigo: 'artigo bom', lista: 'lista boa', topico: 'tópico bom' },
	reprovada: 'candidatura reprovada',
	interrompida: 'candidatura interrompida',
	mantido: 'estatuto mantido',
	rebaixado: 'rebaixado a bom',
	removido: 'estatuto removido'
};

eadtools.conclusoes = {
	destacado: 'Decorrido o prazo mínimo de avaliação, houve consenso pela promoção a $1. Assim, encerro a candidatura como bem-sucedida.',
	bom: 'Decorrido o prazo mínimo de avaliação, houve consenso pela promoção a $1. Assim, encerro a candidatura como bem-sucedida.',
	reprovada: 'Decorrido o prazo mínimo de avaliação, não houve consenso pela promoção. Assim, encerro a candidatura como malsucedida.',
	mantido: 'Decorrido o prazo de discussão, houve consenso pela manutenção do estatuto.',
	rebaixado: 'Decorrido o prazo de discussão, houve consenso pelo rebaixamento a bom.',
	removido: 'Decorrido o prazo de discussão, houve consenso pela remoção do estatuto.'
};

}( window.eadtools ) );
//</nowiki>
