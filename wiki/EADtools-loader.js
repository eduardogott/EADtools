// @target Usuário:Hyperxzy/Scripts/EADtools-loader.js
// EADtools — carregador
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
( function () {
'use strict';

var BASE = 'Usuário:Hyperxzy/Scripts/',
	FILES = [
		'EADtools-mensagens.js',
		'EADtools-core.js',
		'EADtools-processos.js',
		'EADtools-analise.js',
		'EADtools-passos.js',
		'EADtools-encerrar.js',
		'EADtools-criterios.js',
		'EADtools-avaliar.js',
		'EADtools-abrir.js'
	],
	FILES_ARTIGO = [
		'EADtools-mensagens.js',
		'EADtools-core.js',
		'EADtools-processos.js',
		'EADtools-analise.js',
		'EADtools-passos.js',
		'EADtools-encerrar.js',
		'EADtools-abrir.js'
	],
	GRUPOS_ARTIGO = [ 'autoreviewer', 'eliminator', 'sysop', 'bureaucrat' ],
	STYLES = [ 'EADtools.css' ],
	DEPS = [
		'jquery.ui',
		'mediawiki.api',
		'mediawiki.ForeignApi',
		'mediawiki.util',
		'mediawiki.user',
		'mediawiki.storage',
		'mediawiki.notification'
	],
	PREFIXOS = /^(?:Escolha_d[oa]_(?:artigo|lista|portal|tópico)_em_destaque|Revalidação)\//;

if ( window.eadtools || window.eadtoolsLoaderStarted ) {
	return;
}
var ns = mw.config.get( 'wgNamespaceNumber' ),
	processo = ns === 4 && PREFIXOS.test( mw.config.get( 'wgTitle' ).replace( / /g, '_' ) ),
	artigo = ns === 0 && mw.config.get( 'wgAction' ) === 'view' && !!mw.config.get( 'wgArticleId' ) &&
		!mw.config.get( 'wgIsRedirect' ) && ( ( window.eadtoolsConfig && window.eadtoolsConfig.dryRun ) ||
		( mw.config.get( 'wgUserGroups' ) || [] ).some( function ( g ) {
			return GRUPOS_ARTIGO.indexOf( g ) !== -1;
		} ) );

if ( !processo && !artigo ) {
	return;
}
if ( !processo ) {
	FILES = FILES_ARTIGO;
}
window.eadtoolsLoaderStarted = true;

function log( level ) {
	console[ level ].apply( console, [ '[EADtools]' ].concat( [].slice.call( arguments, 1 ) ) );
}

function url( file, type ) {
	return mw.config.get( 'wgScript' ) + '?' + $.param( {
		title: BASE + file,
		action: 'raw',
		ctype: type
	} );
}

function request( file ) {
	return $.ajax( { url: url( file, 'text/javascript' ), dataType: 'text', cache: true } ).then(
		function ( code ) {
			return { file: file, code: code };
		},
		function ( xhr ) {
			return $.Deferred().resolve( { file: file, error: xhr.status || 'erro de rede' } ).promise();
		}
	);
}

function run( item ) {
	if ( item.error ) {
		log( 'error', 'não foi possível baixar ' + item.file + ' (' + item.error + ')' );
		return false;
	}
	try {
		$.globalEval( item.code + '\n//# sourceURL=' + item.file );
		return true;
	} catch ( e ) {
		log( 'error', 'erro ao executar ' + item.file, e );
		return false;
	}
}

STYLES.forEach( function ( file ) {
	mw.loader.load( url( file, 'text/css' ), 'text/css' );
} );

$.when.apply( $, [ mw.loader.using( DEPS ) ].concat( FILES.map( request ) ) ).then( function () {
	var items = [].slice.call( arguments, 1 ),
		loaded = [];

	if ( run( items[ 0 ] ) ) {
		loaded.push( items[ 0 ].file );
	}
	if ( !run( items[ 1 ] ) || !window.eadtools ) {
		log( 'error', 'o núcleo não carregou; nada mais foi executado.' );
		return;
	}
	loaded.push( items[ 1 ].file );
	items.slice( 2 ).forEach( function ( item ) {
		if ( run( item ) ) {
			loaded.push( item.file );
		}
	} );
	log( 'log', 'versão ' + window.eadtools.version + ' carregada: ' + loaded.join( ', ' ) );
}, function ( e ) {
	log( 'error', 'não foi possível carregar as dependências', e );
} );

}() );
//</nowiki>
