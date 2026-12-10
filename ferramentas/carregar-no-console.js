/**
 * EADtools — carregar os arquivos do seu computador pelo console, sem criar páginas na wiki.
 *
 * 1. Na pasta src/ do repositório, sirva os arquivos localmente, por exemplo:
 *        python3 -m http.server 8000
 *    (ou: npx http-server -p 8000)
 * 2. Abra uma candidatura (ou um artigo, para o "Candidatar…") na wiki, abra o
 *    console (F12) e cole este trecho.
 *
 * Cada vez que você salvar um arquivo, basta colar o trecho de novo: os
 * arquivos são baixados sem cache e a faixa anterior é removida.
 *
 * Se preferir não rodar servidor, use o dist/EADtools-console.js (pacote único para colar).
 *
 * O modo de simulação (dryRun) vem ligado: as leituras vão para a API normalmente,
 * mas nenhuma escrita é enviada — os parâmetros aparecem no console.
 */
( function () {
	var base = 'http://localhost:8000/',
		files = [
			'EADtools-mensagens.js',
			'EADtools-core.js',
			'EADtools-processos.js',
			'EADtools-analise.js',
			'EADtools-passos.js',
			'EADtools-encerrar.js',
			'EADtools-criterios.js',
			'EADtools-avaliar.js',
			'EADtools-abrir.js'
		];

	function url( file ) {
		return base + file + '?_=' + Date.now(); // sem cache
	}

	window.eadtoolsConfig = { dryRun: true };

	$( '#eadtools-faixa, #ca-eadtools, #ca-eadtools-candidatar, #eadtools-console-css' ).remove();
	$( '<link rel="stylesheet" id="eadtools-console-css">' ).attr( 'href', url( 'EADtools.css' ) ).appendTo( 'head' );

	mw.loader.using( [
		'jquery.ui',
		'mediawiki.api',
		'mediawiki.ForeignApi',
		'mediawiki.util',
		'mediawiki.user',
		'mediawiki.storage',
		'mediawiki.notification'
	] ).then( function () {
		return $.when.apply( $, files.map( function ( file ) {
			return $.ajax( { url: url( file ), dataType: 'text' } );
		} ) ).then( function () {
			var texts = [].slice.call( arguments ).map( function ( a ) {
				return a[ 0 ];
			} );

			delete window.eadtools;
			texts.forEach( function ( code, i ) {
				$.globalEval( code + '\n//# sourceURL=' + files[ i ] );
			} );
		} );
	} ).then( function () {
		// eslint-disable-next-line no-console
		console.log( '[EADtools] carregado', window.eadtools );
	}, function ( e ) {
		// eslint-disable-next-line no-console
		console.error( '[EADtools] falha ao carregar — o servidor local está rodando em ' + base + '?', e );
	} );
}() );
