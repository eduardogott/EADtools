/**
 * Avaliação das candidaturas e checklist dos critérios (0.2.0): funções puras
 * e os diálogos com a API simulada. Nada sai para a rede.
 */
'use strict';

const test = require( 'node:test' );
const assert = require( 'node:assert' );
const { criar, fixture } = require( './ambiente' );

const PAG = fixture( 'paginas.json' );
const PLANETA = 'Wikipédia:Escolha do artigo em destaque/Planeta';
const puro = ( v ) => JSON.parse( JSON.stringify( v ) );
const assinar = ( t, u ) => t.replace( /~~~~/g, '[[Usuário:' + u + '|' + u + ']] 10h00min de 28 de novembro de 2026 (UTC)' );

function ambPlaneta( extra ) {
	extra = extra || {};
	return criar( Object.assign( {}, extra, {
		paginas: Object.assign( { [ PLANETA ]: PAG[ PLANETA ] }, extra.paginas || {} ),
		config: { wgPageName: PLANETA.replace( / /g, '_' ), wgTitle: PLANETA.replace( /^Wikipédia:/, '' ) }
	} ) );
}

/** Candidatura mínima aberta, com uma avaliação de "Eu" */
const ABERTA = [
	'{{EAD não concluída|20261220}}',
	'== [[Exemplo]] ==',
	';Proponente e argumentação:',
	'* Indicação para: artigo bom',
	'Proposta. [[Usuário:Proponente|Proponente]] 10h00min de 1 de novembro de 2026 (UTC)',
	'',
	'=== Comentários ===',
	'{{Apoio|Apoio para bom}} Bom trabalho. [[Usuário:Eu|Eu]] 10h00min de 5 de novembro de 2026 (UTC)',
	'',
	'{{Não apoio}} Faltam fontes. [[Usuário:Outro|Outro]] 11h00min de 6 de novembro de 2026 (UTC)',
	'',
	'=== Conclusão do consenso ===',
	'<!-- INSIRA {{Resultado EAD/2}} EMBAIXO DESTA LINHA AO ENCERRAR A AVALIAÇÂO -->'
].join( '\n' );

/* ---------------- Avaliação: funções puras ---------------- */

test( 'Opções: apoio a destaque só quando a indicação não é para bom; "mudar" só na revalidação de destacado', () => {
	const e = criar().eadtools;
	const P = e.processos;

	assert.deepStrictEqual( puro( e.avaliacao.opcoes( P.EAD, { indicacao: 'destacado' } ) ), [ 'apoio', 'bom', 'contra', 'comentario' ] );
	assert.deepStrictEqual( puro( e.avaliacao.opcoes( P.EAD, { indicacao: null } ) ), [ 'apoio', 'bom', 'contra', 'comentario' ] );
	assert.deepStrictEqual( puro( e.avaliacao.opcoes( P.EAD, { indicacao: 'bom' } ) ), [ 'bom', 'contra', 'comentario' ] );
	assert.deepStrictEqual( puro( e.avaliacao.opcoes( P.EPD, { indicacao: null } ) ), [ 'apoio', 'contra', 'comentario' ] );
	assert.deepStrictEqual( puro( e.avaliacao.opcoes( P.RAD, {}, [ { estatuto: 'AD' } ] ) ), [ 'manter', 'mudar', 'remover', 'comentario' ] );
	assert.deepStrictEqual( puro( e.avaliacao.opcoes( P.RAD, {}, [ { estatuto: 'AB' } ] ) ), [ 'manter', 'remover', 'comentario' ] );
} );

test( 'Linha da avaliação: predefinição, comentário e uma assinatura só', () => {
	const e = criar().eadtools;
	const P = e.processos;

	assert.strictEqual( e.avaliacao.linha( 'apoio', P.EAD, 'Cumpre os critérios.' ), '{{Apoio}} Cumpre os critérios. ~~~~' );
	assert.strictEqual( e.avaliacao.linha( 'bom', P.EAD, 'Bom.  ~~~~ ' ), '{{Apoio|Apoio para bom}} Bom. ~~~~' );
	assert.strictEqual( e.avaliacao.linha( 'bom', P.ELD, '' ), '{{Apoio|Apoio para boa}} ~~~~' );
	assert.strictEqual( e.avaliacao.linha( 'contra', P.EAD, 'Ver abaixo — ~~~' ), '{{Não apoio}} Ver abaixo — ~~~~' );
	assert.strictEqual( e.avaliacao.linha( 'comentario', P.EAD, 'Uma dúvida.' ), '{{Comentário}} Uma dúvida. ~~~~' );
	assert.strictEqual( e.avaliacao.resumo( 'bom', P.ELD, false ), 'Avaliação: apoio para boa' );
	assert.strictEqual( e.avaliacao.resumo( 'contra', P.EAD, true ), 'Avaliação: não apoio (a anterior foi riscada)' );
} );

test( 'Avaliação nova entra no fim dos comentários, antes da conclusão, e passa a contar', () => {
	const e = criar().eadtools;
	const r = e.avaliacao.aplicar( PAG[ PLANETA ], { opcao: 'apoio', comentario: 'Cumpre.', proc: e.processos.EAD, usuario: 'Eu' } );
	const linhas = r.texto.split( '\n' );
	const i = linhas.indexOf( '{{Apoio}} Cumpre. ~~~~' );

	assert.ok( i > 0, 'linha inserida' );
	assert.strictEqual( r.riscou, false );
	assert.strictEqual( linhas[ i - 1 ], '' );
	assert.strictEqual( linhas[ i + 1 ], '' );
	assert.strictEqual( linhas[ i + 2 ], '=== Conclusão do consenso ===' );
	assert.match( linhas[ i - 2 ], /VictorAyabe.*14h07min de 15 de fevereiro de 2026/ );
	// O resto da página não muda
	assert.strictEqual( r.texto.replace( '\n{{Apoio}} Cumpre. ~~~~\n', '' ), PAG[ PLANETA ] );

	const c = e.candidatura.ler( assinar( r.texto, 'Eu' ), { nomes: e.wt.nomesDeUsuario( {} ) } );

	assert.strictEqual( c.contagem.apoio, 1 );
	assert.ok( c.aberta );
} );

test( 'Mudança de avaliação: a anterior é riscada ({{subst:…}} e <s>…</s>) e só a nova conta', () => {
	const e = criar().eadtools;
	const r = e.avaliacao.aplicar( ABERTA, { opcao: 'contra', comentario: 'Mudei de ideia.', proc: e.processos.EAD, usuario: 'Eu', riscar: true } );

	assert.strictEqual( r.riscou, true );
	assert.match( r.texto, /\n\{\{subst:Apoio\|Apoio para bom\}\} <s>Bom trabalho\. \[\[Usuário:Eu\|Eu\]\] 10h00min de 5 de novembro de 2026 \(UTC\)<\/s>\n/ );
	assert.match( r.texto, /Faltam fontes\. \[\[Usuário:Outro\|Outro\]\] 11h00min de 6 de novembro de 2026 \(UTC\)\n\n\{\{Não apoio\}\} Mudei de ideia\. ~~~~\n\n=== Conclusão do consenso ===/ );
	// A avaliação de outra pessoa fica como estava
	assert.match( r.texto, /\n\{\{Não apoio\}\} Faltam fontes\./ );

	const c = e.candidatura.ler( assinar( r.texto, 'Eu' ), {} );

	assert.strictEqual( c.contagem.bom, 0 );
	assert.strictEqual( c.contagem.contra, 2 );
	assert.strictEqual( c.riscados, 1 );

	// Riscar de novo não faz nada; sem avaliação anterior, nada é riscado
	const v = e.candidatura.ler( r.texto, {} ).votos[ 0 ];

	assert.strictEqual( e.texto.riscarAvaliacao( r.texto, v ), r.texto );
	assert.strictEqual( e.avaliacao.aplicar( ABERTA, { opcao: 'contra', comentario: 'x', proc: e.processos.EAD, usuario: 'Novo', riscar: true } ).riscou, false );
} );

test( 'Candidatura encerrada não aceita avaliação; sem seção de conclusão, a avaliação vai para o fim', () => {
	const e = criar().eadtools;
	const fechada = ABERTA.replace( '{{EAD não concluída|20261220}}', '{{Resultado EAD|data=1 de dezembro de 2026|tipo=2}}' );

	assert.throws( () => e.avaliacao.aplicar( fechada, { opcao: 'apoio', comentario: '', proc: e.processos.EAD, usuario: 'Eu' } ), /já foi encerrada/ );

	const semConclusao = ABERTA.split( '\n=== Conclusão' )[ 0 ];
	const r = e.avaliacao.aplicar( semConclusao + '\n\n', { opcao: 'bom', comentario: 'Ok.', proc: e.processos.EAD, usuario: 'Eu' } );

	assert.ok( r.texto.endsWith( 'de 6 de novembro de 2026 (UTC)\n\n{{Apoio|Apoio para bom}} Ok. ~~~~\n' ) );
} );

/* ---------------- Avaliação: diálogo ---------------- */

test( 'Diálogo de avaliação: opções, comentário, prévia e publicação no lugar certo', async () => {
	const amb = ambPlaneta( { user: 'Avaliador' } );
	const e = amb.eadtools;
	const $ = amb.$;

	e.abrirAvaliacao( e.detectar( PLANETA ) );
	await amb.ate( () => $( '.eadtools-avaliar .eadtools-resultados input' ).length > 0 );
	const $dlg = $( '.eadtools-avaliar' );
	const $pub = $dlg.closest( '.ui-dialog' ).find( '.eadtools-btn-publicar' );

	// Indicação não escolhida: as três opções e o comentário
	assert.deepStrictEqual( puro( $dlg.find( '.eadtools-resultados input' ).map( ( i, el ) => el.value ).get() ), [ 'apoio', 'bom', 'contra', 'comentario' ] );
	assert.match( $dlg.find( '.eadtools-resultados' ).text(), /Apoiar para destaque.*Apoiar para bom.*Não apoiar/ );
	assert.match( $dlg.find( '.eadtools-verificacoes' ).text(), /Autoconfirmado estendido/ );
	assert.ok( $pub.is( '.ui-state-disabled' ) || $pub.prop( 'disabled' ), 'sem escolha, não publica' );

	// Só comentar exige texto
	$dlg.find( 'input[value=comentario]' ).prop( 'checked', true ).trigger( 'change' );
	assert.ok( $pub.is( '.ui-state-disabled' ) || $pub.prop( 'disabled' ), 'comentário vazio' );

	$dlg.find( 'input[value=bom]' ).prop( 'checked', true ).trigger( 'change' );
	$dlg.find( 'textarea' ).val( 'Cumpre os critérios de bom; faltam fontes para destaque.' ).trigger( 'input' );
	assert.ok( !$pub.is( '.ui-state-disabled' ) && !$pub.prop( 'disabled' ) );

	$dlg.closest( '.ui-dialog' ).find( '.eadtools-btn-previa' ).trigger( 'click' );
	await amb.ate( () => $( '.eadtools-previa-pagina table.diff' ).length === 1 );
	assert.match( $( '.eadtools-previa' ).text(), /Resumo: Avaliação: apoio para bom \(via \[\[Usuário:Hyperxzy\/EADtools\|EADtools\]\] #EADtools\)/ );
	assert.strictEqual( amb.edicoes().length, 0, 'a prévia não grava' );

	$pub.trigger( 'click' );
	await amb.ate( () => amb.edicoes().length === 1 );
	const ed = amb.edicoes()[ 0 ];

	assert.strictEqual( ed.title, PLANETA );
	assert.strictEqual( ed.watchlist, 'watch' );
	assert.match( ed.summary, /^Avaliação: apoio para bom \(via / );
	assert.match( amb.texto( PLANETA ), /\(UTC\)\n\n\{\{Apoio\|Apoio para bom\}\} Cumpre os critérios de bom; faltam fontes para destaque\. ~~~~\n\n=== Conclusão do consenso ===/ );
	await amb.ate( () => amb.notificacoes.length > 0 );
	assert.match( amb.notificacoes.join( ' ' ), /Avaliação publicada/ );
} );

test( 'Diálogo de avaliação: indicação para bom esconde o apoio a destaque; sem autoconfirmado estendido, só comentário', async () => {
	const texto = PAG[ PLANETA ].replace( '* Indicação para: artigo destacado / bom', '* Indicação para: artigo bom' );
	const amb = criar( { paginas: { [ PLANETA ]: texto }, user: 'Novato', rights: [ 'edit' ] } );
	const e = amb.eadtools;
	const $ = amb.$;

	e.abrirAvaliacao( e.detectar( PLANETA ) );
	await amb.ate( () => $( '.eadtools-avaliar .eadtools-resultados input' ).length > 0 );
	const $dlg = $( '.eadtools-avaliar' );

	assert.deepStrictEqual( puro( $dlg.find( '.eadtools-resultados input' ).map( ( i, el ) => el.value ).get() ), [ 'bom', 'contra', 'comentario' ] );
	assert.deepStrictEqual( puro( $dlg.find( '.eadtools-resultados input:disabled' ).map( ( i, el ) => el.value ).get() ), [ 'bom', 'contra' ] );
	assert.match( $dlg.text(), /pode comentar/ );
	assert.match( $dlg.find( '.eadtools-verificacoes' ).text(), /✗ Autoconfirmado estendido/ );
} );

test( 'Diálogo de avaliação: quem já avaliou vê o aviso e a opção de riscar a anterior', async () => {
	const pagina = 'Wikipédia:Escolha do artigo em destaque/Exemplo';
	const amb = criar( { paginas: { [ pagina ]: ABERTA, Exemplo: 'Texto.' }, user: 'Eu' } );
	const e = amb.eadtools;
	const $ = amb.$;

	e.abrirAvaliacao( e.detectar( pagina ) );
	await amb.ate( () => $( '.eadtools-avaliar .eadtools-resultados input' ).length > 0 );
	const $dlg = $( '.eadtools-avaliar' );

	assert.match( $dlg.text(), /Você já avaliou \(apoio para bom, em 5 de novembro de 2026\)/ );
	$dlg.find( 'input[value=contra]' ).prop( 'checked', true ).trigger( 'change' );
	$dlg.find( 'textarea' ).val( 'Revi.' ).trigger( 'input' );
	$dlg.closest( '.ui-dialog' ).find( '.eadtools-btn-publicar' ).trigger( 'click' );
	await amb.ate( () => amb.edicoes().length === 1 );
	assert.match( amb.texto( pagina ), /\{\{subst:Apoio\|Apoio para bom\}\} <s>Bom trabalho\./ );
	assert.match( amb.edicoes()[ 0 ].summary, /^Avaliação: não apoio \(a anterior foi riscada\)/ );
} );

test( 'ELD: confere edições e idade da conta; a avaliação de lista usa "Apoio para boa"', async () => {
	const pagina = 'Wikipédia:Escolha da lista em destaque/Lista de exemplos';
	const texto = ABERTA.replace( 'EAD não concluída', 'ELD não concluída' ).replace( '[[Exemplo]]', '[[Lista de exemplos]]' ).replace( '* Indicação para: artigo bom', '* Indicação para: lista boa' );
	const amb = criar( {
		paginas: { [ pagina ]: texto, 'Lista de exemplos': 'Texto.' },
		user: 'Avaliador',
		responder: ( p ) => p.list === 'users' && /editcount/.test( p.usprop ) && !/rights/.test( p.usprop ) ?
			{ query: { users: [ { name: 'Avaliador', editcount: 1200, registration: '2020-01-01T00:00:00Z' } ] } } : undefined
	} );
	const e = amb.eadtools;
	const $ = amb.$;

	e.abrirAvaliacao( e.detectar( pagina ) );
	await amb.ate( () => /1200 edições/.test( $( '.eadtools-avaliar .eadtools-verificacoes' ).text() ) );
	const $dlg = $( '.eadtools-avaliar' );

	assert.match( $dlg.find( '.eadtools-verificacoes' ).text(), /✓ Mais de 300 edições no domínio principal e primeira edição há mais de 90 dias/ );
	assert.doesNotMatch( $dlg.find( '.eadtools-verificacoes' ).text(), /Autoconfirmado estendido/ );
	assert.match( $dlg.find( '.eadtools-resultados' ).text(), /Apoiar para boa/ );
	$dlg.find( 'input[value=bom]' ).prop( 'checked', true ).trigger( 'change' );
	$dlg.closest( '.ui-dialog' ).find( '.eadtools-btn-publicar' ).trigger( 'click' );
	await amb.ate( () => amb.edicoes().length === 1 );
	assert.match( amb.texto( pagina ), /\n\{\{Apoio\|Apoio para boa\}\} ~~~~\n\n=== Conclusão do consenso ===/ );
	assert.match( amb.edicoes()[ 0 ].summary, /^Avaliação: apoio para boa/ );
} );

test( 'Simulação: a avaliação não é gravada', async () => {
	const amb = criar( { paginas: { [ PLANETA ]: PAG[ PLANETA ] }, eadtoolsConfig: { dryRun: true } } );
	const e = amb.eadtools;
	const $ = amb.$;

	e.abrirAvaliacao( e.detectar( PLANETA ) );
	await amb.ate( () => $( '.eadtools-avaliar .eadtools-resultados input' ).length > 0 );
	$( '.eadtools-avaliar input[value=apoio]' ).prop( 'checked', true ).trigger( 'change' );
	$( '.eadtools-avaliar' ).closest( '.ui-dialog' ).find( '.eadtools-btn-publicar' ).trigger( 'click' );
	await amb.ate( () => e.simulated.length === 1 );
	assert.strictEqual( amb.texto( PLANETA ), PAG[ PLANETA ] );
	assert.match( e.simulated[ 0 ].text, /\n\{\{Apoio\}\} ~~~~\n\n=== Conclusão do consenso ===/ );
} );

/* ---------------- Checklist: funções puras ---------------- */

function todas( lista, valor, opts ) {
	const out = {};

	lista.criterios.forEach( ( c ) => {
		if ( c.recandidatura && !( opts && opts.recandidatura ) ) {
			return;
		}
		c.itens.forEach( ( i ) => {
			out[ i.id ] = valor;
		} );
	} );
	return out;
}

test( 'Checklist: resultado com itens faltando, não cumpridos, "não se aplica" e recomendações', () => {
	const e = criar().eadtools;
	const { OQAD, OQAB } = e.criterios;
	const CK = e.checklist;
	const sim = todas( OQAD, 'sim' );

	assert.strictEqual( CK.itens( OQAD ).length, 27 );
	assert.strictEqual( CK.itens( OQAD, { recandidatura: true } ).length, 30 );
	assert.strictEqual( CK.itens( OQAB ).length, 11 );

	let r = CK.resultado( OQAD, sim );

	assert.ok( r.completa && r.aprovado );
	r = CK.resultado( OQAD, Object.assign( {}, sim, { '4.1': 'nao', '7.4': 'nao', '8.5': 'nao' } ) );
	assert.ok( r.completa && !r.aprovado );
	assert.deepStrictEqual( puro( r.naoCumpridos.map( ( i ) => i.id ) ), [ '4.1', '7.4' ] );
	assert.deepStrictEqual( puro( r.recomendacoes.map( ( i ) => i.id ) ), [ '8.5' ] );

	// "Não se aplica" só vale para os itens condicionais
	r = CK.resultado( OQAD, Object.assign( {}, sim, { '1.1.2': 'na', '3': 'na', '1.1': 'na' } ) );
	assert.deepStrictEqual( puro( r.faltam.map( ( i ) => i.id ) ), [ '1.1' ] );
	assert.ok( !r.completa );

	// Recomendação sem resposta não impede a conclusão
	const semRec = Object.assign( {}, sim );

	delete semRec[ '8.5' ];
	assert.ok( CK.resultado( OQAD, semRec ).aprovado );
	assert.ok( !CK.resultado( OQAD, {} ).completa );
} );

test( 'Checklist: OQAD → OQAB preenche os itens garantidos (AD 1 → AB 1, AD 4 → AB 2, AD 7 → AB 3…)', () => {
	const e = criar().eadtools;
	const CK = e.checklist;
	const ad = todas( e.criterios.OQAD, 'sim' );

	// Tudo cumprido em AD: todo AB vem preenchido
	let c = CK.converter( ad );

	assert.deepStrictEqual( Object.keys( c.respostas ).sort(), [ '1', '2', '3', '4', '5', '6.1', '6.2', '6.3', '6.4', '7', '8' ] );
	assert.deepStrictEqual( puro( c.origem[ '1' ] ), [ '1.1', '1.1.2', '1.2', '1.3' ] );

	// AD 4.1 não cumprido: AB 2 e AB 8 ficam para avaliar, com o motivo
	c = CK.converter( Object.assign( {}, ad, { '4.1': 'nao' } ) );
	assert.strictEqual( c.respostas[ '2' ], undefined );
	assert.strictEqual( c.respostas[ '8' ], undefined );
	assert.deepStrictEqual( puro( c.pendentes[ '2' ] ), [ '4.1' ] );
	assert.strictEqual( c.respostas[ '3' ], 'sim' );

	// Parcial: só o critério 7 de AD respondido → só AB 3
	const so7 = {};

	[ '7.1', '7.2', '7.3', '7.4', '7.5', '7.6', '7.7' ].forEach( ( id ) => {
		so7[ id ] = 'sim';
	} );
	assert.deepStrictEqual( Object.keys( CK.converter( so7 ).respostas ), [ '3' ] );

	// Item condicional como "não se aplica" vale; só "não se aplica" não garante nada
	c = CK.converter( { 1.1: 'sim', '1.1.2': 'na', 1.2: 'na', 1.3: 'sim', 3: 'na', 3.4: 'na' } );
	assert.strictEqual( c.respostas[ '1' ], 'sim' );
	assert.strictEqual( c.respostas[ '7' ], undefined );

	// Respostas já dadas em AB têm prioridade
	c = CK.converter( ad, { 1: 'nao' } );
	assert.strictEqual( c.respostas[ '1' ], 'nao' );
	assert.strictEqual( c.origem[ '1' ], undefined );
} );

test( 'Checklist: comentário para a avaliação e indícios tirados do wikitexto', () => {
	const e = criar().eadtools;
	const CK = e.checklist;
	const { OQAD, OQAB } = e.criterios;
	const res = CK.resultado( OQAD, Object.assign( todas( OQAD, 'sim' ), { '4.1': 'nao', '8.5': 'nao' } ) );

	assert.strictEqual( CK.comentario( OQAD, res, { 4: 'Falta a seção de recepção.', 2: '  ' } ),
		"Checklist de [[Wikipédia:O que é um artigo em destaque?|OQAD]]: não cumpre 4.1 (completo). '''OQAD 4 (Completo)''': Falta a seção de recepção. Recomendação: 8.5." );
	assert.strictEqual( CK.comentario( OQAB, CK.resultado( OQAB, todas( OQAB, 'sim' ) ), {} ),
		'Checklist de [[Wikipédia:O que é um artigo bom?|OQAB]]: todos os critérios cumpridos.' );

	const artigo = '{{Info/Planeta|imagem=Terra.jpg}}\nIntro.<ref>A</ref><ref>A</ref>\n== História ==\nx\n== Curiosidades ==\ny\n' + 'z'.repeat( 200000 );
	const i = CK.indicios( OQAD, artigo, { vermelhasIntro: [ 'Fulano' ], reversoes: 4 } );

	assert.strictEqual( i[ '4.1t' ][ 0 ].estado, 'aviso' );
	assert.strictEqual( i[ '8.4' ][ 0 ].estado, 'aviso' );
	assert.strictEqual( i[ '8.3' ][ 0 ].estado, 'ok' );
	assert.strictEqual( i[ '7.5' ][ 0 ].estado, 'aviso' );
	assert.match( i[ '6.3' ][ 0 ].texto, /Fulano/ );
	assert.strictEqual( i[ '2.1' ][ 0 ].estado, 'aviso' );
	assert.strictEqual( i[ '3' ][ 0 ].estado, 'ok' );

	// Em OQAB, os mesmos indícios vão para os itens correspondentes
	const b = CK.indicios( OQAB, artigo, { reversoes: 0 } );

	assert.strictEqual( b[ '8' ][ 0 ].estado, 'aviso' );
	assert.strictEqual( b[ '5' ][ 0 ].estado, 'ok' );
	assert.strictEqual( b[ '7' ][ 0 ].estado, 'ok' );
	assert.strictEqual( b[ '4.1t' ], undefined );
} );

/* ---------------- Checklist: diálogo ---------------- */

function responder( $, $dlg, valor, ids ) {
	$dlg.find( '.eadtools-item-checklist' ).each( ( k, el ) => {
		const id = $( el ).find( '.eadtools-item-texto b' ).text().trim();

		if ( !ids || ids.indexOf( id ) !== -1 ) {
			$( el ).find( 'input[value=' + ( typeof valor === 'function' ? valor( id ) : valor ) + ']' ).prop( 'checked', true ).trigger( 'change' );
		}
	} );
}

function botao( $, $dlg, texto ) {
	return $dlg.closest( '.ui-dialog' ).find( '.ui-dialog-buttonpane button' ).filter( ( i, el ) => $( el ).text() === texto );
}

test( 'Checklist: OQAD com item não cumprido → OQAB já convertida → "Usar na avaliação"', async () => {
	const amb = ambPlaneta( {
		paginas: { Planeta: '{{Info/Planeta|imagem=Terra.jpg}}\nUm planeta.<ref>A</ref>\n== Definição ==\nx\n== Formação ==\ny\n== Ver também ==\nz' },
		responder: ( p ) => p.action === 'parse' ? { parse: { links: [ { ns: 0, title: 'Fulano', exists: false }, { ns: 0, title: 'Sol', exists: true } ] } } : undefined
	} );
	const e = amb.eadtools;
	const $ = amb.$;
	const det = e.detectar( PLANETA );

	e.abrirChecklist( det );
	await amb.ate( () => $( '.eadtools-checklist .eadtools-item-checklist' ).length > 0 );
	let $dlg = $( '.eadtools-checklist' );

	assert.match( $dlg.closest( '.ui-dialog' ).find( '.ui-dialog-title' ).text(), /Checklist OQAD — Planeta/ );
	assert.strictEqual( $dlg.find( '.eadtools-item-checklist' ).length, 27 );
	assert.match( $dlg.text(), /Ligações vermelhas na introdução: Fulano\./ );
	assert.match( $dlg.find( '.eadtools-contador' ).text(), /0 de 27/ );

	// Ver resultado com itens faltando
	responder( $, $dlg, 'sim', [ '1.1', '1.3' ] );
	botao( $, $dlg, 'Ver resultado' ).trigger( 'click' );
	assert.match( $dlg.find( '.eadtools-resultado-checklist' ).text(), /Faltam responder: 1\.1\.2, 1\.2, 2\.1/ );

	// Tudo cumprido, menos 4.1 (completo)
	responder( $, $dlg, ( id ) => id === '4.1' ? 'nao' : 'sim' );
	assert.match( $dlg.find( '.eadtools-contador' ).text(), /27 de 27/ );
	botao( $, $dlg, 'Ver resultado' ).trigger( 'click' );
	const $res = $dlg.find( '.eadtools-resultado-checklist' );

	assert.match( $res.text(), /Itens não cumpridos dos critérios de artigo destacado:/ );
	assert.match( $res.text(), /4\.1 \(Completo\): Aborda tudo/ );
	assert.strictEqual( $res.find( 'button' ).filter( ( i, el ) => $( el ).text() === 'Fazer a checklist de artigo bom' ).length, 1 );

	// As respostas ficam salvas no navegador
	assert.strictEqual( JSON.parse( amb.window.mw.storage.get( 'eadtools-checklist-' + PLANETA ) ).OQAD.respostas[ '4.1' ], 'nao' );

	$res.find( 'button' ).filter( ( i, el ) => $( el ).text() === 'Fazer a checklist de artigo bom' ).trigger( 'click' );
	await amb.ate( () => $( '.eadtools-checklist' ).length === 1 && /OQAB/.test( $( '.ui-dialog-title' ).text() ) );
	$dlg = $( '.eadtools-checklist' );
	assert.match( $dlg.text(), /9 item\(ns\) já preenchido\(s\)/ );
	assert.match( $dlg.find( '.eadtools-contador' ).text(), /9 de 11/ );
	const marcado = ( id ) => $dlg.find( '.eadtools-item-checklist' ).filter( ( k, el ) => $( el ).find( 'b' ).text().trim() === id ).find( 'input:checked' ).val();

	assert.strictEqual( marcado( '1' ), 'sim' );
	assert.strictEqual( marcado( '3' ), 'sim' );
	assert.strictEqual( marcado( '2' ), undefined );
	assert.strictEqual( marcado( '8' ), undefined );
	assert.match( $dlg.text(), /Em OQAD, não cumpre 4\.1: avalie este item\./ );

	responder( $, $dlg, 'sim', [ '2', '8' ] );
	botao( $, $dlg, 'Ver resultado' ).trigger( 'click' );
	assert.match( $dlg.find( '.eadtools-resultado-checklist' ).text(), /Todos os critérios de artigo bom foram cumpridos/ );

	$dlg.find( '.eadtools-resultado-checklist button' ).filter( ( i, el ) => $( el ).text() === 'Usar na avaliação' ).trigger( 'click' );
	await amb.ate( () => $( '.eadtools-avaliar .eadtools-resultados input' ).length > 0 );
	const $av = $( '.eadtools-avaliar' );

	assert.strictEqual( $av.find( '.eadtools-resultados input:checked' ).val(), 'bom' );
	assert.strictEqual( $av.find( 'textarea' ).val(), 'Checklist de [[Wikipédia:O que é um artigo em destaque?|OQAD]]: não cumpre 4.1 (completo). ' +
		'Checklist de [[Wikipédia:O que é um artigo bom?|OQAB]]: todos os critérios cumpridos.' );
} );

test( 'Checklist: indicação para bom abre direto a OQAB; o progresso volta ao reabrir', async () => {
	const texto = PAG[ PLANETA ].replace( '* Indicação para: artigo destacado / bom', '* Indicação para: artigo bom' );
	const amb = criar( { paginas: { [ PLANETA ]: texto, Planeta: 'Texto.' } } );
	const e = amb.eadtools;
	const $ = amb.$;

	e.abrirChecklist( e.detectar( PLANETA ) );
	await amb.ate( () => $( '.eadtools-checklist .eadtools-item-checklist' ).length > 0 );
	assert.strictEqual( $( '.eadtools-checklist .eadtools-item-checklist' ).length, 11 );
	responder( $, $( '.eadtools-checklist' ), 'sim', [ '1', '2' ] );
	botao( $, $( '.eadtools-checklist' ), 'Fechar' ).trigger( 'click' );
	assert.strictEqual( $( '.eadtools-checklist' ).length, 0 );

	e.abrirChecklist( e.detectar( PLANETA ) );
	await amb.ate( () => $( '.eadtools-checklist .eadtools-item-checklist' ).length > 0 );
	assert.match( $( '.eadtools-checklist .eadtools-contador' ).text(), /2 de 11/ );
} );

test( 'Faixa: "Avaliar…" em toda candidatura aberta; "Checklist…" só nas de artigos', async () => {
	const amb = ambPlaneta();

	amb.eadtools.started = false;
	amb.eadtools.start();
	await amb.ate( () => amb.$( '#eadtools-faixa' ).length > 0 );
	assert.deepStrictEqual( puro( amb.$( '#eadtools-faixa button' ).map( ( i, el ) => amb.$( el ).text() ).get() ), [ 'Avaliar…', 'Checklist…', 'Encerrar…' ] );

	const rad = 'Wikipédia:Revalidação/Elegias de Duino';
	const amb2 = criar( {
		paginas: { [ rad ]: PAG[ rad ].replace( /\{\{Resultado[^\n]*\n?/, '' ) },
		config: { wgPageName: rad.replace( / /g, '_' ), wgTitle: rad.replace( /^Wikipédia:/, '' ) }
	} );

	amb2.eadtools.faixa( amb2.eadtools.detectar( rad ), { contagem: { manter: 0, remover: 0, mudar: 0 } } );
	assert.deepStrictEqual( puro( amb2.$( '#eadtools-faixa button' ).map( ( i, el ) => amb2.$( el ).text() ).get() ), [ 'Avaliar…', 'Encerrar…' ] );
} );
