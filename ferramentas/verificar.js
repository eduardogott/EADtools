/**
 * Verificações rápidas, sem navegador:
 * - sintaxe de todos os arquivos do EADtools e das ferramentas;
 * - a versão do package.json é a mesma de eadtools.version (src/EADtools-core.js)
 *   e tem entrada no topo do CHANGELOG.md;
 * - toda chave de mensagem usada no código existe em src/EADtools-mensagens.js
 *   (inclusive as escolhidas por "cond ? 'a' : 'b'" e as montadas com sufixo);
 * - todo resumo usado em src/EADtools-passos.js existe em eadtools.resumos.
 *
 * Uso (na raiz do repositório):  npm run verificar
 */
'use strict';

const fs = require( 'fs' );
const path = require( 'path' );
const { execFileSync } = require( 'child_process' );

const root = path.resolve( __dirname, '..' );
const src = path.join( root, 'src' );
let erros = 0;

function erro( msg ) {
	console.error( '✗ ' + msg );
	erros++;
}

// 1. Sintaxe
const arquivos = fs.readdirSync( src ).filter( ( f ) => f.endsWith( '.js' ) ).map( ( f ) => path.join( src, f ) )
	.concat( fs.readdirSync( __dirname ).filter( ( f ) => f.endsWith( '.js' ) ).map( ( f ) => path.join( __dirname, f ) ) );

arquivos.forEach( ( f ) => {
	try {
		execFileSync( process.execPath, [ '--check', f ], { stdio: 'pipe' } );
	} catch ( e ) {
		erro( 'sintaxe: ' + path.relative( root, f ) + '\n' + String( e.stderr || e.message ) );
	}
} );

// 2. Versão
const core = fs.readFileSync( path.join( src, 'EADtools-core.js' ), 'utf8' );
const versao = ( /version:\s*'([^']+)'/.exec( core ) || [] )[ 1 ];
const pkg = JSON.parse( fs.readFileSync( path.join( root, 'package.json' ), 'utf8' ) );
const changelog = fs.readFileSync( path.join( root, 'CHANGELOG.md' ), 'utf8' );

if ( !versao ) {
	erro( 'eadtools.version não encontrada em src/EADtools-core.js' );
} else {
	if ( pkg.version !== versao ) {
		erro( 'versões diferentes: package.json ' + pkg.version + ', src/EADtools-core.js ' + versao );
	}
	const primeira = ( /^##\s+(\d+\.\d+\.\d+)/m.exec( changelog ) || [] )[ 1 ];

	if ( primeira !== versao ) {
		erro( 'a primeira versão do CHANGELOG.md (' + primeira + ') não é ' + versao );
	}
}

// 3. Mensagens
global.window = {};
// eslint-disable-next-line no-eval
eval( fs.readFileSync( path.join( src, 'EADtools-mensagens.js' ), 'utf8' ) );
const mensagens = global.window.eadtoolsMessages || {};
const PREFIXOS = /^(?:core|faixa|menu|dlg|sit|ver|av|campo|etapa|previa|exec|pref|passo|aviso|erro|manual|voto|wikidata|aval|chk|abr)-/;
// Chaves montadas com sufixo no código: prefixo → sufixos possíveis
const DINAMICAS = {
	'exec-': [ 'gravada', 'sem-mudanca', 'pulada' ],
	'pref-vigiar-': [ 'preferences', 'watch', 'nochange', 'unwatch' ],
	'sit-indicacao-': [ 'destacado', 'bom' ],
	'voto-': [ 'apoio', 'bom', 'contra', 'manter', 'remover', 'mudar' ],
	'aval-opcao-': [ 'apoio', 'bom', 'boa', 'contra', 'manter', 'mudar', 'remover', 'comentario' ],
	'chk-resp-': [ 'sim', 'nao', 'na' ],
	'abr-indicacao-': [ 'destacado', 'bom' ],
	'abr-resultado-': [ 'destacado', 'bom', 'reprovada', 'interrompida', 'desconhecido' ]
};
let usadas = 0;

fs.readdirSync( src ).filter( ( f ) => f.endsWith( '.js' ) && f !== 'EADtools-mensagens.js' ).forEach( ( f ) => {
	const texto = fs.readFileSync( path.join( src, f ), 'utf8' );
	const reChamada = /\bmsg\(\s*([^)]*)/g;
	let m;

	while ( ( m = reChamada.exec( texto ) ) ) {
		const literais = m[ 1 ].match( /'([a-z]+(?:-[a-z0-9]+)*-?)'/g ) || [];

		literais.map( ( s ) => s.slice( 1, -1 ) ).filter( ( k ) => PREFIXOS.test( k ) ).forEach( ( k ) => {
			const chaves = k.endsWith( '-' ) ? ( DINAMICAS[ k ] || [] ).map( ( s ) => k + s ) : [ k ];

			if ( k.endsWith( '-' ) && !DINAMICAS[ k ] ) {
				erro( 'chave dinâmica sem sufixos conhecidos em src/' + f + ': ' + k + '…' );
			}
			chaves.forEach( ( c ) => {
				usadas++;
				if ( !Object.prototype.hasOwnProperty.call( mensagens, c ) ) {
					erro( 'mensagem inexistente em src/' + f + ': ' + c );
				}
			} );
		} );
	}
} );

// 4. Resumos de edição
global.window = { eadtools: { version: versao } };
// eslint-disable-next-line no-eval
eval( fs.readFileSync( path.join( src, 'EADtools-processos.js' ), 'utf8' ) );
const resumos = global.window.eadtools.resumos || {};
const passos = [ 'EADtools-passos.js', 'EADtools-abrir.js' ].map( ( f ) => fs.readFileSync( path.join( src, f ), 'utf8' ) ).join( '\n' );
const reResumo = /\bresumo\(\s*(?:[^'),]*\?\s*)?'([a-zA-Z]+)'(?:\s*:\s*'([a-zA-Z]+)')?/g;
let r;

while ( ( r = reResumo.exec( passos ) ) ) {
	[ r[ 1 ], r[ 2 ] ].filter( Boolean ).forEach( ( k ) => {
		if ( !Object.prototype.hasOwnProperty.call( resumos, k ) ) {
			erro( 'resumo inexistente em eadtools.resumos: ' + k );
		}
	} );
}

if ( erros ) {
	console.error( '\n' + erros + ' problema(s).' );
	process.exit( 1 );
}
console.log( '✓ ' + arquivos.length + ' arquivos, versão ' + versao + ', ' + Object.keys( mensagens ).length + ' mensagens (' + usadas + ' usos conferidos): tudo certo.' );
