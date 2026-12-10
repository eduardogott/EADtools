/**
 * Ambiente de teste: jsdom + jQuery + jQuery UI + um "mw" simulado.
 * Carrega os arquivos de src/ como o carregador faria e registra toda escrita
 * (edit, postWithToken) em `calls`, sem nada sair para a rede. As páginas
 * ficam num armazenamento em memória que as edições atualizam.
 *
 *   const amb = criar( { paginas: { 'Título': 'texto' }, rights: [ 'autopatrol' ], user: 'Eu' } );
 *   amb.eadtools, amb.$, amb.calls, amb.paginas, amb.esperar()
 */
'use strict';

const fs = require( 'fs' );
const path = require( 'path' );
const { JSDOM, VirtualConsole } = require( 'jsdom' );

const SRC = path.join( __dirname, '..', 'src' );
const ARQUIVOS = [ 'EADtools-mensagens.js', 'EADtools-core.js', 'EADtools-processos.js', 'EADtools-analise.js', 'EADtools-passos.js', 'EADtools-encerrar.js',
	'EADtools-criterios.js', 'EADtools-avaliar.js', 'EADtools-abrir.js' ];

function silencioso() {
	const vc = new VirtualConsole();

	// O modo de simulação registra cada escrita no console: nos testes, só polui a saída
	[ 'log', 'info', 'warn', 'error' ].forEach( ( nivel ) => {
		vc.on( nivel, ( ...args ) => {
			if ( !/^\[EADtools\] SIMULAÇÃO/.test( String( args[ 0 ] ) ) ) {
				console[ nivel ]( ...args );
			}
		} );
	} );
	vc.on( 'jsdomError', ( e ) => {
		if ( !/navigation \(except hash changes\)/.test( e.message ) ) {
			console.error( e );
		}
	} );
	return vc;
}

function normalizar( t ) {
	const s = String( t ).replace( /_/g, ' ' ).trim();

	return s.charAt( 0 ).toUpperCase() + s.slice( 1 );
}

function criar( opts ) {
	opts = opts || {};
	const dom = new JSDOM( '<!doctype html><html><body><h1 id="firstHeading">Teste</h1><div id="bodyContent"><div id="mw-content-text"></div></div></body></html>', {
		runScripts: 'outside-only', pretendToBeVisual: true, url: 'https://pt.wikipedia.org/wiki/Teste',
		virtualConsole: silencioso()
	} );
	const w = dom.window;
	const calls = [];
	const consultas = [];
	const notificacoes = [];
	const user = opts.user || 'Eu';
	const rights = opts.rights || [ 'edit', 'createpage', 'autopatrol', 'extendedconfirmed' ];
	let revid = 900000;
	const paginas = {};

	Object.keys( opts.paginas || {} ).forEach( ( t ) => {
		const v = opts.paginas[ t ];

		paginas[ normalizar( t ) ] = typeof v === 'string' ? { text: v, revid: ++revid, pageprops: {} } : Object.assign( { revid: ++revid, pageprops: {} }, v );
	} );

	const config = Object.assign( {
		wgFormattedNamespaces: { '-1': 'Especial', 0: '', 1: 'Discussão', 2: 'Usuário(a)', 3: 'Usuário(a) Discussão',
			4: 'Wikipédia', 5: 'Wikipédia Discussão', 10: 'Predefinição', 14: 'Categoria', 100: 'Portal', 101: 'Portal Discussão' },
		wgNamespaceIds: { 'usuário(a)': 2, 'usuário': 2, 'usuária': 2, 'user': 2, 'utilizador': 2, 'usuário(a)_discussão': 3, 'usuário_discussão': 3, 'user_talk': 3 },
		wgUserName: user, wgContentLanguage: 'pt', wgDBname: 'ptwiki', wgNamespaceNumber: 4,
		wgPageName: 'Wikipédia:Teste', wgTitle: 'Teste', wgAction: 'view', wgScript: '/w/index.php',
		wgCurRevisionId: 10, wgRevisionId: 10
	}, opts.config || {} );

	w.eval( fs.readFileSync( require.resolve( 'jquery/dist/jquery.js' ), 'utf8' ) );
	w.eval( fs.readFileSync( require.resolve( 'jquery-ui/dist/jquery-ui.js' ), 'utf8' ) );
	const $ = w.jQuery;
	const D = ( v ) => $.Deferred().resolve( v ).promise();
	const R = ( code, data ) => $.Deferred().reject( code, data || { error: { code: code, info: code } } ).promise();

	function paginaApi( t ) {
		const p = paginas[ normalizar( t ) ];

		if ( !p ) {
			return { title: normalizar( t ), missing: true };
		}
		return {
			title: normalizar( t ),
			ns: 0,
			pageid: 1,
			pageprops: p.pageprops,
			redirect: p.redirect || undefined,
			revisions: [ { revid: p.revid, timestamp: '2026-11-28T00:00:00Z', slots: { main: { content: p.text } } } ]
		};
	}

	function responder( params ) {
		const r = opts.responder ? opts.responder( params ) : undefined;

		if ( r !== undefined ) {
			return r;
		}
		if ( params.list === 'search' ) {
			return { query: { search: ( opts.busca ? opts.busca( params ) : [] ).map( ( t ) => ( { title: t } ) ) } };
		}
		if ( params.list === 'users' ) {
			return { query: { users: String( params.ususers ).split( '|' ).map( ( u ) => ( { name: u, rights: ( opts.direitosDe || {} )[ u ] || [ 'extendedconfirmed' ] } ) ) } };
		}
		if ( params.list === 'categorymembers' ) {
			return { query: { categorymembers: ( opts.membros || {} )[ params.cmtitle ] || [] } };
		}
		if ( params.prop === 'revisions' && /user\|size/.test( params.rvprop ) ) {
			return { query: { pages: [ { title: params.titles, revisions: ( opts.versoes || {} )[ params.titles ] || [] } ] } };
		}
		if ( params.action === 'query' && params.titles ) {
			return { query: { pages: String( params.titles ).split( '|' ).map( paginaApi ) } };
		}
		return {};
	}

	function gravar( params ) {
		const t = normalizar( params.title );
		const p = paginas[ t ];

		if ( params.createonly && p ) {
			return R( 'articleexists' );
		}
		if ( params.nocreate && !p ) {
			return R( 'missingtitle' );
		}
		const novo = ++revid;

		paginas[ t ] = { text: params.text, revid: novo, pageprops: p ? p.pageprops : {} };
		return D( { edit: { result: 'Success', newrevid: novo, oldrevid: p ? p.revid : 0 } } );
	}

	/** Move a página (e a discussão, com movetalk), deixando um redirecionamento */
	function mover( params ) {
		const de = normalizar( params.from );
		const para = normalizar( params.to );

		if ( !paginas[ de ] ) {
			return R( 'missingtitle' );
		}
		if ( paginas[ para ] ) {
			return R( 'articleexists' );
		}
		paginas[ para ] = paginas[ de ];
		paginas[ de ] = { text: '#REDIRECIONAMENTO [[' + para + ']]', revid: ++revid, pageprops: {}, redirect: true };
		return D( { move: { from: de, to: para } } );
	}

	function Api() {}
	Api.prototype.get = function ( params ) {
		consultas.push( params );
		const r = responder( params );

		return r && typeof r.then === 'function' ? r : $.Deferred().resolve( r, {} ).promise();
	};
	Api.prototype.post = function ( params ) {
		consultas.push( params );
		if ( params.action === 'compare' ) {
			return D( { compare: { body: '<tr><td>diff</td></tr>' } } );
		}
		return D( {} );
	};
	Api.prototype.postWithToken = function ( type, params ) {
		calls.push( Object.assign( { _token: type }, params ) );
		const r = opts.onPost ? opts.onPost( params ) : undefined;

		if ( r && r.error ) {
			return R( r.error.code, r );
		}
		if ( r ) {
			return D( r );
		}
		if ( params.action === 'edit' ) {
			return gravar( params );
		}
		if ( params.action === 'move' ) {
			return mover( params );
		}
		return D( { [ params.action ]: { result: 'Success' } } );
	};
	Api.prototype.edit = function ( title, transform ) {
		const self = this;
		const p = paginas[ normalizar( title ) ];

		if ( !p ) {
			return R( 'missingtitle' );
		}
		return $.when( transform( { content: p.text, timestamp: '2026-11-28T00:00:00Z' } ) ).then( ( params ) =>
			self.postWithToken( 'csrf', Object.assign( { action: 'edit', title: title, nocreate: true }, params ) ) ).then( ( d ) => d.edit );
	};
	Api.prototype.saveOption = () => D( {} );
	Api.prototype.loadMessagesIfMissing = () => D();

	// Wikidata: emblemas por item; grava em calls com _wikidata
	const wikidata = opts.wikidata || {};

	function ForeignApi() {}
	ForeignApi.prototype.get = function ( params ) {
		if ( params.action === 'wbgetentities' ) {
			const e = wikidata[ params.ids ];

			return D( { entities: { [ params.ids ]: e ? { sitelinks: { ptwiki: { title: e.titulo, badges: e.badges.slice() } } } : { missing: '' } } } );
		}
		return D( {} );
	};
	ForeignApi.prototype.postWithToken = function ( type, params ) {
		calls.push( Object.assign( { _token: type, _wikidata: true }, params ) );
		if ( opts.wikidataFalha ) {
			return R( 'notloggedin' );
		}
		if ( wikidata[ params.id ] ) {
			wikidata[ params.id ].badges = params.badges ? params.badges.split( '|' ) : [];
		}
		return D( { success: 1 } );
	};

	const storage = {};
	const opcoes = Object.assign( {}, opts.options || {} );

	w.mw = {
		config: { get: ( k ) => ( k === undefined ? config : config[ k ] ), set: ( k, v ) => { config[ k ] = v; } },
		Api: Api,
		ForeignApi: ForeignApi,
		util: {
			getUrl: ( t, p ) => '/wiki/' + encodeURIComponent( String( t || '' ).replace( / /g, '_' ) ) + ( p ? '?' + $.param( p ) : '' ),
			getParamValue: () => null,
			addPortletLink: () => w.document.createElement( 'li' )
		},
		user: {
			getName: () => user,
			isAnon: () => false,
			getRights: () => D( rights ),
			options: { get: ( k ) => ( k in opcoes ? opcoes[ k ] : null ), set: ( k, v ) => { opcoes[ k ] = v; } }
		},
		storage: { get: ( k ) => storage[ k ] || null, set: ( k, v ) => { storage[ k ] = v; }, remove: ( k ) => { delete storage[ k ]; } },
		hook: () => ( { add: () => {}, fire: () => {} } ),
		notify: ( m ) => { notificacoes.push( typeof m === 'string' ? m : $( m ).text() ); return D(); },
		loader: { using: () => D(), load: () => {} }
	};
	w.eadtoolsConfig = Object.assign( { dryRun: false, pausa: 0 }, opts.eadtoolsConfig || {} );

	ARQUIVOS.forEach( ( f ) => w.eval( fs.readFileSync( path.join( SRC, f ), 'utf8' ) ) );

	const eadtools = w.eadtools;

	eadtools.rights = rights;
	eadtools.started = true;

	return {
		window: w,
		$: $,
		eadtools: eadtools,
		calls: calls,
		consultas: consultas,
		notificacoes: notificacoes,
		paginas: paginas,
		wikidata: wikidata,
		texto: ( t ) => ( paginas[ normalizar( t ) ] || {} ).text,
		esperar: ( ms ) => new Promise( ( ok ) => setTimeout( ok, ms || 30 ) ),
		ate: async ( cond, prazo ) => {
			const fim = Date.now() + ( prazo || 4000 );

			while ( !cond() && Date.now() < fim ) {
				await new Promise( ( ok ) => setTimeout( ok, 20 ) );
			}
		},
		edicoes: () => calls.filter( ( c ) => c.action === 'edit' )
	};
}

/** Base de teste de tests/fixtures */
function fixture( nome ) {
	return JSON.parse( fs.readFileSync( path.join( __dirname, 'fixtures', nome ), 'utf8' ) );
}

module.exports = { criar, fixture };
