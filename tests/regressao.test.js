/**
 * Regressão com encerramentos reais (novembro de 2026): para cada página editada
 * no encerramento, a etapa correspondente do EADtools aplicada ao texto de antes
 * tem de dar o texto de depois (com a assinatura no lugar de ~~~~).
 *
 * Casos: "Something (canção de The Beatles)" (artigo destacado), "Título verde"
 * (artigo bom) e "Tales of Magic and Mystery" (reprovada). As bases estão em
 * tests/fixtures/encerramento-*.json (recortadas nos trechos iguais).
 */
'use strict';

const test = require( 'node:test' );
const assert = require( 'node:assert' );
const { criar, fixture } = require( './ambiente' );

/** Valores do jsdom (outro contexto) viram valores comuns para comparar */
const puro = ( v ) => JSON.parse( JSON.stringify( v ) );

const { eadtools } = criar();

/** A assinatura expandida volta a ser ~~~~ */
function semAssinatura( t ) {
	// Só a assinatura da conclusão (a linha logo antes do {{Resultado …/2}})
	return t.replace( /\s*\[\[(?:User|Usuário(?:\(a\))?):(?:MrNinja|VítoR Valente)\|[^\n]*?\d{2}h\d{2}min de \d{1,2} de [a-zç]+ de \d{4} \(UTC\)(?=\n\{\{Resultado)/g, ' ~~~~' );
}

function pagina( caso, titulo ) {
	return caso.paginas.find( ( p ) => p.titulo === titulo );
}

/** Dados como o diálogo os monta, a partir das páginas de antes */
function dadosDe( caso, procId, titulo, estatuto ) {
	const proc = eadtools.processos[ procId ];
	const pag = proc.prefixo + titulo;
	const cand = pagina( caso, pag );
	const art = pagina( caso, titulo );
	const disc = pagina( caso, 'Discussão:' + titulo );

	return {
		proc: proc,
		pagina: pag,
		subpagina: titulo,
		cand: eadtools.candidatura.ler( cand.antes ),
		assuntos: [ {
			titulo: titulo,
			nome: titulo,
			existe: true,
			texto: art ? art.antes : '',
			revid: art ? art.revid - 1 : 1,
			estatuto: estatuto || null,
			item: 'Q1',
			discussao: { titulo: 'Discussão:' + titulo, existe: true, texto: disc ? disc.antes : '' }
		} ]
	};
}

function ctxDe( caso, titulo, oldidArtigo, paginas ) {
	const cand = caso.paginas[ 0 ];

	return {
		agora: new Date( cand.timestamp ),
		assinatura: '~~~~',
		oldid: { [ titulo ]: oldidArtigo },
		paginas: paginas || {}
	};
}

function passo( passos, titulo ) {
	const p = passos.find( ( x ) => x.titulo === titulo );

	assert.ok( p, 'há etapa para ' + titulo );
	return p;
}

/** Listagem 2027 esperada: o cabeçalho e o rodapé da de 2026, só com a linha de Something */
function listagem2027( antes2026 ) {
	const ini = antes2026.indexOf( '|-\n' ),
		fim = antes2026.lastIndexOf( '\n|}' );

	return ( antes2026.slice( 0, ini ) + [
		'|-',
		'| 2021',
		'| align=left|[[Wikipédia:Artigos destacados/arquivo/Something (canção de The Beatles)|→]] [[Something (canção de The Beatles)]]',
		'| 9 de janeiro',
		'| a destacar',
		'| [[Wikipédia:Escolha do artigo em destaque/Something (canção de The Beatles)|consenso]]',
		"| '''Não'''"
	].join( '\n' ) + antes2026.slice( fim ) ).replace( /2026/g, '2027' );
}

/** Subtítulo do repertório acima da linha inserida (para repetir a escolha de quem encerrou) */
function subDe( depois, linha ) {
	const linhas = depois.split( '\n' );
	let i = linhas.indexOf( linha );

	while ( --i >= 0 ) {
		const m = /^'''([^']+)'''\s*$/.exec( linhas[ i ] );

		if ( m ) {
			return m[ 1 ];
		}
		if ( /^==/.test( linhas[ i ] ) ) {
			return '';
		}
	}
	return '';
}

test( 'Artigo destacado: Something (canção de The Beatles)', () => {
	const caso = fixture( 'encerramento-something.json' );
	const T = 'Something (canção de The Beatles)';
	const dados = dadosDe( caso, 'EAD', T );
	const listagem = pagina( caso, 'Wikipédia:Escolha do artigo em destaque/Listagem 2026' );
	const conteudo = pagina( caso, 'Wikipédia:Artigos destacados/Conteúdo' );
	const linhaInserida = '* "[[Something (canção de The Beatles)]]"';
	const agora = new Date( caso.paginas[ 0 ].timestamp );
	const sit = eadtools.passos.situacaoEspera( { [ listagem.titulo ]: { exists: true, text: listagem.antes } }, 2026, agora );

	assert.strictEqual( eadtools.datas.dataCurta( sit.proximaData ), '9 de janeiro', 'próxima data da lista de espera' );

	const passos = eadtools.passos.planejar( dados, {
		resultado: 'destacado',
		agora: agora,
		conclusao: 'Decorrido o prazo mínimo de avaliação, houve consenso pela promoção a artigo destacado. Assim, encerro a candidatura como bem-sucedida.',
		forma: '"[[Something (canção de The Beatles)]]"',
		secao: 'Música',
		sub: subDe( conteudo.depois, linhaInserida ),
		dataEspera: sit.proximaData,
		resumo: 'Resumo.',
		imagem: 'Ray Charles (1967).png',
		wikidata: true
	} );
	const ctx = ctxDe( caso, T, 73553486, { [ listagem.titulo ]: { exists: true, text: listagem.antes } } );

	// Listagem: a semana (9 de janeiro) é de 2027, então o artigo vai para a Listagem 2027
	// (criada da de 2026, com a numeração seguida), e não para a de 2026 como no encerramento real
	assert.ok( !passos.some( ( p ) => p.titulo === listagem.titulo ), 'nada entra na Listagem 2026' );
	const l27 = passo( passos, 'Wikipédia:Escolha do artigo em destaque/Listagem 2027' ).aplicar( '', ctx, { exists: false } );

	assert.strictEqual( l27.texto, listagem2027( listagem.antes ) );

	// Semana ainda em 2026: a listagem é a de 2026
	const emDezembro = eadtools.passos.planejar( dados, { resultado: 'destacado', agora: agora, dataEspera: new Date( Date.UTC( 2026, 11, 26 ) ) } );

	assert.ok( emDezembro.some( ( p ) => p.titulo === listagem.titulo ), 'semana em dezembro: Listagem 2026' );

	// A NovoCD roda antes do arquivo (guarda os três destacados anteriores)
	[
		'Wikipédia:Escolha do artigo em destaque/' + T,
		T,
		'Discussão:' + T,
		'Wikipédia:Escolha do artigo em destaque/Lista',
		'Wikipédia:Artigos destacados/Conteúdo',
		'Predefinição:AD aleatório',
		'Predefinição:NovoCD',
		'Predefinição:Em destaque/listagem'
	].forEach( ( titulo ) => {
		const p = pagina( caso, titulo );
		const r = passo( passos, titulo ).aplicar( p.antes, ctx, { exists: true, revid: p.revid - 1 } );

		assert.strictEqual( r.texto, semAssinatura( p.depois ), titulo );
	} );

	// Resumo de apresentação: estrutura do arquivo, com os três destacados anteriores da NovoCD
	const arq = passo( passos, 'Wikipédia:Artigos destacados/arquivo/' + T ).aplicar( '', ctx, { exists: false } ).texto;

	assert.match( arq, /^<imagemap>\nFicheiro:Ray Charles \(1967\)\.png\|150px\|borda\|direita\ndefault \[\[Something \(canção de The Beatles\)\]\]\n<\/imagemap>/ );
	assert.match( arq, /Resumo\. \{\{ADCOMPLETO\|Something \(canção de The Beatles\)\}\}/ );
	assert.match( arq, /\{\{ADlistarecente\|\n\* \[\[Rebelde \(telenovela\)\]\]\n\* \[\[História do chocolate na Espanha\]\]\n\* \[\[Capinzal\]\]\n\}\}<noinclude>/ );
	assert.match( arq, /\[\[Categoria:!Resumos de apresentação de artigos destacados\|\{\{SUBPAGENAME\}\}\]\]/ );

	// Wikidata: emblema de artigo destacado, sem mexer nos outros
	assert.deepStrictEqual( puro( passos.find( ( p ) => p.tipo === 'wikidata' ).aplicar( [ 'Q17507019' ] ) ), [ 'Q17507019', 'Q17437796' ] );
	assert.ok( passos.some( ( p ) => p.id === 'pagina-principal' ), 'tarefa manual da página principal' );
	assert.ok( typeof ctx.diferencaEspera === 'number', 'diferença de numeração calculada' );
} );

test( 'Artigo bom: Título verde', () => {
	const caso = fixture( 'encerramento-titulo-verde.json' );
	const T = 'Título verde';
	const dados = dadosDe( caso, 'EAD', T );
	const conteudo = pagina( caso, 'Wikipédia:Artigos bons/Conteúdo' );

	assert.strictEqual( dados.cand.indicacao, 'bom' );
	assert.deepStrictEqual( puro( eadtools.passos.resultadosPossiveis( dados, new Date( '2026-11-25T14:33:00Z' ) ) ), [ 'bom', 'reprovada', 'interrompida' ],
		'indicação para bom: sem a opção de destacado' );

	const passos = eadtools.passos.planejar( dados, {
		resultado: 'bom',
		agora: new Date( caso.paginas[ 0 ].timestamp ),
		conclusao: 'Decorrido o prazo mínimo de avaliação, houve consenso pela promoção do artigo a bom. Assim, encerro a candidatura como bem-sucedida.',
		secao: 'Sociedade e generalidades',
		sub: subDe( conteudo.depois, '* [[Título verde]]' ),
		resumo: '',
		wikidata: true
	} );
	const ctx = ctxDe( caso, T, 73550237 );

	[
		'Wikipédia:Escolha do artigo em destaque/' + T,
		T,
		'Discussão:' + T,
		'Predefinição:Bom aleatório',
		'Wikipédia:Artigos bons/Listagem 2026',
		'Wikipédia:Escolha do artigo em destaque/Lista',
		'Wikipédia:Artigos bons/Conteúdo'
	].forEach( ( titulo ) => {
		const p = pagina( caso, titulo );
		const r = passo( passos, titulo ).aplicar( p.antes, ctx, { exists: true, revid: p.revid - 1 } );

		assert.strictEqual( r.texto, semAssinatura( p.depois ), titulo );
	} );

	const arq = passo( passos, 'Wikipédia:Artigos bons/arquivo/' + T ).aplicar( '', ctx, { exists: false } ).texto;

	assert.match( arq, /<div style="text-align:right;margin-right:10px;margin-bottom:4px;">'''\[\[Título verde\|Leia o conteúdo completo\.\.\.\]\]'''<\/div><noinclude>/ );
	assert.ok( passos.some( ( p ) => p.id === 'arquivo-revisar' ), 'sem resumo: tarefa manual de completar o arquivo' );
} );

test( 'Reprovada: Tales of Magic and Mystery', () => {
	const caso = fixture( 'encerramento-tales.json' );
	const T = 'Tales of Magic and Mystery';
	const dados = dadosDe( caso, 'EAD', T );
	const passos = eadtools.passos.planejar( dados, {
		resultado: 'reprovada',
		agora: new Date( caso.paginas[ 0 ].timestamp ),
		conclusao: 'O período de avaliação terminou há bastante tempo, com um parecer a favor e dois contra. Encerro a candidatura como mal-sucedida, pois os erros apontados pelos participantes não foram sanados ou não obtiveram resposta num período temporal recente.'
	} );
	const ctx = ctxDe( caso, T, null );

	[ 'Wikipédia:Escolha do artigo em destaque/' + T, 'Discussão:' + T ].forEach( ( titulo ) => {
		const p = pagina( caso, titulo );

		assert.strictEqual( passo( passos, titulo ).aplicar( p.antes, ctx, { exists: true } ).texto, semAssinatura( p.depois ), titulo );
	} );

	// Lista de reprovadas: mesma posição; a linha segue o formato das entradas feitas à mão
	const rep = pagina( caso, 'Wikipédia:Escolha do artigo em destaque/Candidaturas reprovadas 2026' );
	const esperado = rep.depois.replace(
		'* [[Wikipédia:Escolha do artigo em destaque/Tales of Magic and Mystery|Tales of Magic and Mystery]] – terminada às 20h09min (UTC) de 14 de novembro de 2026',
		"* [[Wikipédia:Escolha do artigo em destaque/Tales of Magic and Mystery|Tales of Magic and Mystery]] – terminada às 20h09min '''UTC''' de 14 de novembro de 2026" );

	assert.strictEqual( passo( passos, rep.titulo ).aplicar( rep.antes, ctx, { exists: true } ).texto, esperado );
} );
