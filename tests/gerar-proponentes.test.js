/**
 * Gerador da lista de proponentes (ferramentas/gerar-proponentes.js): renomeações
 * (funções puras) e uma execução inteira contra uma pt.wiki e um Meta simulados.
 */
'use strict';

const test = require( 'node:test' );
const assert = require( 'node:assert' );
const http = require( 'http' );
const fs = require( 'fs' );
const os = require( 'os' );
const path = require( 'path' );
const { execFile } = require( 'child_process' );
const g = require( '../ferramentas/gerar-proponentes.js' );

const PREFIXO = 'Wikipédia:Escolha do artigo em destaque/';

test( 'Renomeações: formatos do registro, cadeia e laços', () => {
	assert.deepStrictEqual( g.lerRenomeacao( { title: 'Usuário:Velho', params: { olduser: 'Velho', newuser: 'Novo' } } ), [ 'Velho', 'Novo' ] );
	assert.deepStrictEqual( g.lerRenomeacao( { title: 'Especial:CentralAuth/Velho nome', params: { newuser: 'novo_nome' } } ), [ 'Velho nome', 'Novo nome' ] );
	assert.deepStrictEqual( g.lerRenomeacao( { title: 'Usuário:A', params: { '4::olduser': 'A', '5::newuser': 'B' } } ), [ 'A', 'B' ] );
	assert.strictEqual( g.lerRenomeacao( { title: 'Usuário:A', params: {} } ), null );
	assert.strictEqual( g.nomeAtual( 'a', { A: 'B', B: 'C' } ), 'C' );
	assert.strictEqual( g.nomeAtual( 'A', { A: 'B', B: 'A' } ), 'A', 'laço não trava' );
	assert.strictEqual( g.nomeAtual( 'Z', { A: 'B' } ), 'Z' );
} );

test( 'Juntar pelo nome atual: as candidaturas do nome antigo vão para o novo', () => {
	const r = g.juntarPorNomeAtual( { 'Eduardo Gottert': [ 'P/2', 'P/1' ], Hyperxzy: [ 'P/3', 'P/1' ], Outro: [ 'P/4' ] }, { 'Eduardo Gottert': 'Hyperxzy' } );

	assert.deepStrictEqual( r.proponentes, { Hyperxzy: [ 'P/1', 'P/2', 'P/3' ], Outro: [ 'P/4' ] } );
	assert.deepStrictEqual( r.usadas, { 'Eduardo Gottert': 'Hyperxzy' } );
} );

/** Candidatura aprovada assinada por um usuário */
function pagina( usuario ) {
	return '{{Resultado EAD|data=1 de janeiro de 2020|tipo=1}}\n== [[X]] ==\n;Proponente e argumentação:\n* Indicação para: artigo destacado\n' +
		'Motivos. [[Usuário:' + usuario + '|' + usuario + ']] ([[Usuário Discussão:' + usuario + '|d]]) 10h00min de 1 de janeiro de 2020 (UTC)\n';
}

test( 'Execução inteira: renomeação local, global (Meta) e de dados/renomeacoes.json', async () => {
	const paginas = {
		[ PREFIXO + 'A' ]: pagina( 'Chronus' ),
		[ PREFIXO + 'B' ]: pagina( 'Velho' ),
		[ PREFIXO + 'C' ]: pagina( 'Eduardo Gottert' ),
		[ PREFIXO + 'D' ]: pagina( 'Hyperxzy' ),
		[ PREFIXO + 'E' ]: pagina( 'Sumido' ),
		[ PREFIXO + 'F' ]: 'sem assinatura'
	};
	const existem = [ 'Cronos', 'Novo', 'Hyperxzy' ];
	const metaPedidos = [];
	const srv = http.createServer( ( req, res ) => {
		const q = new URL( req.url, 'http://x' ).searchParams;
		const meta = req.url.startsWith( '/meta' );
		let body = {};

		if ( meta ) {
			metaPedidos.push( q.get( 'letitle' ) );
			body = { query: { logevents: q.get( 'letitle' ) === 'Special:CentralAuth/Velho' ?
				[ { title: 'Special:CentralAuth/Velho', params: { olduser: 'Velho', newuser: 'Novo' } } ] : [] } };
		} else if ( q.get( 'list' ) === 'categorymembers' ) {
			body = { query: { categorymembers: /artigos a destaque aprovadas$/.test( q.get( 'cmtitle' ) ) ? Object.keys( paginas ).map( ( t ) => ( { title: t } ) ) : [] } };
		} else if ( q.get( 'list' ) === 'logevents' ) {
			body = { query: { logevents: [ { title: 'Usuário:Chronus', params: { olduser: 'Chronus', newuser: 'Cronos' } } ] } };
		} else if ( q.get( 'list' ) === 'users' ) {
			body = { query: { users: q.get( 'ususers' ).split( '|' ).map( ( u ) => existem.includes( u ) ? { name: u, userid: 1 } : { name: u, missing: '' } ) } };
		} else {
			body = { query: { pages: q.get( 'titles' ).split( '|' ).map( ( t ) => ( { title: t, revisions: [ { slots: { main: { content: paginas[ t ] } } } ] } ) ) } };
		}
		res.writeHead( 200, { 'content-type': 'application/json' } );
		res.end( JSON.stringify( body ) );
	} );

	await new Promise( ( ok ) => srv.listen( 0, ok ) );
	const porta = srv.address().port;
	const saida = path.join( fs.mkdtempSync( path.join( os.tmpdir(), 'prop-' ) ), 'proponentes.json' );

	try {
		await new Promise( ( ok, falha ) => execFile( process.execPath, [ path.join( __dirname, '..', 'ferramentas', 'gerar-proponentes.js' ), saida ], {
			env: Object.assign( {}, process.env, { WIKI_API: 'http://127.0.0.1:' + porta + '/w/api.php', META_API: 'http://127.0.0.1:' + porta + '/meta/api.php' } )
		}, ( e, so, se ) => ( e ? falha( new Error( se || e.message ) ) : ok() ) ) );
	} finally {
		srv.close();
	}
	const d = JSON.parse( fs.readFileSync( saida, 'utf8' ) );

	assert.deepStrictEqual( d.proponentes, {
		Cronos: [ PREFIXO + 'A' ],
		Hyperxzy: [ PREFIXO + 'C', PREFIXO + 'D' ],
		Novo: [ PREFIXO + 'B' ],
		Sumido: [ PREFIXO + 'E' ]
	} );
	assert.deepStrictEqual( d.renomeacoes, { Chronus: 'Cronos', Velho: 'Novo', 'Eduardo Gottert': 'Hyperxzy' } );
	assert.deepStrictEqual( d.semConta, [ 'Sumido' ] );
	assert.deepStrictEqual( d.semProponente, [ PREFIXO + 'F' ] );
	assert.deepStrictEqual( metaPedidos.sort(), [ 'Special:CentralAuth/Sumido', 'Special:CentralAuth/Velho' ], 'Meta só para quem não tem conta' );
} );
