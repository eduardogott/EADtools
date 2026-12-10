/**
 * Abertura de candidaturas: funções puras com o modelo e a lista reais
 * (tests/fixtures/abertura.json), o fluxo completo com a API simulada
 * (candidatura nova e recandidatura com arquivamento) e o diálogo.
 */
'use strict';

const test = require( 'node:test' );
const assert = require( 'node:assert' );
const { criar, fixture } = require( './ambiente' );

const AB_REAL = fixture( 'abertura.json' );
const LISTA = 'Wikipédia:Escolha do artigo em destaque/Lista';
const MODELO = 'Predefinição:EAD/Nova votação';
const PREFIXO = 'Wikipédia:Escolha do artigo em destaque/';
const puro = ( v ) => JSON.parse( JSON.stringify( v ) );

function paginasBase( extra ) {
	return Object.assign( { [ LISTA ]: AB_REAL.lista, [ MODELO ]: AB_REAL.modelo }, extra || {} );
}

/** Depois de um encerramento real (a candidatura anterior, já encerrada) */
function depoisDe( nome, titulo ) {
	return fixture( nome ).paginas.find( ( p ) => p.titulo === titulo ).depois;
}

async function abrir( amb, titulo, escolha, agora ) {
	const e = amb.eadtools;
	const AB = e.abertura;
	const pags = await e.read( AB.titulosParaLer( titulo ) );
	const d = AB.dados( titulo, pags );
	const passos = AB.planejar( d, escolha );
	const ctx = { agora: agora || new Date(), assinatura: '~~~~', oldid: {}, paginas: {}, movidas: {}, dados: { pagina: d.pagina } };
	const $log = amb.$( '<ul>' );
	const r = await e.executar( passos, ctx, $log );

	return { d, passos, r, log: $log.text(), verif: AB.verificar( d, { agora: agora || new Date(), podePropor: true } ) };
}

/* ---------------- Funções puras ---------------- */

test( 'Temas: as tabelas da lista real, na ordem, sem os ficheiros dos títulos', () => {
	const { eadtools: e } = criar();

	assert.deepStrictEqual( puro( e.abertura.temas( AB_REAL.lista ) ), [
		'Aeronáutica', 'Arte', 'Ciência naturais e exatas', 'Ciências sociais', 'Desporto / Esporte', 'Entretenimento',
		'Filosofia e psicologia', 'Geografia', 'História', 'Literatura e linguística', 'Medicina', 'Música', 'Náutica',
		'Religião', 'Sociedade e generalidades'
	] );
} );

test( 'Lista: a linha entra no fim da tabela do tema, antes do {{fim}}; nada muda nos outros temas', () => {
	const { eadtools: e } = criar();
	const AB = e.abertura;
	const novo = AB.inserirNaLista( AB_REAL.lista, 'Arte', 'Mona Lisa' );

	assert.match( novo, /\{\{#invoke:ECD\|linha\|Freedom of Worship\}\}\n\{\{#invoke:ECD\|linha\|Mona Lisa\}\}\n\{\{fim\}\}\n\n==\[\[File:Jordens inre\.svg/ );
	assert.strictEqual( novo.replace( '{{#invoke:ECD|linha|Mona Lisa}}\n', '' ), AB_REAL.lista );
	// Tabela vazia (Aeronáutica): logo depois da marca
	assert.match( AB.inserirNaLista( AB_REAL.lista, 'Aeronáutica', 'Avião' ), /<!-- Liste as candidaturas abaixo desta linha -->\n\{\{#invoke:ECD\|linha\|Avião\}\}\n\{\{fim\}\}/ );
	assert.throws( () => AB.inserirNaLista( AB_REAL.lista, 'Arte', 'Basílica de São Pedro' ), /já está na lista/ );
	assert.throws( () => AB.inserirNaLista( AB_REAL.lista, 'Astronomia', 'Lua' ), /não foi encontrado/ );
	assert.strictEqual( AB.temaListado( AB_REAL.lista, 'basílica_de_São Pedro' ), 'Arte' );
	assert.strictEqual( AB.temaListado( AB_REAL.lista, 'Mona Lisa' ), null );
} );

test( 'Página da candidatura: modelo oficial, indicação, título (mesmo com "/"), justificativa e assinatura', () => {
	const { eadtools: e } = criar();
	const AB = e.abertura;
	const t = AB.paginaCandidatura( AB_REAL.modelo, { titulo: 'AC/DC', indicacao: 'bom', justificativa: 'Artigo completo e bem referenciado. ~~~~' } );

	assert.doesNotMatch( t, /includeonly|noinclude/ );
	assert.match( t, /^\{\{subst:void\|\[\[Categoria:!Predefinições de artigo em destaque\|Avaliação\]\]\n\}\}\{\{EAD não concluída\|\{\{subst:#time:Ymd\|\+40 days\}\}\|cultura popular= \|/ );
	assert.match( t, /^== \[\[AC\/DC\]\] ==$/m );
	assert.match( t, /^\{\{Artigo\|AC\/DC\}\}$/m );
	assert.match( t, /^\* Indicação para: artigo bom$/m );
	assert.match( t, /^Artigo completo e bem referenciado\. ~~~~$/m );
	assert.strictEqual( ( t.match( /~~~~/g ) || [] ).length, 1, 'uma assinatura só' );
	assert.match( t, /<only\{\{subst:void\|\}\}include>\{\{subst:CURRENTTIME\}\} '''UTC''' de \{\{subst:#time:j "de" F "de" Y\|\+40 days\}\}<\/only/ );
	// O texto gravado (com o prazo já substituído) é lido como candidatura aberta, para bom
	const cand = e.candidatura.ler( t.replace( '{{subst:#time:Ymd|+40 days}}', '20270120' ) );

	assert.strictEqual( cand.aberta, true );
	assert.strictEqual( cand.indicacao, 'bom' );

	const d = AB.paginaCandidatura( AB_REAL.modelo, { titulo: 'X', indicacao: 'destacado', justificativa: 'Motivo $& com "$1".', categoria: 'música' } );

	assert.match( d, /^\* Indicação para: artigo destacado$/m );
	assert.match( d, /\|música=sim\|canções= \|/ );
	assert.match( d, /^Motivo \$& com "\$1"\. ~~~~$/m );
	assert.deepStrictEqual( puro( AB.categoriasExtras( AB_REAL.modelo ) ), [ 'cultura popular', 'música', 'canções', 'álbuns', 'wikijogos' ] );
	assert.throws( () => AB.paginaCandidatura( AB_REAL.modelo, { titulo: 'X', indicacao: 'bom', justificativa: ' ~~~~ ' } ), /motivos/ );
	assert.throws( () => AB.paginaCandidatura( '{{EAD não concluída}} texto', { titulo: 'X', indicacao: 'bom', justificativa: 'a' } ), /modelo/ );
} );

test( 'Aviso no artigo e estatuto atual', () => {
	const { eadtools: e } = criar();
	const AB = e.abertura;

	assert.strictEqual( AB.inserirAviso( '\n{{Info/Pessoa}}\nTexto.', 'destacado' ), '{{Candidato a destaque}}\n{{Info/Pessoa}}\nTexto.' );
	assert.strictEqual( AB.inserirAviso( 'Texto.', 'bom' ), '{{Candidato a bom}}\nTexto.' );
	assert.throws( () => AB.inserirAviso( '{{candidato a bom}}\nTexto.', 'destacado' ), /aviso de candidatura/ );
	assert.strictEqual( AB.estatuto( 'Texto.\n{{Artigo bom}}' ), 'Artigo bom' );
	assert.deepStrictEqual( puro( AB.indicacoesPermitidas( 'Artigo bom' ) ), [ 'destacado' ] );
	assert.deepStrictEqual( puro( AB.indicacoesPermitidas( 'Artigo destacado' ) ), [] );
	assert.deepStrictEqual( puro( AB.indicacoesPermitidas( null ) ), [ 'destacado', 'bom' ] );
} );

test( 'Candidatura anterior: resultado, fim e prazo de um mês para recandidatar', () => {
	const { eadtools: e } = criar();
	const AB = e.abertura;
	const tales = AB.anterior( depoisDe( 'encerramento-tales.json', PREFIXO + 'Tales of Magic and Mystery' ) );
	const verde = AB.anterior( depoisDe( 'encerramento-titulo-verde.json', PREFIXO + 'Título verde' ) );

	assert.strictEqual( tales.resultado, 'reprovada' );
	assert.strictEqual( tales.aberta, false );
	assert.strictEqual( tales.fim.toISOString(), '2026-11-14T20:09:00.000Z' );
	assert.strictEqual( AB.liberadaEm( tales.fim ).toISOString(), '2026-12-14T20:09:00.000Z' );
	assert.strictEqual( verde.resultado, 'bom' );
	assert.strictEqual( AB.liberadaEm( new Date( '2027-01-31T10:00:00Z' ) ).toISOString(), '2027-02-28T10:00:00.000Z' );
	assert.strictEqual( AB.anterior( '{{EAD não concluída|20270101}}\n;Proponente e argumentação:' ).aberta, true );
} );

test( 'Discussão: as ligações para a candidatura arquivada passam para "/N", sem tocar nas outras', () => {
	const { eadtools: e } = criar();
	const P = PREFIXO + 'Tales of Magic and Mystery';
	const t = depoisDe( 'encerramento-tales.json', 'Discussão:Tales of Magic and Mystery' ) +
		'\n[[Wikipedia:Escolha_do_artigo_em_destaque/Tales of Magic and Mystery|antes]] [[WP:Escolha do artigo em destaque/Tales of Magic and Mystery/2]] [[' + P + ' 2]]';
	const novo = e.abertura.atualizarLigacoes( t, P, P + '/1' );

	assert.match( novo, /\| ação1ligação {3}= Wikipédia:Escolha do artigo em destaque\/Tales of Magic and Mystery\/1\n/ );
	assert.match( novo, /\[\[Wikipedia:Escolha_do_artigo_em_destaque\/Tales of Magic and Mystery\/1\|antes\]\]/ );
	assert.match( novo, /Tales of Magic and Mystery\/2\]\]/ );
	assert.match( novo, /Tales of Magic and Mystery 2\]\]/ );
} );

/* ---------------- Fluxo ---------------- */

test( 'Candidatura nova: cria a página, inclui na lista e põe o aviso no artigo', async () => {
	const amb = criar( { paginas: paginasBase( { 'Mona Lisa': '{{Info/Pintura}}\n\'\'\'Mona Lisa\'\'\' é uma pintura.' } ) } );
	const x = await abrir( amb, 'Mona Lisa', { indicacao: 'destacado', tema: 'Arte', justificativa: 'Cumpre os critérios.', categoria: '' } );

	assert.strictEqual( x.r.falhas.length, 0, x.log );
	assert.ok( x.verif.every( ( v ) => !v.bloqueia ), JSON.stringify( x.verif ) );
	assert.deepStrictEqual( puro( x.passos.map( ( p ) => p.id ) ), [ 'candidatura', 'lista', 'aviso' ] );
	assert.match( amb.texto( PREFIXO + 'Mona Lisa' ), /^\* Indicação para: artigo destacado$/m );
	assert.match( amb.texto( PREFIXO + 'Mona Lisa' ), /^Cumpre os critérios\. ~~~~$/m );
	assert.match( amb.texto( LISTA ), /\{\{#invoke:ECD\|linha\|Freedom of Worship\}\}\n\{\{#invoke:ECD\|linha\|Mona Lisa\}\}\n\{\{fim\}\}/ );
	assert.match( amb.texto( 'Mona Lisa' ), /^\{\{Candidato a destaque\}\}\n\{\{Info\/Pintura\}\}/ );

	const criacao = amb.edicoes().find( ( c ) => c.title === PREFIXO + 'Mona Lisa' );

	assert.strictEqual( criacao.createonly, true );
	assert.strictEqual( criacao.watchlist, 'watch' );
	assert.strictEqual( criacao.summary, 'Nova candidatura: [[Mona Lisa]] a artigo destacado (via [[Usuário:Hyperxzy/EADtools|EADtools]] #EADtools)' );
	assert.match( amb.edicoes().find( ( c ) => c.title === LISTA ).summary, /^Nova candidatura: \[\[Wikipédia:Escolha do artigo em destaque\/Mona Lisa\|Mona Lisa\]\] \(Arte\)/ );
	assert.match( amb.edicoes().find( ( c ) => c.title === 'Mona Lisa' ).summary, /^Candidato a artigo destacado \(\[\[Wikipédia:Escolha do artigo em destaque\/Mona Lisa\|candidatura\]\]\)/ );
} );

test( 'Recandidatura: a anterior vai para "/1" (com a discussão) e a nova ocupa o título', async () => {
	const T = 'Tales of Magic and Mystery';
	const P = PREFIXO + T;
	const amb = criar( { paginas: paginasBase( {
		[ T ]: 'Texto do artigo.',
		[ 'Discussão:' + T ]: depoisDe( 'encerramento-tales.json', 'Discussão:' + T ),
		[ P ]: depoisDe( 'encerramento-tales.json', P )
	} ) } );
	const x = await abrir( amb, T, { indicacao: 'bom', tema: 'Literatura e linguística', justificativa: 'Os problemas apontados foram corrigidos.' }, new Date( '2026-12-20T00:00:00Z' ) );

	assert.strictEqual( x.r.falhas.length, 0, x.log );
	assert.deepStrictEqual( puro( x.passos.map( ( p ) => p.id ) ), [ 'arquivar', 'candidatura', 'lista', 'aviso', 'discussao', 'afluentes' ] );
	const mov = amb.calls.find( ( c ) => c.action === 'move' );

	assert.strictEqual( mov.from, P );
	assert.strictEqual( mov.to, P + '/1' );
	assert.strictEqual( mov.movetalk, 1 );
	assert.match( mov.reason, /^Arquivamento da candidatura anterior.*#EADtools\)$/ );
	assert.match( amb.texto( P + '/1' ), /\{\{Resultado EAD\|data=14 de novembro de 2026/ );
	assert.match( amb.texto( P ), /^\* Indicação para: artigo bom$/m );
	assert.match( amb.texto( 'Discussão:' + T ), /ação1ligação {3}= Wikipédia:Escolha do artigo em destaque\/Tales of Magic and Mystery\/1\n/ );
	assert.match( amb.texto( T ), /^\{\{Candidato a bom\}\}\n/ );
	assert.ok( x.verif.find( ( v ) => v.id === 'prazo' ).estado === 'ok' );
	assert.match( x.r.manuais[ 0 ].texto, /\/1/ );
} );

test( 'Verificações: candidatura aberta, aviso, estatuto, lista e prazo bloqueiam', async () => {
	const T = 'Tales of Magic and Mystery';
	const P = PREFIXO + T;
	const amb = criar( { paginas: paginasBase( {
		[ T ]: 'Texto.\n{{Artigo destacado}}',
		[ P ]: depoisDe( 'encerramento-tales.json', P ),
		'Planeta': '{{Candidato a destaque}}\nTexto.',
		[ PREFIXO + 'Planeta' ]: '{{EAD não concluída|20270101}}\n;Proponente e argumentação:\n* Indicação para: artigo destacado'
	} ) } );
	const AB = amb.eadtools.abertura;
	const ver = async ( t, agora ) => {
		const d = AB.dados( t, await amb.eadtools.read( AB.titulosParaLer( t ) ) );

		return Object.fromEntries( AB.verificar( d, { agora: agora, podePropor: false } ).map( ( v ) => [ v.id, v.estado ] ) );
	};
	const tales = await ver( T, new Date( '2026-12-01T00:00:00Z' ) );

	assert.deepStrictEqual( tales, { direito: 'erro', artigo: 'ok', aviso: 'ok', estatuto: 'erro', aberta: 'aviso', lista: 'ok', prazo: 'erro' } );
	const planeta = await ver( 'Planeta', new Date() );

	assert.strictEqual( planeta.aviso, 'erro' );
	assert.strictEqual( planeta.aberta, 'erro' );
	assert.strictEqual( planeta.lista, 'erro', 'já listado' );
	assert.strictEqual( planeta.prazo, undefined );
} );

test( 'Etapa essencial: se a página da candidatura já existir (não redirecionamento), nada mais é feito', async () => {
	const amb = criar( { paginas: paginasBase( { 'Mona Lisa': 'Texto.' } ) } );
	const e = amb.eadtools;
	const AB = e.abertura;
	const d = AB.dados( 'Mona Lisa', await e.read( AB.titulosParaLer( 'Mona Lisa' ) ) );
	const passos = AB.planejar( d, { indicacao: 'bom', tema: 'Arte', justificativa: 'a' } );

	// Alguém criou a página entre a leitura e a gravação
	amb.paginas[ PREFIXO + 'Mona Lisa' ] = { text: 'Outra candidatura', revid: 1, pageprops: {} };
	const r = await e.executar( passos, { agora: new Date(), assinatura: '~~~~', oldid: {}, paginas: {}, movidas: {} }, amb.$( '<ul>' ) );

	assert.strictEqual( r.interrompido, true );
	assert.strictEqual( amb.edicoes().length, 0 );
	assert.strictEqual( amb.texto( 'Mona Lisa' ), 'Texto.' );
} );

test( 'Simulação: a prévia trata o título movido como página nova e nada é gravado', async () => {
	const T = 'Tales of Magic and Mystery';
	const P = PREFIXO + T;
	const amb = criar( { eadtoolsConfig: { dryRun: true }, paginas: paginasBase( {
		[ T ]: 'Texto.', [ P ]: depoisDe( 'encerramento-tales.json', P )
	} ) } );
	const e = amb.eadtools;
	const AB = e.abertura;
	const d = AB.dados( T, await e.read( AB.titulosParaLer( T ) ) );
	const passos = AB.planejar( d, { indicacao: 'bom', tema: 'Arte', justificativa: 'Corrigido.' } );
	const sim = await e.simular( passos, { agora: new Date(), paginas: {} } );

	assert.strictEqual( sim[ 0 ].mover, true );
	assert.match( sim[ 0 ].avisos[ 0 ], /será movida para .*\/1/ );
	assert.strictEqual( sim[ 1 ].nova, true );
	assert.strictEqual( sim[ 1 ].erro, undefined );
	assert.match( sim[ 1 ].depois, /Indicação para: artigo bom/ );

	const r = await e.executar( passos, { agora: new Date(), assinatura: '~~~~', oldid: {}, paginas: {}, movidas: {} }, amb.$( '<ul>' ) );

	assert.strictEqual( r.falhas.length, 0 );
	assert.ok( e.simulated.some( ( c ) => c.action === 'move' ) );
	assert.match( amb.texto( P ), /Resultado EAD/, 'nada mudou de verdade' );
} );

/* ---------------- Diálogo ---------------- */

test( 'Diálogo: verificações, indicação, tema, justificativa, confirmação e gravação', async () => {
	const amb = criar( {
		paginas: paginasBase( { 'Mona Lisa': 'Texto.\n{{Artigo bom}}' } ),
		config: { wgNamespaceNumber: 0, wgPageName: 'Mona_Lisa', wgTitle: 'Mona Lisa', wgArticleId: 5 },
		rights: [ 'edit', 'autopatrol' ]
	} );
	const e = amb.eadtools;
	const $ = amb.$;

	e.abrirCandidatura( 'Mona Lisa' );
	await amb.ate( () => $( '.eadtools-abrir' ).length > 0 );
	const $dlg = $( '.eadtools-abrir' );
	const $botao = $dlg.closest( '.ui-dialog' ).find( '.eadtools-btn-publicar' );
	const desativado = () => $botao.is( '.ui-state-disabled' ) || $botao.prop( 'disabled' );

	assert.match( $dlg.find( '.eadtools-verificacoes' ).text(), /já é bom: só pode ser indicado para destaque/ );
	assert.strictEqual( $dlg.find( 'input[value=bom]' ).prop( 'disabled' ), true );
	assert.strictEqual( $dlg.find( 'input[value=destacado]' ).prop( 'checked' ), true, 'única indicação possível já marcada' );
	assert.strictEqual( $dlg.find( 'select' ).first().find( 'option' ).length, 16 );
	assert.ok( desativado(), 'sem tema e justificativa, não grava' );

	$dlg.find( 'select' ).first().val( 'Arte' ).trigger( 'change' );
	$dlg.find( 'textarea' ).val( 'Cumpre todos os critérios.' ).trigger( 'input' );
	assert.ok( $dlg.find( '.eadtools-lista-etapas li' ).length === 3 );
	assert.ok( desativado(), 'sem a confirmação, não grava' );
	$dlg.find( '.eadtools-check input' ).filter( ( i, el ) => /Li os critérios/.test( $( el ).next( 'label' ).text() ) ).prop( 'checked', true ).trigger( 'change' );
	assert.ok( !desativado() );
	$botao.trigger( 'click' );
	await amb.ate( () => /Candidatura aberta/.test( $( '.eadtools-fim' ).text() ) );
	assert.match( $( '.eadtools-fim' ).text(), /Candidatura aberta\./ );
	assert.match( amb.texto( PREFIXO + 'Mona Lisa' ), /^Cumpre todos os critérios\. ~~~~$/m );
	assert.match( amb.texto( 'Mona Lisa' ), /^\{\{Candidato a destaque\}\}/ );
} );
