/**
 * Gera EADtools-console.js: todos os arquivos do EADtools (e o CSS) num único
 * trecho para colar no console do navegador, sem criar páginas na wiki.
 * Vem no modo de simulação: as leituras vão para a API, nenhuma escrita é enviada.
 *
 * Uso (na raiz do repositório):  npm run console
 *   ou: node ferramentas/gerar-pacote-console.js   (grava dist/EADtools-console.js)
 */
'use strict';

const fs = require( 'fs' );
const path = require( 'path' );

const root = path.resolve( __dirname, '..' );
const dir = path.join( root, 'src' );
const files = [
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
const deps = [
	'jquery.ui',
	'mediawiki.api',
	'mediawiki.ForeignApi',
	'mediawiki.util',
	'mediawiki.user',
	'mediawiki.storage',
	'mediawiki.notification'
];

const css = fs.readFileSync( path.join( dir, 'EADtools.css' ), 'utf8' );
const body = files.map( ( f ) =>
	'/* ===== ' + f + ' ===== */\n' + fs.readFileSync( path.join( dir, f ), 'utf8' )
).join( '\n' );

const out = `/**
 * EADtools — pacote para o console (gerado por gerar-pacote-console.js).
 * Abra uma candidatura (ex.: Wikipédia:Escolha do artigo em destaque/…) ou um artigo
 * (para o "Candidatar…" do menu de ações), cole este
 * arquivo inteiro no console e pressione Enter.
 * Simulação ligada: nada é gravado. Para gravar de verdade, troque para dryRun: false.
 */
window.eadtoolsConfig = Object.assign( { dryRun: true }, window.eadtoolsConfig || {} );

mw.loader.using( ${ JSON.stringify( deps ) } ).then( function () {
// Permite colar de novo sem duplicar a faixa
$( '#eadtools-faixa, #ca-eadtools, #ca-eadtools-candidatar, #eadtools-console-css' ).remove();
delete window.eadtools;
$( '<style id="eadtools-console-css"></style>' ).text( ${ JSON.stringify( css ) } ).appendTo( 'head' );

${ body }
console.log( '[EADtools] carregado (simulação: ' + window.eadtools.config.dryRun + ')', window.eadtools );
} );
`;

fs.mkdirSync( path.join( root, 'dist' ), { recursive: true } );
fs.writeFileSync( path.join( root, 'dist', 'EADtools-console.js' ), out );
console.log( 'dist/EADtools-console.js gerado (' + Math.round( out.length / 1024 ) + ' KB)' );
