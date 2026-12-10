/**
 * Gera dados/proponentes.json: quem propôs cada candidatura aprovada, para a
 * conferência "candidatou ao menos um verbete aprovado" de quem encerra.
 *
 * Lê as páginas das categorias de candidaturas aprovadas
 * (eadtools.paginas.categoriasAprovadas) e tira o proponente de cada uma com a
 * mesma leitura que o EADtools usa (eadtools.candidatura.ler).
 *
 * Uso (na raiz do repositório):  npm run proponentes
 *   ou: node ferramentas/gerar-proponentes.js [arquivo]   (padrão: dados/proponentes.json)
 * Variáveis de ambiente:
 *   WIKI_API    API da wiki (padrão: https://pt.wikipedia.org/w/api.php)
 *
 * Depois: confira o diff, faça o commit de dados/proponentes.json e publique
 * (npm run construir && npm run publicar, ou pelo Actions). A página na wiki é
 * Usuário:Hyperxzy/Scripts/EADtools-proponentes.json.
 *
 * O campo "manuais" do arquivo é mantido como está: use-o para acrescentar à mão
 * quem a leitura automática não encontrou (por exemplo, candidaturas antigas em
 * outro formato), no mesmo formato de "proponentes": { "Usuário": [ "página" ] }.
 * As páginas sem proponente identificado ficam em "semProponente", para conferir.
 */
'use strict';

const fs = require( 'fs' );
const path = require( 'path' );

const root = path.resolve( __dirname, '..' );
const src = path.join( root, 'src' );
const out = path.resolve( root, process.argv[ 2 ] || 'dados/proponentes.json' );
const API = process.env.WIKI_API || 'https://pt.wikipedia.org/w/api.php';
const UA = 'EADtoolsProponentes/1.0 (https://github.com/eduardogott/EADtools; User:Hyperxzy)';

// O catálogo e a análise rodam sem navegador: só precisam do objeto eadtools
global.window = { eadtools: {} };
[ 'EADtools-processos.js', 'EADtools-analise.js' ].forEach( ( f ) => {
	// eslint-disable-next-line no-eval
	( 0, eval )( fs.readFileSync( path.join( src, f ), 'utf8' ) );
} );
const eadtools = global.window.eadtools;
const espera = ( ms ) => new Promise( ( ok ) => setTimeout( ok, ms ) );

/** GET na API, com nova tentativa (até 5) quando a wiki pede para esperar */
async function get( params ) {
	const url = API + '?' + new URLSearchParams( Object.assign( { format: 'json', formatversion: '2', maxlag: '5' }, params ) );

	for ( let tentativa = 1; ; tentativa++ ) {
		const r = await fetch( url, { headers: { 'User-Agent': UA, 'Api-User-Agent': UA } } );
		const texto = await r.text();
		let dados = null;

		try {
			dados = JSON.parse( texto );
		} catch ( e ) {}
		const lag = dados && dados.error && dados.error.code === 'maxlag';

		if ( r.ok && dados && !dados.error ) {
			return dados;
		}
		if ( ( r.status === 429 || r.status >= 500 || lag ) && tentativa < 5 ) {
			const s = Number( r.headers.get( 'retry-after' ) ) || 10 * tentativa;

			console.warn( 'A wiki pediu para esperar (' + ( lag ? 'maxlag' : 'HTTP ' + r.status ) + '); nova tentativa em ' + s + ' s' );
			await espera( s * 1000 );
			continue;
		}
		throw new Error( 'API: ' + ( dados && dados.error ? dados.error.info : 'HTTP ' + r.status + ' ' + texto.slice( 0, 200 ) ) );
	}
}

async function membros( categoria ) {
	const titulos = [];
	let cont = {};

	do {
		const r = await get( Object.assign( { action: 'query', list: 'categorymembers', cmtitle: 'Categoria:' + categoria, cmnamespace: '4', cmlimit: '500' }, cont ) );

		r.query.categorymembers.forEach( ( m ) => titulos.push( m.title ) );
		cont = r.continue || null;
	} while ( cont );
	return titulos;
}

async function textos( titulos ) {
	const res = {};

	for ( let i = 0; i < titulos.length; i += 50 ) {
		const lote = titulos.slice( i, i + 50 );
		const r = await get( { action: 'query', prop: 'revisions', rvprop: 'content', rvslots: 'main', titles: lote.join( '|' ) } );

		r.query.pages.forEach( ( p ) => {
			const rev = p.revisions && p.revisions[ 0 ];

			res[ p.title ] = rev ? rev.slots.main.content : '';
		} );
		process.stdout.write( '\r' + Math.min( i + 50, titulos.length ) + '/' + titulos.length + ' páginas lidas' );
		await espera( 300 );
	}
	process.stdout.write( '\n' );
	return res;
}

( async () => {
	const anterior = fs.existsSync( out ) ? JSON.parse( fs.readFileSync( out, 'utf8' ) ) : {};
	const categorias = eadtools.paginas.categoriasAprovadas;
	const titulos = [];

	for ( const c of categorias ) {
		const m = await membros( c );

		console.log( c + ': ' + m.length );
		m.forEach( ( t ) => titulos.includes( t ) || titulos.push( t ) );
	}
	const conteudo = await textos( titulos );
	const proponentes = {};
	const semProponente = [];

	titulos.sort().forEach( ( t ) => {
		const cand = eadtools.candidatura.ler( conteudo[ t ] || '' );

		if ( cand.proponente ) {
			const u = eadtools.wt.titulo( cand.proponente );

			( proponentes[ u ] = proponentes[ u ] || [] ).push( t );
		} else {
			semProponente.push( t );
		}
	} );
	const ordenado = {};

	Object.keys( proponentes ).sort( ( a, b ) => a.localeCompare( b, 'pt' ) ).forEach( ( u ) => {
		ordenado[ u ] = proponentes[ u ];
	} );
	const dados = {
		descricao: 'Proponentes de candidaturas aprovadas, para o EADtools. Gerado por ferramentas/gerar-proponentes.js; "manuais" é mantido à mão.',
		atualizado: new Date().toISOString().slice( 0, 10 ),
		categorias: categorias,
		proponentes: ordenado,
		manuais: anterior.manuais || {},
		semProponente: semProponente
	};

	fs.mkdirSync( path.dirname( out ), { recursive: true } );
	fs.writeFileSync( out, JSON.stringify( dados, null, '\t' ) + '\n' );
	console.log( Object.keys( ordenado ).length + ' proponentes, ' + titulos.length + ' candidaturas, ' + semProponente.length +
		' sem proponente identificado → ' + path.relative( root, out ) );
} )().catch( ( e ) => {
	console.error( e.message );
	process.exit( 1 );
} );
