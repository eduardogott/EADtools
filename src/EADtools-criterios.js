/**
 * EADtools — critérios de avaliação (WP:OQAD e WP:OQAB) e a lógica da checklist
 *
 * Os itens seguem a numeração das páginas
 * [[Wikipédia:O que é um artigo em destaque?]] e [[Wikipédia:O que é um artigo bom?]]
 * (conferidas em novembro de 2026). Os subitens que são só orientação (como os
 * exemplos de imagens para temas abstratos) aparecem como ajuda do item.
 *
 * Tipos de item:
 *   'criterio'     — exigido; "não cumpre" entra na lista de itens não cumpridos;
 *   'condicional'  — só vale em certos casos (aceita "não se aplica");
 *   'recomendacao' — aconselhado pela página; não reprova, aparece à parte.
 *
 * A conversão de OQAD para OQAB vai num sentido só: cumprir os itens de AD
 * correspondentes garante o item de AB (AD é mais exigente). Um item de AD não
 * cumprido não reprova o de AB, que fica para avaliar.
 *
 * Funções puras (sem API): eadtools.checklist.*
 */
( function ( eadtools ) {
'use strict';

var OQAD = {
	id: 'OQAD',
	sigla: 'AD',
	titulo: 'Artigo destacado',
	pagina: 'Wikipédia:O que é um artigo em destaque?',
	criterios: [
		{
			id: '1', titulo: 'Redação', ancora: 'Redação',
			texto: 'Escrito de maneira clara e seguindo a norma culta do português',
			itens: [
				{ id: '1.1', texto: 'Adequado às normas do português — culto, formal e imparcial — e ao livro de estilo (normas de estilo para escrita), sem termos coloquiais ou informais' },
				{ id: '1.1.2', tipo: 'condicional', texto: 'Se for técnico, bem redigido e acessível ao leitor leigo (WP:Torne os artigos técnicos acessíveis)' },
				{ id: '1.2', tipo: 'condicional', texto: 'Na introdução, as variações linguísticas de palavras ou expressões são citadas' },
				{ id: '1.3', texto: 'Linguagem enciclopédica dissertativo-objetiva, sem trechos narrativos mal empregados ou argumentativos' }
			]
		},
		{
			id: '2', titulo: 'Estabilidade', ancora: 'Estabilidade',
			texto: 'O artigo deve ser estável',
			itens: [
				{ id: '2.1', texto: 'Não é objeto de disputas de conteúdo que comprometam outros critérios (vandalismos sem fundamento não contam)' }
			]
		},
		{
			id: '3', titulo: 'Imagens', ancora: 'Imagens',
			texto: 'Contém ao menos uma imagem relacionada ao tema, sempre que possível e de acordo com a política de imagens',
			ajuda: 'Temas abstratos: símbolos (3.1) ou expressões e cenas (3.2); biografados sem rosto: uma obra famosa, devidamente legendada (3.3). Exceções: artigos no plano das ideias sem como ilustrar e biografados sem rosto nem ilustração possível.',
			itens: [
				{ id: '3', tipo: 'condicional', texto: 'Há ao menos uma imagem relacionada ao tema, conforme a política de imagens (não se aplica só nas exceções do critério)' },
				{ id: '3.4', texto: 'A imagem principal é estritamente ligada ao tema e não há imagens descontextualizadas' }
			]
		},
		{
			id: '4', titulo: 'Completo', ancora: 'Completo',
			texto: 'Deve ser completo sobre o assunto em questão',
			ajuda: 'Falha grave é falta de conteúdo que prejudica a informação (ex.: num país, faltar seções inteiras de clima ou economia). Faltar informações dentro dos tópicos, ou um ou dois tópicos, não é falha grave.',
			itens: [
				{ id: '4.1', texto: 'Aborda tudo o que é possível sobre o assunto, de modo objetivo e não resumido, sem falhas graves de conteúdo' },
				{ id: '4.1t', rotulo: '4.1 (tamanho)', texto: 'O wikitexto tem até 190 kB (194 560 bytes); acima disso, o artigo deveria ser desmembrado (exceções são analisadas na candidatura)' }
			]
		},
		{
			id: '5', titulo: 'Wikificação', ancora: 'Wikificação',
			texto: 'Deve ter uma wikificação perfeita, sem falhas',
			ajuda: 'Exceções: negrito para destacar nomes importantes; cores em partes de tabelas.',
			itens: [
				{ id: '5.1', texto: 'Texto bem formatado, notas de rodapé ajustadas (ou com ref name) numa seção de notas e os demais casos de wikificação' },
				{ id: '5.2', texto: 'Palavras estrangeiras em itálico' },
				{ id: '5.3', texto: 'Uso comedido de negritos, sublinhados e cores' }
			]
		},
		{
			id: '6', titulo: 'Ligações internas', ancora: 'Ligações internas',
			texto: 'Ligações internas conforme o guia de edição',
			ajuda: 'Exceções: repetir ligações na infocaixa, imagem, texto e tabela; ligações azuis completivas, levemente ligadas ao tema.',
			itens: [
				{ id: '6.1', texto: 'Todas as palavras dignas de verbete e relevantes ao assunto estão ligadas, sem repetições' },
				{ id: '6.2', texto: 'As ligações vermelhas que restam se justificam (avaliadas caso a caso)' },
				{ id: '6.3', texto: 'A introdução não tem ligações vermelhas' }
			]
		},
		{
			id: '7', titulo: 'Verificabilidade', ancora: 'Verificabilidade',
			texto: 'Deve ter todas as referências e/ou bibliografia necessárias para a verificação',
			ajuda: 'Referências na introdução são desnecessárias se a informação estiver referenciada no corpo do texto (7.6.1).',
			itens: [
				{ id: '7.1', texto: 'Fontes secundárias e primárias conforme as regras; fontes terciárias só enciclopédicas' },
				{ id: '7.2', texto: 'A bibliografia está ligada ao texto (ref, Harvnb ou citar livro), com as páginas específicas' },
				{ id: '7.3', texto: 'Jornais, revistas, páginas da web e DOI aparecem junto às informações, na seção apropriada' },
				{ id: '7.4', texto: 'As referências corroboram todas as informações, sem gerar parcialidade' },
				{ id: '7.5', texto: 'Não há a mesma referência repetida (usa ref name; páginas diferentes de um livro não são repetição)' },
				{ id: '7.6', texto: 'As fontes seguem as regras do livro de estilo (Cite as fontes)' },
				{ id: '7.7', texto: 'O artigo usa uma só forma de referenciação' }
			]
		},
		{
			id: '8', titulo: 'Layout', ancora: 'Layout',
			texto: "Deve ter um layout simples e limpo, encaixando 'redondo' o texto",
			ajuda: 'Exceções: posição das imagens (gosto pessoal); galerias quando o tema as exige; infocaixas em temas abstratos, conceituais, artísticos e históricos (desaconselhadas).',
			itens: [
				{ id: '8.1', texto: 'Estrutura organizada e limpa (ordem cronológica; em biografias, vida pessoal separada da carreira)' },
				{ id: '8.2', texto: 'Imagens, tabelas e caixas não invadem outras seções nem desestruturam a página' },
				{ id: '8.3', tipo: 'condicional', texto: 'Tem infocaixa, se o tipo de artigo tem uso aceito (álbuns, fauna e flora, lugares, seleções, equipes, biografias…)' },
				{ id: '8.4', texto: 'Não há seção de curiosidades (as informações estão incorporadas ao texto, com referências)' },
				{ id: '8.5', tipo: 'recomendacao', texto: 'Usa as predefinições habituais: citações, artigos principais, desambiguações, portais e navcaixas' }
			]
		},
		{
			id: '9', titulo: 'Recandidatura', ancora: 'Recandidatura',
			texto: 'Só para artigos que já foram candidatos e não foram eleitos',
			recandidatura: true,
			itens: [
				{ id: '9.1', tipo: 'condicional', texto: 'O artigo mudou em conteúdo e forma conforme as sugestões da candidatura anterior' },
				{ id: '9.2', tipo: 'condicional', texto: 'O proponente apresentou, na proposta, as mudanças relevantes que fez' },
				{ id: '9.3', tipo: 'condicional', texto: 'Passaram ao menos trinta dias desde o fim da candidatura anterior' }
			]
		}
	]
};

var OQAB = {
	id: 'OQAB',
	sigla: 'AB',
	titulo: 'Artigo bom',
	pagina: 'Wikipédia:O que é um artigo bom?',
	criterios: [
		{ id: '1', titulo: 'Redação', ancora: 'Redação', itens: [
			{ id: '1', texto: 'Redação clara, interessante, com tom enciclopédico e sem erros gramaticais e ortográficos' }
		] },
		{ id: '2', titulo: 'Abrangência', ancora: 'Abrangência', itens: [
			{ id: '2', texto: 'Trata de todos os aspectos importantes do tema, focado no tópico, sem detalhes desnecessários' }
		] },
		{ id: '3', titulo: 'Credibilidade', ancora: 'Credibilidade', itens: [
			{ id: '3', texto: 'Informações corretas e alegações (sobretudo as controversas) sustentadas por fontes credíveis, com referências que permitam confirmá-las' }
		] },
		{ id: '4', titulo: 'Imparcialidade', ancora: 'Imparcialidade', itens: [
			{ id: '4', texto: 'Apresenta o tema sem tomar partido (princípio da imparcialidade)' }
		] },
		{ id: '5', titulo: 'Estabilidade', ancora: 'Estabilidade', itens: [
			{ id: '5', texto: 'O conteúdo não muda constantemente por disputas e guerras de edição' }
		] },
		{ id: '6', titulo: 'Estilo', ancora: 'Estilo', texto: 'Em concordância com o livro de estilo', itens: [
			{ id: '6.1', texto: 'Uma pequena introdução que resume o conteúdo e prepara o leitor' },
			{ id: '6.2', texto: 'Uma clara divisão em seções e subseções' },
			{ id: '6.3', texto: 'Um sumário significativo, mas não excessivo' },
			{ id: '6.4', texto: 'As referências estão formatadas' }
		] },
		{ id: '7', titulo: 'Ilustração', ancora: 'Ilustração',
			ajuda: 'Sem imagem livre possível, excepcionalmente, conteúdo restrito; as exceções para a falta de ilustração são as mesmas dos artigos destacados.',
			itens: [
				{ id: '7', tipo: 'condicional', texto: 'Tem imagens livres, legendadas e relacionadas com o assunto' }
			] },
		{ id: '8', titulo: 'Tamanho', ancora: 'Tamanho', itens: [
			{ id: '8', texto: 'Tamanho condizente com o assunto, sem pormenores fastidiosos, remetendo a artigos relacionados para aprofundar' }
		] }
	]
};

/**
 * Item de OQAB → itens de OQAD que o garantem (todos cumpridos ou "não se aplica").
 * Pela comparação de critérios (WP:DVB): AD 1 → AB 1 (e 4), AD 4 → AB 2 e 8,
 * AD 7 → AB 3, AD 2 → AB 5, AD 5 e 8 → AB 6, AD 3 → AB 7.
 */
var CONVERSAO = {
	'1': [ '1.1', '1.1.2', '1.2', '1.3' ],
	'2': [ '4.1' ],
	'3': [ '7.1', '7.2', '7.3', '7.4', '7.5', '7.6', '7.7' ],
	'4': [ '1.1', '1.3' ],
	'5': [ '2.1' ],
	'6.1': [ '1.2', '8.1' ],
	'6.2': [ '8.1' ],
	'6.3': [ '8.1', '8.2' ],
	'6.4': [ '5.1', '7.2', '7.6', '7.7' ],
	'7': [ '3', '3.4' ],
	'8': [ '4.1', '4.1t' ]
};

eadtools.criterios = { OQAD: OQAD, OQAB: OQAB, conversao: CONVERSAO };

/** Respostas: 'sim' (cumpre), 'nao' (não cumpre), 'na' (não se aplica) ou ausente */
eadtools.checklist = {

	/** Todos os itens de uma lista de critérios, com o critério de cada um */
	itens: function ( lista, opts ) {
		var out = [];

		lista.criterios.forEach( function ( c ) {
			if ( c.recandidatura && !( opts && opts.recandidatura ) ) {
				return;
			}
			c.itens.forEach( function ( i ) {
				out.push( {
					id: i.id,
					rotulo: i.rotulo || i.id,
					texto: i.texto,
					tipo: i.tipo || 'criterio',
					criterio: c
				} );
			} );
		} );
		return out;
	},

	/**
	 * Resultado da checklist.
	 * @param {Object} lista OQAD ou OQAB
	 * @param {Object} respostas { id: 'sim'|'nao'|'na' }
	 * @return {Object} { completa, faltam: [itens sem resposta], naoCumpridos, recomendacoes, cumpridos, aprovado }
	 */
	resultado: function ( lista, respostas, opts ) {
		var r = { faltam: [], naoCumpridos: [], recomendacoes: [], cumpridos: [] };

		eadtools.checklist.itens( lista, opts ).forEach( function ( i ) {
			var v = respostas[ i.id ];

			if ( !v ) {
				// Recomendações sem resposta não impedem a conclusão
				if ( i.tipo !== 'recomendacao' ) {
					r.faltam.push( i );
				}
			} else if ( v === 'nao' ) {
				( i.tipo === 'recomendacao' ? r.recomendacoes : r.naoCumpridos ).push( i );
			} else if ( v === 'na' && i.tipo === 'criterio' ) {
				// "Não se aplica" num critério exigido conta como resposta faltando
				r.faltam.push( i );
			} else {
				r.cumpridos.push( i );
			}
		} );
		r.completa = !r.faltam.length;
		r.aprovado = r.completa && !r.naoCumpridos.length;
		return r;
	},

	/**
	 * Converte as respostas de OQAD em respostas de OQAB.
	 * @return {Object} { respostas: { idAB: 'sim' }, origem: { idAB: [ids AD] }, pendentes: { idAB: [ids AD não cumpridos] } }
	 */
	converter: function ( respostasAD, anterioresAB ) {
		var out = { respostas: {}, origem: {}, pendentes: {} };

		Object.keys( CONVERSAO ).forEach( function ( ab ) {
			var ad = CONVERSAO[ ab ],
				ok = ad.every( function ( id ) {
					return respostasAD[ id ] === 'sim' || respostasAD[ id ] === 'na';
				} ),
				// Ao menos um respondido de fato (só "não se aplica" não garante nada)
				algum = ad.some( function ( id ) {
					return respostasAD[ id ] === 'sim';
				} ),
				falhos = ad.filter( function ( id ) {
					return respostasAD[ id ] === 'nao';
				} );

			if ( anterioresAB && anterioresAB[ ab ] ) {
				out.respostas[ ab ] = anterioresAB[ ab ];
			} else if ( ok && algum ) {
				out.respostas[ ab ] = 'sim';
				out.origem[ ab ] = ad;
			}
			if ( falhos.length ) {
				out.pendentes[ ab ] = falhos;
			}
		} );
		return out;
	},

	/**
	 * Texto do comentário a partir do resultado (para a avaliação).
	 * @param {Object} lista
	 * @param {Object} res eadtools.checklist.resultado(…)
	 * @param {Object} notas { idCriterio: 'observação' }
	 */
	comentario: function ( lista, res, notas ) {
		var partes = [],
			sigla = lista.id;

		notas = notas || {};
		if ( res.aprovado ) {
			partes.push( 'Checklist de [[' + lista.pagina + '|' + sigla + ']]: todos os critérios cumpridos.' );
		} else {
			partes.push( 'Checklist de [[' + lista.pagina + '|' + sigla + ']]: não cumpre ' + res.naoCumpridos.map( function ( i ) {
				return i.rotulo + ' (' + i.criterio.titulo.toLowerCase() + ')';
			} ).join( ', ' ) + '.' );
		}
		Object.keys( notas ).forEach( function ( c ) {
			var n = String( notas[ c ] || '' ).replace( /\s+/g, ' ' ).trim(),
				crit = lista.criterios.filter( function ( x ) {
					return x.id === c;
				} )[ 0 ];

			if ( n && crit ) {
				partes.push( "'''" + sigla + ' ' + c + ' (' + crit.titulo + ")''': " + n );
			}
		} );
		if ( res.recomendacoes.length ) {
			partes.push( 'Recomendação: ' + res.recomendacoes.map( function ( i ) {
				return i.rotulo;
			} ).join( ', ' ) + '.' );
		}
		return partes.join( ' ' );
	},

	/** Números tirados do wikitexto do artigo (base dos indícios) */
	estatisticas: function ( texto ) {
		var wt = eadtools.wt,
			t = String( texto || '' ),
			semCom = wt.semComentarios( t ),
			refs = semCom.match( /<ref\b[^>/]*>[\s\S]*?<\/ref\s*>/gi ) || [],
			conteudos = {},
			repetidas = 0;

		refs.forEach( function ( r ) {
			var corpo = r.replace( /^<ref\b[^>]*>/i, '' ).replace( /<\/ref\s*>$/i, '' ).replace( /\s+/g, ' ' ).trim();

			if ( corpo ) {
				conteudos[ corpo ] = ( conteudos[ corpo ] || 0 ) + 1;
			}
		} );
		Object.keys( conteudos ).forEach( function ( k ) {
			if ( conteudos[ k ] > 1 ) {
				repetidas += conteudos[ k ] - 1;
			}
		} );
		return {
			bytes: typeof TextEncoder !== 'undefined' ? new TextEncoder().encode( t ).length : unescape( encodeURIComponent( t ) ).length,
			refs: refs.length,
			refsNomeadas: ( semCom.match( /<ref\s+name\s*=[^>]*\/>/gi ) || [] ).length,
			repetidas: repetidas,
			harv: ( semCom.match( /\{\{\s*(?:Harvnb|Harv|Sfn|Harvref)\b/gi ) || [] ).length,
			imagens: ( semCom.match( /\[\[\s*(?:Ficheiro|Arquivo|File|Imagem|Image)\s*:/gi ) || [] ).length +
				( /\|\s*(?:imagem|image|img|foto|capa)\s*=\s*[^|}\n]*\.(?:jpe?g|png|gif|svg|tiff?|webp)/i.test( semCom ) ? 1 : 0 ),
			secoes: ( semCom.match( /^==[^=].*==\s*$/gm ) || [] ).length,
			infocaixa: wt.predefinicoes( semCom ).some( function ( p ) {
				return p.nivel === 0 && /^(?:Info|Infobox|Infocaixa)\b/i.test( p.nome );
			} ),
			curiosidades: /^==+\s*(?:Curiosidades?|Trivia|Fatos curiosos)\s*==+\s*$/im.test( semCom )
		};
	},

	/**
	 * Indícios automáticos para os itens de uma lista (não respondem por ninguém).
	 * @param {Object} lista OQAD ou OQAB
	 * @param {string} texto wikitexto do artigo
	 * @param {Object} [extras] { vermelhasIntro: [títulos], reversoes: número }
	 * @return {Object} { idItem: [ { estado: 'ok'|'aviso'|'talvez', texto } ] }
	 */
	indicios: function ( lista, texto, extras ) {
		var e = eadtools.checklist.estatisticas( texto ),
			ad = lista.id === 'OQAD',
			out = {},
			kb = Math.round( e.bytes / 1024 ),
			grande = e.bytes > 194560;

		extras = extras || {};
		function add( idAD, idAB, estado, txt ) {
			var id = ad ? idAD : idAB;

			if ( id ) {
				( out[ id ] = out[ id ] || [] ).push( { estado: estado, texto: txt } );
			}
		}

		add( '4.1t', '8', grande ? 'aviso' : 'ok', 'Wikitexto com ' + kb + ' kB (o limite dos destacados é 190 kB).' );
		add( '3', '7', e.imagens ? 'ok' : 'aviso', e.imagens ? e.imagens + ' imagem(ns) no wikitexto (confira licenças e legendas).' : 'Não há imagens no wikitexto.' );
		add( '8.3', null, e.infocaixa ? 'ok' : 'talvez', e.infocaixa ? 'Há uma infocaixa.' : 'Não há infocaixa.' );
		add( '8.4', null, e.curiosidades ? 'aviso' : 'ok', e.curiosidades ? 'Há uma seção de curiosidades.' : 'Não há seção de curiosidades.' );
		add( null, '6.2', e.secoes ? 'ok' : 'aviso', e.secoes + ' seção(ões) de primeiro nível.' );
		add( null, '6.3', e.secoes > 2 ? 'ok' : 'talvez', e.secoes > 2 ? 'O sumário aparece (' + e.secoes + ' seções).' : 'Com menos de quatro títulos, o sumário não aparece.' );
		add( '7.4', '3', e.refs ? 'talvez' : 'aviso', e.refs + ' referência(s) e ' + e.refsNomeadas + ' reutilização(ões) por ref name.' );
		add( '7.5', null, e.repetidas ? 'aviso' : 'ok', e.repetidas ? e.repetidas + ' referência(s) repetida(s) com o mesmo texto (poderiam usar ref name).' : 'Nenhuma referência repetida com o mesmo texto.' );
		add( '7.7', '6.4', e.harv && e.refs > e.harv ? 'aviso' : 'talvez',
			e.harv ? e.harv + ' Harvnb/Sfn junto de ' + e.refs + ' <ref>: confira se é uma só forma de referenciação.' : 'Referências por <ref> (' + e.refs + ').' );
		if ( extras.vermelhasIntro ) {
			add( '6.3', null, extras.vermelhasIntro.length ? 'aviso' : 'ok', extras.vermelhasIntro.length ?
				'Ligações vermelhas na introdução: ' + extras.vermelhasIntro.slice( 0, 8 ).join( ', ' ) + ( extras.vermelhasIntro.length > 8 ? '…' : '' ) + '.' :
				'Nenhuma ligação vermelha na introdução.' );
		}
		if ( typeof extras.reversoes === 'number' ) {
			add( '2.1', '5', extras.reversoes > 2 ? 'aviso' : 'ok', extras.reversoes + ' edição(ões) revertida(s) ou desfeita(s) nos últimos 30 dias.' );
		}
		return out;
	}
};

}( window.eadtools ) );
