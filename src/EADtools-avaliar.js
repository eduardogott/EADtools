/**
 * EADtools — avaliação das candidaturas e checklist dos critérios
 *
 * Numa candidatura aberta, a faixa ganha:
 * - "Avaliar…": apoio para destaque (só quando a indicação é para destaque),
 *   apoio para bom, não apoio ou só um comentário, com o texto e a assinatura,
 *   no fim da seção de comentários. Confere quem pode avaliar e oferece riscar
 *   a avaliação anterior da mesma pessoa.
 * - "Checklist…" (EAD): os itens de WP:OQAD um a um, com indícios tirados do
 *   artigo; no fim, os itens não cumpridos. Daí, a checklist de WP:OQAB já com os
 *   itens garantidos pelas respostas de OQAD, e "Usar na avaliação".
 * O progresso da checklist fica salvo no navegador, por candidatura.
 */
/* global mw, $ */
( function ( eadtools ) {
'use strict';

var wt = eadtools.wt,
	datas = eadtools.datas,
	tx = eadtools.texto,
	CK = eadtools.checklist,
	AV = eadtools.avaliacoes;

function msg() {
	return eadtools.msg.apply( null, arguments );
}

function nomesUsuario() {
	return wt.nomesDeUsuario( mw.config.get( 'wgNamespaceIds' ) );
}

/* ------------------------------------------------------------------ *
 * Avaliação (funções puras usadas pelo diálogo e pelos testes)
 * ------------------------------------------------------------------ */

eadtools.avaliacao = {

	/** Opções permitidas: o apoio a destaque só quando a indicação não é para bom */
	opcoes: function ( proc, cand, assuntos ) {
		return ( AV.porProcesso[ proc.id ] || [] ).filter( function ( o ) {
			if ( o === 'apoio' && cand.indicacao === 'bom' ) {
				return false;
			}
			if ( o === 'mudar' ) {
				return ( assuntos || [] ).some( function ( a ) {
					var e = a.estatuto && eadtools.estatutos[ a.estatuto ];

					return e && e.rebaixa;
				} );
			}
			return true;
		} );
	},

	/** Predefinição da opção ("Apoio para boa" nas listas) */
	codigo: function ( opcao, proc ) {
		var o = AV.opcoes[ opcao ];

		return proc.familia === 'lista' && o.codigoLista ? o.codigoLista : o.codigo;
	},

	/** Linha gravada: predefinição, comentário e assinatura */
	linha: function ( opcao, proc, comentario ) {
		var c = String( comentario || '' ).replace( /\s*-*\s*~{3,5}\s*$/, '' ).replace( /\n{3,}/g, '\n\n' ).trim();

		return eadtools.preencher( AV.linha, { codigo: eadtools.avaliacao.codigo( opcao, proc ), comentario: c } )
			.replace( /^\s+/, '' ).replace( /\s{2,}~~~~$/, ' ~~~~' );
	},

	/** Resumo de edição */
	resumo: function ( opcao, proc, riscou ) {
		var o = AV.opcoes[ opcao ],
			r = proc.familia === 'lista' && o.resumoLista ? o.resumoLista : o.resumo;

		return ( riscou ? AV.resumoRisco : AV.resumo ).replace( '$1', r );
	},

	/** A última avaliação válida da pessoa (ou null) */
	anterior: function ( cand, usuario ) {
		var achada = null;

		( cand.votos || [] ).forEach( function ( v ) {
			if ( v.contado && v.usuario && usuario && wt.mesmoTitulo( v.usuario, usuario ) ) {
				achada = v;
			}
		} );
		return achada;
	},

	/**
	 * Texto novo da candidatura com a avaliação (e, se pedido, a anterior riscada).
	 * Relê a candidatura do texto recebido: as posições valem para a versão atual.
	 */
	aplicar: function ( texto, o ) {
		var cand = eadtools.candidatura.ler( texto, { nomes: o.nomes } ),
			ant = o.riscar ? eadtools.avaliacao.anterior( cand, o.usuario ) : null,
			t = texto;

		if ( !cand.aberta ) {
			throw new Error( msg( 'aval-erro-encerrada' ) );
		}
		if ( ant ) {
			t = tx.riscarAvaliacao( t, ant );
		}
		return {
			texto: tx.inserirAvaliacao( t, eadtools.avaliacao.linha( o.opcao, o.proc, o.comentario ) ),
			riscou: !!ant
		};
	}
};

/* ------------------------------------------------------------------ *
 * Quem pode avaliar
 * ------------------------------------------------------------------ */

function elegibilidade( dados, $alvo ) {
	var proc = dados.proc,
		regra = AV.regras[ proc.id ],
		usuario = mw.user.getName() || '',
		$ul = $( '<ul class="eadtools-verificacoes"></ul>' ).appendTo( $alvo ),
		estado = { bloqueado: false };

	function item( texto, e ) {
		return $( '<li></li>' ).append( eadtools.ui.mark( e ), ' ', eadtools.ui.t( texto ) ).appendTo( $ul );
	}

	if ( !usuario ) {
		item( msg( 'ver-sem-sessao' ), 'talvez' );
		estado.bloqueado = !eadtools.config.dryRun;
		return estado;
	}
	if ( dados.cand.proponente && wt.mesmoTitulo( dados.cand.proponente, usuario ) ) {
		item( msg( 'aval-e-proponente' ), 'aviso' );
	}
	if ( regra && regra.direito ) {
		var ok = eadtools.can( regra.direito );

		item( msg( 'aval-estendido' ), ok ? 'ok' : 'erro' );
		if ( !ok ) {
			estado.bloqueado = true;
		}
	}
	if ( regra && regra.edicoes ) {
		var $li = item( msg( 'aval-eld-buscando' ), 'talvez' );

		eadtools.api.get( { action: 'query', list: 'users', ususers: usuario, usprop: 'editcount|registration', formatversion: 2 } ).then( function ( r ) {
			var u = r && r.query && r.query.users && r.query.users[ 0 ],
				reg = u && u.registration ? new Date( u.registration ) : null,
				inicio = dados.cand.inicio || new Date(),
				ok = u && u.editcount > regra.edicoes && reg && datas.dias( reg, inicio ) > regra.dias;

			$li.empty().append( eadtools.ui.mark( ok ? 'ok' : 'aviso' ), ' ', eadtools.ui.t( msg( 'aval-eld', regra.edicoes, regra.dias, u && u.editcount !== undefined ? u.editcount : '?' ) ) );
		}, function () {
			$li.empty().append( eadtools.ui.mark( 'talvez' ), ' ', eadtools.ui.t( msg( 'aval-eld', regra.edicoes, regra.dias, '?' ) ) );
		} );
	}
	if ( regra && regra.terco && dados.assuntos[ 0 ] && dados.assuntos[ 0 ].existe ) {
		var $t = item( msg( 'aval-terco-buscando' ), 'talvez' );

		eadtools.versoes( dados.assuntos[ 0 ].titulo ).then( function ( versoes ) {
			var corte = dados.cand.inicio ? datas.somarDias( dados.cand.inicio, -30 ) : null,
				c = eadtools.contribuicoes( versoes, corte ),
				eu = c.porUsuario[ wt.titulo( usuario ) ],
				parcela = eu && c.tamanho ? eu.bytes / c.tamanho : 0;

			$t.empty().append( eadtools.ui.mark( parcela > 1 / 3 ? 'erro' : 'ok' ), ' ',
				eadtools.ui.t( msg( parcela > 1 / 3 ? 'aval-terco-acima' : 'aval-terco-ok', Math.round( parcela * 100 ) ) + ( versoes.parcial ? ' ' + msg( 'ver-parcial' ) : '' ) ) );
		} );
	}
	return estado;
}

/* ------------------------------------------------------------------ *
 * Diálogo de avaliação
 * ------------------------------------------------------------------ */

/**
 * @param {Object} det { proc, pagina, subpagina }
 * @param {Object} [pre] { opcao, comentario } (vindos da checklist)
 */
eadtools.abrirAvaliacao = function ( det, pre ) {
	var $carregando = eadtools.ui.dialog( { title: msg( 'aval-titulo', '' ), content: $( '<p></p>' ).text( msg( 'dlg-carregando' ) ), buttons: [] } );

	eadtools.read( [ det.pagina ] ).then( function ( pags ) {
		var p = pags[ det.pagina ];

		if ( !p || !p.exists ) {
			throw new Error( msg( 'erro-pagina-inexistente', det.pagina ) );
		}
		return eadtools.preparar( det, p.text );
	} ).then( function ( dados ) {
		eadtools.ui.close( $carregando );
		formularioAvaliacao( det, dados, pre || {} );
	}, function ( code, data ) {
		eadtools.ui.close( $carregando );
		eadtools.fail( code, data );
	} );
};

function formularioAvaliacao( det, dados, pre ) {
	var proc = dados.proc,
		cand = dados.cand,
		usuario = mw.user.getName() || '',
		opcoes = eadtools.avaliacao.opcoes( proc, cand, dados.assuntos ),
		$form = $( '<div class="eadtools-avaliar"></div>' ),
		nome = eadtools.ui.id( 'aval' ),
		radios = {},
		ant = eadtools.avaliacao.anterior( cand, usuario ),
		riscar = eadtools.ui.checkbox( msg( 'aval-riscar' ), true ),
		vigiar = eadtools.ui.checkbox( msg( 'aval-vigiar' ), true ),
		$coment = eadtools.ui.textarea( pre.comentario || '', 5 ),
		$dlg,
		estado;

	if ( !cand.aberta ) {
		$form.append( eadtools.ui.message( 'error', msg( 'aval-erro-encerrada' ) ) );
	}
	if ( eadtools.config.dryRun ) {
		$form.append( eadtools.ui.message( 'highlight', msg( 'dlg-simulacao' ) ) );
	}
	$form.append( $( '<p class="eadtools-help"></p>' ).append(
		eadtools.ui.t( msg( 'aval-indicacao', cand.indicacao ? msg( 'sit-indicacao-' + cand.indicacao ) : msg( 'sit-indicacao-indefinida' ) ) ),
		' · ', eadtools.ui.link( proc.instrucoes, msg( 'dlg-instrucoes' ) ),
		AV.checklist[ proc.id ] ? [ ' · ', eadtools.ui.link( eadtools.criterios.OQAD.pagina, 'WP:OQAD' ), ' · ', eadtools.ui.link( eadtools.criterios.OQAB.pagina, 'WP:OQAB' ) ] : null
	) );

	$form.append( $( '<h3></h3>' ).text( msg( 'aval-quem' ) ) );
	estado = elegibilidade( dados, $form );

	$form.append( $( '<h3></h3>' ).text( msg( 'aval-sua' ) ) );
	var $op = $( '<div class="eadtools-resultados"></div>' ).appendTo( $form );

	opcoes.forEach( function ( o ) {
		var cb = eadtools.ui.checkbox( msg( 'aval-opcao-' + ( o === 'bom' && proc.familia === 'lista' ? 'boa' : o ) ), pre.opcao === o, 'radio', nome );

		cb.$input.val( o ).on( 'change', atualizar );
		// Quem não pode avaliar ainda pode comentar
		if ( estado.bloqueado && o !== 'comentario' && !eadtools.config.dryRun ) {
			cb.$input.prop( 'disabled', true );
		}
		radios[ o ] = cb;
		$op.append( cb.$element );
	} );
	if ( estado.bloqueado ) {
		$form.append( eadtools.ui.message( 'highlight', msg( 'aval-so-comentar' ) ) );
	}
	if ( ant ) {
		$form.append( eadtools.ui.message( 'highlight', msg( 'aval-ja-avaliou', msg( 'voto-' + ant.tipo ), ant.data ? datas.data( ant.data ) : '?' ) ), riscar.$element );
	}
	$form.append( eadtools.ui.row( msg( 'aval-comentario' ), $coment, msg( 'aval-comentario-ajuda' ) ) );
	if ( AV.checklist[ proc.id ] ) {
		$form.append( $( '<p></p>' ).append( $( '<a href="#"></a>' ).text( msg( 'aval-abrir-checklist' ) ).on( 'click', function ( e ) {
			e.preventDefault();
			eadtools.ui.close( $dlg );
			eadtools.abrirChecklist( det );
		} ) ) );
	}
	$form.append( vigiar.$element );
	$coment.on( 'input', atualizar );

	function escolhida() {
		var r = null;

		Object.keys( radios ).forEach( function ( k ) {
			if ( radios[ k ].isChecked() ) {
				r = k;
			}
		} );
		return r;
	}

	function opts() {
		return {
			opcao: escolhida(),
			comentario: $coment.val(),
			proc: proc,
			usuario: usuario,
			riscar: !!ant && riscar.isChecked(),
			nomes: nomesUsuario()
		};
	}

	function atualizar() {
		var o = escolhida(),
			ok = !!o && cand.aberta && ( o !== 'comentario' || !!$coment.val().trim() ) && ( !!usuario || eadtools.config.dryRun );

		if ( $dlg ) {
			$dlg.closest( '.ui-dialog' ).find( '.eadtools-btn-publicar, .eadtools-btn-previa' ).button( ok ? 'enable' : 'disable' );
		}
	}

	/** A avaliação como etapa, para reaproveitar a prévia e a gravação do encerramento */
	function passo() {
		var o = opts();

		return {
			id: 'avaliacao',
			titulo: det.pagina,
			tipo: 'editar',
			marcada: true,
			rotulo: msg( 'aval-passo' ),
			aplicar: function ( t ) {
				var r = eadtools.avaliacao.aplicar( t, o );

				return {
					texto: r.texto,
					resumo: eadtools.avaliacao.resumo( o.opcao, proc, r.riscou ),
					watchlist: vigiar.isChecked() ? 'watch' : undefined
				};
			}
		};
	}

	$dlg = eadtools.ui.dialog( {
		title: msg( 'aval-titulo', dados.assuntos.length === 1 ? dados.assuntos[ 0 ].titulo : det.subpagina ),
		content: $form,
		width: 720,
		buttons: [ {
			text: msg( 'dlg-previa' ),
			'class': 'eadtools-btn-previa',
			click: function () {
				eadtools.previa( [ passo() ], { agora: new Date(), assinatura: '~~~~', oldid: {}, paginas: {} } );
			}
		}, {
			text: msg( 'aval-publicar' ),
			'class': 'ui-priority-primary ui-button-blue eadtools-btn-publicar',
			click: function () {
				var p = passo();

				eadtools.ui.setBusy( $dlg, true );
				eadtools.edit( det.pagina, function ( t ) {
					var r = p.aplicar( t );

					return { text: r.texto, summary: r.resumo, watchlist: r.watchlist };
				} ).then( function () {
					mw.notify( msg( eadtools.config.dryRun ? 'aval-simulada' : 'aval-gravada' ), { title: msg( 'core-nome' ), type: 'success' } );
					eadtools.ui.close( $dlg );
					try {
						mw.storage.remove( 'eadtools-checklist-' + det.pagina );
					} catch ( e ) {}
					if ( !eadtools.config.dryRun ) {
						location.reload();
					}
				}, function ( code, data ) {
					eadtools.ui.setBusy( $dlg, false );
					eadtools.fail( code instanceof Error ? code.message : code, data );
				} );
			}
		}, {
			text: msg( 'dlg-cancelar' ),
			click: function () {
				eadtools.ui.close( $dlg );
			}
		} ]
	} );
	atualizar();
	return $dlg;
}

/* ------------------------------------------------------------------ *
 * Checklist
 * ------------------------------------------------------------------ */

/** Rola o diálogo até o elemento (sem scrollIntoView, não faz nada) */
function rolarAte( $el ) {
	if ( $el[ 0 ] && typeof $el[ 0 ].scrollIntoView === 'function' ) {
		$el[ 0 ].scrollIntoView( { block: 'nearest' } );
	}
}

function chaveChecklist( det ) {
	return 'eadtools-checklist-' + det.pagina;
}

function lerProgresso( det ) {
	try {
		return JSON.parse( mw.storage.get( chaveChecklist( det ) ) || '{}' ) || {};
	} catch ( e ) {
		return {};
	}
}

function salvarProgresso( det, prog ) {
	try {
		// Guardado por 30 dias
		mw.storage.set( chaveChecklist( det ), JSON.stringify( prog ), 30 * 24 * 60 * 60 );
	} catch ( e ) {}
}

/** Ligações vermelhas da introdução (action=parse da seção 0) e reversões recentes */
function extrasDoArtigo( titulo ) {
	var extras = {},
		desde = new Date( Date.now() - 30 * 24 * 60 * 60 * 1000 ).toISOString();

	return $.when(
		eadtools.api.get( { action: 'parse', page: titulo, section: 0, prop: 'links', formatversion: 2 } ).then( function ( r ) {
			extras.vermelhasIntro = ( ( r && r.parse && r.parse.links ) || [] ).filter( function ( l ) {
				return l.ns === 0 && l.exists === false;
			} ).map( function ( l ) {
				return l.title;
			} );
		}, function () {
			return $.Deferred().resolve().promise();
		} ),
		eadtools.api.get( { action: 'query', prop: 'revisions', titles: titulo, rvprop: 'tags|timestamp', rvlimit: 100, rvend: desde, formatversion: 2 } ).then( function ( r ) {
			var p = r && r.query && r.query.pages && r.query.pages[ 0 ];

			extras.reversoes = ( ( p && p.revisions ) || [] ).filter( function ( v ) {
				return ( v.tags || [] ).some( function ( t ) {
					return /^mw-(?:undo|rollback|manual-revert|reverted)$/.test( t );
				} );
			} ).length;
		}, function () {
			return $.Deferred().resolve().promise();
		} )
	).then( function () {
		return extras;
	} );
}

/**
 * Abre a checklist. Sem lista indicada: OQAB quando a indicação é para bom; senão, OQAD.
 * @param {Object} det
 * @param {string} [qual] 'OQAD' ou 'OQAB'
 */
eadtools.abrirChecklist = function ( det, qual ) {
	var $carregando = eadtools.ui.dialog( { title: msg( 'chk-titulo', '' ), content: $( '<p></p>' ).text( msg( 'dlg-carregando' ) ), buttons: [] } );

	eadtools.read( [ det.pagina ] ).then( function ( pags ) {
		var p = pags[ det.pagina ];

		if ( !p || !p.exists ) {
			throw new Error( msg( 'erro-pagina-inexistente', det.pagina ) );
		}
		return eadtools.preparar( det, p.text );
	} ).then( function ( dados ) {
		var a = dados.assuntos[ 0 ];

		return ( a && a.existe ? extrasDoArtigo( a.titulo ) : $.Deferred().resolve( {} ).promise() ).then( function ( extras ) {
			eadtools.ui.close( $carregando );
			formularioChecklist( det, dados, qual || ( dados.cand.indicacao === 'bom' ? 'OQAB' : 'OQAD' ), extras );
		} );
	} ).then( null, function ( code, data ) {
		eadtools.ui.close( $carregando );
		eadtools.fail( code, data );
	} );
};

function formularioChecklist( det, dados, qual, extras ) {
	var lista = eadtools.criterios[ qual ],
		a = dados.assuntos[ 0 ] || {},
		prog = lerProgresso( det ),
		recand = /\/\d+$/.test( det.subpagina ) || prog.recandidatura === true,
		estado = prog[ qual ] || { respostas: {}, notas: {} },
		indicios = CK.indicios( lista, a.texto || '', extras ),
		conv = null,
		$form = $( '<div class="eadtools-checklist"></div>' ),
		$cont = $( '<div class="eadtools-contador eadtools-help"></div>' ),
		$res = $( '<div class="eadtools-resultado-checklist"></div>' ),
		$dlg;

	// OQAB: os itens garantidos pelas respostas de OQAD vêm preenchidos. Só as
	// respostas dadas aqui são gravadas; as convertidas acompanham a OQAD.
	if ( qual === 'OQAB' && prog.OQAD && prog.OQAD.respostas ) {
		conv = CK.converter( prog.OQAD.respostas, estado.respostas );
	}
	var atuais = $.extend( {}, conv ? conv.respostas : {}, estado.respostas );

	function salvar() {
		prog[ qual ] = estado;
		prog.recandidatura = recand;
		salvarProgresso( det, prog );
	}

	function contar() {
		var itens = CK.itens( lista, { recandidatura: recand } ),
			feitos = itens.filter( function ( i ) {
				return atuais[ i.id ];
			} ).length;

		$cont.text( msg( 'chk-contador', feitos, itens.length ) );
	}

	$form.append( $( '<p class="eadtools-help"></p>' ).append(
		eadtools.ui.t( msg( 'chk-intro', lista.titulo.toLowerCase() ) ), ' ',
		eadtools.ui.link( lista.pagina, lista.id === 'OQAD' ? 'WP:OQAD' : 'WP:OQAB' ), ' · ',
		a.titulo ? eadtools.ui.link( a.titulo, a.titulo ) : null
	) );
	if ( conv && Object.keys( conv.origem ).length ) {
		$form.append( eadtools.ui.message( 'highlight', msg( 'chk-convertidos', Object.keys( conv.origem ).length ) ) );
	}
	var recCb = eadtools.ui.checkbox( msg( 'chk-recandidatura' ), recand );

	if ( qual === 'OQAD' ) {
		recCb.$input.on( 'change', function () {
			recand = recCb.isChecked();
			salvar();
			eadtools.ui.close( $dlg );
			formularioChecklist( det, dados, qual, extras );
		} );
		$form.append( recCb.$element );
	}
	$form.append( $cont );

	lista.criterios.forEach( function ( c ) {
		if ( c.recandidatura && !recand ) {
			return;
		}
		var $c = $( '<fieldset class="eadtools-criterio"></fieldset>' ).appendTo( $form );

		$c.append( $( '<legend></legend>' ).append(
			eadtools.ui.link( lista.pagina + '#' + c.ancora, c.id + '. ' + c.titulo ),
			c.texto ? eadtools.ui.t( ' — ' + c.texto ) : null
		) );
		if ( c.ajuda ) {
			$c.append( $( '<p class="eadtools-help"></p>' ).text( c.ajuda ) );
		}
		c.itens.forEach( function ( i ) {
			var tipo = i.tipo || 'criterio',
				nomeGrupo = eadtools.ui.id( 'chk' ),
				$item = $( '<div class="eadtools-item-checklist"></div>' ).appendTo( $c ),
				valores = [ 'sim', 'nao' ].concat( tipo === 'criterio' ? [] : [ 'na' ] );

			$item.append( $( '<div class="eadtools-item-texto"></div>' ).append(
				$( '<b></b>' ).text( ( i.rotulo || i.id ) + ' ' ),
				eadtools.ui.t( i.texto ),
				tipo === 'recomendacao' ? $( '<span class="eadtools-etiqueta"></span>' ).text( msg( 'chk-recomendacao' ) ) : null
			) );
			var $resp = $( '<div class="eadtools-respostas"></div>' ).appendTo( $item );

			valores.forEach( function ( v ) {
				var cb = eadtools.ui.checkbox( msg( 'chk-resp-' + v ), atuais[ i.id ] === v, 'radio', nomeGrupo );

				cb.$input.val( v ).on( 'change', function () {
					estado.respostas[ i.id ] = atuais[ i.id ] = v;
					salvar();
					contar();
				} );
				$resp.append( cb.$element );
			} );
			if ( conv && conv.origem[ i.id ] && !estado.respostas[ i.id ] ) {
				$item.append( $( '<div class="eadtools-help"></div>' ).text( msg( 'chk-de-oqad', conv.origem[ i.id ].join( ', ' ) ) ) );
			}
			if ( conv && conv.pendentes[ i.id ] ) {
				$item.append( $( '<div class="eadtools-help"></div>' ).text( msg( 'chk-pendente-oqad', conv.pendentes[ i.id ].join( ', ' ) ) ) );
			}
			( indicios[ i.id ] || [] ).forEach( function ( x ) {
				$item.append( $( '<div class="eadtools-indicio"></div>' ).append( eadtools.ui.mark( x.estado ), ' ', eadtools.ui.t( x.texto ) ) );
			} );
		} );
		var $nota = eadtools.ui.textarea( estado.notas[ c.id ] || '', 1 ).attr( 'placeholder', msg( 'chk-nota' ) );

		$nota.on( 'input', function () {
			estado.notas[ c.id ] = $nota.val();
			salvar();
		} );
		$c.append( $nota );
	} );
	$form.append( $res );
	contar();

	function concluir() {
		var r = CK.resultado( lista, atuais, { recandidatura: recand } ),
			podeBom = AV.porProcesso[ dados.proc.id ].indexOf( 'bom' ) !== -1,
			botoes = [];

		$res.empty();
		if ( !r.completa ) {
			$res.append( eadtools.ui.message( 'highlight', msg( 'chk-faltam', r.faltam.map( function ( i ) {
				return i.rotulo;
			} ).join( ', ' ) ) ) );
			rolarAte( $res );
			return;
		}
		if ( r.aprovado ) {
			$res.append( eadtools.ui.message( 'highlight', msg( 'chk-todos', lista.titulo.toLowerCase() ) ) );
		} else {
			$res.append( eadtools.ui.message( 'error', $( '<div></div>' ).append(
				$( '<p></p>' ).text( msg( 'chk-nao-cumpridos', lista.titulo.toLowerCase() ) ),
				$( '<ul></ul>' ).append( r.naoCumpridos.map( function ( i ) {
					return $( '<li></li>' ).text( i.rotulo + ' (' + i.criterio.titulo + '): ' + i.texto );
				} ) )
			) ) );
		}
		if ( r.recomendacoes.length ) {
			$res.append( $( '<p class="eadtools-help"></p>' ).text( msg( 'chk-recomendacoes', r.recomendacoes.map( function ( i ) {
				return i.rotulo;
			} ).join( ', ' ) ) ) );
		}
		// Sugestão de avaliação: AD cumprido → apoio; AB cumprido → apoio para bom; senão, não apoio
		var sugestao = r.aprovado ? ( qual === 'OQAD' ? 'apoio' : 'bom' ) : 'contra';

		if ( sugestao === 'apoio' && dados.cand.indicacao === 'bom' ) {
			sugestao = 'bom';
		}
		botoes.push( $( '<button type="button"></button>' ).text( msg( 'chk-usar' ) ).on( 'click', function () {
			var comentario = CK.comentario( lista, r, estado.notas ),
				rAD;

			// Vindo de uma OQAD não cumprida, o comentário explica as duas: por que não destaque e o resultado para bom
			if ( qual === 'OQAB' && prog.OQAD && prog.OQAD.respostas ) {
				rAD = CK.resultado( eadtools.criterios.OQAD, prog.OQAD.respostas, { recandidatura: recand } );
				if ( rAD.completa && !rAD.aprovado ) {
					comentario = CK.comentario( eadtools.criterios.OQAD, rAD, prog.OQAD.notas ) + ' ' + comentario;
				}
			}
			salvar();
			eadtools.ui.close( $dlg );
			eadtools.abrirAvaliacao( det, { opcao: sugestao, comentario: comentario } );
		} ) );
		if ( !r.aprovado && qual === 'OQAD' && podeBom ) {
			botoes.push( $( '<button type="button"></button>' ).text( msg( 'chk-fazer-oqab' ) ).on( 'click', function () {
				salvar();
				eadtools.ui.close( $dlg );
				formularioChecklist( det, dados, 'OQAB', extras );
			} ) );
		}
		$res.append( $( '<div class="eadtools-acoes-checklist"></div>' ).append( botoes ) );
		$res.find( 'button' ).button();
		rolarAte( $res );
	}

	$dlg = eadtools.ui.dialog( {
		title: msg( 'chk-titulo', lista.id ) + ( a.titulo ? ' — ' + a.titulo : '' ),
		content: $form,
		width: 860,
		altura: 0.88,
		buttons: [ {
			text: msg( 'chk-concluir' ),
			'class': 'ui-priority-primary ui-button-blue',
			click: concluir
		}, {
			text: qual === 'OQAD' ? msg( 'chk-trocar-oqab' ) : msg( 'chk-trocar-oqad' ),
			click: function () {
				salvar();
				eadtools.ui.close( $dlg );
				formularioChecklist( det, dados, qual === 'OQAD' ? 'OQAB' : 'OQAD', extras );
			}
		}, {
			text: msg( 'chk-limpar' ),
			click: function () {
				if ( window.confirm( msg( 'chk-limpar-confirma' ) ) ) {
					estado = { respostas: {}, notas: {} };
					salvar();
					eadtools.ui.close( $dlg );
					formularioChecklist( det, dados, qual, extras );
				}
			}
		}, {
			text: msg( 'core-fechar' ),
			click: function () {
				salvar();
				eadtools.ui.close( $dlg );
			}
		} ]
	} );
	return $dlg;
}

/* ------------------------------------------------------------------ *
 * Botões na faixa e no menu de ações
 * ------------------------------------------------------------------ */

eadtools.botoesFaixa = eadtools.botoesFaixa || [];

eadtools.botoesFaixa.push( {
	rotulo: msg( 'aval-botao' ),
	classe: 'eadtools-botao-avaliar',
	menu: { rotulo: msg( 'aval-menu' ), dica: msg( 'aval-menu-dica' ), id: 'ca-eadtools-avaliar' },
	acao: function ( det ) {
		eadtools.abrirAvaliacao( det );
	}
}, {
	rotulo: msg( 'chk-botao' ),
	classe: 'eadtools-botao-checklist',
	menu: { rotulo: msg( 'chk-menu' ), dica: msg( 'chk-menu-dica' ), id: 'ca-eadtools-checklist' },
	mostrar: function ( det ) {
		return !!AV.checklist[ det.proc.id ];
	},
	acao: function ( det ) {
		eadtools.abrirChecklist( det );
	}
} );

}( window.eadtools ) );
