/**
 * Fluxo completo com a API simulada: preparar → planejar → gravar, em cada
 * processo, e o diálogo de encerramento. Nada sai para a rede.
 */
'use strict';

const test = require( 'node:test' );
const assert = require( 'node:assert' );
const { criar, fixture } = require( './ambiente' );

const PAG = fixture( 'paginas.json' );
const puro = ( v ) => JSON.parse( JSON.stringify( v ) );

/** Páginas de antes de um caso real, como armazenamento da API simulada */
function antesDe( caso ) {
	const out = {};

	caso.paginas.forEach( ( p ) => {
		if ( p.antes ) {
			out[ p.titulo ] = p.antes;
		}
	} );
	return out;
}

function semAssinatura( t ) {
	return t.replace( /\s*\[\[(?:User|Usuário(?:\(a\))?):(?:MrNinja|VítoR Valente)\|[^\n]*?\d{2}h\d{2}min de \d{1,2} de [a-zç]+ de \d{4} \(UTC\)(?=\n\{\{Resultado)/g, ' ~~~~' );
}

/** Prepara, planeja e grava; devolve o resultado da execução */
async function encerrar( amb, pagina, escolha ) {
	const e = amb.eadtools;
	const det = e.detectar( pagina );
	const dados = await e.preparar( det, amb.texto( pagina ) );
	const passos = e.passos.planejar( dados, Object.assign( { agora: new Date( '2026-11-28T15:04:00Z' ) }, escolha ) );
	const ctx = { agora: escolha.agora || new Date( '2026-11-28T15:04:00Z' ), assinatura: '~~~~', oldid: {}, paginas: {}, dados: dados };
	const $log = amb.$( '<ul>' );
	const r = await e.executar( passos, ctx, $log );

	return { dados, passos, ctx, r, log: $log.text() };
}

/* ---------------- EAD ---------------- */

test( 'EAD destacado, de ponta a ponta: as páginas ficam como no encerramento real', async () => {
	const caso = fixture( 'encerramento-something.json' );
	const T = 'Something (canção de The Beatles)';
	const paginas = antesDe( caso );

	paginas[ T ] = { text: paginas[ T ], pageprops: { wikibase_item: 'Q7560127' } };
	const amb = criar( { paginas: paginas, wikidata: { Q7560127: { titulo: T, badges: [] } } } );
	const agora = new Date( caso.paginas[ 0 ].timestamp );
	const listagem = caso.paginas.find( ( p ) => /Listagem 2026/.test( p.titulo ) );
	const sit = amb.eadtools.passos.situacaoEspera( { [ listagem.titulo ]: { exists: true, text: listagem.antes } }, 2026, agora );
	const x = await encerrar( amb, 'Wikipédia:Escolha do artigo em destaque/' + T, {
		resultado: 'destacado',
		agora: agora,
		conclusao: 'Decorrido o prazo mínimo de avaliação, houve consenso pela promoção a artigo destacado. Assim, encerro a candidatura como bem-sucedida.',
		forma: '"[[' + T + ']]"',
		secao: 'Música',
		sub: 'Canções',
		dataEspera: sit.proximaData,
		resumo: 'Resumo.',
		imagem: 'Ray Charles (1967).png',
		wikidata: true
	} );

	assert.strictEqual( x.r.falhas.length, 0, x.log );
	assert.strictEqual( x.dados.tema, 'Música', 'tema tirado da lista de candidaturas' );
	caso.paginas.forEach( ( p ) => {
		if ( /arquivo|Conteúdo/.test( p.titulo ) ) {
			return;
		}
		// A semana (9 de janeiro) é de 2027: a Listagem 2026 fica como estava
		if ( p.titulo === listagem.titulo ) {
			assert.strictEqual( amb.texto( p.titulo ), p.antes, p.titulo );
			return;
		}
		// O artigo ganha um número de versão novo: na discussão, o oldid é o da edição do artigo
		const esperado = semAssinatura( p.depois ).replace( /oldid=73553486/, 'oldid=' + amb.paginas[ T ].revid );

		assert.strictEqual( amb.texto( p.titulo ), esperado, p.titulo );
	} );
	assert.match( amb.texto( 'Wikipédia:Artigos destacados/arquivo/' + T ), /\{\{ADCOMPLETO\|Something/ );
	// …e a Listagem 2027 é criada da de 2026, com a numeração seguida
	const l27 = amb.texto( 'Wikipédia:Escolha do artigo em destaque/Listagem 2027' );

	assert.match( l27, /^Esta é uma '''lista dos artigos que serão destaque em 2027'''/ );
	assert.match( l27, /! Revalidação\n\|-\n\| 2021\n\| align=left\|\[\[Wikipédia:Artigos destacados\/arquivo\/Something \(canção de The Beatles\)\|→\]\] \[\[Something \(canção de The Beatles\)\]\]\n\| 9 de janeiro\n\| a destacar\n/ );
	assert.match( l27, /\|2027\]\]$/ );
	assert.deepStrictEqual( puro( amb.wikidata.Q7560127.badges ), [ 'Q17437796' ] );

	// Todo resumo leva o sufixo; a escrita no Wikidata não
	amb.edicoes().forEach( ( c ) => assert.match( c.summary, /\(via \[\[Usuário:Hyperxzy\/EADtools\|EADtools\]\] #EADtools\)$/ ) );
	assert.ok( amb.calls.some( ( c ) => c._wikidata && c.action === 'wbsetsitelink' && c.badges === 'Q17437796' ) );
	assert.ok( x.r.manuais.some( ( m ) => m.id === 'pagina-principal' ) );
} );

test( 'EAD interrompida: motivo com "|", "}}" e "$&" não quebra a predefinição nem as listas', async () => {
	const pag = PAG[ 'Wikipédia:Escolha do artigo em destaque/Planeta' ];
	const amb = criar( { paginas: {
		'Wikipédia:Escolha do artigo em destaque/Planeta': pag,
		Planeta: '{{Candidato a destaque}}\nTexto.',
		'Wikipédia:Escolha do artigo em destaque/Lista': '== Ciência ==\n{{#invoke:ECD|linha|Planeta}}\n{{fim}}',
		'Wikipédia:Escolha do artigo em destaque/Candidaturas interrompidas': PAG[ 'Wikipédia:Escolha do artigo em destaque/Candidaturas interrompidas' ]
	} } );
	const x = await encerrar( amb, 'Wikipédia:Escolha do artigo em destaque/Planeta', {
		resultado: 'interrompida',
		motivo: 'a pedido | do proponente }} $& fim'
	} );

	assert.strictEqual( x.r.falhas.length, 0, x.log );
	const cand = amb.texto( 'Wikipédia:Escolha do artigo em destaque/Planeta' );

	assert.match( cand, /^\{\{Resultado EAD\|data=28 de novembro de 2026 às 15h04min \(UTC\)\}\}\n\{\{Candidatura interrompida\|a pedido \{\{!\}\} do proponente &#125;&#125; \$& fim\|~~~~\}\}\n/ );
	assert.match( amb.texto( 'Wikipédia:Escolha do artigo em destaque/Candidaturas interrompidas' ),
		/=== 2026 ===\n;Novembro\n\* \[\[Wikipédia:Escolha do artigo em destaque\/Planeta\|Planeta\]\] - Motivo: a pedido \| do proponente \}\} \$& fim\. Candidatura interrompida em 28 de novembro de 2026\.\n\n;Outubro/ );
	assert.strictEqual( amb.texto( 'Planeta' ), 'Texto.' );
	assert.doesNotMatch( amb.texto( 'Wikipédia:Escolha do artigo em destaque/Lista' ), /Planeta/ );
	// Antes do prazo só sobra "interrompida"; depois, os demais resultados também
	assert.deepStrictEqual( puro( amb.eadtools.passos.resultadosPossiveis( x.dados, new Date( '2024-10-01T00:00:00Z' ) ) ), [ 'interrompida' ] );
	assert.deepStrictEqual( puro( amb.eadtools.passos.resultadosPossiveis( x.dados, new Date( '2026-11-28T00:00:00Z' ) ) ), [ 'destacado', 'bom', 'reprovada', 'interrompida' ] );
} );

test( 'Etapa essencial que falha (candidatura já encerrada) interrompe as demais', async () => {
	const amb = criar( { paginas: {
		'Wikipédia:Escolha do artigo em destaque/X': '{{EAD não concluída|20260101}}\n== [[X]] ==\n',
		X: '{{Candidato a destaque}}\nTexto.',
		'Wikipédia:Escolha do artigo em destaque/Lista': '{{#invoke:ECD|linha|X}}'
	} } );
	const e = amb.eadtools;
	const dados = await e.preparar( e.detectar( 'Wikipédia:Escolha do artigo em destaque/X' ), amb.texto( 'Wikipédia:Escolha do artigo em destaque/X' ) );
	const passos = e.passos.planejar( dados, { resultado: 'reprovada', agora: new Date(), conclusao: 'x' } );

	// Alguém encerrou entre a abertura do diálogo e a gravação
	amb.paginas[ 'Wikipédia:Escolha do artigo em destaque/X' ].text = '{{Resultado EAD|data=ontem}}\n== [[X]] ==\n';
	const r = await e.executar( passos, { agora: new Date(), assinatura: '~~~~', oldid: {}, paginas: {} }, amb.$( '<ul>' ) );

	assert.strictEqual( r.interrompido, true );
	assert.strictEqual( amb.edicoes().length, 0 );
	assert.strictEqual( amb.texto( 'X' ), '{{Candidato a destaque}}\nTexto.' );
} );

test( 'Simulação: nada é gravado e cada escrita fica registrada', async () => {
	const caso = fixture( 'encerramento-tales.json' );
	const amb = criar( { paginas: Object.assign( antesDe( caso ), {
		'Tales of Magic and Mystery': '{{Candidato a bom}}\nTexto.',
		'Wikipédia:Escolha do artigo em destaque/Lista': '{{#invoke:ECD|linha|Tales of Magic and Mystery}}'
	} ), eadtoolsConfig: { dryRun: true } } );
	const antes = JSON.stringify( amb.paginas );
	const x = await encerrar( amb, 'Wikipédia:Escolha do artigo em destaque/Tales of Magic and Mystery', { resultado: 'reprovada', conclusao: 'Sem consenso.' } );

	assert.strictEqual( x.r.falhas.length, 0, x.log );
	assert.strictEqual( JSON.stringify( amb.paginas ), antes, 'nenhuma página mudou' );
	assert.strictEqual( amb.calls.length, 0, 'nada chegou à API' );
	assert.ok( amb.eadtools.simulated.length >= 4 );
	assert.ok( amb.eadtools.simulated.every( ( p ) => p.action === 'edit' ) );
} );

test( 'Wikidata sem sessão: a etapa falha sem parar as outras e vira tarefa manual', async () => {
	const caso = fixture( 'encerramento-titulo-verde.json' );
	const paginas = antesDe( caso );

	paginas[ 'Título verde' ] = { text: paginas[ 'Título verde' ], pageprops: { wikibase_item: 'Q42' } };
	const amb = criar( { paginas: paginas, wikidata: { Q42: { titulo: 'Título verde', badges: [] } }, wikidataFalha: true } );
	const x = await encerrar( amb, 'Wikipédia:Escolha do artigo em destaque/Título verde', { resultado: 'bom', conclusao: 'Consenso.', secao: 'Sociedade e generalidades', wikidata: true } );

	assert.strictEqual( x.r.falhas.length, 1 );
	assert.strictEqual( x.r.falhas[ 0 ].passo.tipo, 'wikidata' );
	assert.ok( x.r.manuais.some( ( m ) => /Q42/.test( m.texto ) ) );
	assert.match( amb.texto( 'Título verde' ), /\{\{Artigo bom\}\}$/ );
} );

/* ---------------- Revalidação ---------------- */

test( 'Revalidação removida: estatuto, discussão, repertório, aleatório, arquivo do ano e Wikidata', async () => {
	const amb = criar( {
		paginas: {
			'Wikipédia:Revalidação/Elegias de Duino': PAG[ 'Wikipédia:Revalidação/Elegias de Duino' ],
			'Elegias de Duino': { text: PAG[ 'Elegias de Duino' ], pageprops: { wikibase_item: 'Q9' } },
			'Discussão:Elegias de Duino': PAG[ 'Discussão:Elegias de Duino' ],
			'Wikipédia:Revalidação/Lista': PAG[ 'Wikipédia:Revalidação/Lista' ],
			'Wikipédia:Revalidação/arquivo': PAG[ 'Wikipédia:Revalidação/arquivo' ],
			'Wikipédia:Artigos destacados/Conteúdo': '== Literatura ==\n* [[A]]\n* [[Elegias de Duino]]\n* [[Z]]',
			'Wikipédia:Ex-artigos destacados': PAG[ 'Wikipédia:Ex-artigos destacados' ],
			'Predefinição:AD aleatório': '{{ #switch: {{Rand|2}}\n|#default\n|0 = A\n|1 = Elegias de Duino\n|2 = Z\n}}',
			'Wikipédia:Escolha do artigo em destaque/Listagem 2020': '{|\n! Numeração\n! Artigo atual\n! Semana\n! Versão destacada\n! Votação / consenso\n! Revalidação\n|-\n| 1500\n| [[Elegias de Duino]]\n| 9 de novembro\n| x\n| y\n| \'\'\'Não\'\'\'\n|}'
		},
		wikidata: { Q9: { titulo: 'Elegias de Duino', badges: [ 'Q17437796', 'Q17507019' ] } },
		busca: ( p ) => /Escolha do artigo em destaque\/Listagem/.test( p.srsearch ) ? [ 'Wikipédia:Escolha do artigo em destaque/Listagem 2020' ] : []
	} );
	const e = amb.eadtools;
	const pagina = 'Wikipédia:Revalidação/Elegias de Duino';
	const dados = await e.preparar( e.detectar( pagina ), amb.texto( pagina ) );

	assert.strictEqual( dados.assuntos[ 0 ].estatuto, 'AD' );
	dados.assuntos[ 0 ].listagemOriginal = await e.localizarListagem( 'Elegias de Duino', 'Wikipédia:Escolha do artigo em destaque/Listagem' );
	const passos = e.passos.planejar( dados, { resultado: 'removido', agora: new Date( '2026-11-28T15:04:00Z' ), conclusao: 'Consenso pela remoção.', exSecao: 'Arte', wikidata: true } );
	const r = await e.executar( passos, { agora: new Date( '2026-11-28T15:04:00Z' ), assinatura: '~~~~', oldid: {}, paginas: {}, dados: dados }, amb.$( '<ul>' ) );

	assert.strictEqual( r.falhas.length, 0, puro( r.falhas.map( ( f ) => f.erro ) ).join( '; ' ) );
	assert.match( amb.texto( pagina ), /^\{\{Resultado RAD\|1=28 de novembro de 2026 às 15h04min \(UTC\)\|tipo=\}\}/ );
	assert.doesNotMatch( amb.texto( 'Elegias de Duino' ), /artigo destacado|Revalidação de artigo destacado/i );
	// A discussão usa "acção"/"estatutoactual": a ação nova segue o mesmo estilo
	assert.match( amb.texto( 'Discussão:Elegias de Duino' ), /\| acção2 {10}= RAD\n\| acção2data {6}= 28 de novembro de 2026\n\| acção2ligação {3}= Wikipédia:Revalidação\/Elegias de Duino\n\| acção2resultado = removido\n\| acção2oldid {5}= \d+\n\n\| estatutoactual {2}= ExAD/ );
	assert.strictEqual( amb.texto( 'Wikipédia:Artigos destacados/Conteúdo' ), '== Literatura ==\n* [[A]]\n* [[Z]]' );
	assert.match( amb.texto( 'Wikipédia:Ex-artigos destacados' ), /==\s*Arte\s*==\n(?:.*\n)*?\* \[\[Elegias de Duino\]\]/ );
	assert.match( amb.texto( 'Predefinição:AD aleatório' ), /\{\{Rand\|1\}\}\n\|#default\n\|0 = A\n\|1 = Z\n\}\}/ );
	assert.doesNotMatch( amb.texto( 'Wikipédia:Revalidação/Lista' ), /Elegias de Duino/ );
	assert.match( amb.texto( 'Wikipédia:Revalidação/arquivo/2026' ), /== Removidos ==\n# \[\[Wikipédia:Revalidação\/Elegias de Duino\|Elegias de Duino\]\]/ );
	assert.match( amb.texto( 'Wikipédia:Revalidação/arquivo' ), /=== 2026 ===\n\*\[\[\/2026\]\]/ );
	assert.match( amb.texto( 'Wikipédia:Escolha do artigo em destaque/Listagem 2020' ), /\| \[\[Wikipédia:Revalidação\/Elegias de Duino\|Sim\]\] \{\{Ícone\|REB\}\}\n\|\}/ );
	assert.deepStrictEqual( puro( amb.wikidata.Q9.badges ), [ 'Q17507019' ], 'só o emblema de qualidade sai' );
} );

/* ---------------- ELD, EPD e ETD ---------------- */

const CAND = ( proc, titulo, indicacao, marca ) => ( marca || '{{EAD não concluída|20261101}}' ) + '\n== [[' + titulo + ']] ==\n{{Artigo|' + titulo + '}}\n\n;Proponente e argumentação:\n' +
	'Proponho. [[Usuário:Prop|Prop]] 10h00min de 1 de outubro de 2026 (UTC)\n\n' + ( indicacao ? ';Indicação para: ' + indicacao + '\n\n' : '' ) +
	";Prazo de discussão (30 dias): das 10h00min '''UTC''' de 1 de outubro de 2026 até às <onlyinclude>10h00min '''UTC''' de 31 de outubro de 2026</onlyinclude>\n\n;Comentários e sugestões\n" +
	'*{{Apoio}} [[Usuário:A|A]] 10h00min de 2 de outubro de 2026 (UTC)\n*{{Apoio}} [[Usuário:B|B]] 10h00min de 3 de outubro de 2026 (UTC)\n';

test( 'ELD lista boa: estatuto, {{Bom|tipo=lista}}, listagem, aleatório, repertório e arquivo', async () => {
	const T = 'Lista de prefeitos de Rio Grande';
	const pag = 'Wikipédia:Escolha da lista em destaque/' + T;
	const amb = criar( { paginas: {
		[ pag ]: CAND( 'ELD', T, 'Lista boa' ),
		[ T ]: { text: 'Esta é a lista.\n\n[[Categoria:Listas]]', pageprops: { wikibase_item: 'Q5' } },
		[ 'Discussão:' + T ]: '{{Página de discussão}}\n{{Lista candidata a boa}}',
		'Wikipédia:Escolha da lista em destaque/Lista': PAG[ 'Wikipédia:Escolha da lista em destaque/Lista' ].replace( '{{fim}}', '{{#invoke:ECD|linha|' + T + '}}\n{{fim}}' ),
		'Wikipédia:Listas boas/Listagem 2026': PAG[ 'Wikipédia:Listas boas/Listagem 2026' ],
		'Predefinição:Lista boa aleatória': PAG[ 'Predefinição:Lista boa aleatória' ],
		'Wikipédia:Listas boas/Conteúdo': '== Política ==\n* [[Lista de prefeitos de Pelotas|Prefeitos de Pelotas]]\n* [[Lista de prefeitos de Santos|Prefeitos de Santos]]'
	}, wikidata: { Q5: { titulo: T, badges: [] } } } );
	const x = await encerrar( amb, pag, { resultado: 'bom', conclusao: 'Consenso.', forma: '[[' + T + '|Prefeitos de Rio Grande]]', secao: 'Política', resumo: 'Esta é a lista.', wikidata: true } );

	assert.strictEqual( x.r.falhas.length, 0, x.log );
	assert.match( amb.texto( pag ), /^\{\{Resultado ELD\|data=28 de novembro de 2026 às 15h04min \(UTC\)\|tipo=2\}\}/ );
	assert.match( amb.texto( pag ), /\n=== Conclusão do consenso ===\nConsenso\. ~~~~\n\{\{Resultado EAD\/2\}\}\n$/ );
	assert.match( amb.texto( T ), /\[\[Categoria:Listas\]\]\n\n\{\{Lista boa\}\}$/ );
	assert.match( amb.texto( 'Discussão:' + T ), /^\{\{Página de discussão\}\}\n\{\{Bom\|data=28 de novembro de 2026\|oldid=\d+\|tipo=lista\}\}$/ );
	assert.match( amb.texto( 'Wikipédia:Listas boas/Listagem 2026' ), /\|-\n\| 0131\n\| align=left\|\[\[Wikipédia:Listas boas\/arquivo\/Lista de prefeitos de Rio Grande\|→\]\] \[\[Lista de prefeitos de Rio Grande\]\]\n\| 28 de novembro\n\| \[https:\/\/pt\.wikipedia\.org\/w\/index\.php\?title=Lista_de_prefeitos_de_Rio_Grande&oldid=\d+ versão\]\n\| \[\[Wikipédia:Escolha da lista em destaque\/Lista de prefeitos de Rio Grande\|consenso\]\]\n\| '''Não'''\n\| '''Não'''\n\|\}/ );
	assert.match( amb.texto( 'Predefinição:Lista boa aleatória' ), /\|117 = Lista de prefeitos de Rio Grande\n\}\}/ );
	assert.match( amb.texto( 'Wikipédia:Listas boas/Conteúdo' ), /Pelotas\]\]\n\* \[\[Lista de prefeitos de Rio Grande\|Prefeitos de Rio Grande\]\]\n\* \[\[Lista de prefeitos de Santos/ );
	assert.match( amb.texto( 'Wikipédia:Listas boas/arquivo/' + T ), /Esta é a lista\. \('''\[\[Lista de prefeitos de Rio Grande\|leia mais\.\.\.\]\]'''\) <noinclude>\n\[\[Categoria:!Resumos de apresentação de listas boas/ );
	assert.deepStrictEqual( puro( amb.wikidata.Q5.badges ), [ 'Q51759403' ], 'lista boa: Q51759403 (não o "você sabia")' );
} );

test( 'EPD destacado: listagem do ano criada a partir da última existente, com a numeração seguida', async () => {
	const pag = 'Wikipédia:Escolha do portal em destaque/Londres';
	const amb = criar( { paginas: {
		[ pag ]: CAND( 'EPD', 'Portal:Londres', null, '{{EPD não concluída|20261101}}' ),
		'Portal:Londres': { text: '{{Candidato a destaque}}\nPortal.', pageprops: { wikibase_item: 'Q8', page_image_free: 'London Eye.jpg' } },
		'Portal Discussão:Londres': '{{Discussão de portal}}',
		'Wikipédia:Escolha do portal em destaque/Lista': PAG[ 'Wikipédia:Escolha do portal em destaque/Lista' ],
		'Wikipédia:Escolha do portal em destaque/Listagem 2024': PAG[ 'Wikipédia:Escolha do portal em destaque/Listagem 2024' ],
		'Wikipédia:Portais destacados/Conteúdo': PAG[ 'Wikipédia:Portais destacados/Conteúdo' ],
		'Predefinição:Portal destacado aleatório': PAG[ 'Predefinição:Portal destacado aleatório' ],
		'Predefinição:NovoCD': '| <!-- Portais (15, o mais recente primeiro) -->\n* [[Portal:A|A]]\n'
	}, wikidata: { Q8: { titulo: 'Portal:Londres', badges: [] } } } );
	const x = await encerrar( amb, pag, { resultado: 'destacado', conclusao: 'Consenso.', secao: 'Geografia e lugares', imagemPortal: 'London Eye.jpg', wikidata: true } );

	assert.strictEqual( x.r.falhas.length, 0, x.log );
	assert.deepStrictEqual( puro( x.dados.assuntos.map( ( a ) => a.titulo ) ), [ 'Portal:Londres' ] );
	assert.match( amb.texto( pag ), /^\{\{Resultado EPD\|data=28 de novembro de 2026 às 15h04min \(UTC\)\|tipo=1\}\}/ );
	assert.match( amb.texto( pag ), /\{\{Resultado EPD\/2\}\}\n$/ );
	assert.strictEqual( amb.texto( 'Portal:Londres' ), 'Portal.\n\n{{Portal destacado}}' );
	assert.match( amb.texto( 'Portal Discussão:Londres' ), /^\{\{Discussão de portal\}\}\n\{\{Destacado\|data=28 de novembro de 2026\|oldid=\d+\}\}$/ );
	const l = amb.texto( 'Wikipédia:Escolha do portal em destaque/Listagem 2026' );

	assert.match( l, /lista dos portais que foram destaque em 2026/ );
	assert.match( l, /\|-\n\| 0152\n\| align=left\|\[\[Portal:Londres\|Londres\]\]\n\| 28 de novembro\n/ );
	assert.doesNotMatch( l, /Oriente Médio/ );
	assert.match( amb.texto( 'Predefinição:NovoCD' ), /-->\n\* \[\[Portal:Londres\|Londres\]\]\n\* \[\[Portal:A\|A\]\]/ );
	assert.match( amb.texto( 'Predefinição:Portal destacado aleatório' ), /\[\[Portal:Londres\]\]/ );
	assert.deepStrictEqual( puro( amb.wikidata.Q8.badges ), [ 'Q17580674' ], 'portal destacado: Q17580674' );
} );

test( 'ETD bom: página do tópico criada da caixa da proposta, discussão, listagem e marcas dos membros', async () => {
	const nome = 'Couraçados da França';
	const pag = 'Wikipédia:Escolha do tópico em destaque/' + nome;
	const caixa = '{{Tópico em destaque\n | título = ' + nome + '\n | principal = {{Ícone|LD}} [[Lista de couraçados da França]]\n | contagem = 2\n | coluna1 = \n:{{Ícone|AB}} [[Danton (couraçado)]]\n}}';
	const amb = criar( {
		paginas: {
			[ pag ]: CAND( 'ETD', nome, 'Tópico bom' ).replace( '\n\n;Proponente', '\n' + caixa + '\n\n;Proponente' ),
			'Danton (couraçado)': '{{CTB|' + nome + '}}\nTexto.',
			'Lista de couraçados da França': '{{CTB|Outro tópico}}\n{{CTB|' + nome + '}}\nTexto.',
			'Wikipédia:Escolha do tópico em destaque/Lista': PAG[ 'Wikipédia:Escolha do tópico em destaque/Lista' ].replace( '{{fim}}', '{{#invoke:ECD|linha|' + nome + '}}\n{{fim}}' ),
			'Wikipédia:Tópicos bons/Listagem': '{|\n! Numeração\n! Tópico\n! Data\n! Consenso\n! Revalidação\n! Elevado\n|-\n| 0012\n| align=left|[[Wikipédia:Tópicos destacados/Classe Deodoro|Classe Deodoro]]\n| {{sort|12|4 de janeiro de 2023}}\n| x\n| \'\'\'Não\'\'\'\n| \'\'\'Não\'\'\'\n|}',
			'Wikipédia:Tópicos bons': '== Náutica ==\n{{Wikipédia:Tópicos destacados/Classe Deodoro}}'
		},
		membros: { 'Categoria:!Candidatos a tópico bom': [ { title: 'Danton (couraçado)', sortkeyprefix: nome }, { title: 'Lista de couraçados da França', sortkeyprefix: nome } ] }
	} );
	const x = await encerrar( amb, pag, { resultado: 'bom', conclusao: 'Consenso.', secao: 'Náutica' } );

	assert.strictEqual( x.r.falhas.length, 0, x.log );
	assert.deepStrictEqual( puro( x.dados.membros ), [ 'Danton (couraçado)', 'Lista de couraçados da França' ] );
	assert.match( amb.texto( pag ), /^\{\{Resultado ETD\|1=28 de novembro de 2026 às 15h04min \(UTC\)\|tipo=2\}\}/ );
	assert.match( amb.texto( 'Wikipédia:Tópicos destacados/' + nome ), /^\{\{Tópico em destaque\n \| título = Couraçados da França[\s\S]*\n \|estatuto= bom\n\}\}$/ );
	assert.match( amb.texto( 'Wikipédia Discussão:Tópicos destacados/' + nome ), /^\{\{Bom\|data=28 de novembro de 2026\|oldid=\d+\}\}$/ );
	assert.match( amb.texto( 'Wikipédia:Tópicos bons/Listagem' ), /\|-\n\| 0013\n\| align=left\|\[\[Wikipédia:Tópicos destacados\/Couraçados da França\|Couraçados da França\]\]\n\| \{\{sort\|13\|28 de novembro de 2026\}\}\n/ );
	assert.match( amb.texto( 'Wikipédia:Tópicos bons' ), /Classe Deodoro\}\}\n\{\{Wikipédia:Tópicos destacados\/Couraçados da França\}\}$/ );
	assert.strictEqual( amb.texto( 'Danton (couraçado)' ), 'Texto.' );
	assert.strictEqual( amb.texto( 'Lista de couraçados da França' ), '{{CTB|Outro tópico}}\nTexto.', 'a marca de outro tópico fica' );
	assert.ok( x.r.manuais.some( ( m ) => m.id === 'topico-membros' ) );
} );

/* ---------------- Diálogo ---------------- */

test( 'Diálogo: situação, verificações, resultado, confirmação e gravação', async () => {
	const caso = fixture( 'encerramento-titulo-verde.json' );
	const pagina = 'Wikipédia:Escolha do artigo em destaque/Título verde';
	const amb = criar( {
		paginas: antesDe( caso ),
		config: { wgPageName: pagina.replace( / /g, '_' ), wgTitle: pagina.replace( /^Wikipédia:/, '' ) },
		user: 'Encerrador',
		busca: ( p ) => /insource/.test( p.srsearch ) ? [ 'Wikipédia:Escolha do artigo em destaque/Aprovada' ] : [],
		responder: ( p ) => p.titles === 'Wikipédia:Escolha do artigo em destaque/Aprovada' ? { query: { pages: [ {
			title: p.titles, revisions: [ { revid: 1, slots: { main: { content: ';Proponente e argumentação:\nTexto. [[Usuário:Encerrador|E]] 10h00min de 1 de janeiro de 2020 (UTC)' } } } ]
		} ] } } : undefined,
		versoes: { 'Título verde': [ { user: 'Chronus', size: 50000, timestamp: '2025-05-01T00:00:00Z' }, { user: 'Encerrador', size: 50100, timestamp: '2026-01-01T00:00:00Z' } ] }
	} );
	const e = amb.eadtools;
	const $ = amb.$;

	e.abrir( e.detectar( pagina ) );
	await amb.ate( () => $( '.eadtools-resultados input' ).length > 0 );
	const $dlg = $( '.eadtools-encerrar' );

	assert.match( $dlg.find( '.eadtools-situacao' ).text(), /Chronus/ );
	assert.match( $dlg.find( '.eadtools-situacao' ).text(), /Página avaliada Título verde/ );
	assert.doesNotMatch( $dlg.text(), /\[object Object\]/ );
	assert.match( $dlg.find( '.eadtools-situacao' ).text(), /2 apoio\(s\), 0 apoio\(s\) para bom, 0 não apoio\(s\)/ );
	await amb.ate( () => /candidatou ao menos um verbete aprovado:/.test( $dlg.find( '.eadtools-verificacoes' ).text() ) );
	await amb.ate( () => /edição\(ões\) na página/.test( $dlg.find( '.eadtools-verificacoes' ).text() ) );
	assert.match( $dlg.find( '.eadtools-verificacoes' ).text(), /tem 1 edição\(ões\) na página, com cerca de 0% do conteúdo/ );
	assert.deepStrictEqual( puro( $dlg.find( '.eadtools-resultados input' ).map( ( i, el ) => el.value ).get() ), [ 'bom', 'reprovada', 'interrompida' ] );

	const $encerrar = $dlg.closest( '.ui-dialog' ).find( '.eadtools-btn-encerrar' );

	$dlg.find( '.eadtools-resultados input[value=bom]' ).prop( 'checked', true ).trigger( 'change' );
	await amb.esperar( 50 );
	assert.ok( $dlg.find( '.eadtools-lista-etapas li' ).length >= 8, 'etapas listadas' );
	assert.ok( $encerrar.is( '.ui-state-disabled' ) || $encerrar.prop( 'disabled' ), 'sem a confirmação, não grava' );
	assert.match( $dlg.find( 'textarea' ).first().val(), /promoção a artigo bom/ );

	$dlg.find( '.eadtools-check input' ).filter( ( i, el ) => /Li a discussão/.test( $( el ).next( 'label' ).text() ) ).prop( 'checked', true ).trigger( 'change' );
	assert.ok( !$encerrar.is( '.ui-state-disabled' ) && !$encerrar.prop( 'disabled' ) );
	$encerrar.trigger( 'click' );
	await amb.ate( () => /Encerramento concluído/.test( $( '.eadtools-fim' ).text() ) );
	assert.match( $( '.eadtools-fim' ).text(), /Encerramento concluído/ );
	assert.match( amb.texto( pagina ), /^\{\{Resultado EAD\|data=\d+ de [a-zç]+ de \d{4} às \d{2}h\d{2}min \(UTC\)\|tipo=2\}\}/ );
	assert.match( amb.texto( 'Título verde' ), /\{\{Artigo bom\}\}$/ );
} );

test( 'Faixa: só em candidatura aberta, com prazo, último comentário e contagem', async () => {
	const pagina = 'Wikipédia:Escolha do artigo em destaque/Planeta';
	const amb = criar( {
		paginas: { [ pagina ]: PAG[ pagina ] },
		config: { wgPageName: pagina.replace( / /g, '_' ), wgTitle: pagina.replace( /^Wikipédia:/, '' ) }
	} );

	amb.eadtools.started = false;
	amb.eadtools.start();
	await amb.ate( () => amb.$( '#eadtools-faixa' ).length > 0 );
	assert.match( amb.$( '#eadtools-faixa' ).text(), /Escolha do artigo em destaque · prazo mínimo terminou em 19 de outubro de 2024/ );
	assert.match( amb.$( '#eadtools-faixa' ).text(), /0 apoio\(s\), 0 apoio\(s\) para bom, 0 não apoio\(s\)/ );

	// Página que não é candidatura: nada
	assert.strictEqual( amb.eadtools.detectar( 'Wikipédia:Escolha do artigo em destaque/Lista' ), null );
	assert.strictEqual( amb.eadtools.detectar( 'Wikipédia:Escolha do artigo em destaque/Listagem 2026' ), null );
	assert.strictEqual( amb.eadtools.detectar( 'Wikipédia:Revalidação/arquivo/2025' ), null );
	assert.strictEqual( amb.eadtools.detectar( 'Wikipédia:Revalidação/Elegias de Duino' ).proc.id, 'RAD' );
} );

test( 'Prévia: simula as etapas marcadas sobre o texto atual e mostra o diff de cada página', async () => {
	const caso = fixture( 'encerramento-tales.json' );
	const amb = criar( { paginas: Object.assign( antesDe( caso ), {
		'Tales of Magic and Mystery': '{{Candidato a bom}}\nTexto.',
		'Wikipédia:Escolha do artigo em destaque/Lista': '{{#invoke:ECD|linha|Tales of Magic and Mystery}}'
	} ) } );
	const e = amb.eadtools;
	const pagina = 'Wikipédia:Escolha do artigo em destaque/Tales of Magic and Mystery';
	const dados = await e.preparar( e.detectar( pagina ), amb.texto( pagina ) );
	const passos = e.passos.planejar( dados, { resultado: 'reprovada', agora: new Date( '2026-11-28T15:04:00Z' ), conclusao: 'Sem consenso.' } );
	const ctx = { agora: new Date( '2026-11-28T15:04:00Z' ), assinatura: '~~~~', oldid: {}, paginas: {} };
	const sim = await e.simular( passos, ctx );

	assert.strictEqual( sim.length, 5 );
	assert.ok( sim.every( ( r ) => !r.erro && r.depois !== r.antes ), 'todas as páginas mudam' );
	assert.strictEqual( amb.edicoes().length, 0, 'a prévia não grava' );

	e.previa( passos, ctx );
	await amb.ate( () => amb.$( '.eadtools-previa-pagina table.diff' ).length === 5 );
	assert.strictEqual( amb.$( '.eadtools-previa-pagina' ).length, 5 );
	assert.match( amb.$( '.eadtools-previa' ).text(), /Resumo: Encerramento da candidatura: candidatura reprovada \(via \[\[Usuário:Hyperxzy\/EADtools\|EADtools\]\] #EADtools\)/ );
} );
