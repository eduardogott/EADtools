// @target Usuário:Hyperxzy/Scripts/EADtools-loader.js
// EADtools — abertura de candidaturas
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
( function ( eadtools ) {
'use strict';

var wt = eadtools.wt,
	datas = eadtools.datas;

function msg() {
	return eadtools.msg.apply( null, arguments );
}

function resumo( chave ) {
	var args = [].slice.call( arguments, 1 );

	return String( eadtools.resumos[ chave ] ).replace( /\$(\d+)/g, function ( m, n ) {
		return args[ n - 1 ] === undefined ? m : String( args[ n - 1 ] );
	} );
}

function reTitulo( titulo ) {
	var t = wt.titulo( titulo ),
		primeira = t.charAt( 0 ),
		resto = wt.escapeRegExp( t.slice( 1 ) ).replace( /\\? /g, '[ _]+' );

	return ( primeira.toLowerCase() !== primeira.toUpperCase() ?
		'[' + wt.escapeRegExp( primeira.toUpperCase() ) + wt.escapeRegExp( primeira.toLowerCase() ) + ']' :
		wt.escapeRegExp( primeira ) ) + resto;
}

function lerFim( texto ) {
	var d = datas.ler( texto ),
		h = /(?:^|\s)às\s+(\d{1,2})h(\d{2})/.exec( String( texto || '' ) );

	if ( d && h && !d.getUTCHours() && !d.getUTCMinutes() ) {
		d.setUTCHours( +h[ 1 ], +h[ 2 ] );
	}
	return d;
}

var RE_REDIRECT = /^\s*#(?:REDIRECIONAMENTO|REDIRECT|REDIRECIONA)\s*:?\s*\[\[/i;

var AB = eadtools.abertura = {

	config: function ( id ) {
		return eadtools.aberturas[ id || 'EAD' ];
	},

	temas: function ( textoLista, cfg ) {
		cfg = cfg || AB.config();
		return AB.secoes( textoLista ).filter( function ( s ) {
			return s.texto.indexOf( cfg.marcaLista ) !== -1;
		} ).map( function ( s ) {
			return s.nome;
		} );
	},

	secoes: function ( texto ) {
		var re = /^==(?!=)[ \t]*(.*?)[ \t]*==[ \t]*$/gm,
			masc = wt.mascara( texto ),
			achadas = [],
			m;

		while ( ( m = re.exec( masc ) ) ) {
			achadas.push( { inicio: m.index, titulo: texto.slice( m.index, m.index + m[ 0 ].length ) } );
		}
		return achadas.map( function ( s, i ) {
			var fim = achadas[ i + 1 ] ? achadas[ i + 1 ].inicio : texto.length,
				nome = /^==[ \t]*(.*?)[ \t]*==[ \t]*$/.exec( s.titulo )[ 1 ]
					.replace( /\[\[\s*(?:Ficheiro|Arquivo|File|Imagem|Image)\s*:[^\]]*\]\]/gi, '' )
					.replace( /\[\[(?:[^|\]]*\|)?([^\]]*)\]\]/g, '$1' )
					.replace( /'{2,}/g, '' )
					.trim();

			return { nome: nome, inicio: s.inicio, fim: fim, texto: texto.slice( s.inicio, fim ) };
		} );
	},

	listados: function ( textoLista ) {
		var re = /\{\{\s*#invoke\s*:\s*ECD\s*\|\s*linha\s*\|\s*([^|}]+)/gi,
			masc = wt.mascara( textoLista ),
			out = [],
			m;

		while ( ( m = re.exec( masc ) ) ) {
			out.push( wt.titulo( m[ 1 ] ) );
		}
		return out;
	},

	temaListado: function ( textoLista, titulo ) {
		var achado = null;

		AB.secoes( textoLista ).some( function ( s ) {
			if ( AB.listados( s.texto ).indexOf( wt.titulo( titulo ) ) !== -1 ) {
				achado = s.nome;
				return true;
			}
			return false;
		} );
		if ( !achado && AB.listados( textoLista ).indexOf( wt.titulo( titulo ) ) !== -1 ) {
			achado = '?';
		}
		return achado;
	},

	inserirNaLista: function ( textoLista, tema, titulo, cfg ) {
		cfg = cfg || AB.config();
		var secao = null,
			linha = eadtools.preencher( cfg.linhaLista, { titulo: wt.titulo( titulo ) } ),
			marca,
			re = /^[ \t]*(?:\{\{\s*[Ff]im\s*\}\}|\|\})[ \t]*$/gm,
			m;

		if ( AB.temaListado( textoLista, titulo ) ) {
			throw new Error( msg( 'abr-erro-ja-listado', wt.titulo( titulo ) ) );
		}
		AB.secoes( textoLista ).some( function ( s ) {
			if ( s.nome === tema ) {
				secao = s;
				return true;
			}
			return false;
		} );
		if ( !secao ) {
			throw new Error( msg( 'abr-erro-tema', tema ) );
		}
		marca = secao.texto.indexOf( cfg.marcaLista );
		if ( marca === -1 ) {
			throw new Error( msg( 'abr-erro-tabela', tema ) );
		}
		re.lastIndex = marca;
		m = re.exec( wt.mascara( secao.texto ) );
		if ( !m ) {
			throw new Error( msg( 'abr-erro-tabela', tema ) );
		}
		var pos = secao.inicio + m.index;

		return textoLista.slice( 0, pos ) + linha + '\n' + textoLista.slice( pos );
	},

	categoriasExtras: function ( modelo ) {
		var p = wt.encontrar( AB.modeloLimpo( modelo ), [ 'EAD não concluída' ] )[ 0 ],
			params;

		if ( !p ) {
			return [];
		}
		params = wt.parametros( p.interno );
		return Object.keys( params ).filter( function ( k ) {
			return !/^\d+$/.test( k ) && !params[ k ];
		} );
	},

	modeloLimpo: function ( modelo ) {
		return String( modelo || '' )
			.replace( /<noinclude\b[^>]*>[\s\S]*?<\/noinclude\s*>/gi, '' )
			.replace( /<\/?includeonly\s*>/gi, '' );
	},

	paginaCandidatura: function ( modelo, o, cfg ) {
		cfg = cfg || AB.config();
		var t = AB.modeloLimpo( modelo ),
			assinatura = '~~~~',
			reIndicacao = /artigo destacado\s*\/\s*bom[ \t]*(?:<!--[\s\S]*?-->)?/i,
			reAssinatura = /^([ \t]*:?[ \t]*)~~~~[ \t]*$/m,
			reNome = /\{\{\s*subst\s*:\s*#titleparts\s*:\s*\{\{\s*subst\s*:\s*PAGENAME\s*\}\}\s*\|\s*1\s*\|\s*2\s*\}\}/gi,
			justificativa = String( o.justificativa || '' ).replace( /\s*(?:--|—|–)?\s*~{3,5}\s*$/, '' ).trim(),
			titulo = wt.titulo( o.titulo );

		if ( !reIndicacao.test( t ) || !reAssinatura.test( t ) || !wt.tem( t, [ 'EAD não concluída' ] ) ) {
			throw new Error( msg( 'abr-erro-modelo', cfg.modelo ) );
		}
		if ( !justificativa ) {
			throw new Error( msg( 'abr-erro-justificativa' ) );
		}
		t = t.replace( reIndicacao, function () {
			return cfg.textoIndicacao[ o.indicacao ];
		} );
		t = t.replace( reNome, function () {
			return titulo;
		} );
		if ( o.categoria ) {
			var p = wt.encontrar( t, [ 'EAD não concluída' ] )[ 0 ],
				re = new RegExp( '(\\|\\s*' + wt.escapeRegExp( o.categoria ) + '\\s*=)[ \\t]*(?=\\||\\}\\}$)' ),
				novo = p.texto.replace( re, '$1sim' );

			if ( novo === p.texto ) {
				throw new Error( msg( 'abr-erro-categoria', o.categoria ) );
			}
			t = t.slice( 0, p.inicio ) + novo + t.slice( p.fim );
		}
		return t.replace( reAssinatura, function ( m, prefixo ) {
			return prefixo + justificativa + ' ' + assinatura;
		} );
	},

	temAviso: function ( texto, cfg ) {
		cfg = cfg || AB.config();
		return wt.encontrar( texto, Object.keys( cfg.aviso ).map( function ( k ) {
			return cfg.aviso[ k ];
		} ), true ).length > 0;
	},

	inserirAviso: function ( texto, indicacao, cfg ) {
		cfg = cfg || AB.config();
		if ( AB.temAviso( texto, cfg ) ) {
			throw new Error( msg( 'abr-erro-aviso' ) );
		}
		return '{{' + cfg.aviso[ indicacao ] + '}}\n' + String( texto ).replace( /^\s+/, '' );
	},

	estatuto: function ( texto, cfg ) {
		cfg = cfg || AB.config();
		var achado = null;

		Object.keys( cfg.estatutos ).some( function ( predef ) {
			if ( wt.encontrar( texto, [ predef ], true ).length ) {
				achado = predef;
				return true;
			}
			return false;
		} );
		return achado;
	},

	indicacoesPermitidas: function ( estatuto, cfg ) {
		cfg = cfg || AB.config();
		return estatuto ? cfg.estatutos[ estatuto ].slice() : cfg.indicacoes.slice();
	},

	anterior: function ( texto ) {
		var cand = eadtools.candidatura.ler( texto ),
			res = wt.encontrar( texto, [ 'Resultado EAD', 'Resultado ELD', 'Resultado EPD', 'Resultado ETD' ], true ).filter( function ( p ) {
				return !/\/2$/.test( p.nome );
			} )[ 0 ],
			interrompida = wt.encontrar( texto, [ 'Candidatura interrompida' ], true )[ 0 ],
			params = res ? wt.parametros( res.interno ) : {},
			ass = datas.assinaturas( texto ),
			out = { aberta: cand.aberta && !cand.fechada, resultado: null, fim: null, indicacao: cand.indicacao };

		if ( interrompida ) {
			out.resultado = 'interrompida';
		} else if ( res ) {
			out.resultado = { 1: 'destacado', 2: 'bom' }[ String( params.tipo || '' ).trim() ] || 'reprovada';
		}
		out.fim = lerFim( params.data || params[ '1' ] || '' ) || ( ass.length ? ass[ ass.length - 1 ].data : null );
		return out;
	},

	liberadaEm: function ( fim, cfg ) {
		cfg = cfg || AB.config();
		if ( !fim ) {
			return null;
		}
		var d = new Date( fim.getTime() ),
			dia = d.getUTCDate();

		d.setUTCMonth( d.getUTCMonth() + cfg.mesesRecandidatura );
		if ( d.getUTCDate() !== dia ) {
			d.setUTCDate( 0 );
		}
		return d;
	},

	numeroArquivo: function ( pagina, pags, cfg ) {
		cfg = cfg || AB.config();
		for ( var n = 1; n <= cfg.maxArquivos; n++ ) {
			var p = pags[ pagina + '/' + n ];

			if ( !p || !p.exists ) {
				return n;
			}
		}
		return null;
	},

	atualizarLigacoes: function ( texto, pagina, destino ) {
		var proc = /^(.*\/)([^/]*)$/.exec( wt.titulo( pagina ) ),
			prefixo = proc[ 1 ].replace( /^Wikipédia:/, '' ),
			re = new RegExp( '((?:Wikip[ée]dia|WP|Project)\\s*:\\s*' + wt.escapeRegExp( prefixo ).replace( /\\? /g, '[ _]+' ) + ')(' +
				reTitulo( proc[ 2 ] ) + ')(?=[ \\t]*(?:\\||\\}\\}|\\]\\]|#|\\n|$))', 'g' ),
			sufixo = destino.slice( wt.titulo( pagina ).length );

		return String( texto ).replace( re, function ( m, a, b ) {
			return a + b + sufixo;
		} );
	},

	titulosParaLer: function ( titulo, cfg ) {
		cfg = cfg || AB.config();
		var proc = eadtools.processos[ cfg.processo ],
			pagina = proc.prefixo + wt.titulo( titulo ),
			out = [ wt.titulo( titulo ), 'Discussão:' + wt.titulo( titulo ), proc.lista, cfg.modelo, pagina ];

		for ( var n = 1; n <= cfg.maxArquivos; n++ ) {
			out.push( pagina + '/' + n );
		}
		return out;
	},

	dados: function ( titulo, pags, cfg ) {
		cfg = cfg || AB.config();
		var proc = eadtools.processos[ cfg.processo ],
			t = wt.titulo( titulo ),
			pagina = proc.prefixo + t,
			get = function ( x ) {
				return pags[ x ] || { exists: false, text: '', pageprops: {} };
			},
			d = {
				cfg: cfg,
				proc: proc,
				titulo: t,
				pagina: pagina,
				artigo: get( t ),
				discussao: get( 'Discussão:' + t ),
				lista: get( proc.lista ),
				modelo: get( cfg.modelo ),
				existente: get( pagina ),
				anteriores: []
			};

		d.redirecionamento = d.existente.exists && ( d.existente.redirect || RE_REDIRECT.test( d.existente.text ) );
		d.anterior = d.existente.exists && !d.redirecionamento ? AB.anterior( d.existente.text ) : null;
		for ( var n = 1; n <= cfg.maxArquivos; n++ ) {
			var p = get( pagina + '/' + n );

			if ( p.exists && !p.redirect && !RE_REDIRECT.test( p.text ) ) {
				d.anteriores.push( $.extend( { pagina: pagina + '/' + n, n: n }, AB.anterior( p.text ) ) );
			}
		}
		if ( d.anterior ) {
			d.numero = AB.numeroArquivo( pagina, pags, cfg );
			d.destino = d.numero ? pagina + '/' + d.numero : null;
		}
		d.temas = d.lista.exists ? AB.temas( d.lista.text, cfg ) : [];
		d.temaListado = d.lista.exists ? AB.temaListado( d.lista.text, t ) : null;
		d.categorias = d.modelo.exists ? AB.categoriasExtras( d.modelo.text ) : [];
		d.estatuto = d.artigo.exists ? AB.estatuto( d.artigo.text, cfg ) : null;
		d.permitidas = AB.indicacoesPermitidas( d.estatuto, cfg );
		return d;
	},

	ultimaEncerrada: function ( d ) {
		if ( d.anterior && !d.anterior.aberta ) {
			return d.anterior;
		}
		var lista = d.anteriores.filter( function ( a ) {
			return !a.aberta;
		} );

		return lista.length ? lista[ lista.length - 1 ] : null;
	},

	verificar: function ( d, o ) {
		var out = [],
			agora = o.agora || new Date(),
			ultima = AB.ultimaEncerrada( d );

		function item( id, estado, texto ) {
			out.push( { id: id, estado: estado, texto: texto, bloqueia: estado === 'erro' } );
		}

		item( 'direito', o.podePropor ? 'ok' : 'erro', msg( o.podePropor ? 'abr-ver-autorrevisor' : 'abr-ver-autorrevisor-nao' ) );
		if ( !d.artigo.exists ) {
			item( 'artigo', 'erro', msg( 'abr-ver-artigo-inexistente', d.titulo ) );
		} else if ( d.artigo.redirect || RE_REDIRECT.test( d.artigo.text ) ) {
			item( 'artigo', 'erro', msg( 'abr-ver-artigo-redirecionamento' ) );
		} else if ( d.artigo.pageprops && d.artigo.pageprops.disambiguation !== undefined ) {
			item( 'artigo', 'erro', msg( 'abr-ver-artigo-desambiguacao' ) );
		} else {
			item( 'artigo', 'ok', msg( 'abr-ver-artigo-ok' ) );
		}
		if ( d.artigo.exists && AB.temAviso( d.artigo.text, d.cfg ) ) {
			item( 'aviso', 'erro', msg( 'abr-ver-aviso-sim' ) );
		} else {
			item( 'aviso', 'ok', msg( 'abr-ver-aviso-nao' ) );
		}
		if ( !d.permitidas.length ) {
			item( 'estatuto', 'erro', msg( 'abr-ver-estatuto-destacado' ) );
		} else if ( d.estatuto ) {
			item( 'estatuto', 'aviso', msg( 'abr-ver-estatuto-bom' ) );
		} else {
			item( 'estatuto', 'ok', msg( 'abr-ver-estatuto-nenhum' ) );
		}
		if ( d.anterior && d.anterior.aberta ) {
			item( 'aberta', 'erro', msg( 'abr-ver-aberta' ) );
		} else if ( d.anterior && !d.destino ) {
			item( 'aberta', 'erro', msg( 'abr-ver-sem-numero' ) );
		} else if ( d.anterior ) {
			item( 'aberta', 'aviso', msg( 'abr-ver-arquivar', d.destino ) );
		} else {
			item( 'aberta', 'ok', msg( d.redirecionamento ? 'abr-ver-livre-redirecionamento' : 'abr-ver-livre' ) );
		}
		if ( d.temaListado ) {
			item( 'lista', 'erro', msg( 'abr-ver-listado', d.temaListado ) );
		} else if ( !d.lista.exists || !d.temas.length ) {
			item( 'lista', 'erro', msg( 'abr-ver-lista-erro' ) );
		} else {
			item( 'lista', 'ok', msg( 'abr-ver-lista-ok' ) );
		}
		if ( !d.modelo.exists ) {
			item( 'modelo', 'erro', msg( 'abr-erro-modelo', d.cfg.modelo ) );
		}
		if ( ultima ) {
			var liberada = AB.liberadaEm( ultima.fim, d.cfg );

			if ( !liberada ) {
				item( 'prazo', 'aviso', msg( 'abr-ver-prazo-sem-data' ) );
			} else if ( liberada > agora ) {
				item( 'prazo', 'erro', msg( 'abr-ver-prazo-nao', datas.data( ultima.fim ), datas.data( liberada ) ) );
			} else {
				item( 'prazo', 'ok', msg( 'abr-ver-prazo-ok', datas.data( ultima.fim ) ) );
			}
		}
		return out;
	},

	planejar: function ( d, e ) {
		var cfg = d.cfg,
			passos = [],
			rotuloInd = cfg.textoIndicacao[ e.indicacao ] || '?';

		if ( d.anterior && d.destino ) {
			passos.push( {
				id: 'arquivar',
				titulo: d.pagina,
				destino: d.destino,
				tipo: 'mover',
				marcada: true,
				critica: true,
				rotulo: msg( 'abr-passo-arquivar', d.destino ),
				resumo: resumo( 'aberturaArquivo' )
			} );
		}
		passos.push( {
			id: 'candidatura',
			titulo: d.pagina,
			tipo: 'editarOuCriar',
			marcada: true,
			critica: true,
			titulos: [ cfg.modelo ],
			rotulo: msg( 'abr-passo-candidatura' ),
			aplicar: function ( texto, ctx ) {
				var movida = ctx && ctx.movidas && ctx.movidas[ wt.titulo( d.pagina ) ];

				if ( texto && !RE_REDIRECT.test( texto ) && !movida ) {
					throw new Error( msg( 'abr-erro-existe', d.pagina ) );
				}
				var modelo = ctx && ctx.paginas && ctx.paginas[ cfg.modelo ] && ctx.paginas[ cfg.modelo ].exists ?
					ctx.paginas[ cfg.modelo ].text : d.modelo.text;

				return {
					texto: AB.paginaCandidatura( modelo, { titulo: d.titulo, indicacao: e.indicacao, justificativa: e.justificativa, categoria: e.categoria }, cfg ),
					resumo: resumo( 'abertura', d.titulo, rotuloInd ),
					watchlist: 'watch'
				};
			}
		} );
		passos.push( {
			id: 'lista',
			titulo: d.proc.lista,
			tipo: 'editar',
			marcada: true,
			rotulo: msg( 'abr-passo-lista', e.tema || '?' ),
			aplicar: function ( texto ) {
				return {
					texto: AB.inserirNaLista( texto, e.tema, d.titulo, cfg ),
					resumo: resumo( 'aberturaLista', d.pagina, d.titulo, e.tema )
				};
			}
		} );
		passos.push( {
			id: 'aviso',
			titulo: d.titulo,
			tipo: 'editar',
			marcada: true,
			rotulo: msg( 'abr-passo-aviso', '{{' + ( cfg.aviso[ e.indicacao ] || '?' ) + '}}' ),
			aplicar: function ( texto ) {
				return {
					texto: AB.inserirAviso( texto, e.indicacao, cfg ),
					resumo: resumo( 'aberturaAviso', rotuloInd, d.pagina )
				};
			}
		} );
		if ( d.anterior && d.destino && d.discussao.exists &&
			AB.atualizarLigacoes( d.discussao.text, d.pagina, d.destino ) !== d.discussao.text ) {
			passos.push( {
				id: 'discussao',
				titulo: 'Discussão:' + d.titulo,
				tipo: 'editar',
				marcada: true,
				rotulo: msg( 'abr-passo-discussao', d.destino ),
				aplicar: function ( texto ) {
					return {
						texto: AB.atualizarLigacoes( texto, d.pagina, d.destino ),
						resumo: resumo( 'aberturaDiscussao', d.destino )
					};
				}
			} );
		}
		if ( d.anterior && d.destino ) {
			passos.push( {
				id: 'afluentes',
				tipo: 'manual',
				rotulo: msg( 'abr-manual-afluentes', d.destino ),
				texto: msg( 'abr-manual-afluentes', d.destino ),
				ligacoes: [ 'Especial:Páginas afluentes/' + d.pagina ]
			} );
		}
		return passos;
	}
};

function podePropor() {
	return eadtools.can( 'autopatrol' );
}

eadtools.abrirCandidatura = function ( titulo ) {
	var cfg = AB.config(),
		$carregando = eadtools.ui.dialog( { title: msg( 'abr-titulo', wt.titulo( titulo ) ), content: $( '<p></p>' ).text( msg( 'dlg-carregando' ) ), buttons: [] } );

	return eadtools.read( AB.titulosParaLer( titulo, cfg ) ).then( function ( pags ) {
		eadtools.ui.close( $carregando );
		return formulario( AB.dados( titulo, pags, cfg ) );
	}, function ( code, data ) {
		eadtools.ui.close( $carregando );
		eadtools.fail( code, data );
	} );
};

function formulario( d ) {
	var cfg = d.cfg,
		$form = $( '<div class="eadtools-abrir"></div>' ),
		nome = eadtools.ui.id( 'ind' ),
		radios = {},
		$tema = eadtools.ui.select( [ { value: '', label: msg( 'abr-tema-escolha' ) } ].concat( d.temas.map( function ( t ) {
			return { value: t, label: t };
		} ) ) ),
		$categoria = eadtools.ui.select( [ { value: '', label: msg( 'abr-categoria-nenhuma' ) } ].concat( d.categorias.map( function ( c ) {
			return { value: c, label: c.charAt( 0 ).toUpperCase() + c.slice( 1 ) };
		} ) ) ),
		$just = eadtools.ui.textarea( '', 7 ),
		confirmo = eadtools.ui.checkbox( msg( 'abr-confirmo' ), false ),
		$etapas = $( '<div class="eadtools-etapas"></div>' ),
		desmarcadas = {},
		passosAtuais = [],
		verif = AB.verificar( d, { agora: new Date(), podePropor: podePropor() } ),
		bloqueado = verif.some( function ( v ) {
			return v.bloqueia && !( v.id === 'direito' && eadtools.config.dryRun );
		} ),
		ultima = AB.ultimaEncerrada( d ),
		$dlg;

	if ( eadtools.config.dryRun ) {
		$form.append( eadtools.ui.message( 'highlight', msg( 'dlg-simulacao' ) ) );
	}
	$form.append( $( '<p class="eadtools-help"></p>' ).append(
		eadtools.ui.t( msg( 'abr-ajuda' ) ), ' ',
		eadtools.ui.link( d.proc.instrucoes, msg( 'dlg-instrucoes' ) ), ' · ',
		eadtools.ui.link( cfg.criterios.destacado, 'WP:OQAD' ), ' · ',
		eadtools.ui.link( cfg.criterios.bom, 'WP:OQAB' )
	) );

	$form.append( $( '<h3></h3>' ).text( msg( 'abr-verificacoes' ) ) );
	var $ul = $( '<ul class="eadtools-verificacoes"></ul>' ).appendTo( $form );

	verif.forEach( function ( v ) {
		$( '<li></li>' ).append( eadtools.ui.mark( v.estado ), ' ', eadtools.ui.t( v.texto ) ).appendTo( $ul );
	} );
	if ( d.anteriores.length || d.anterior ) {
		var $ant = $( '<li></li>' ).append( eadtools.ui.mark( 'talvez' ), ' ', eadtools.ui.t( msg( 'abr-anteriores' ) ), ' ' ).appendTo( $ul );

		( d.anterior ? d.anteriores.concat( [ $.extend( { pagina: d.pagina }, d.anterior ) ] ) : d.anteriores ).forEach( function ( a, i ) {
			$ant.append( i ? ' · ' : '', eadtools.ui.link( a.pagina, a.pagina.slice( d.pagina.length ) || msg( 'abr-anterior-atual' ) ),
				eadtools.ui.t( ' (' + ( a.aberta ? msg( 'abr-resultado-aberta' ) : msg( 'abr-resultado-' + ( a.resultado || 'desconhecido' ) ) ) +
					( a.fim && !a.aberta ? ', ' + datas.data( a.fim ) : '' ) + ')' ) );
		} );
	}
	if ( bloqueado ) {
		$form.append( eadtools.ui.message( 'error', msg( 'abr-bloqueado' ) ) );
	}

	$form.append( $( '<h3></h3>' ).text( msg( 'abr-candidatura' ) ) );
	var $ind = $( '<div class="eadtools-resultados"></div>' );

	cfg.indicacoes.forEach( function ( i ) {
		var cb = eadtools.ui.checkbox( msg( 'abr-indicacao-' + i ), d.permitidas.length === 1 && d.permitidas[ 0 ] === i, 'radio', nome );

		cb.$input.val( i ).prop( 'disabled', d.permitidas.indexOf( i ) === -1 ).on( 'change', atualizar );
		radios[ i ] = cb;
		$ind.append( cb.$element );
	} );
	$form.append(
		$( '<div class="eadtools-row"></div>' ).append( $( '<label></label>' ).text( msg( 'abr-indicacao' ) ), $ind ),
		eadtools.ui.row( msg( 'abr-tema' ), $tema, msg( 'abr-tema-ajuda' ) )
	);
	if ( d.categorias.length ) {
		$form.append( eadtools.ui.row( msg( 'abr-categoria' ), $categoria, msg( 'abr-categoria-ajuda' ) ) );
	}
	if ( ultima && ultima.resultado === 'reprovada' ) {
		$form.append( eadtools.ui.message( 'highlight', msg( 'abr-recandidatura-reprovada' ) ) );
	}
	$form.append( eadtools.ui.row( msg( 'abr-justificativa' ), $just, msg( 'abr-justificativa-ajuda' ) ) );

	$form.append( $( '<h3></h3>' ).text( msg( 'dlg-etapas' ) ), $etapas, confirmo.$element );
	$tema.on( 'change', atualizar );
	$categoria.on( 'change', atualizar );
	$just.on( 'input', atualizarBotoes );
	confirmo.$input.on( 'change', atualizarBotoes );

	function indicacao() {
		var r = null;

		Object.keys( radios ).forEach( function ( k ) {
			if ( radios[ k ].isChecked() ) {
				r = k;
			}
		} );
		return r;
	}

	function escolha() {
		return { indicacao: indicacao(), tema: $tema.val(), categoria: $categoria.val() || '', justificativa: $just.val() };
	}

	function completo() {
		var e = escolha();

		return !!e.indicacao && !!e.tema && !!e.justificativa.trim();
	}

	function atualizarBotoes() {
		if ( !$dlg ) {
			return;
		}
		var $p = $dlg.closest( '.ui-dialog' );

		$p.find( '.eadtools-btn-previa' ).button( completo() && !bloqueado ? 'enable' : 'disable' );
		$p.find( '.eadtools-btn-publicar' ).button( completo() && !bloqueado && confirmo.isChecked() &&
			( podePropor() || eadtools.config.dryRun ) ? 'enable' : 'disable' );
	}

	function atualizar() {
		var e = escolha();

		$etapas.empty();
		passosAtuais = [];
		if ( !e.indicacao || !e.tema ) {
			$etapas.append( $( '<p class="eadtools-help"></p>' ).text( msg( 'abr-escolha' ) ) );
			atualizarBotoes();
			return;
		}
		passosAtuais = AB.planejar( d, e );
		var $lista = $( '<ul class="eadtools-lista-etapas"></ul>' ).appendTo( $etapas );

		passosAtuais.forEach( function ( p ) {
			var $li = $( '<li></li>' ).appendTo( $lista );

			if ( p.tipo === 'manual' ) {
				$li.addClass( 'eadtools-manual' ).append( $( '<span class="eadtools-etiqueta"></span>' ).text( msg( 'etapa-manual' ) ), ' ', eadtools.ui.t( p.rotulo ) );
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
			$li.append( cb.$element.children(), ' ', eadtools.ui.link( p.titulo, '↗' ).attr( 'title', p.titulo ) );
		} );
		atualizarBotoes();
	}

	function passosAgora() {
		return AB.planejar( d, escolha() ).map( function ( p ) {
			if ( !p.critica && desmarcadas[ p.id ] !== undefined ) {
				p.marcada = !desmarcadas[ p.id ];
			}
			return p;
		} );
	}

	function contexto() {
		return { agora: new Date(), assinatura: '~~~~', oldid: {}, paginas: {}, movidas: {}, dados: { pagina: d.pagina } };
	}

	$dlg = eadtools.ui.dialog( {
		title: msg( 'abr-titulo', d.titulo ),
		content: $form,
		width: 760,
		buttons: [ {
			text: msg( 'dlg-previa' ),
			'class': 'eadtools-btn-previa',
			click: function () {
				eadtools.previa( passosAgora(), contexto() );
			}
		}, {
			text: msg( 'abr-publicar' ),
			'class': 'ui-priority-primary ui-button-blue eadtools-btn-publicar',
			click: function () {
				executar( $dlg, passosAgora(), contexto(), d );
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

function executar( $dlg, passos, ctx, d ) {
	var $log = $( '<ul class="eadtools-log"></ul>' ),
		$prog = $( '<div class="eadtools-progresso"></div>' ).hide(),
		$fim = $( '<div class="eadtools-fim"></div>' );

	$dlg.empty().append( $( '<h3></h3>' ).text( msg( 'abr-exec-titulo' ) ), $prog, $log, $fim );
	eadtools.ui.setBusy( $dlg, true );
	eadtools.executar( passos, ctx, $log, $prog ).then( function ( r ) {
		var $ul = $( '<ul></ul>' ),
			ok = !r.interrompido;

		r.manuais.forEach( function ( m ) {
			var $li = $( '<li></li>' ).text( m.texto ).appendTo( $ul );

			( m.ligacoes || [] ).forEach( function ( l ) {
				$li.append( ' ', eadtools.ui.link( l ) );
			} );
		} );
		$fim.append(
			eadtools.ui.message( r.falhas.length ? 'error' : 'highlight', r.interrompido ? msg( 'abr-exec-interrompido' ) :
				( r.falhas.length ? msg( 'abr-exec-falhas', r.falhas.length ) : msg( 'abr-exec-ok' ) ) ),
			ok ? $( '<p></p>' ).append( eadtools.ui.link( d.pagina, msg( 'abr-exec-ver' ) ) ) : null,
			r.manuais.length ? $( '<h3></h3>' ).text( msg( 'exec-manuais' ) ) : null,
			r.manuais.length ? $ul : null,
			eadtools.config.dryRun ? eadtools.ui.message( 'highlight', msg( 'exec-simulacao', eadtools.simulated.length ) ) : null
		);
		$dlg.dialog( 'option', 'buttons', [ {
			text: msg( 'core-fechar' ),
			'class': 'ui-priority-primary ui-button-blue',
			click: function () {
				eadtools.ui.close( $dlg );
				if ( ok && !eadtools.config.dryRun ) {
					location.href = mw.util.getUrl( d.pagina );
				}
			}
		} ] );
	} );
}

eadtools.starters.push( function () {
	var titulo = mw.config.get( 'wgPageName' );

	if ( mw.config.get( 'wgNamespaceNumber' ) !== 0 || mw.config.get( 'wgAction' ) !== 'view' ||
		!mw.config.get( 'wgArticleId' ) || mw.config.get( 'wgIsRedirect' ) ||
		( mw.config.get( 'wgRevisionId' ) && mw.config.get( 'wgRevisionId' ) !== mw.config.get( 'wgCurRevisionId' ) ) ||
		!( podePropor() || eadtools.config.dryRun ) ) {
		return;
	}
	$( mw.util.addPortletLink( 'p-cactions', '#', msg( 'abr-menu' ), 'ca-eadtools-candidatar', msg( 'abr-menu-dica' ) ) ).on( 'click', function ( e ) {
		e.preventDefault();
		eadtools.abrirCandidatura( titulo );
	} );
} );

}( window.eadtools ) );
//</nowiki>
