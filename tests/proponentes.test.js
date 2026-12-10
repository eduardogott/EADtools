/**
 * Lista pronta de proponentes (Usuário:Hyperxzy/Scripts/EADtools-proponentes.json):
 * leitura, prioridade sobre a busca e mensagens quando a pessoa não está nela.
 */
'use strict';

const test = require( 'node:test' );
const assert = require( 'node:assert' );
const { criar } = require( './ambiente' );

const PAGINA = 'Usuário:Hyperxzy/Scripts/EADtools-proponentes.json';
const LISTA = JSON.stringify( {
	atualizado: '2026-12-10',
	proponentes: { Chronus: [ 'Wikipédia:Escolha do artigo em destaque/Título verde' ] },
	manuais: { 'outra_pessoa': 'Wikipédia:Escolha da lista em destaque/Lista antiga' }
} );
const puro = ( v ) => JSON.parse( JSON.stringify( v ) );

test( 'Leitura: nomes normalizados, "manuais" somados, JSON inválido vira null', () => {
	const { eadtools: e } = criar();
	const l = e.lerListaProponentes( LISTA );

	assert.strictEqual( l.atualizado, '2026-12-10' );
	assert.deepStrictEqual( puro( l.proponentes[ 'Outra pessoa' ] ), [ 'Wikipédia:Escolha da lista em destaque/Lista antiga' ] );
	assert.strictEqual( e.lerListaProponentes( '{ quebrado' ), null );
	const r = e.lerListaProponentes( JSON.stringify( { proponentes: { Hyperxzy: [ 'P/1' ] }, manuais: { 'Eduardo Gottert': [ 'P/2' ] }, renomeacoes: { 'Eduardo Gottert': 'Hyperxzy' } } ) );

	assert.deepStrictEqual( puro( r.proponentes ), { Hyperxzy: [ 'P/1', 'P/2' ] }, 'manual com o nome antigo vai para o atual' );
	assert.strictEqual( e.lerListaProponentes( '{"x":1}' ), null );
} );

test( 'Quem está na lista é encontrado sem busca', async () => {
	const amb = criar( { paginas: { [ PAGINA ]: LISTA } } );
	const r = await amb.eadtools.propostasAprovadas( 'Chronus' );

	assert.deepStrictEqual( puro( r ), { pagina: 'Wikipédia:Escolha do artigo em destaque/Título verde', fonte: 'lista', atualizado: '2026-12-10' } );
	assert.ok( !amb.consultas.some( ( c ) => c.list === 'search' ), 'sem busca' );
} );

test( 'Fora da lista: cai na busca; se ela falhar, a mensagem diz a data da lista', async () => {
	const amb = criar( {
		paginas: { [ PAGINA ]: LISTA },
		responder: ( p ) => p.list === 'search' ? amb.$.Deferred().reject( 'http', {} ).promise() : undefined
	} );
	const r = await amb.eadtools.propostasAprovadas( 'Ninguém' );

	assert.strictEqual( r.nenhuma, true );
	assert.strictEqual( r.buscaFalhou, true );
	assert.strictEqual( r.lista.atualizado, '2026-12-10' );
	assert.match( amb.eadtools.msg( 'ver-aprovada-nao-lista-erro', r.lista.atualizado ), /lista de proponentes \(de 2026-12-10\), e a busca falhou/ );
} );

test( 'Sem a página da lista: só a busca, como antes', async () => {
	const amb = criar( { busca: () => [] } );

	assert.strictEqual( await amb.eadtools.propostasAprovadas( 'Ninguém' ), null );
	const falha = criar( { responder: ( p ) => p.list === 'search' ? falha.$.Deferred().reject( 'http', {} ).promise() : undefined } );

	assert.strictEqual( await falha.eadtools.propostasAprovadas( 'Ninguém' ), undefined );
} );
