/** Funções puras: datas, predefinições, leitura da candidatura e transformações das páginas */
'use strict';

const test = require( 'node:test' );
const assert = require( 'node:assert' );
const { criar, fixture } = require( './ambiente' );

const { eadtools } = criar();
const { datas, wt, candidatura, texto } = eadtools;
const PAG = fixture( 'paginas.json' );
const puro = ( v ) => JSON.parse( JSON.stringify( v ) );

/* ---------------- Datas ---------------- */

test( 'datas: formatos usados nos encerramentos (UTC)', () => {
	const d = new Date( '2026-11-25T20:33:05Z' );

	assert.strictEqual( datas.data( d ), '25 de novembro de 2026' );
	assert.strictEqual( datas.dataCurta( d ), '25 de novembro' );
	assert.strictEqual( datas.hora( d ), '20h33min' );
	assert.strictEqual( datas.dataHora( d ), '25 de novembro de 2026 às 20h33min (UTC)' );
	assert.strictEqual( datas.ymd( d ), '20261125' );
} );

test( 'datas: leitura com e sem hora, em vários formatos', () => {
	assert.strictEqual( datas.ler( "02h01min '''UTC''' de 17 de novembro de 2025" ).toISOString(), '2025-11-17T02:01:00.000Z' );
	assert.strictEqual( datas.ler( '20h33min de 25 de novembro de 2026 (UTC)' ).toISOString(), '2026-11-25T20:33:00.000Z' );
	assert.strictEqual( datas.ler( '3 de março de 2026' ).toISOString(), '2026-03-03T00:00:00.000Z' );
	assert.strictEqual( datas.ler( '3 de marco de 2026' ).toISOString(), '2026-03-03T00:00:00.000Z', 'sem acento' );
	assert.strictEqual( datas.ler( 'sem data' ), null );
	assert.deepStrictEqual( puro( datas.lerDiaMes( '{{Nowrap|22 de fevereiro}}' ) ), { dia: 22, mes: 1 } );
	assert.strictEqual( datas.lerYmd( '20241019' ).toISOString(), '2024-10-19T00:00:00.000Z' );
} );

/* ---------------- Predefinições ---------------- */

test( 'wt.parametros: ligações e predefinições aninhadas não separam parâmetros', () => {
	const p = wt.encontrar( '{{Destacado|data=25 de novembro de 2026|oldid=73553486|link=[[A|b]] {{x|y}}}}', 'Destacado' )[ 0 ];

	assert.deepStrictEqual( puro( wt.parametros( p.interno ) ), { data: '25 de novembro de 2026', oldid: '73553486', link: '[[A|b]] {{x|y}}' } );
} );

test( 'wt.remover: tira a predefinição e a linha que ela ocupava; comentários não contam', () => {
	assert.strictEqual( wt.remover( '{{Candidato a destaque}}\n{{Info}}\nTexto', 'Candidato a destaque' ), '{{Info}}\nTexto' );
	assert.strictEqual( wt.remover( 'a {{candidato a bom}} b', 'Candidato a bom' ), 'a  b' );
	assert.strictEqual( wt.remover( '<!-- {{Candidato a bom}} -->\nx', 'Candidato a bom' ), '<!-- {{Candidato a bom}} -->\nx', 'dentro de comentário fica' );
} );

test( 'wt.seguro: barras soltas, "}}" e predefinições abertas não quebram a predefinição', () => {
	assert.strictEqual( wt.seguro( 'a|b' ), 'a{{!}}b' );
	assert.strictEqual( wt.seguro( '[[A|b]] e {{x|y}}' ), '[[A|b]] e {{x|y}}' );
	assert.strictEqual( wt.seguro( 'fim }} solto' ), 'fim &#125;&#125; solto' );
	assert.strictEqual( wt.seguro( 'aberta {{x' ), 'aberta {{x}}' );
} );

test( 'wt.resumoIntroducao: só a introdução, sem predefinições, ficheiros e referências', () => {
	const t = '{{Info/Canção|nome=X|imagem=A.png}}\n[[Ficheiro:B.jpg|thumb|Legenda com [[ligação]]]]\n"\'\'\'Something\'\'\'" é uma canção<ref>Fonte</ref> de [[The Beatles]].<ref name="a" />\n\nSegundo parágrafo.\n\n== Seção ==\nResto';

	assert.strictEqual( wt.resumoIntroducao( t ), '"\'\'\'Something\'\'\'" é uma canção de [[The Beatles]].', 'só o primeiro parágrafo' );
	assert.strictEqual( wt.resumoIntroducao( t, true ), '"\'\'\'Something\'\'\'" é uma canção de [[The Beatles]].\n\nSegundo parágrafo.' );
	assert.strictEqual( wt.primeiraImagem( t ), 'A.png' );
} );

/* ---------------- Leitura da candidatura ---------------- */

const MODELO = ( comentarios ) => '{{EAD não concluída|20261120|cultura popular= }}<!-- Substitua por {{Resultado EAD|1=data|tipo=...}} -->\n' +
	'== [[Artigo X]] ==\n{{Artigo|Artigo X}}\n\n;Proponente e argumentação: \n* Indicação para: artigo destacado <!-- escolha -->\n\n' +
	'Proponho. [[Usuário:Prop|Prop]] ([[Usuário Discussão:Prop|discussão]]) 10h00min de 10 de outubro de 2026 (UTC)\n\n' +
	";Período mínimo de avaliação (40 dias): das 10h00min '''UTC''' de 10 de outubro de 2026 até às <onlyinclude>10h00min '''UTC''' de 19 de novembro de 2026</onlyinclude>\n\n" +
	'=== Comentários e sugestões ===\n:Insira na sua avaliação a predefinição {{tl|Apoio}}, {{tl|Não apoio}} ou {{tlx|Apoio|Apoio para bom}}.\n\n' +
	comentarios + '\n\n=== Conclusão do consenso ===\n<!-- Espaço para o autorrevisor -->\n\n<!-- INSIRA {{Resultado EAD/2}} EMBAIXO DESTA LINHA AO ENCERRAR A AVALIAÇÂO -->';

test( 'candidatura.ler: prazo, início, indicação, proponente e página avaliada', () => {
	const c = candidatura.ler( MODELO( '' ) );

	assert.strictEqual( c.aberta, true );
	assert.strictEqual( c.fechada, false, 'o "Resultado EAD" do comentário não conta' );
	assert.strictEqual( c.prazo.toISOString(), '2026-11-19T10:00:00.000Z' );
	assert.strictEqual( c.inicio.toISOString(), '2026-10-10T10:00:00.000Z' );
	assert.strictEqual( c.indicacao, 'destacado', 'o comentário "escolha" não atrapalha' );
	assert.strictEqual( c.proponente, 'Prop' );
	assert.deepStrictEqual( puro( c.assuntos ), [ 'Artigo X' ] );
	assert.strictEqual( c.temConclusao, true );
} );

test( 'candidatura.ler: votos riscados, apoio para bom, substituídos e só o último de cada pessoa', () => {
	const c = candidatura.ler( MODELO( [
		'*{{Apoio}} cumpre os critérios. [[Usuário:A|A]] 10h00min de 1 de novembro de 2026 (UTC)',
		'*<s>{{subst:Não apoio}} faltam fontes</s> [[Usuário:B|B]] 11h00min de 1 de novembro de 2026 (UTC)',
		"*[[Imagem:Symbol support vote.svg|link=|15px]] '''Apoio para bom''' — [[Usuário:B|B]] 12h00min de 2 de novembro de 2026 (UTC)",
		'*{{Não apoio}} <s>texto riscado</s> [[Usuário:C|C]] 13h00min de 3 de novembro de 2026 (UTC)',
		'*{{Não apoio}} ainda não. [[Usuário:D|D]] 14h00min de 3 de novembro de 2026 (UTC)',
		'::{{Apoio}} mudei de ideia. [[Usuário:D|D]] 15h00min de 5 de novembro de 2026 (UTC)',
		':Resposta. [[Usuário:Prop|Prop]] ([[Usuário Discussão:Prop|discussão]]) 16h00min de 6 de novembro de 2026 (UTC)'
	].join( '\n' ) ) );

	assert.deepStrictEqual( puro( c.contagem ), { apoio: 2, bom: 1, contra: 0, manter: 0, remover: 0, mudar: 0 } );
	assert.strictEqual( c.riscados, 2 );
	assert.strictEqual( c.ultimoComentario.toISOString(), '2026-11-06T16:00:00.000Z' );
	assert.deepStrictEqual( puro( c.participantes.map( ( p ) => p.usuario ) ), [ 'A', 'B', 'C', 'D', 'Prop' ] );
} );

test( 'candidatura.ler: revalidação de várias páginas e votos de revalidação', () => {
	const c = candidatura.ler( PAG[ 'Wikipédia:Revalidação/Verbetes desenvolvidos por Zac Salvatore' ] );

	assert.strictEqual( c.assuntos.length, 57 );
	assert.strictEqual( c.assuntos[ 0 ], '...Baby One More Time' );
	assert.ok( c.contagem.remover >= 8 );
	assert.strictEqual( c.proponente, 'Conde Edmond Dantès' );

	const e = candidatura.ler( PAG[ 'Wikipédia:Revalidação/Elegias de Duino' ] );

	assert.strictEqual( e.aberta, true );
	assert.deepStrictEqual( puro( e.assuntos ), [ 'Elegias de Duino' ] );
	assert.strictEqual( e.contagem.remover, 1 );
} );

/* ---------------- Página da candidatura ---------------- */

test( 'fecharCandidatura: marca trocada, comentários de instrução retirados, conclusão e fecho', () => {
	const t = texto.fecharCandidatura( MODELO( 'Comentário. [[Usuário:A|A]] 10h00min de 1 de novembro de 2026 (UTC)' ), {
		topo: '{{Resultado EAD|data=X|tipo=1}}',
		conclusao: 'Houve consenso. ~~~~',
		fecho: 'Resultado EAD/2'
	} );

	assert.match( t, /^\{\{Resultado EAD\|data=X\|tipo=1\}\}\n== \[\[Artigo X\]\] ==/ );
	assert.match( t, /=== Conclusão do consenso ===\nHouve consenso\. ~~~~\n\{\{Resultado EAD\/2\}\}$/ );
	assert.doesNotMatch( t, /INSIRA|Espaço para/ );
} );

test( 'fecharCandidatura: sem seção de conclusão (revalidação), entra no lugar do comentário "INSIRA"', () => {
	const t = texto.fecharCandidatura( PAG[ 'Wikipédia:Revalidação/Elegias de Duino' ], {
		topo: '{{Resultado RAD|1=X|tipo=}}',
		conclusao: 'Consenso pela remoção. ~~~~',
		fecho: 'Resultado RAD/2'
	} );

	assert.match( t, /^\{\{Resultado RAD\|1=X\|tipo=\}\}/ );
	assert.match( t, /=== Conclusão do consenso ===\nConsenso pela remoção\. ~~~~\n\{\{Resultado RAD\/2\}\}\n$/ );
	assert.strictEqual( ( t.match( /Resultado RAD\/2/g ) || [] ).length, 1 );
} );

/* ---------------- Discussão ---------------- */

test( 'registrarNaDiscussao: acrescenta à História do artigo no estilo existente ("acção")', () => {
	const t = texto.registrarNaDiscussao( PAG[ 'Discussão:Johan Cruijff' ], {
		acao: { codigo: 'EAD', data: '1 de dezembro de 2026', ligacao: 'Wikipédia:Escolha do artigo em destaque/Johan Cruijff', resultado: 'promovido', oldid: 123 },
		estatuto: 'AD'
	} );

	assert.match( t, /\| acção2oldid {5}= \n\n\| acção3 {10}= EAD\n\| acção3data {6}= 1 de dezembro de 2026\n\| acção3ligação {3}= Wikipédia:Escolha do artigo em destaque\/Johan Cruijff\n\| acção3resultado = promovido\n\| acção3oldid {5}= 123\n\n\| estatutoactual {2}= AD\n/ );
} );

test( 'registrarNaDiscussao: {{Bom}} existente vira História do artigo com as duas ações', () => {
	const t = texto.registrarNaDiscussao( '{{Página de discussão}}\n{{Bom|data=1 de março de 2025|oldid=100}}\n\n{{Marca de projeto}}', {
		acao: { codigo: 'EAD', data: '1 de dezembro de 2026', ligacao: 'Wikipédia:Escolha do artigo em destaque/X', resultado: 'promovido', oldid: 200 },
		estatuto: 'AD',
		caixa: { nome: 'Destacado' },
		assunto: 'X',
		familia: 'artigo'
	} );

	assert.match( t, /^\{\{Página de discussão\}\}\n\{\{História do artigo\n\| ação1 {10}= EAB\n\| ação1data {6}= 1 de março de 2025\n\| ação1ligação {3}= Wikipédia:Escolha do artigo em destaque\/X\n\| ação1resultado = promovido\n\| ação1oldid {5}= 100\n\n\| ação2 {10}= EAD/ );
	assert.match( t, /\| estatutoatual {2}= AD\n\}\}\n\n\{\{Marca de projeto\}\}$/ );
	assert.doesNotMatch( t, /\{\{Bom\|/ );
} );

test( 'inserirNaDiscussao: página sem cabeçalho e página vazia', () => {
	assert.strictEqual( texto.inserirNaDiscussao( '== Seção ==\nTexto', '{{Destacado|data=X}}' ), '{{Destacado|data=X}}\n\n== Seção ==\nTexto' );
	assert.strictEqual( texto.inserirNaDiscussao( '', '{{Destacado|data=X}}' ), '{{Destacado|data=X}}' );
} );

/* ---------------- Listas de candidaturas ---------------- */

test( 'removerDaLista: EAD com tema, portal sem "Portal:" e revalidação com o "|-" que sobraria', () => {
	const ead = '==[[File:X.svg|22px|left]] Música==\n{| class="wikitable sortable"\n{{#invoke:ECD|linha|A}}\n{{#invoke:ECD|linha|Démocratie (couraçado)‎}}\n{{fim}}';
	const r = texto.removerDaLista( ead, 'Démocratie (couraçado)', 'ecd' );

	assert.strictEqual( r.removida, true, 'com a marca de direção invisível no título' );
	assert.strictEqual( r.tema, 'Música' );

	const p = texto.removerDaLista( PAG[ 'Wikipédia:Escolha do portal em destaque/Lista' ], 'Portal:Londres', 'ecd' );

	assert.strictEqual( p.removida, true );
	assert.doesNotMatch( p.texto, /linha\|Londres/ );

	const rad = texto.removerDaLista( PAG[ 'Wikipédia:Revalidação/Lista' ], 'Appetite for Destruction', 'rad' );

	assert.strictEqual( rad.removida, true );
	assert.match( rad.texto, /\|-\n\{\{LinkRAD\|Rebelde \(telenovela brasileira\)\}\}\n\|-\n\{\{LinkRAD\|Clube Esportivo Bento Gonçalves\}\}\n\|\}/ );
} );

/* ---------------- Repertórios ---------------- */

test( 'repertório: seções e subtítulos; inserção em ordem alfabética', () => {
	const t = PAG[ 'Wikipédia:Listas destacadas/Conteúdo' ];
	const secoes = texto.secoes( t );

	assert.ok( secoes.some( ( s ) => s.titulo === 'Arte' && s.subs.some( ( x ) => x.titulo === 'Pinturas' ) ) );
	const r = texto.inserirNoRepertorio( t, { secao: 'Arte', sub: 'Pinturas', linha: '* [[Lista de pinturas de Candido Portinari|Candido Portinari]]' } );

	assert.strictEqual( r.inserida, true );
	assert.match( r.texto, /Bertha Worms\]\]\n\* \[\[Lista de pinturas de Candido Portinari\|Candido Portinari\]\]\n\* \[\[Lista de pinturas de Pedro Américo/ );
	assert.strictEqual( texto.inserirNoRepertorio( r.texto, { secao: 'Arte', sub: 'Pinturas', linha: '* [[Lista de pinturas de Candido Portinari]]' } ).motivo, 'existe' );
	assert.strictEqual( texto.removerDoRepertorio( r.texto, 'Lista de pinturas de Candido Portinari' ).texto, t );
} );

test( 'repertório: temas da lista de candidaturas e do repertório com grafias diferentes', () => {
	assert.ok( texto.mesmoTema( 'Ciência naturais e exatas', 'Ciências naturais e exatas' ) );
	assert.ok( texto.mesmoTema( 'Desporto / Esporte', 'Desporto' ) );
	assert.ok( !texto.mesmoTema( 'Ciências sociais', 'Ciências naturais e exatas' ) );
	assert.strictEqual( texto.limparTitulo( '{{âncora|Artes e cultura}} Artes e cultura (12)' ), 'Artes e cultura' );
} );

test( 'repertório de tópicos: transclusão na seção', () => {
	const r = texto.inserirNoRepertorio( PAG[ 'Wikipédia:Tópicos destacados' ], { secao: 'Náutica', linha: '{{Wikipédia:Tópicos destacados/Couraçados da França}}' } );

	assert.strictEqual( r.inserida, true );
	assert.match( r.texto, /\{\{Wikipédia:Tópicos destacados\/Classe Minas Geraes\}\}\n\{\{Wikipédia:Tópicos destacados\/Couraçados da França\}\}\n\{\{Wikipédia:Tópicos destacados\/Couraçados da Grécia\}\}/ );
} );

/* ---------------- Registros (reprovadas, interrompidas, revalidação) ---------------- */

const NOV = new Date( '2026-11-28T15:04:00Z' );
const DEZ = new Date( '2026-12-02T09:00:00Z' );
const JAN = new Date( '2027-01-05T09:00:00Z' );

test( 'registrar: interrompidas do EAD (ano › mês, a mais recente primeiro)', () => {
	const cfg = eadtools.registros.interrompidasEAD;
	const t = PAG[ 'Wikipédia:Escolha do artigo em destaque/Candidaturas interrompidas' ];
	const nov = texto.registrar( t, cfg, NOV, '* L1' );

	assert.match( nov, /=== 2026 ===\n;Novembro\n\* L1\n\n;Outubro\n/ );
	const nov2 = texto.registrar( nov, cfg, NOV, '* L2' );

	assert.match( nov2, /;Novembro\n\* L2\n\* L1\n/ );
	assert.match( texto.registrar( t, cfg, JAN, '* L3' ), /\n=== 2027 ===\n;Janeiro\n\* L3\n\n=== 2026 ===/ );
} );

test( 'registrar: reprovadas da ELD (mês, cronológica) e do EPD/ETD (ano, a mais recente primeiro)', () => {
	const eld = texto.registrar( PAG[ 'Wikipédia:Escolha da lista em destaque/Candidaturas reprovadas 2026' ], eadtools.registros.reprovadasELD, DEZ, '* L' );

	assert.match( eld, /\n== Dezembro ==\n\* L\n\n==Março==/ );

	const epd = texto.registrar( PAG[ 'Wikipédia:Escolha do portal em destaque/Candidaturas reprovadas' ], eadtools.registros.reprovadasEPD, NOV, '* L' );

	assert.match( epd, /\{\{TOC-limitado\|2\}\}\n== 2026 ==\n\* L\n\n== 2020 ==/ );

	const etd = texto.registrar( PAG[ 'Wikipédia:Escolha do tópico em destaque/Candidaturas reprovadas' ], eadtools.registros.reprovadasETD, NOV, '* L' );

	assert.match( etd, /----\n;2026\n\* L\n\n;2017\n/ );
} );

test( 'registrar: interrompidas da ELD, do EPD e da ETD', () => {
	assert.match( texto.registrar( PAG[ 'Wikipédia:Escolha da lista em destaque/Candidaturas interrompidas' ], eadtools.registros.interrompidasELD, NOV, '* L' ),
		/-->\n\n===2026===\n\* L\n\n===2020===/ );
	assert.match( texto.registrar( PAG[ 'Wikipédia:Escolha do portal em destaque/Candidaturas interrompidas' ], eadtools.registros.interrompidasEPD, NOV, '* L' ),
		/===2026===\n;Novembro\n\* L\n\n===2009===/ );
	assert.match( texto.registrar( PAG[ 'Wikipédia:Escolha do tópico em destaque/Candidaturas interrompidas' ], eadtools.registros.interrompidasETD, NOV, '* L' ),
		/=== 2026 ===\n;Novembro\n\* L\n\n=== 2013 ===/ );
} );

test( 'registrarRevalidacao: seção do resultado, página nova e índice do ano', () => {
	const t = texto.registrarRevalidacao( PAG[ 'Wikipédia:Revalidação/arquivo/2025' ], 'Removidos', '# [[Wikipédia:Revalidação/X|X]]' );

	assert.match( t, /# \[\[Wikipédia:Revalidação\/Lista dos atuais campeões na WWE\|Lista dos atuais campeões na WWE\]\]\n# \[\[Wikipédia:Revalidação\/X\|X\]\]$/ );
	assert.strictEqual( texto.registrarRevalidacao( '', 'Mantidos', '# A' ), '== Mantidos ==\n# A\n\n== Rebaixados a artigo bom ==\n\n== Removidos ==' );

	const idx = texto.indiceRevalidacao( PAG[ 'Wikipédia:Revalidação/arquivo' ], 2026 );

	assert.match( idx, /=== 2025 ===\n\*\[\[\/2025\]\]\n\n=== 2026 ===\n\*\[\[\/2026\]\]/ );
	assert.strictEqual( texto.indiceRevalidacao( idx, 2026 ), idx, 'sem duplicar' );
} );

test( 'novaPaginaAnual: listagem e reprovadas do ano novo, sem as entradas do ano anterior', () => {
	const l = texto.novaPaginaAnual( PAG[ 'Wikipédia:Escolha do portal em destaque/Listagem 2024' ], 2024, 2026 );

	assert.match( l, /lista dos portais que foram destaque em 2026/ );
	assert.match( l, /! Revalidação\n\|\}/ );
	assert.doesNotMatch( l, /Oriente Médio/ );
	assert.match( l, /Listagens de portais destacados por ano\|2026/ );

	const r = texto.novaPaginaAnual( PAG[ 'Wikipédia:Escolha da lista em destaque/Candidaturas reprovadas 2026' ], 2026, 2027 );

	assert.doesNotMatch( r, /Oscar 1986|==Março==/ );
	assert.match( r, /Reprovadas 2027/ );
} );

/* ---------------- Tabelas, aleatórios, NovoCD ---------------- */

test( 'tabela: última numeração, colunas e linha nova', () => {
	const t = PAG[ 'Wikipédia:Listas boas/Listagem 2026' ];

	assert.deepStrictEqual( puro( texto.ultimoNumero( t ) ), { numero: 130, largura: 4 } );
	const r = texto.atualizarColuna( t, 'Lista de prefeitos de Pelotas', 'Elevada ou rebaixada', "'''Sim'''" );

	assert.strictEqual( r.trocada, true );
	assert.match( r.texto, /\| '''Não'''\n\| '''Sim'''\n\|\}/ );
	assert.match( texto.inserirLinhaTabela( t, '|-\n| 0131' ), /\| '''Não'''\n\|-\n\| 0131\n\|\}/ );
} );

test( 'aleatórios: o {{Rand}} errado e o número repetido são avisados e o novo número é o maior + 1', () => {
	const t = PAG[ 'Predefinição:Lista destacada aleatória' ];
	const r = texto.adicionarAleatorio( t, 'Oscar 1994' );

	assert.strictEqual( r.chave, 589 );
	assert.match( r.texto, /\{\{Rand\|589\}\}/ );
	assert.match( r.texto, /\|588 {4}= Oscar 1983\n\|589 = Oscar 1994\n/ );
	assert.ok( r.avisos.some( ( a ) => /^rand:565:588/.test( a ) ) );
	assert.ok( r.avisos.some( ( a ) => a === 'duplicada:565' ) );
	assert.strictEqual( texto.adicionarAleatorio( r.texto, 'Oscar 1994' ).chave, null, 'sem duplicar' );
} );

test( 'aleatórios: remover passa a última entrada para o lugar e diminui o {{Rand}}', () => {
	const t = PAG[ 'Predefinição:Lista boa aleatória' ];
	const r = texto.removerAleatorio( t, 'Discografia de Paris Hilton' );

	assert.strictEqual( r.removida, true );
	assert.match( r.texto, /\{\{Rand\|115\}\}/ );
	assert.match( r.texto, /\|4\t= Lista de prefeitos de Pelotas|\|4 = Lista de prefeitos de Pelotas/ );
	assert.doesNotMatch( r.texto, /\|116 = / );
	assert.doesNotMatch( r.texto, /Paris Hilton/ );
} );

test( 'portal destacado aleatório: entrada com imagem e "max" atualizado', () => {
	const r = texto.adicionarPortalAleatorio( PAG[ 'Predefinição:Portal destacado aleatório' ], 'Londres', 'London Eye.jpg' );

	assert.strictEqual( r.chave, 137 );
	assert.match( r.texto, /\{\{\{max\|137\}\}\}/ );
	assert.match( r.texto, /<big>'''\[\[Portal:Lógica\|Lógica\]\]'''<\/big>\n<includeonly>\|<\/includeonly>137<includeonly>=<\/includeonly><imagemap>Ficheiro:London Eye\.jpg\|100x100px\|Londres\nrect 0 0 9000 9000 \[\[Portal:Londres\]\]\ndesc none<\/imagemap>\n<big>'''\[\[Portal:Londres\|Londres\]\]'''<\/big>/ );
} );

test( 'NovoCD e Em destaque/listagem: no topo, com o limite; número na sequência', () => {
	const novocd = '| <!-- Listas (15, o mais recente primeiro) -->\n* [[A]]\n* [[B]]\n\n| <!-- Portais (15';
	const r = texto.adicionarNovoCD( novocd, 'Listas', '[[C]]', 2 );

	assert.strictEqual( r.texto, '| <!-- Listas (15, o mais recente primeiro) -->\n* [[C]]\n* [[A]]\n\n| <!-- Portais (15' );
	assert.deepStrictEqual( puro( r.anteriores ), [ '[[A]]', '[[B]]' ] );

	const e = texto.adicionarEmDestaque( '<includeonly>{{#switch:{{{1|}}}\n| 2020 = A\n| 2021 = B\n|}}</includeonly>', 2022, 'C' );

	assert.strictEqual( e.texto, '<includeonly>{{#switch:{{{1|}}}\n| 2020 = A\n| 2021 = B\n| 2022 = C\n|}}</includeonly>' );
	assert.strictEqual( e.aviso, null );
	assert.strictEqual( texto.adicionarEmDestaque( e.texto, 2030, 'D' ).aviso, 'numero:2022' );
} );

test( 'paginaTopico: caixa da proposta com o estatuto', () => {
	const caixa = '{{Tópico em destaque\n | título = X\n | principal = [[X]]\n | estatuto = \n}}';

	assert.match( texto.paginaTopico( caixa, 'bom' ), /\| estatuto = bom\n\}\}$/ );
	assert.match( texto.paginaTopico( '{{Tópico em destaque\n | título = X\n}}', 'destacado' ), /\n \|estatuto= destacado\n\}\}$/ );
} );
