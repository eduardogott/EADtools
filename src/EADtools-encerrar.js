/**
 * EADtools — encerramento (interface)
 *
 * Numa página de candidatura aberta (EAD, ELD, EPD, ETD ou revalidação):
 * - uma faixa no topo resume a situação (prazo, último comentário, avaliações)
 *   e abre o diálogo pelo botão "Encerrar…" (também no menu de ações);
 * - o diálogo mostra as verificações de quem encerra e de quem avaliou, os
 *   resultados permitidos, os campos de cada resultado e a lista de etapas;
 * - "Revisar alterações" mostra o diff de cada página; "Encerrar" grava as
 *   etapas marcadas, uma a uma, com registro, e termina com as tarefas manuais.
 */
/* global mw, $ */
( function ( eadtools ) {
'use strict';

var wt = eadtools.wt,
	datas = eadtools.datas,
	tx = eadtools.texto,
	P = eadtools.passos;

function msg() {
	return eadtools.msg.apply( null, arguments );
}

/* ------------------------------------------------------------------ *
 * Detecção
 * ------------------------------------------------------------------ */

/**
 * A página é uma candidatura de algum processo?
 * @return {Object|null} { proc, pagina, subpagina }
 */
eadtools.detectar = function ( pagina ) {
	var t = wt.titulo( pagina ),
		achado = null;

	eadtools.ordemProcessos.some( function ( id ) {
		var proc = eadtools.processos[ id ],
			sub;

		if ( t.indexOf( proc.prefixo ) !== 0 && t.indexOf( proc.prefixo.replace( /^Wikipédia:/, 'Wikipedia:' ) ) !== 0 ) {
			return false;
		}
		sub = t.slice( proc.prefixo.length );
		if ( !sub || eadtools.naoCandidatura.test( sub ) ) {
			return true;
		}
		achado = { proc: proc, pagina: proc.prefixo + sub, subpagina: sub };
		return true;
	} );
	return achado;
};

/** Páginas avaliadas a partir da candidatura */
eadtools.assuntosDe = function ( det, cand ) {
	var proc = det.proc,
		sub = det.subpagina.replace( /\/\d+$/, '' );

	if ( proc.id === 'ETD' ) {
		return [ { titulo: proc.paginaTopico.replace( '$nome', sub ), nome: sub } ];
	}
	if ( proc.revalidacao ) {
		// Tópicos: "Tópicos destacados/X" (como aparece em {{Artigo}} e na subpágina) é do domínio Wikipédia
		var completo = function ( t ) {
			return wt.titulo( /^Tópicos (?:destacados|bons)\//.test( t ) ? 'Wikipédia:' + t : t );
		};

		return ( cand.assuntos.length ? cand.assuntos : [ sub ] ).map( function ( t ) {
			return { titulo: completo( t ), nome: P.nomeCurto( completo( t ) ) };
		} );
	}
	var titulo = cand.assuntos[ 0 ] || sub;

	if ( proc.familia === 'portal' && !/^Portal:/i.test( titulo ) ) {
		titulo = 'Portal:' + titulo;
	}
	return [ { titulo: wt.titulo( titulo ), nome: P.nomeCurto( titulo ) } ];
};

/* ------------------------------------------------------------------ *
 * Leituras auxiliares
 * ------------------------------------------------------------------ */

function nomesUsuario() {
	return wt.nomesDeUsuario( mw.config.get( 'wgNamespaceIds' ) );
}

/** Página da listagem em que o título está (busca + conferência na tabela) */
eadtools.localizarListagem = function ( titulo, prefixo ) {
	return eadtools.api.get( {
		action: 'query',
		list: 'search',
		srsearch: '"' + titulo.replace( /"/g, ' ' ) + '" prefix:' + prefixo,
		srnamespace: 4,
		srlimit: 10,
		srwhat: 'text',
		srprop: '',
		formatversion: 2
	} ).then( function ( r ) {
		var titulos = ( ( r && r.query && r.query.search ) || [] ).map( function ( s ) {
			return s.title;
		} );

		if ( !titulos.length ) {
			return null;
		}
		return eadtools.read( titulos ).then( function ( pags ) {
			var achada = null;

			titulos.some( function ( t ) {
				var p = pags[ t ];

				if ( p && p.exists && tx.linhaDoTitulo( tx.tabela( p.text ), titulo ) ) {
					achada = t;
					return true;
				}
				return false;
			} );
			return achada;
		} );
	}, function () {
		return null;
	} );
};

/** Membros de um tópico candidato ({{CTD|Nome}} ou {{CTB|Nome}}) */
eadtools.membrosTopico = function ( proc, nome ) {
	var cats = [ proc.categoriasMembros.destacado, proc.categoriasMembros.bom ];

	return $.when.apply( $, cats.map( function ( c ) {
		return eadtools.api.get( {
			action: 'query',
			list: 'categorymembers',
			cmtitle: c,
			cmprop: 'title|sortkeyprefix',
			cmlimit: 500,
			formatversion: 2
		} ).then( function ( r ) {
			return ( ( r && r.query && r.query.categorymembers ) || [] ).filter( function ( m ) {
				return wt.mesmoTitulo( m.sortkeyprefix || '', nome );
			} ).map( function ( m ) {
				return m.title;
			} );
		}, function () {
			return [];
		} );
	} ) ).then( function () {
		var todos = [];

		[].slice.call( arguments ).forEach( function ( l ) {
			( Array.isArray( l ) ? l : [] ).forEach( function ( t ) {
				if ( todos.indexOf( t ) === -1 ) {
					todos.push( t );
				}
			} );
		} );
		return todos;
	} );
};

/**
 * Versões da página (do início até agora), para conferir as contribuições.
 * @return {jQuery.Promise} [ { user, size, timestamp } ] em ordem cronológica, e .parcial
 */
eadtools.versoes = function ( titulo ) {
	var todas = [],
		d = $.Deferred();

	( function pedir( cont ) {
		eadtools.getComNovaTentativa( $.extend( {
			action: 'query',
			prop: 'revisions',
			titles: titulo,
			rvprop: 'user|size|timestamp',
			rvlimit: 'max',
			rvdir: 'newer',
			formatversion: 2
		}, cont || {} ) ).then( function ( r ) {
			var p = r && r.query && r.query.pages && r.query.pages[ 0 ];

			todas = todas.concat( ( p && p.revisions ) || [] );
			if ( r && r.continue && todas.length < eadtools.config.maxVersoes ) {
				// Uma pausa curta entre as páginas do histórico, para não sobrecarregar a API
				eadtools.wait( 250 ).then( function () {
					pedir( r.continue );
				} );
			} else {
				todas.parcial = !!( r && r.continue );
				d.resolve( todas );
			}
		}, function () {
			todas.parcial = true;
			d.resolve( todas );
		} );
	}() );
	return d.promise();
};

/**
 * Bytes acrescentados por usuário até uma data (só diferenças positivas) e o tamanho da página nela.
 * Aproximação do critério "não ter adicionado mais de um terço do conteúdo".
 */
eadtools.contribuicoes = function ( versoes, ate ) {
	var porUsuario = {},
		anterior = 0,
		tamanho = 0;

	( versoes || [] ).forEach( function ( v ) {
		var t = new Date( v.timestamp );

		if ( ate && t > ate ) {
			return;
		}
		var delta = ( v.size || 0 ) - anterior,
			u = wt.titulo( v.user || '' );

		anterior = v.size || 0;
		tamanho = anterior;
		porUsuario[ u ] = porUsuario[ u ] || { edicoes: 0, bytes: 0 };
		porUsuario[ u ].edicoes++;
		if ( delta > 0 ) {
			porUsuario[ u ].bytes += delta;
		}
	} );
	return { porUsuario: porUsuario, tamanho: tamanho };
};

/**
 * Lista pronta de proponentes de candidaturas aprovadas (gerada por
 * ferramentas/gerar-proponentes.js e publicada em eadtools.config.proponentesPage).
 * Resolve com { atualizado, proponentes: { usuário: [ páginas ] } } ou null
 * (página ausente ou inválida). Lida uma vez por carregamento.
 */
eadtools.listaProponentes = function () {
	if ( !eadtools.listaProponentesPromessa ) {
		eadtools.listaProponentesPromessa = eadtools.read( [ eadtools.config.proponentesPage ] ).then( function ( pags ) {
			var p = pags[ eadtools.config.proponentesPage ];

			return p && p.exists ? eadtools.lerListaProponentes( p.text ) : null;
		}, function () {
			return $.Deferred().resolve( null ).promise();
		} );
	}
	return eadtools.listaProponentesPromessa;
};

/** JSON da lista → { atualizado, proponentes } com os nomes normalizados (os "manuais" somados), ou null */
eadtools.lerListaProponentes = function ( texto ) {
	var dados,
		out = {};

	try {
		dados = JSON.parse( texto );
	} catch ( e ) {
		return null;
	}
	if ( !dados || typeof dados.proponentes !== 'object' ) {
		return null;
	}
	var renomeacoes = {};

	// Nomes antigos (renomeações que o gerador encontrou) passam para o atual, em cadeia
	Object.keys( dados.renomeacoes || {} ).forEach( function ( u ) {
		renomeacoes[ wt.titulo( u ) ] = wt.titulo( dados.renomeacoes[ u ] );
	} );
	function atual( nome ) {
		var n = wt.titulo( nome ),
			passos = 0;

		while ( renomeacoes[ n ] && renomeacoes[ n ] !== n && passos++ < 20 ) {
			n = renomeacoes[ n ];
		}
		return n;
	}
	[ dados.proponentes, dados.manuais || {} ].forEach( function ( grupo ) {
		Object.keys( grupo ).forEach( function ( u ) {
			var k = atual( u ),
				v = grupo[ u ];

			out[ k ] = ( out[ k ] || [] ).concat( Array.isArray( v ) ? v : [ v ] );
		} );
	} );
	return { atualizado: dados.atualizado || null, proponentes: out };
};

/**
 * O usuário propôs alguma candidatura aprovada? Primeiro na lista pronta de
 * proponentes; se não estiver lá, na busca das categorias de aprovadas.
 * Resolve com { pagina, fonte: 'lista'|'busca'|'guardada', atualizado }, null
 * (não encontrado; { lista } diz se a lista foi lida) ou undefined (a busca falhou).
 */
eadtools.propostasAprovadas = function ( usuario ) {
	var chave = 'eadtools-aprovada-' + usuario,
		guardada = mw.storage.get( chave );

	if ( guardada ) {
		return $.Deferred().resolve( { pagina: guardada, fonte: 'guardada' } ).promise();
	}
	return eadtools.listaProponentes().then( function ( lista ) {
		var naLista = lista && lista.proponentes[ wt.titulo( usuario ) ];

		if ( naLista && naLista.length ) {
			return { pagina: naLista[ 0 ], fonte: 'lista', atualizado: lista.atualizado };
		}
		return buscarAprovada( usuario ).then( function ( pagina ) {
			if ( pagina ) {
				mw.storage.set( chave, pagina, 30 * 24 * 60 * 60 );
				return { pagina: pagina, fonte: 'busca' };
			}
			// Sem a lista, como antes: null (nada) ou undefined (a busca falhou)
			return lista ? { nenhuma: true, lista: lista, buscaFalhou: pagina === undefined } : pagina;
		} );
	} );
};

/** Busca nas categorias de candidaturas aprovadas: título, null (nada) ou undefined (falha) */
function buscarAprovada( usuario ) {
	return eadtools.api.get( {
		action: 'query',
		list: 'search',
		srsearch: 'insource:"' + usuario.replace( /"/g, ' ' ) + '" incategory:' + eadtools.paginas.categoriasAprovadas.map( function ( c ) {
			return '"' + c.replace( / /g, '_' ) + '"';
		} ).join( '|' ),
		srnamespace: 4,
		srlimit: 50,
		srprop: '',
		formatversion: 2
	} ).then( function ( r ) {
		var titulos = ( ( r && r.query && r.query.search ) || [] ).map( function ( s ) {
			return s.title;
		} );

		if ( !titulos.length ) {
			return null;
		}
		return eadtools.read( titulos ).then( function ( pags ) {
			var achada = null;

			titulos.some( function ( t ) {
				var p = pags[ t ],
					c = p && p.exists && eadtools.candidatura.ler( p.text, { nomes: nomesUsuario() } );

				if ( c && c.proponente && wt.mesmoTitulo( c.proponente, usuario ) ) {
					achada = t;
					return true;
				}
				return false;
			} );
			return achada;
		} );
	}, function () {
		return $.Deferred().resolve( undefined ).promise();
	} );
}

/* ------------------------------------------------------------------ *
 * Preparação dos dados da candidatura
 * ------------------------------------------------------------------ */

eadtools.preparar = function ( det, textoCandidatura ) {
	var proc = det.proc,
		cand = eadtools.candidatura.ler( textoCandidatura, { titulo: det.pagina, processo: proc.id, nomes: nomesUsuario() } ),
		assuntos = eadtools.assuntosDe( det, cand ),
		titulos = [ proc.lista ];

	assuntos.forEach( function ( a ) {
		titulos.push( a.titulo, P.discussaoDe( a.titulo ) );
	} );

	return eadtools.read( titulos ).then( function ( pags ) {
		var dados = {
			proc: proc,
			pagina: det.pagina,
			subpagina: det.subpagina,
			cand: cand,
			textoCandidatura: textoCandidatura,
			lista: pags[ proc.lista ],
			assuntos: assuntos.map( function ( a ) {
				var p = pags[ a.titulo ] || {},
					d = pags[ P.discussaoDe( a.titulo ) ] || {},
					estatuto = p.exists ? tx.estatutoDaPagina( p.text ) : null;

				if ( !estatuto && p.exists && /^Wikipédia:Tópicos destacados\//.test( a.titulo ) ) {
					estatuto = /\|\s*estatuto\s*=\s*bom/i.test( p.text ) ? 'TB' : 'TD';
				}
				return $.extend( a, {
					existe: !!p.exists,
					texto: p.text || '',
					revid: p.revid,
					estatuto: estatuto,
					item: p.pageprops && p.pageprops.wikibase_item,
					imagem: ( p.pageprops && p.pageprops.page_image_free ) || wt.primeiraImagem( p.text || '' ),
					discussao: { titulo: d.title || P.discussaoDe( a.titulo ), existe: !!d.exists, texto: d.text || '' }
				} );
			} )
		};

		dados.tema = proc.temas && dados.lista && dados.lista.exists ? tx.temaNaLista( dados.lista.text, dados.assuntos[ 0 ].titulo ) : null;

		if ( proc.id === 'ETD' ) {
			return eadtools.membrosTopico( proc, dados.assuntos[ 0 ].nome ).then( function ( m ) {
				dados.membros = m;
				return dados;
			} );
		}
		return dados;
	} );
};

/* ------------------------------------------------------------------ *
 * Faixa no topo da candidatura
 * ------------------------------------------------------------------ */

function diasTexto( d, agora ) {
	var dias = Math.floor( Math.abs( datas.dias( d, agora ) ) );

	return dias === 0 ? msg( 'faixa-hoje' ) : msg( 'faixa-dias', dias );
}

function resumoContagem( cand, proc ) {
	var c = cand.contagem;

	if ( proc.revalidacao ) {
		return msg( 'faixa-contagem-rad', c.manter, c.remover, c.mudar );
	}
	return msg( 'faixa-contagem', c.apoio, c.bom, c.contra );
}

/**
 * Botões extras da faixa: { rotulo, acao( det, cand ), mostrar( det, cand ), classe,
 * menu: { rotulo, dica, id } } (o menu entra no menu de ações da página)
 */
eadtools.botoesFaixa = eadtools.botoesFaixa || [];

eadtools.faixa = function ( det, cand ) {
	var agora = new Date(),
		$f = $( '<div id="eadtools-faixa" class="eadtools-faixa"></div>' ),
		partes = [];

	if ( cand.prazo ) {
		partes.push( agora >= cand.prazo ?
			msg( 'faixa-prazo-passou', datas.data( cand.prazo ), diasTexto( cand.prazo, agora ) ) :
			msg( 'faixa-prazo-falta', datas.data( cand.prazo ), diasTexto( cand.prazo, agora ) ) );
	}
	if ( cand.ultimoComentario ) {
		partes.push( msg( 'faixa-ultimo-comentario', diasTexto( cand.ultimoComentario, agora ) ) );
	}
	partes.push( resumoContagem( cand, det.proc ) );

	$f.append(
		$( '<span class="eadtools-marca"></span>' ).text( msg( 'core-nome' ) ),
		eadtools.config.dryRun ? $( '<span class="ui-state-highlight ui-corner-all eadtools-simulacao"></span>' ).text( msg( 'core-simulacao' ) ) : null,
		$( '<span class="eadtools-faixa-texto"></span>' ).text( det.proc.nome + ' · ' + partes.join( ' · ' ) ),
		$( '<button type="button" class="eadtools-botao-encerrar"></button>' ).text( msg( 'faixa-encerrar' ) ).on( 'click', function () {
			eadtools.abrir( det );
		} ),
		$( '<a class="eadtools-faixa-prefs" href="#"></a>' ).text( msg( 'faixa-preferencias' ) ).on( 'click', function ( e ) {
			e.preventDefault();
			eadtools.abrirPreferencias();
		} )
	);
	// Outros módulos (como a avaliação) acrescentam botões antes do "Encerrar…"
	eadtools.botoesFaixa.forEach( function ( b ) {
		if ( !b.mostrar || b.mostrar( det, cand ) ) {
			$( '<button type="button"></button>' ).addClass( 'eadtools-botao-faixa ' + ( b.classe || '' ) ).text( b.rotulo ).on( 'click', function () {
				b.acao( det, cand );
			} ).insertBefore( $f.find( '.eadtools-botao-encerrar' ) );
		}
	} );
	$( '#eadtools-faixa' ).remove();
	$( '#mw-content-text' ).first().prepend( $f );
	$f.find( '.eadtools-botao-faixa' ).button();
	$f.find( '.eadtools-botao-encerrar' ).button().addClass( 'ui-button-blue' );
	return $f;
};

/* ------------------------------------------------------------------ *
 * Diálogo
 * ------------------------------------------------------------------ */

/** Tabela "Situação" */
function tabelaSituacao( dados, agora ) {
	var cand = dados.cand,
		proc = dados.proc,
		$t = $( '<table class="wikitable eadtools-situacao"></table>' ),
		$b = $( '<tbody></tbody>' ).appendTo( $t );

	function linha( rot, conteudo, estado ) {
		$( '<tr></tr>' ).append(
			$( '<th scope="row"></th>' ).text( rot ),
			$( '<td></td>' ).append( estado ? eadtools.ui.mark( estado ) : null, ' ', eadtools.ui.t( conteudo ) )
		).appendTo( $b );
	}

	linha( msg( 'sit-processo' ), proc.nome );
	linha( msg( 'sit-pagina' ), dados.assuntos.length > 3 ?
		msg( 'sit-paginas', dados.assuntos.length ) :
		$( '<span></span>' ).append( dados.assuntos.reduce( function ( acc, a, i ) {
			// Lista plana: o jQuery não aceita listas aninhadas em .append()
			return acc.concat( eadtools.ui.t( [ i ? ', ' : '', eadtools.ui.link( a.titulo ), a.estatuto ? ' (' + a.estatuto + ')' : '' ] ).filter( Boolean ) );
		}, [] ) ) );
	if ( !proc.revalidacao ) {
		linha( msg( 'sit-indicacao' ), cand.indicacao ? msg( 'sit-indicacao-' + cand.indicacao ) : msg( 'sit-indicacao-indefinida' ), cand.indicacao ? null : 'aviso' );
	}
	linha( msg( 'sit-proponente' ), cand.proponente || '?' );
	if ( cand.prazo ) {
		linha( msg( 'sit-prazo', proc.dias ),
			datas.dataHora( cand.prazo ) + ' — ' + ( agora >= cand.prazo ? msg( 'sit-prazo-passou', diasTexto( cand.prazo, agora ) ) : msg( 'sit-prazo-falta', diasTexto( cand.prazo, agora ) ) ) +
			( cand.prazoAproximado ? ' ' + msg( 'sit-aproximado' ) : '' ),
			agora >= cand.prazo ? 'ok' : 'erro' );
	} else {
		linha( msg( 'sit-prazo', proc.dias ), msg( 'sit-prazo-desconhecido' ), 'aviso' );
	}
	if ( cand.ultimoComentario ) {
		var dias = datas.dias( cand.ultimoComentario, agora ),
			lim = proc.diasSemComentario;

		linha( msg( 'sit-ultimo' ), datas.dataHora( cand.ultimoComentario ) + ' — ' + diasTexto( cand.ultimoComentario, agora ) +
			( lim ? ' ' + msg( dias >= lim ? 'sit-ultimo-ok' : 'sit-ultimo-recente', lim ) : '' ), lim ? ( dias >= lim ? 'ok' : 'aviso' ) : null );
	}
	var apoios = cand.contagem.apoio + cand.contagem.bom;

	linha( msg( 'sit-avaliacoes' ), resumoContagem( cand, proc ) + ( cand.riscados ? ' ' + msg( 'sit-riscados', cand.riscados ) : '' ),
		proc.apoiosMinimos ? ( apoios >= proc.apoiosMinimos ? 'ok' : 'aviso' ) : null );
	if ( proc.apoiosMinimos ) {
		linha( msg( 'sit-minimo' ), msg( 'sit-minimo-texto', proc.apoiosMinimos ), apoios >= proc.apoiosMinimos ? 'ok' : 'aviso' );
	}
	if ( proc.quorum ) {
		var part = cand.participantes.filter( function ( p ) {
			return !cand.proponente || !wt.mesmoTitulo( p.usuario, cand.proponente );
		} ).length;

		linha( msg( 'sit-quorum' ), msg( 'sit-quorum-texto', part, proc.quorum ), part >= proc.quorum ? 'ok' : 'erro' );
	}
	return $t;
}

/** Lista de verificações de quem encerra (preenchida aos poucos) */
function verificacoesEncerrador( dados, $alvo ) {
	var usuario = mw.user.getName() || '',
		cand = dados.cand,
		$ul = $( '<ul class="eadtools-verificacoes"></ul>' ).appendTo( $alvo ),
		itens = {};

	function item( id, texto, estado ) {
		var $li = itens[ id ] || $( '<li></li>' ).appendTo( $ul );

		itens[ id ] = $li;
		$li.empty().append( eadtools.ui.mark( estado ), ' ', eadtools.ui.t( texto ) );
	}

	item( 'direito', msg( 'ver-autorrevisor' ), eadtools.can( 'autopatrol' ) ? 'ok' : 'erro' );
	item( 'proponente', msg( 'ver-nao-proponente' ), cand.proponente && wt.mesmoTitulo( cand.proponente, usuario ) ? 'erro' : ( cand.proponente ? 'ok' : 'talvez' ) );
	item( 'participou', msg( 'ver-nao-participou' ), cand.participantes.some( function ( p ) {
		return wt.mesmoTitulo( p.usuario, usuario );
	} ) ? 'erro' : 'ok' );
	item( 'aprovada', msg( 'ver-aprovada-buscando' ), 'talvez' );
	item( 'contribuicoes', msg( 'ver-contribuicoes-buscando' ), 'talvez' );

	if ( !usuario ) {
		// Sem sessão (só faz sentido no modo de simulação): nada a buscar
		item( 'aprovada', msg( 'ver-sem-sessao' ), 'talvez' );
		return item;
	}
	eadtools.propostasAprovadas( usuario ).then( function ( r ) {
		if ( r && r.pagina ) {
			item( 'aprovada', $( '<span></span>' ).append(
				eadtools.ui.t( msg( 'ver-aprovada-sim' ) ), ' ',
				eadtools.ui.link( r.pagina, wt.titulo( r.pagina ).replace( /^Wikipédia:Escolha d[oa] \S+ em destaque\//, '' ) ),
				r.fonte === 'lista' ? eadtools.ui.t( ' ' + msg( 'ver-aprovada-da-lista', r.atualizado || '?' ) ) : null
			), 'ok' );
		} else if ( r && r.lista ) {
			item( 'aprovada', msg( r.buscaFalhou ? 'ver-aprovada-nao-lista-erro' : 'ver-aprovada-nao-lista', r.lista.atualizado || '?' ), 'aviso' );
		} else {
			item( 'aprovada', msg( r === undefined ? 'ver-aprovada-erro' : 'ver-aprovada-nao' ), 'aviso' );
		}
	} );
	return item;
}

/** Tabela dos avaliadores: avaliação, grupo e parcela do conteúdo (preenchida depois) */
function tabelaAvaliadores( dados, $alvo, itemEncerrador ) {
	var cand = dados.cand,
		usuario = mw.user.getName() || '',
		nomes = cand.participantes.map( function ( p ) {
			return p.usuario;
		} ),
		$t = $( '<table class="wikitable eadtools-avaliadores"></table>' ).appendTo( $alvo ),
		$b = $( '<tbody></tbody>' ),
		linhas = {};

	$t.append( $( '<thead></thead>' ).append( $( '<tr></tr>' ).append(
		$( '<th></th>' ).text( msg( 'av-usuario' ) ),
		$( '<th></th>' ).text( msg( 'av-avaliacao' ) ),
		$( '<th></th>' ).text( msg( 'av-estendido' ) ),
		$( '<th></th>' ).text( msg( 'av-conteudo' ) )
	) ), $b );

	cand.participantes.forEach( function ( p ) {
		var votos = p.votos.map( function ( v ) {
			return msg( 'voto-' + v );
		} ).join( ', ' );

		linhas[ p.usuario ] = {
			$grupo: $( '<td></td>' ).append( eadtools.ui.mark( 'talvez' ) ),
			$conteudo: $( '<td></td>' ).append( eadtools.ui.mark( 'talvez' ) )
		};
		$( '<tr></tr>' ).append(
			$( '<td></td>' ).append( eadtools.ui.link( 'Especial:Contribuições/' + p.usuario, p.usuario ),
				eadtools.ui.t( cand.proponente && wt.mesmoTitulo( p.usuario, cand.proponente ) ? ' ' + msg( 'av-proponente' ) : '' ) ),
			$( '<td></td>' ).text( votos || msg( 'av-sem-avaliacao' ) ),
			linhas[ p.usuario ].$grupo,
			linhas[ p.usuario ].$conteudo
		).appendTo( $b );
	} );
	if ( !nomes.length ) {
		$b.append( $( '<tr></tr>' ).append( $( '<td colspan="4"></td>' ).text( msg( 'av-ninguem' ) ) ) );
	}

	// Grupos (autoconfirmado estendido = direito "extendedconfirmed")
	if ( nomes.length ) {
		eadtools.api.get( {
			action: 'query',
			list: 'users',
			ususers: nomes.slice( 0, 50 ).join( '|' ),
			usprop: 'rights|editcount|registration',
			formatversion: 2
		} ).then( function ( r ) {
			( ( r && r.query && r.query.users ) || [] ).forEach( function ( u ) {
				var l = linhas[ wt.titulo( u.name ) ],
					ok = ( u.rights || [] ).indexOf( 'extendedconfirmed' ) !== -1;

				if ( l ) {
					l.$grupo.empty().append( eadtools.ui.mark( ok ? 'ok' : 'erro' ), ' ', ok ? msg( 'av-sim' ) : msg( 'av-nao' ) );
				}
			} );
		} );
	}

	// Conteúdo acrescentado ao artigo (até um mês antes do início, para quem avaliou)
	var a = dados.assuntos[ 0 ];

	if ( !a || !a.existe || dados.assuntos.length > 1 ) {
		Object.keys( linhas ).forEach( function ( k ) {
			linhas[ k ].$conteudo.empty().text( '—' );
		} );
		itemEncerrador( 'contribuicoes', msg( 'ver-contribuicoes-nao-aplica' ), 'talvez' );
		return;
	}
	eadtools.versoes( a.titulo ).then( function ( versoes ) {
		var corte = cand.inicio ? datas.somarDias( cand.inicio, -30 ) : null,
			ate = eadtools.contribuicoes( versoes, corte ),
			total = eadtools.contribuicoes( versoes, null ),
			eu = total.porUsuario[ wt.titulo( usuario ) ];

		Object.keys( linhas ).forEach( function ( k ) {
			var c = ate.porUsuario[ k ],
				parcela = c && ate.tamanho ? c.bytes / ate.tamanho : 0;

			linhas[ k ].$conteudo.empty().append(
				eadtools.ui.mark( parcela > 1 / 3 ? 'erro' : 'ok' ), ' ',
				eadtools.ui.t( c ? msg( 'av-parcela', Math.round( parcela * 100 ), c.edicoes ) : msg( 'av-nenhuma' ) ) );
		} );
		if ( !usuario ) {
			itemEncerrador( 'contribuicoes', msg( 'ver-sem-sessao' ), 'talvez' );
		} else if ( !eu && versoes.parcial ) {
			// Histórico lido em parte: as edições de quem encerra são contadas direto (rvuser)
			eadtools.getComNovaTentativa( { action: 'query', prop: 'revisions', titles: a.titulo, rvuser: usuario, rvprop: 'ids', rvlimit: 'max', formatversion: 2 } ).then( function ( r ) {
				var pg = r && r.query && r.query.pages && r.query.pages[ 0 ],
					n = ( ( pg && pg.revisions ) || [] ).length;

				itemEncerrador( 'contribuicoes', n ? msg( 'ver-contribuicoes-contadas', n ) : msg( 'ver-contribuicoes-nenhuma' ), n ? 'aviso' : 'ok' );
			}, function () {
				itemEncerrador( 'contribuicoes', msg( 'ver-contribuicoes-nao-aplica' ), 'talvez' );
			} );
		} else if ( !eu ) {
			itemEncerrador( 'contribuicoes', msg( 'ver-contribuicoes-nenhuma' ) + ( versoes.parcial ? ' ' + msg( 'ver-parcial' ) : '' ), 'ok' );
		} else {
			var p = total.tamanho ? eu.bytes / total.tamanho : 0;

			itemEncerrador( 'contribuicoes', msg( 'ver-contribuicoes-algumas', eu.edicoes, Math.round( p * 100 ) ) + ( versoes.parcial ? ' ' + msg( 'ver-parcial' ) : '' ),
				p >= 0.1 ? 'erro' : 'aviso' );
		}
	} );
}

/** Seções e subtítulos de um repertório, para os menus */
function menusRepertorio( titulo, temaPadrao ) {
	var $sec = eadtools.ui.select( [ { value: '', label: msg( 'campo-carregando' ) } ] ),
		$sub = eadtools.ui.select( [ { value: '', label: msg( 'campo-sub-inicio' ) } ] ),
		secoes = [];

	function preencherSubs() {
		var s = secoes.filter( function ( x ) {
			return x.titulo === $sec.val();
		} )[ 0 ];

		$sub.empty();
		$( '<option>' ).val( '' ).text( msg( 'campo-sub-inicio' ) ).appendTo( $sub );
		( s ? s.subs : [] ).forEach( function ( x ) {
			$( '<option>' ).val( x.titulo ).text( x.titulo ).appendTo( $sub );
		} );
	}

	var pronto = eadtools.read( [ titulo ] ).then( function ( pags ) {
		var p = pags[ titulo ],
			padrao = p && p.exists && temaPadrao ? tx.secaoDoTema( p.text, temaPadrao ) : null;

		secoes = p && p.exists ? tx.secoes( p.text ) : [];
		$sec.empty();
		$( '<option>' ).val( '' ).text( msg( 'campo-secao-nenhuma' ) ).appendTo( $sec );
		secoes.forEach( function ( s ) {
			$( '<option>' ).val( s.titulo ).text( s.titulo ).prop( 'selected', s.titulo === padrao ).appendTo( $sec );
		} );
		preencherSubs();
	} );

	$sec.on( 'change', preencherSubs );
	return { $sec: $sec, $sub: $sub, pronto: pronto };
}

/** Lê "25 de novembro" (ano deduzido: a data mais próxima a partir de hoje) */
function lerDataCurta( s, agora ) {
	var dm = datas.lerDiaMes( s ),
		d;

	if ( !dm ) {
		return null;
	}
	d = new Date( Date.UTC( agora.getUTCFullYear(), dm.mes, dm.dia ) );
	if ( datas.dias( d, agora ) > 60 ) {
		d = new Date( Date.UTC( agora.getUTCFullYear() + 1, dm.mes, dm.dia ) );
	}
	return d;
}

/**
 * Abre o diálogo de encerramento.
 * @param {Object} det { proc, pagina, subpagina }
 */
eadtools.abrir = function ( det ) {
	var $carregando = eadtools.ui.dialog( {
		title: msg( 'dlg-titulo', det.proc.id ),
		content: $( '<p></p>' ).text( msg( 'dlg-carregando' ) ),
		buttons: []
	} );

	eadtools.read( [ det.pagina ] ).then( function ( pags ) {
		var p = pags[ det.pagina ];

		if ( !p || !p.exists ) {
			throw new Error( msg( 'erro-pagina-inexistente', det.pagina ) );
		}
		return eadtools.preparar( det, p.text );
	} ).then( function ( dados ) {
		eadtools.ui.close( $carregando );
		formulario( dados );
	}, function ( code, data ) {
		eadtools.ui.close( $carregando );
		eadtools.noteError( eadtools.errorText( code, data ) );
		eadtools.fail( code, data );
	} );
};

function formulario( dados ) {
	var proc = dados.proc,
		cand = dados.cand,
		agora = new Date(),
		a = dados.assuntos[ 0 ],
		possiveis = P.resultadosPossiveis( dados, agora ),
		$form = $( '<div class="eadtools-encerrar"></div>' ),
		$campos = $( '<div class="eadtools-campos"></div>' ),
		$etapas = $( '<div class="eadtools-etapas"></div>' ),
		campos = {},
		desmarcadas = {},
		$dlg,
		radios = [],
		espera = null,
		passosAtuais = [];

	if ( cand.fechada && !cand.aberta ) {
		$form.append( eadtools.ui.message( 'error', msg( 'erro-ja-encerrada' ) ) );
	}
	if ( eadtools.config.dryRun ) {
		$form.append( eadtools.ui.message( 'highlight', msg( 'dlg-simulacao' ) ) );
	}

	// Situação, verificações e avaliadores
	$form.append( $( '<h3></h3>' ).text( msg( 'dlg-situacao' ) ), tabelaSituacao( dados, agora ) );
	var $ver = $( '<div></div>' );

	$form.append( $( '<h3></h3>' ).text( msg( 'dlg-quem-encerra' ) ), $ver );
	var itemEnc = verificacoesEncerrador( dados, $ver );

	$form.append( $( '<h3></h3>' ).text( msg( 'dlg-avaliadores' ) ) );
	var $av = $( '<div class="eadtools-avaliadores-caixa"></div>' ).appendTo( $form );

	tabelaAvaliadores( dados, $av, itemEnc );
	$form.append( $( '<p class="eadtools-help"></p>' ).text( msg( 'dlg-avaliadores-ajuda' ) ) );

	// Resultado
	$form.append( $( '<h3></h3>' ).text( msg( 'dlg-resultado' ) ) );
	if ( cand.prazo && agora < cand.prazo ) {
		$form.append( eadtools.ui.message( 'highlight', msg( 'dlg-antes-do-prazo' ) ) );
	}
	var $res = $( '<div class="eadtools-resultados"></div>' ).appendTo( $form ),
		nomeGrupo = eadtools.ui.id( 'res' );

	possiveis.forEach( function ( r ) {
		var cb = eadtools.ui.checkbox( P.rotulo( r, proc.familia ).replace( /^./, function ( c ) {
			return c.toUpperCase();
		} ), false, 'radio', nomeGrupo );

		cb.$input.val( r ).on( 'change', mudarResultado );
		radios.push( cb );
		$res.append( cb.$element );
	} );
	$form.append( $campos, $( '<h3></h3>' ).text( msg( 'dlg-etapas' ) ), $etapas );

	var confirma = eadtools.ui.checkbox( msg( 'dlg-confirmo' ), false );

	confirma.$input.on( 'change', atualizarBotoes );
	$form.append( confirma.$element,
		$( '<p class="eadtools-help"></p>' ).append( msg( 'dlg-ajuda' ), ' ', eadtools.ui.link( proc.instrucoes, msg( 'dlg-instrucoes' ) ),
			' · ', eadtools.ui.link( eadtools.config.docPage, msg( 'dlg-documentacao' ) ),
			' · ', eadtools.ui.link( eadtools.config.reportPage, msg( 'dlg-relatar' ), { action: 'edit', section: 'new' } ) ) );

	function resultado() {
		var r = null;

		radios.forEach( function ( cb ) {
			if ( cb.isChecked() ) {
				r = cb.$input.val();
			}
		} );
		return r;
	}

	function campo( id, rot, $c, ajuda ) {
		campos[ id ] = $c;
		$campos.append( eadtools.ui.row( rot, $c, ajuda ) );
		$c.on( 'change input', replanejar );
		return $c;
	}

	function mudarResultado() {
		var r = resultado(),
			est = proc.estatutoDe && proc.estatutoDe[ r ] && eadtools.estatutos[ proc.estatutoDe[ r ] ],
			promo = r === 'destacado' || r === 'bom';

		$campos.empty();
		campos = {};
		desmarcadas = {};
		if ( !r ) {
			return;
		}
		if ( r !== 'interrompida' ) {
			var sug = eadtools.conclusoes[ r ] ? eadtools.conclusoes[ r ].replace( '$1', P.rotulo( r, proc.familia ) ) : '';

			campo( 'conclusao', msg( 'campo-conclusao' ), eadtools.ui.textarea( sug, 3 ), msg( 'campo-conclusao-ajuda' ) );
		} else {
			campo( 'motivo', msg( 'campo-motivo' ), eadtools.ui.text( '', msg( 'campo-motivo-exemplo' ) ), msg( 'campo-motivo-ajuda' ) );
			campo( 'conclusao', msg( 'campo-conclusao-opcional' ), eadtools.ui.textarea( '', 2 ) );
		}
		if ( promo && proc.familia !== 'topico' ) {
			campo( 'forma', msg( 'campo-forma' ), eadtools.ui.text( proc.familia === 'portal' ? '[[' + a.titulo + '|' + a.nome + ']]' : '[[' + a.titulo + ']]' ), msg( 'campo-forma-ajuda' ) );
		}
		if ( promo && est ) {
			var m = menusRepertorio( est.repertorio, dados.tema );

			campo( 'secao', msg( 'campo-secao', est.repertorio ), m.$sec );
			campo( 'sub', msg( 'campo-sub' ), m.$sub );
			m.pronto.then( replanejar );
		}
		if ( r === 'destacado' && est && est.listagemFormato === 'espera' ) {
			// As semanas da espera podem já estar na listagem do ano seguinte
			var ano = agora.getUTCFullYear() + 1;

			campo( 'dataEspera', msg( 'campo-data-espera' ), eadtools.ui.text( '', msg( 'campo-carregando' ) ), msg( 'campo-data-espera-ajuda' ) );
			eadtools.read( P.titulosListagem( est.listagem, ano ).slice( 0, 4 ) ).then( function ( pags ) {
				espera = P.situacaoEspera( pags, ano, agora, est.listagem );
				if ( espera && campos.dataEspera && !campos.dataEspera.val() ) {
					campos.dataEspera.val( datas.dataCurta( espera.proximaData ) );
					replanejar();
				}
			} );
		}
		if ( promo && est && est.arquivo ) {
			campo( 'resumo', msg( 'campo-resumo' ), eadtools.ui.textarea( wt.resumoIntroducao( a.texto ), 6 ), msg( 'campo-resumo-ajuda' ) );
			campo( 'imagem', msg( 'campo-imagem' ), eadtools.ui.text( est.arquivoFormato === 'AD' || est.arquivoFormato === 'LB' ? a.imagem : '' ), msg( 'campo-imagem-ajuda' ) );
		}
		if ( promo && est && est.aleatorioPortal ) {
			campo( 'imagemPortal', msg( 'campo-imagem-portal' ), eadtools.ui.text( a.imagem ), msg( 'campo-imagem-portal-ajuda' ) );
		}
		if ( proc.revalidacao && ( r === 'removido' || r === 'rebaixado' ) && dados.assuntos.length === 1 ) {
			var e0 = eadtools.estatutos[ a.estatuto ];

			if ( e0 && e0.exPagina ) {
				var mx = menusRepertorio( e0.exPagina, null );

				campo( 'exSecao', msg( 'campo-secao', e0.exPagina ), mx.$sec );
				campo( 'exSub', msg( 'campo-sub' ), mx.$sub );
			}
			if ( r === 'rebaixado' && e0 && e0.rebaixa ) {
				var mb = menusRepertorio( eadtools.estatutos[ e0.rebaixa ].repertorio, null );

				campo( 'bomSecao', msg( 'campo-secao', eadtools.estatutos[ e0.rebaixa ].repertorio ), mb.$sec );
				campo( 'bomSub', msg( 'campo-sub' ), mb.$sub );
			}
		}
		var temWikidata = ( promo && est && est.emblema ) || ( proc.revalidacao && r !== 'mantido' && r !== 'interrompida' );

		if ( temWikidata ) {
			var wd = eadtools.ui.checkbox( msg( 'campo-wikidata' ), eadtools.config.wikidata );

			campos.wikidata = wd.$input;
			wd.$input.on( 'change', replanejar );
			$campos.append( wd.$element );
		}
		preparoExtra( r ).then( replanejar );
		replanejar();
	}

	/** Leituras que dependem do resultado (listagem antiga do AB, listagens originais da revalidação) */
	var extras = {};

	function preparoExtra( r ) {
		var promessas = [];

		if ( r === 'destacado' && a.estatuto && eadtools.estatutos[ a.estatuto ] && eadtools.estatutos[ a.estatuto ].nivel === 'bom' && !extras.anterior ) {
			var ab = eadtools.estatutos[ a.estatuto ];

			extras.anterior = eadtools.localizarListagem( a.titulo, ab.listagem.replace( ' $ano', '' ) ).then( function ( t ) {
				dados.listagemAnterior = t ? { titulo: t } : null;
			} );
		}
		if ( extras.anterior ) {
			promessas.push( extras.anterior );
		}
		if ( proc.revalidacao && r !== 'interrompida' && !extras.originais ) {
			extras.originais = dados.assuntos.slice( 0, 15 ).reduce( function ( prev, x ) {
				return prev.then( function () {
					var e = eadtools.estatutos[ x.estatuto ];

					if ( !e || !e.listagem ) {
						return null;
					}
					return eadtools.localizarListagem( x.titulo, e.listagem.replace( ' $ano', '' ) ).then( function ( t ) {
						x.listagemOriginal = t;
					} );
				} );
			}, $.Deferred().resolve().promise() );
		}
		if ( extras.originais ) {
			promessas.push( extras.originais );
		}
		return $.when.apply( $, promessas );
	}

	function escolha() {
		var r = resultado(),
			v = function ( id ) {
				return campos[ id ] ? String( campos[ id ].val() || '' ) : '';
			};

		return {
			resultado: r,
			agora: agora,
			conclusao: v( 'conclusao' ),
			motivo: v( 'motivo' ),
			forma: v( 'forma' ) || null,
			secao: v( 'secao' ) || null,
			sub: v( 'sub' ) || null,
			dataEspera: campos.dataEspera ? lerDataCurta( v( 'dataEspera' ), agora ) : null,
			resumo: v( 'resumo' ),
			imagem: v( 'imagem' ).replace( /^(?:Ficheiro|Arquivo|File|Imagem|Image):/i, '' ).trim(),
			imagemPortal: v( 'imagemPortal' ).replace( /^(?:Ficheiro|Arquivo|File|Imagem|Image):/i, '' ).trim(),
			exSecao: v( 'exSecao' ) || null,
			exSub: v( 'exSub' ) || null,
			bomSecao: v( 'bomSecao' ) || null,
			bomSub: v( 'bomSub' ) || null,
			wikidata: campos.wikidata ? campos.wikidata.prop( 'checked' ) : false
		};
	}

	function replanejar() {
		var e = escolha();

		$etapas.empty();
		passosAtuais = [];
		if ( !e.resultado ) {
			$etapas.append( $( '<p class="eadtools-help"></p>' ).text( msg( 'dlg-escolha-resultado' ) ) );
			atualizarBotoes();
			return;
		}
		passosAtuais = P.planejar( dados, e );
		var $ul = $( '<ul class="eadtools-lista-etapas"></ul>' ).appendTo( $etapas );

		passosAtuais.forEach( function ( p ) {
			var $li = $( '<li></li>' ).appendTo( $ul );

			if ( p.tipo === 'manual' ) {
				$li.addClass( 'eadtools-manual' ).append( $( '<span class="eadtools-etiqueta"></span>' ).text( msg( 'etapa-manual' ) ), ' ', eadtools.ui.t( typeof p.rotulo === 'function' ? p.rotulo( {} ) : p.rotulo ) );
				return;
			}
			if ( desmarcadas[ p.id ] !== undefined ) {
				p.marcada = !desmarcadas[ p.id ];
			}
			var cb = eadtools.ui.checkbox( p.rotulo, p.marcada );

			cb.$input.prop( 'disabled', !!p.critica ).on( 'change', function () {
				desmarcadas[ p.id ] = !cb.isChecked();
				p.marcada = cb.isChecked();
			} );
			$li.append( cb.$element.children() );
			if ( p.titulo && p.tipo !== 'wikidata' ) {
				$li.append( ' ', eadtools.ui.link( p.titulo, '↗' ).attr( 'title', p.titulo ) );
			}
		} );
		atualizarBotoes();
	}

	function podeGravar() {
		return eadtools.config.dryRun || eadtools.can( 'autopatrol' );
	}

	function atualizarBotoes() {
		var ok = !!resultado() && confirma.isChecked() && podeGravar() &&
			( resultado() !== 'interrompida' || !!( campos.motivo && campos.motivo.val().trim() ) );

		if ( !$dlg ) {
			return;
		}
		$dlg.closest( '.ui-dialog' ).find( '.eadtools-btn-encerrar' ).button( ok ? 'enable' : 'disable' );
		$dlg.closest( '.ui-dialog' ).find( '.eadtools-btn-previa' ).button( resultado() ? 'enable' : 'disable' );
	}

	if ( !podeGravar() ) {
		$form.prepend( eadtools.ui.message( 'error', msg( 'dlg-sem-direito' ) ) );
	}

	$dlg = eadtools.ui.dialog( {
		title: msg( 'dlg-titulo', proc.id ) + ' — ' + ( dados.assuntos.length > 1 ? msg( 'sit-paginas', dados.assuntos.length ) : a.titulo ),
		content: $form,
		width: 860,
		buttons: [ {
			text: msg( 'dlg-previa' ),
			'class': 'eadtools-btn-previa',
			click: function () {
				eadtools.previa( passosAtuais, novoContexto( dados ) );
			}
		}, {
			text: msg( 'dlg-encerrar' ),
			'class': 'ui-priority-primary ui-button-blue eadtools-btn-encerrar',
			click: function () {
				if ( campos.motivo ) {
					campos.motivo.val( campos.motivo.val().trim() );
				}
				executarDialogo( $dlg, passosAtuais, novoContexto( dados ) );
			}
		}, {
			text: msg( 'dlg-cancelar' ),
			click: function () {
				eadtools.ui.close( $dlg );
			}
		} ]
	} );
	if ( possiveis.length === 1 ) {
		radios[ 0 ].setChecked( true );
		mudarResultado();
	} else {
		replanejar();
	}
	$campos.on( 'input change', 'input, textarea, select', atualizarBotoes );
	atualizarBotoes();
	return $dlg;
}

function novoContexto( dados ) {
	return {
		agora: new Date(),
		assinatura: '~~~~',
		oldid: {},
		paginas: {},
		dados: dados
	};
}

/* ------------------------------------------------------------------ *
 * Prévia
 * ------------------------------------------------------------------ */

/** Simula as etapas marcadas sobre o texto atual: [ { passo, antes, depois, avisos, erro, nova } ] */
eadtools.simular = function ( passos, ctx ) {
	var marcadas = passos.filter( function ( p ) {
			return p.tipo !== 'manual' && p.tipo !== 'wikidata' && p.marcada;
		} ),
		titulos = [];

	marcadas.forEach( function ( p ) {
		titulos.push( p.titulo );
		( p.titulos || [] ).forEach( function ( t ) {
			titulos.push( t );
		} );
	} );
	return eadtools.read( titulos ).then( function ( pags ) {
		ctx.paginas = pags;
		ctx.movidas = {};
		return marcadas.map( function ( p ) {
			// Página movida por uma etapa anterior: o título fica livre para a página nova
			var info = ctx.movidas[ wt.titulo( p.titulo ) ] && p.tipo !== 'mover' ? { exists: false, text: '' } : ( pags[ p.titulo ] || { exists: false, text: '' } ),
				out = { passo: p, antes: info.exists ? info.text : '', nova: !info.exists, avisos: [] };

			if ( p.tipo === 'mover' ) {
				ctx.movidas[ wt.titulo( p.titulo ) ] = p.destino;
				out.mover = true;
				out.depois = out.antes;
				out.avisos.push( msg( 'previa-mover', p.titulo, p.destino ) );
				if ( !info.exists ) {
					out.erro = msg( 'erro-pagina-inexistente', p.titulo );
				}
				return out;
			}
			try {
				if ( p.tipo === 'editar' && !info.exists ) {
					throw new Error( msg( 'erro-pagina-inexistente', p.titulo ) );
				}
				if ( p.tipo === 'criar' && info.exists ) {
					out.depois = out.antes;
					out.avisos.push( msg( 'aviso-pagina-existe' ) );
				} else {
					var r = p.aplicar( out.antes, ctx, info );

					out.depois = r ? r.texto : out.antes;
					out.resumo = r && r.resumo;
					out.avisos = ( r && r.avisos ) || [];
				}
				if ( p.depois ) {
					p.depois( null, ctx, info );
				}
			} catch ( e ) {
				out.erro = e.message || String( e );
				out.depois = out.antes;
			}
			return out;
		} );
	} );
};

eadtools.previa = function ( passos, ctx ) {
	var $c = $( '<div class="eadtools-previa"></div>' ).append( $( '<p></p>' ).text( msg( 'dlg-carregando' ) ) ),
		$dlg = eadtools.ui.dialog( { title: msg( 'previa-titulo' ), content: $c, width: 1000, altura: 0.85 } );

	mw.loader.using( 'mediawiki.diff.styles' ).always( function () {
		eadtools.simular( passos, ctx ).then( function ( res ) {
			$c.empty();
			if ( !res.length ) {
				$c.text( msg( 'previa-nada' ) );
			}
			return res.reduce( function ( prev, r ) {
				return prev.then( function () {
					var $sec = $( '<div class="eadtools-previa-pagina"></div>' ).appendTo( $c );

					$sec.append( $( '<h4></h4>' ).append( eadtools.ui.link( r.passo.titulo ), eadtools.ui.t( r.nova && r.depois ? ' ' + msg( 'previa-nova' ) : '' ) ) );
					if ( r.resumo ) {
						$sec.append( $( '<p class="eadtools-help"></p>' ).text( msg( 'previa-resumo', eadtools.withSuffix( r.resumo ) ) ) );
					}
					r.avisos.forEach( function ( x ) {
						$sec.append( eadtools.ui.message( 'highlight', x ) );
					} );
					if ( r.erro ) {
						$sec.append( eadtools.ui.message( 'error', r.erro ) );
						return null;
					}
					if ( r.mover ) {
						return null;
					}
					if ( r.depois === r.antes ) {
						$sec.append( $( '<p></p>' ).text( msg( 'previa-sem-mudanca' ) ) );
						return null;
					}
					return eadtools.api.post( $.extend( {
						action: 'compare',
						toslots: 'main',
						'totext-main': r.depois,
						'tocontentmodel-main': 'wikitext',
						topst: true,
						prop: 'diff',
						formatversion: 2
					}, r.nova ? { fromslots: 'main', 'fromtext-main': '', 'fromcontentmodel-main': 'wikitext' } : { fromtitle: r.passo.titulo } ) ).then( function ( data ) {
						var body = data && data.compare && data.compare.body;

						$sec.append( body ?
							$( '<table class="diff eadtools-diff"></table>' ).append( '<colgroup><col class="diff-marker"><col class="diff-content"><col class="diff-marker"><col class="diff-content"></colgroup>', body ) :
							$( '<pre class="eadtools-pre"></pre>' ).text( r.depois ) );
					}, function () {
						$sec.append( $( '<pre class="eadtools-pre"></pre>' ).text( r.depois ) );
					} );
				} );
			}, $.Deferred().resolve().promise() );
		}, function ( code, data ) {
			$c.empty().append( eadtools.ui.message( 'error', eadtools.errorText( code, data ) ) );
		} );
	} );
	return $dlg;
};

/* ------------------------------------------------------------------ *
 * Execução
 * ------------------------------------------------------------------ */

/** Grava uma etapa de edição. Resolve com { estado: 'gravada'|'sem-mudanca'|'pulada', newrevid, avisos } */
eadtools.executarEdicao = function ( p, ctx ) {
	var titulos = [ p.titulo ].concat( p.titulos || [] ),
		avisos = [];

	return eadtools.read( titulos ).then( function ( pags ) {
		var info = pags[ p.titulo ];

		$.extend( ctx.paginas, pags );
		if ( p.tipo === 'editar' && !info.exists ) {
			return $.Deferred().reject( msg( 'erro-pagina-inexistente', p.titulo ) ).promise();
		}
		if ( p.tipo === 'criar' && info.exists ) {
			return { estado: 'pulada', avisos: [ msg( 'aviso-pagina-existe' ) ], info: info };
		}
		if ( !info.exists ) {
			var r = p.aplicar( '', ctx, info );

			if ( !r || !r.texto ) {
				return { estado: 'sem-mudanca', avisos: ( r && r.avisos ) || [], info: info };
			}
			return eadtools.create( p.titulo, r.texto, r.resumo, r.watchlist ).then( function ( x ) {
				return { estado: 'gravada', newrevid: x.newrevid, avisos: r.avisos || [], info: info, criada: true };
			} );
		}
		return eadtools.edit( p.titulo, function ( conteudo ) {
			var r = p.aplicar( conteudo, ctx, info );

			avisos = ( r && r.avisos ) || [];
			return r && r.texto !== conteudo ? { text: r.texto, summary: r.resumo, watchlist: r.watchlist } : null;
		} ).then( function ( x ) {
			return { estado: x.nochange ? 'sem-mudanca' : 'gravada', newrevid: x.newrevid, avisos: avisos, info: info };
		} );
	} ).then( function ( res ) {
		if ( p.depois ) {
			p.depois( res, ctx, res.info );
		}
		return res;
	} );
};

/**
 * Move uma página (com a discussão), deixando o redirecionamento. Resolve com
 * { estado, avisos } ou rejeita com a mensagem. Etapa: { titulo, destino, resumo }.
 */
eadtools.executarMover = function ( p, ctx ) {
	return eadtools.read( [ p.titulo, p.destino ] ).then( function ( pags ) {
		if ( !pags[ p.titulo ].exists ) {
			return $.Deferred().reject( msg( 'erro-pagina-inexistente', p.titulo ) ).promise();
		}
		if ( pags[ p.destino ].exists ) {
			return $.Deferred().reject( msg( 'erro-destino-existe', p.destino ) ).promise();
		}
		return eadtools.post( {
			action: 'move',
			from: p.titulo,
			to: p.destino,
			reason: eadtools.withSuffix( p.resumo || '' ),
			movetalk: 1
		} ).then( function () {
			ctx.movidas = ctx.movidas || {};
			ctx.movidas[ wt.titulo( p.titulo ) ] = p.destino;
			return { estado: 'gravada', avisos: [] };
		} );
	} );
};

/** Emblema no Wikidata. Resolve com { estado, avisos } ou rejeita com a mensagem */
eadtools.executarWikidata = function ( p ) {
	var w = p.wikidata,
		api = eadtools.wikidataApi();

	if ( !w.item ) {
		return $.Deferred().reject( msg( 'erro-sem-item', w.titulo ) ).promise();
	}
	return api.get( {
		action: 'wbgetentities',
		ids: w.item,
		props: 'sitelinks',
		sitefilter: 'ptwiki',
		formatversion: 2
	} ).then( function ( r ) {
		var ent = r && r.entities && r.entities[ w.item ],
			link = ent && ent.sitelinks && ent.sitelinks.ptwiki,
			atuais = ( link && link.badges ) || [],
			novos;

		if ( !link || !wt.mesmoTitulo( link.title, w.titulo ) ) {
			return $.Deferred().reject( msg( 'erro-sitelink', w.item, w.titulo ) ).promise();
		}
		novos = p.aplicar( atuais );
		if ( novos.slice().sort().join( '|' ) === atuais.slice().sort().join( '|' ) ) {
			return { estado: 'sem-mudanca', avisos: [] };
		}
		return api.postWithToken( 'csrf', {
			action: 'wbsetsitelink',
			id: w.item,
			linksite: 'ptwiki',
			linktitle: link.title,
			badges: novos.join( '|' ),
			summary: eadtools.resumos.wikidata.replace( '$1', w.rotulo || msg( 'wikidata-nenhum' ) ).replace( '$2', p.paginaCandidatura || w.titulo ),
			assert: 'user'
		} ).then( function () {
			return { estado: 'gravada', avisos: [] };
		} );
	} );
};

function linkVersao( titulo, revid ) {
	return revid ? eadtools.ui.link( 'Especial:Diff/' + revid, msg( 'exec-diff' ) ) : eadtools.ui.link( titulo, '↗' );
}

/** Executa as etapas marcadas, com progresso e registro, e mostra as tarefas manuais no fim */
eadtools.executar = function ( passos, ctx, $log, $progresso ) {
	var marcadas = passos.filter( function ( p ) {
			return p.tipo !== 'manual' && p.marcada;
		} ),
		manuais = passos.filter( function ( p ) {
			return p.tipo === 'manual';
		} ),
		feitas = 0,
		falhas = [],
		d = $.Deferred();

	function log( estado, texto, $extra ) {
		$( '<li></li>' ).addClass( 'eadtools-log-' + estado ).append( eadtools.ui.mark( { gravada: 'ok', 'sem-mudanca': 'ok', pulada: 'aviso', erro: 'erro' }[ estado ] || 'talvez' ), ' ', eadtools.ui.t( texto ), $extra || null ).appendTo( $log );
	}

	if ( $progresso ) {
		$progresso.show().progressbar( { value: 0 } );
	}
	( function proxima( i ) {
		var p = marcadas[ i ],
			promessa;

		if ( !p ) {
			d.resolve( { falhas: falhas, manuais: manuais } );
			return;
		}
		p.paginaCandidatura = ctx.dados && ctx.dados.pagina;
		try {
			promessa = p.tipo === 'wikidata' ? eadtools.executarWikidata( p ) :
				( p.tipo === 'mover' ? eadtools.executarMover( p, ctx ) : eadtools.executarEdicao( p, ctx ) );
		} catch ( e ) {
			promessa = $.Deferred().reject( e.message || String( e ) ).promise();
		}
		promessa.then( function ( r ) {
			var texto = p.rotulo + ( p.titulo && p.tipo !== 'wikidata' ? ' — ' + p.titulo : '' );

			log( r.estado, texto + ': ' + msg( 'exec-' + r.estado ), r.estado === 'gravada' && p.tipo !== 'wikidata' ?
				$( '<span></span>' ).append( ' (', p.tipo === 'mover' ? eadtools.ui.link( p.destino, '↗' ) : linkVersao( p.titulo, r.newrevid ), ')' ) : null );
			( r.avisos || [] ).forEach( function ( x ) {
				log( 'pulada', x );
			} );
			return true;
		}, function ( code, data ) {
			var erro = typeof code === 'string' && !data ? code : eadtools.errorText( code, data );

			eadtools.noteError( p.titulo + ': ' + erro );
			falhas.push( { passo: p, erro: erro } );
			log( 'erro', p.rotulo + ( p.titulo ? ' — ' + p.titulo : '' ) + ': ' + erro );
			if ( p.tipo === 'wikidata' && p.wikidata.item ) {
				manuais.push( {
					id: 'wikidata-manual',
					tipo: 'manual',
					texto: msg( 'manual-wikidata', p.wikidata.item, p.wikidata.emblema || msg( 'wikidata-nenhum' ) ),
					ligacoes: [ 'd:' + p.wikidata.item ]
				} );
			}
			return !p.critica;
		} ).then( function ( continuar ) {
			feitas++;
			if ( $progresso ) {
				$progresso.progressbar( 'value', Math.round( feitas / marcadas.length * 100 ) );
			}
			if ( !continuar ) {
				log( 'erro', msg( 'exec-interrompido' ) );
				d.resolve( { falhas: falhas, manuais: manuais, interrompido: true } );
				return;
			}
			eadtools.wait( eadtools.config.dryRun ? 0 : eadtools.config.pausa ).then( function () {
				proxima( i + 1 );
			} );
		} );
	}( 0 ) );
	return d.promise();
};

function executarDialogo( $dlg, passos, ctx ) {
	var $log = $( '<ul class="eadtools-log"></ul>' ),
		$prog = $( '<div class="eadtools-progresso"></div>' ).hide(),
		$fim = $( '<div class="eadtools-fim"></div>' );

	$dlg.empty().append( $( '<h3></h3>' ).text( msg( 'exec-titulo' ) ), $prog, $log, $fim );
	eadtools.ui.setBusy( $dlg, true );
	eadtools.executar( passos, ctx, $log, $prog ).then( function ( r ) {
		var $ul = $( '<ul></ul>' );

		r.manuais.forEach( function ( m ) {
			var texto = typeof m.texto === 'function' ? m.texto( ctx ) : m.texto,
				$li = $( '<li></li>' ).text( texto ).appendTo( $ul );

			( m.ligacoes || [] ).forEach( function ( l ) {
				$li.append( ' ', /^d:/.test( l ) ?
					$( '<a target="_blank" rel="noopener"></a>' ).attr( 'href', 'https://www.wikidata.org/wiki/' + l.slice( 2 ) + '#sitelinks-wikipedia' ).text( l.slice( 2 ) ) :
					eadtools.ui.link( l ) );
			} );
		} );
		$fim.append(
			eadtools.ui.message( r.falhas.length ? 'error' : 'highlight', r.falhas.length ? msg( 'exec-fim-falhas', r.falhas.length ) : msg( 'exec-fim-ok' ) ),
			r.manuais.length ? $( '<h3></h3>' ).text( msg( 'exec-manuais' ) ) : null,
			r.manuais.length ? $ul : null,
			eadtools.config.dryRun ? eadtools.ui.message( 'highlight', msg( 'exec-simulacao', eadtools.simulated.length ) ) : null
		);
		$dlg.dialog( 'option', 'buttons', [ {
			text: msg( 'core-fechar' ),
			'class': 'ui-priority-primary ui-button-blue',
			click: function () {
				eadtools.ui.close( $dlg );
				if ( !eadtools.config.dryRun ) {
					location.reload();
				}
			}
		} ] );
	} );
}

/* ------------------------------------------------------------------ *
 * Preferências
 * ------------------------------------------------------------------ */

eadtools.abrirPreferencias = function () {
	var sim = eadtools.ui.checkbox( msg( 'pref-simulacao' ), eadtools.config.dryRun ),
		wd = eadtools.ui.checkbox( msg( 'pref-wikidata' ), eadtools.config.wikidata ),
		$vig = eadtools.ui.select( [ 'preferences', 'watch', 'nochange', 'unwatch' ].map( function ( v ) {
			return { value: v, label: msg( 'pref-vigiar-' + v ), selected: eadtools.config.watchlist === v };
		} ) ),
		$dlg = eadtools.ui.dialog( {
			title: msg( 'pref-titulo' ),
			width: 480,
			content: $( '<div></div>' ).append(
				sim.$element, wd.$element, eadtools.ui.row( msg( 'pref-vigiar' ), $vig ),
				$( '<p class="eadtools-help"></p>' ).text( msg( 'pref-versao', eadtools.version ) )
			),
			buttons: [ {
				text: msg( 'pref-salvar' ),
				'class': 'ui-priority-primary ui-button-blue',
				click: function () {
					eadtools.savePrefs( { dryRun: sim.isChecked(), wikidata: wd.isChecked(), watchlist: $vig.val() } ).always( function () {
						location.reload();
					} );
				}
			}, {
				text: msg( 'dlg-cancelar' ),
				click: function () {
					eadtools.ui.close( $dlg );
				}
			} ]
		} );

	return $dlg;
};

/* ------------------------------------------------------------------ *
 * Início: numa candidatura aberta, a faixa e o link no menu de ações
 * ------------------------------------------------------------------ */

eadtools.starters.push( function () {
	var det = eadtools.detectar( mw.config.get( 'wgPageName' ) );

	if ( !det || mw.config.get( 'wgNamespaceNumber' ) !== 4 || mw.config.get( 'wgAction' ) !== 'view' ||
		( mw.config.get( 'wgRevisionId' ) && mw.config.get( 'wgRevisionId' ) !== mw.config.get( 'wgCurRevisionId' ) ) ) {
		return;
	}
	eadtools.read( [ det.pagina ] ).then( function ( pags ) {
		var p = pags[ det.pagina ],
			cand;

		if ( !p || !p.exists ) {
			return;
		}
		cand = eadtools.candidatura.ler( p.text, { nomes: nomesUsuario() } );
		if ( !cand.aberta ) {
			return;
		}
		eadtools.faixa( det, cand );
		var link = mw.util.addPortletLink( 'p-cactions', '#', msg( 'menu-encerrar' ), 'ca-eadtools', msg( 'menu-encerrar-dica' ) );

		$( link ).on( 'click', function ( e ) {
			e.preventDefault();
			eadtools.abrir( det );
		} );
		eadtools.botoesFaixa.forEach( function ( b ) {
			if ( b.menu && ( !b.mostrar || b.mostrar( det, cand ) ) ) {
				$( mw.util.addPortletLink( 'p-cactions', '#', b.menu.rotulo, b.menu.id, b.menu.dica ) ).on( 'click', function ( e ) {
					e.preventDefault();
					b.acao( det, cand );
				} );
			}
		} );
	}, function ( code, data ) {
		// Sem a faixa, o motivo fica no console (ex.: limite de pedidos da API)
		eadtools.noteError( eadtools.errorText( code, data ) );
		// eslint-disable-next-line no-console
		console.warn( '[EADtools] não foi possível ler a candidatura:', eadtools.errorText( code, data ) );
	} );
} );

}( window.eadtools ) );
