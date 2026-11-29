/**
 * Segurança e robustez: o conteúdo das candidaturas é editável por qualquer pessoa,
 * então nada dele pode virar HTML no diálogo nem quebrar as predefinições gravadas.
 */
'use strict';

const test = require( 'node:test' );
const assert = require( 'node:assert' );
const { criar } = require( './ambiente' );

const ATAQUE = '<img src=x onerror="window.atacado=1">';

function candidatura( extra ) {
	return '{{EAD não concluída|20260101}}\n== [[Alvo]] ==\n{{Artigo|Alvo}}\n\n;Proponente e argumentação:\n* Indicação para: artigo destacado\n' +
		'Texto. [[Usuário:' + ATAQUE + '|x]] [[Usuário:Prop' + ATAQUE + '|Prop]] 10h00min de 1 de outubro de 2025 (UTC)\n\n' +
		";Período mínimo de avaliação (40 dias): das 10h00min '''UTC''' de 1 de outubro de 2025 até às <onlyinclude>10h00min '''UTC''' de 10 de novembro de 2025</onlyinclude>\n\n" +
		'=== Comentários e sugestões ===\n' + ( extra || '' ) + '\n\n=== Conclusão do consenso ===\n';
}

test( 'Diálogo: nomes e títulos tirados do wikitexto não viram HTML', async () => {
	const pagina = 'Wikipédia:Escolha do artigo em destaque/Alvo';
	const amb = criar( {
		paginas: {
			[ pagina ]: candidatura( '*{{Apoio}} ' + ATAQUE + ' [[Usuário:Avaliador|A]] 10h00min de 2 de outubro de 2025 (UTC)' ),
			Alvo: '{{Candidato a destaque}}\n' + ATAQUE,
			'Wikipédia:Escolha do artigo em destaque/Lista': '== <script>x</script> ==\n{{#invoke:ECD|linha|Alvo}}'
		},
		onPost: () => ( { error: { code: 'x', info: ATAQUE } } )
	} );
	const e = amb.eadtools;
	const $ = amb.$;

	e.abrir( e.detectar( pagina ) );
	await amb.ate( () => $( '.eadtools-resultados input' ).length > 0 );
	await amb.esperar( 100 );
	$( '.eadtools-resultados input[value=destacado]' ).prop( 'checked', true ).trigger( 'change' );
	await amb.esperar( 50 );
	assert.strictEqual( $( '.eadtools-dialog img, .eadtools-dialog script' ).length, 0 );
	assert.strictEqual( amb.window.atacado, undefined );

	// Falha da API com HTML na mensagem: aparece como texto no registro
	$( '.eadtools-check input' ).filter( ( i, el ) => /Li a discussão/.test( $( el ).next( 'label' ).text() ) ).prop( 'checked', true ).trigger( 'change' );
	$( '.eadtools-btn-encerrar' ).trigger( 'click' );
	await amb.ate( () => $( '.eadtools-fim' ).text().length > 0 );
	assert.strictEqual( $( '.eadtools-dialog img' ).length, 0 );
	assert.match( $( '.eadtools-log' ).text(), /<img src=x/ );
} );

test( 'Leitura: ligação de usuário com caracteres inválidos não vira participante', () => {
	const { eadtools } = criar();
	const c = eadtools.candidatura.ler( candidatura() );

	// A leitura do nome para no primeiro caractere inválido em títulos
	assert.strictEqual( c.proponente, 'Prop' );
	assert.ok( c.participantes.every( ( p ) => !/[<>]/.test( p.usuario ) ) );
} );

test( 'Títulos com caracteres especiais de expressão regular', () => {
	const { eadtools } = criar();
	const tx = eadtools.texto;
	const T = 'C++ (linguagem) $^.*?';

	assert.strictEqual( tx.removerDaLista( '{{#invoke:ECD|linha|' + T + '}}\n{{#invoke:ECD|linha|C}}', T, 'ecd' ).texto, '{{#invoke:ECD|linha|C}}' );
	assert.strictEqual( tx.removerDoRepertorio( '* [[C]]\n* [[' + T + ']]', T ).texto, '* [[C]]' );
	assert.strictEqual( tx.adicionarAleatorio( '{{#switch:{{Rand|0}}\n|0 = C\n}}', T ).chave, 1 );
	assert.strictEqual( tx.removerAleatorio( '{{#switch:{{Rand|1}}\n|0 = C\n|1 = ' + T + '\n}}', T ).texto, '{{#switch:{{Rand|0}}\n|0 = C\n}}' );
} );

test( 'Conclusão: a assinatura digitada não é repetida; "$&" e "{{" entram como estão', () => {
	const { eadtools } = criar();
	const dados = {
		proc: eadtools.processos.EAD,
		pagina: 'Wikipédia:Escolha do artigo em destaque/Alvo',
		subpagina: 'Alvo',
		cand: eadtools.candidatura.ler( candidatura() ),
		assuntos: [ { titulo: 'Alvo', nome: 'Alvo', texto: '', discussao: { titulo: 'Discussão:Alvo' } } ]
	};
	const passos = eadtools.passos.planejar( dados, { resultado: 'reprovada', agora: new Date( '2026-11-28T00:00:00Z' ), conclusao: 'Sem consenso $& {{x}} --~~~~' } );
	const r = passos[ 0 ].aplicar( candidatura(), { agora: new Date( '2026-11-28T00:00:00Z' ), assinatura: '~~~~' }, { exists: true } );

	assert.match( r.texto, /=== Conclusão do consenso ===\nSem consenso \$& \{\{x\}\} ~~~~\n\{\{Resultado EAD\/2\}\}/ );
	assert.strictEqual( ( r.texto.match( /~~~~/g ) || [] ).length, 1 );
} );

test( 'Página já encerrada: a etapa da candidatura recusa', () => {
	const { eadtools } = criar();
	const dados = {
		proc: eadtools.processos.EAD,
		pagina: 'Wikipédia:Escolha do artigo em destaque/Alvo',
		subpagina: 'Alvo',
		cand: { indicacao: null },
		assuntos: [ { titulo: 'Alvo', nome: 'Alvo', discussao: { titulo: 'Discussão:Alvo' } } ]
	};
	const p = eadtools.passos.planejar( dados, { resultado: 'reprovada', agora: new Date() } )[ 0 ];

	assert.throws( () => p.aplicar( '{{Resultado EAD|data=x}}\n', { agora: new Date(), assinatura: '~~~~' } ), /já está encerrada/ );
} );

test( 'Páginas avaliadas: portal sem "Portal:" na EPD e tópico na revalidação', () => {
	const { eadtools } = criar();
	const det = ( p ) => eadtools.detectar( p );
	const cand = ( a ) => ( { assuntos: a } );
	const puro = ( v ) => JSON.parse( JSON.stringify( v ) );

	assert.deepStrictEqual( puro( eadtools.assuntosDe( det( 'Wikipédia:Escolha do portal em destaque/Londres' ), cand( [] ) ) ), [ { titulo: 'Portal:Londres', nome: 'Londres' } ] );
	assert.deepStrictEqual( puro( eadtools.assuntosDe( det( 'Wikipédia:Revalidação/Tópicos destacados/30 Rock' ), cand( [ 'Tópicos destacados/30 Rock' ] ) ) ),
		[ { titulo: 'Wikipédia:Tópicos destacados/30 Rock', nome: '30 Rock' } ] );
	assert.deepStrictEqual( puro( eadtools.assuntosDe( det( 'Wikipédia:Revalidação/Portal:Lógica' ), cand( [] ) ) ), [ { titulo: 'Portal:Lógica', nome: 'Lógica' } ] );
	assert.deepStrictEqual( puro( eadtools.assuntosDe( det( 'Wikipédia:Escolha do tópico em destaque/Couraçados da Grécia' ), cand( [ 'Couraçados da Grécia' ] ) ) ),
		[ { titulo: 'Wikipédia:Tópicos destacados/Couraçados da Grécia', nome: 'Couraçados da Grécia' } ] );
} );

test( 'Erros de rede: mensagem legível, com o caso do limite de pedidos', () => {
	const { eadtools } = criar();

	assert.match( eadtools.errorText( 'http', { xhr: { status: 429 } } ), /excesso de pedidos \(HTTP 429\)/ );
	assert.match( eadtools.errorText( 'http', { xhr: { status: 503 } } ), /HTTP 503/ );
	assert.strictEqual( eadtools.errorText( 'editconflict', { error: { code: 'editconflict', info: 'Conflito' } } ), 'Conflito (editconflict)' );
} );

test( 'Gravação recusada por excesso de pedidos (429): uma nova tentativa, depois grava', async () => {
	let recusas = 1;
	const amb = criar( {
		paginas: { X: 'texto' },
		onPost: () => ( recusas-- > 0 ? { error: { code: 'http' } } : undefined )
	} );
	const e = amb.eadtools;
	const original = e.wait;

	e.wait = () => amb.$.Deferred().resolve().promise();
	// O mock recusa com 'http' + xhr 429, como o mw.Api
	amb.window.mw.Api.prototype.postWithToken = ( ( post ) => function ( t, p ) {
		if ( recusas-- > 0 ) {
			return amb.$.Deferred().reject( 'http', { xhr: { status: 429 } } ).promise();
		}
		return post.call( this, t, p );
	} )( amb.window.mw.Api.prototype.postWithToken );
	recusas = 1;
	const r = await e.edit( 'X', () => ( { text: 'novo', summary: 's' } ) );

	e.wait = original;
	assert.strictEqual( r.nochange, false );
	assert.strictEqual( amb.texto( 'X' ), 'novo' );
} );
