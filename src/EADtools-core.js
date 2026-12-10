/**
 * EADtools — núcleo
 *
 * Encerramento assistido das escolhas de conteúdo destacado da Wikipédia em
 * português: EAD (artigos), ELD (listas), EPD (portais), ETD (tópicos) e
 * revalidações (RAD).
 *
 * Este arquivo guarda a versão, a configuração, as mensagens de interface,
 * o acesso à API (leitura em lote, edição com detecção de conflito, modo de
 * simulação), as preferências e os componentes de interface. A análise das
 * páginas fica em EADtools-analise.js; as etapas de cada encerramento, em
 * EADtools-passos.js; o diálogo, em EADtools-encerrar.js; a avaliação e a checklist,
 * em EADtools-criterios.js e EADtools-avaliar.js; a abertura de candidaturas,
 * em EADtools-abrir.js.
 *
 * Interface: somente o módulo nativo "jquery.ui" do MediaWiki (jQuery UI
 * 1.9.2: dialog, button, progressbar), controles nativos do HTML e classes
 * nativas (ui-state-highlight, ui-state-error, ui-button-blue, wikitable),
 * como no Ronda. Não usar APIs do jQuery UI 1.10+.
 *
 * Definição do gadget (MediaWiki:Gadgets-definition), nesta ordem:
 * * EADtools[ResourceLoader|dependencies=jquery.ui,mediawiki.api,mediawiki.ForeignApi,mediawiki.util,mediawiki.user,mediawiki.storage,mediawiki.notification]|EADtools-mensagens.js|EADtools-core.js|EADtools-processos.js|EADtools-analise.js|EADtools-passos.js|EADtools-encerrar.js|EADtools-criterios.js|EADtools-avaliar.js|EADtools-abrir.js|EADtools.css
 */
/* global mw, $ */
( function () {
'use strict';

var uid = 0,
	api = new mw.Api( { parameters: { formatversion: 2 } } ),
	eadtools = window.eadtools = {
		version: '0.3.0',
		api: api,
		config: {
			// Acrescentado ao fim de todo resumo de edição. Fixo: não vem das preferências.
			summarySuffix: ' (via [[Usuário:Hyperxzy/EADtools|EADtools]] #EADtools)',
			// Etiqueta de alteração; precisa existir em Especial:Etiquetas. null = sem etiqueta.
			tag: null,
			// Simulação: as leituras vão para a API; nenhuma escrita é enviada.
			dryRun: false,
			// Vigilância das páginas editadas: 'preferences', 'watch', 'nochange' ou 'unwatch'
			watchlist: 'nochange',
			// Atualizar o emblema no Wikidata (pode ser desmarcado no diálogo)
			wikidata: true,
			wikidataApi: 'https://www.wikidata.org/w/api.php',
			// Pausa entre edições, em milissegundos (para não sobrecarregar a wiki)
			pausa: 400,
			// Limite de versões lidas para conferir as contribuições ao artigo
			maxVersoes: 2000,
			docPage: 'Usuário:Hyperxzy/EADtools',
			// Lista pronta de proponentes de candidaturas aprovadas (ferramentas/gerar-proponentes.js)
			proponentesPage: 'Usuário:Hyperxzy/Scripts/EADtools-proponentes.json',
			reportPage: 'Usuário Discussão:Hyperxzy/EADtools',
			github: 'https://github.com/eduardogott/EADtools'
		}
	};

/* ------------------------------------------------------------------ *
 * Mensagens de interface (EADtools-mensagens.js, carregado antes)
 * ------------------------------------------------------------------ */

eadtools.messages = $.extend( {}, window.eadtoolsMessages || {}, ( window.eadtoolsConfig && window.eadtoolsConfig.messages ) || {} );

/**
 * Texto de interface pela chave, com $1, $2… e {{PLURAL:$n|singular|plural}}.
 * Chave inexistente: ⧼chave⧽ e um aviso no console, como no MediaWiki.
 */
eadtools.msg = function ( key ) {
	var args = [].slice.call( arguments, 1 ),
		text = Object.prototype.hasOwnProperty.call( eadtools.messages, key ) ? eadtools.messages[ key ] : null;

	if ( text === null ) {
		// eslint-disable-next-line no-console
		console.warn( '[EADtools] mensagem inexistente: ' + key );
		return '⧼' + key + '⧽';
	}
	return String( text )
		.replace( /\{\{PLURAL:\$(\d+)\|([^|}]*)\|([^}]*)\}\}/g, function ( m, n, one, many ) {
			return Math.abs( Number( args[ n - 1 ] ) ) < 2 ? one : many;
		} )
		.replace( /\$(\d+)/g, function ( m, n ) {
			return args[ n - 1 ] === undefined ? m : String( args[ n - 1 ] );
		} );
};

/* ------------------------------------------------------------------ *
 * Preferências (opção de usuário userjs-eadtools) e window.eadtoolsConfig
 * ------------------------------------------------------------------ */

eadtools.PREFS = [ 'dryRun', 'wikidata', 'watchlist' ];

eadtools.savedPrefs = ( function () {
	var raw = mw.user.options.get( 'userjs-eadtools' ),
		saved = {};

	try {
		saved = raw ? JSON.parse( raw ) : {};
	} catch ( e ) {
		saved = {};
	}
	// Só as opções conhecidas; o sufixo do resumo e a etiqueta são fixos
	return eadtools.PREFS.reduce( function ( acc, key ) {
		if ( saved && Object.prototype.hasOwnProperty.call( saved, key ) ) {
			acc[ key ] = saved[ key ];
		}
		return acc;
	}, {} );
}() );

eadtools.defaults = $.extend( true, {}, eadtools.config );
$.extend( true, eadtools.config, eadtools.savedPrefs, window.eadtoolsConfig || {} );
eadtools.config.summarySuffix = eadtools.defaults.summarySuffix;
eadtools.config.tag = eadtools.defaults.tag;

/** Grava as preferências na conta (também na simulação, como no Ronda) */
eadtools.savePrefs = function ( changes ) {
	var current = $.extend( {}, eadtools.savedPrefs, changes );

	eadtools.savedPrefs = current;
	mw.user.options.set( 'userjs-eadtools', JSON.stringify( current ) );
	return api.saveOption( 'userjs-eadtools', JSON.stringify( current ) );
};

/* ------------------------------------------------------------------ *
 * Direitos
 * ------------------------------------------------------------------ */

eadtools.rights = [];

eadtools.can = function ( right ) {
	return eadtools.rights.indexOf( right ) !== -1;
};

/* ------------------------------------------------------------------ *
 * API
 * ------------------------------------------------------------------ */

/** Acrescenta o sufixo do resumo uma vez só */
eadtools.withSuffix = function ( text ) {
	var suffix = eadtools.config.summarySuffix;

	if ( !suffix || !text || text.slice( -suffix.length ) === suffix ) {
		return text;
	}
	return text + suffix;
};

/** Etiqueta, sufixo e vigilância nos parâmetros de escrita */
eadtools.params = function ( params ) {
	if ( eadtools.config.tag ) {
		params.tags = eadtools.config.tag;
	}
	if ( typeof params.summary === 'string' ) {
		params.summary = eadtools.withSuffix( params.summary.trim() );
	}
	if ( !params.watchlist && eadtools.config.watchlist ) {
		params.watchlist = eadtools.config.watchlist;
	}
	params.assert = 'user';
	return params;
};

eadtools.post = function ( params ) {
	return api.postWithToken( 'csrf', eadtools.params( params ) );
};

/**
 * Lê o texto atual de várias páginas, em lotes de 50.
 * @param {string[]} titles
 * @return {jQuery.Promise} resolve com { título: { title, exists, text, revid, timestamp, ns, pageprops } }
 *   (a chave é o título pedido, como foi passado)
 */
eadtools.read = function ( titles ) {
	var unique = [],
		result = {},
		batches = [];

	( titles || [] ).forEach( function ( t ) {
		if ( t && unique.indexOf( t ) === -1 ) {
			unique.push( t );
		}
	} );
	for ( var i = 0; i < unique.length; i += 50 ) {
		batches.push( unique.slice( i, i + 50 ) );
	}

	return batches.reduce( function ( prev, batch ) {
		return prev.then( function () {
			return eadtools.getComNovaTentativa( {
				action: 'query',
				prop: 'revisions|pageprops|info',
				titles: batch.join( '|' ),
				rvprop: 'content|ids|timestamp',
				rvslots: 'main',
				ppprop: 'wikibase_item|page_image_free|disambiguation',
				formatversion: 2
			} ).then( function ( data ) {
				var pages = ( data && data.query && data.query.pages ) || [],
					normalized = {};

				( ( data && data.query && data.query.normalized ) || [] ).forEach( function ( n ) {
					normalized[ n.to ] = n.from;
				} );
				pages.forEach( function ( p ) {
					var rev = p.revisions && p.revisions[ 0 ],
						asked = normalized[ p.title ] || p.title,
						entry = {
							title: p.title,
							ns: p.ns,
							exists: !p.missing && !p.invalid,
							text: rev ? ( rev.slots ? rev.slots.main.content : rev.content ) || '' : '',
							revid: rev ? rev.revid : null,
							timestamp: rev ? rev.timestamp : null,
							pageprops: p.pageprops || {},
							redirect: !!p.redirect
						};

					result[ asked ] = entry;
					result[ p.title ] = entry;
				} );
			} );
		} );
	}, $.Deferred().resolve().promise() ).then( function () {
		unique.forEach( function ( t ) {
			if ( !result[ t ] ) {
				result[ t ] = { title: t, exists: false, text: '', revid: null, timestamp: null, pageprops: {} };
			}
		} );
		return result;
	} );
};

/**
 * GET na API com uma nova tentativa, 5 segundos depois, se a wiki recusar por
 * excesso de pedidos (HTTP 429).
 */
eadtools.getComNovaTentativa = function ( params ) {
	return api.get( params ).then( null, function ( code, data ) {
		if ( code === 'http' && data && data.xhr && data.xhr.status === 429 ) {
			return eadtools.wait( 5000 ).then( function () {
				return api.get( params );
			} );
		}
		return $.Deferred().reject( code, data ).promise();
	} );
};

/**
 * Edita uma página já existente com mw.Api#edit, que relê a versão atual e
 * detecta conflitos de edição. transform( texto ) → { text, summary } ou null
 * (sem alteração).
 * @return {jQuery.Promise} resolve com { nochange, newrevid, oldrevid }
 */
eadtools.edit = function ( title, transform, novaTentativa ) {
	var NOCHANGE = 'eadtools-sem-alteracao';

	return api.edit( title, function ( rev ) {
		var r = transform( rev.content, rev );

		if ( !r || r.text === rev.content ) {
			// Sem mudança: nada é enviado
			return $.Deferred().reject( NOCHANGE ).promise();
		}
		return eadtools.params( {
			text: r.text,
			summary: r.summary,
			nocreate: true,
			minor: false,
			// A avaliação pode pedir para vigiar a candidatura
			watchlist: r.watchlist || undefined
		} );
	} ).then( function ( res ) {
		res = res || {};
		return {
			nochange: res.nochange !== undefined && res.nochange !== false,
			newrevid: res.newrevid || null,
			oldrevid: res.oldrevid || null
		};
	}, function ( code, data ) {
		if ( code === NOCHANGE ) {
			return $.Deferred().resolve( { nochange: true, newrevid: null, oldrevid: null } ).promise();
		}
		// Recusa por excesso de pedidos: nada foi gravado; uma nova tentativa depois de 5 s
		if ( code === 'http' && data && data.xhr && data.xhr.status === 429 && !novaTentativa ) {
			return eadtools.wait( 5000 ).then( function () {
				return eadtools.edit( title, transform, true );
			} );
		}
		return $.Deferred().reject( code, data ).promise();
	} );
};

/** Cria uma página nova (falha se ela já existir); watchlist opcional ('watch'…) */
eadtools.create = function ( title, text, summary, watchlist ) {
	return eadtools.post( {
		action: 'edit',
		title: title,
		text: text,
		summary: summary,
		createonly: true,
		watchlist: watchlist || undefined
	} ).then( function ( res ) {
		res = ( res && res.edit ) || {};
		return { nochange: false, newrevid: res.newrevid || null, created: true };
	} );
};

/** Mensagem de erro legível a partir da resposta da API */
eadtools.errorText = function ( code, data ) {
	// Falha de rede ou HTTP (mw.Api rejeita com "http" e o xhr)
	if ( code === 'http' ) {
		var status = data && data.xhr && data.xhr.status;

		return status === 429 ? eadtools.msg( 'core-erro-429' ) : eadtools.msg( 'core-erro-http', status || '?' );
	}
	if ( data && data.error && data.error.info ) {
		return data.error.info + ' (' + ( data.error.code || code ) + ')';
	}
	if ( data && data.errors && data.errors[ 0 ] ) {
		return ( data.errors[ 0 ][ '*' ] || data.errors[ 0 ].text || data.errors[ 0 ].code ) + ' (' + code + ')';
	}
	if ( code && typeof code === 'object' && code.message ) {
		return code.message;
	}
	return String( code || eadtools.msg( 'core-erro-desconhecido' ) );
};

eadtools.fail = function ( code, data ) {
	mw.notify( eadtools.errorText( code, data ), { type: 'error', title: eadtools.msg( 'core-nome' ), autoHide: false } );
};

/** Espera ms milissegundos (pausa entre edições) */
eadtools.wait = function ( ms ) {
	var d = $.Deferred();

	setTimeout( d.resolve, ms || 0 );
	return d.promise();
};

/** API do Wikidata (mw.ForeignApi, com a sessão central) */
eadtools.wikidataApi = function () {
	if ( !eadtools.foreign ) {
		eadtools.foreign = new mw.ForeignApi( eadtools.config.wikidataApi, { anonymous: false } );
		if ( eadtools.config.dryRun ) {
			simulate( eadtools.foreign, 'Wikidata' );
		}
	}
	return eadtools.foreign;
};

/* ------------------------------------------------------------------ *
 * Modo de simulação (window.eadtoolsConfig = { dryRun: true }):
 * leituras vão normalmente para a API; nenhuma escrita é enviada.
 * Os parâmetros aparecem no console e ficam em eadtools.simulated.
 * ------------------------------------------------------------------ */

eadtools.simulated = [];

function simulate( target, label ) {
	target.postWithToken = function ( tokenType, params ) {
		var p = $.extend( {}, params );

		eadtools.simulated.push( p );
		// eslint-disable-next-line no-console
		console.log( '[EADtools] SIMULAÇÃO (' + label + ') — ' + p.action + ( p.title ? ' em "' + p.title + '"' : '' ), p );
		return $.Deferred().resolve( {
			edit: { result: 'Success', newrevid: 0, oldrevid: 0 },
			success: 1,
			options: 'success'
		} ).promise();
	};
	target.saveOption = function () {
		return $.Deferred().resolve( {} ).promise();
	};
}

if ( eadtools.config.dryRun ) {
	simulate( api, 'pt.wiki' );
}

/* ------------------------------------------------------------------ *
 * Interface — apenas jQuery UI e HTML com classes nativas
 * ------------------------------------------------------------------ */

eadtools.ui = {};

eadtools.ui.id = function ( prefix ) {
	return 'eadtools-' + prefix + '-' + ( ++uid );
};

/**
 * Diálogo modal (jQuery UI dialog)
 * @param {Object} opts { title, content, buttons: [ { text, click, class } ], width, close }
 */
eadtools.ui.dialog = function ( opts ) {
	var $dlg = $( '<div class="eadtools-form"></div>' ).append( opts.content ),
		width = opts.width || 640,
		narrow = $( window ).width() < width + 32;

	$dlg.dialog( {
		// Altura fixa (fração da janela) para conteúdos que chegam depois de abrir, como a prévia
		height: opts.altura ? Math.round( $( window ).height() * opts.altura ) : 'auto',
		title: opts.title,
		dialogClass: 'eadtools-dialog' + ( narrow ? ' eadtools-dialog-narrow' : '' ),
		modal: true,
		width: narrow ? $( window ).width() - 16 : width,
		position: narrow ? { my: 'center top', at: 'center top+8', of: window } : { my: 'center', at: 'center', of: window },
		maxHeight: Math.round( $( window ).height() * ( narrow ? 0.92 : 0.88 ) ),
		buttons: opts.buttons || [ {
			text: eadtools.msg( 'core-fechar' ),
			click: function () {
				$( this ).dialog( 'close' );
			}
		} ],
		close: function () {
			if ( opts.close ) {
				opts.close();
			}
			$dlg.dialog( 'destroy' ).remove();
		}
	} );
	return $dlg;
};

eadtools.ui.close = function ( $dlg ) {
	$dlg.dialog( 'close' );
};

/** Desativa/ativa os botões do diálogo durante uma operação */
eadtools.ui.setBusy = function ( $dlg, busy ) {
	$dlg.closest( '.ui-dialog' ).find( '.ui-dialog-buttonpane button' ).each( function () {
		var $b = $( this );

		if ( $b.is( ':ui-button' ) ) {
			$b.button( busy ? 'disable' : 'enable' );
		} else {
			$b.prop( 'disabled', !!busy );
		}
	} );
};

/** Linha de formulário: rótulo + controle (+ ajuda) */
eadtools.ui.row = function ( label, $control, help ) {
	var id = $control.attr( 'id' ) || eadtools.ui.id( 'field' ),
		$row = $( '<div class="eadtools-row"></div>' );

	$control.attr( 'id', id );
	$row.append( $( '<label>' ).attr( 'for', id ).text( label ), $control );
	if ( help ) {
		$row.append( $( '<div class="eadtools-help"></div>' ).text( help ) );
	}
	return $row;
};

eadtools.ui.text = function ( value, placeholder ) {
	return $( '<input type="text" class="ui-widget ui-widget-content ui-corner-all eadtools-input">' )
		.val( value || '' )
		.attr( 'placeholder', placeholder || '' );
};

eadtools.ui.textarea = function ( value, rows ) {
	return $( '<textarea class="ui-widget ui-widget-content ui-corner-all eadtools-input"></textarea>' )
		.attr( 'rows', rows || 3 )
		.val( value || '' );
};

/**
 * Menu nativo
 * @param {Array} options [ { value, label, selected, disabled } ] ou [ { group, options } ]
 */
eadtools.ui.select = function ( options ) {
	var $select = $( '<select class="eadtools-input"></select>' );

	function add( $parent, o ) {
		$( '<option>' ).val( o.value ).text( o.label )
			.prop( 'selected', !!o.selected )
			.prop( 'disabled', !!o.disabled )
			.appendTo( $parent );
	}
	( options || [] ).forEach( function ( o ) {
		var $g;

		if ( o.group ) {
			$g = $( '<optgroup>' ).attr( 'label', o.group ).appendTo( $select );
			o.options.forEach( function ( x ) {
				add( $g, x );
			} );
		} else {
			add( $select, o );
		}
	} );
	return $select;
};

/** Caixa de seleção nativa com <label for> */
eadtools.ui.checkbox = function ( label, checked, type, name ) {
	var id = eadtools.ui.id( 'cb' ),
		$input = $( '<input>' ).attr( { type: type || 'checkbox', id: id } ).prop( 'checked', !!checked );

	if ( name ) {
		$input.attr( 'name', name );
	}
	return {
		$element: $( '<div class="eadtools-check"></div>' ).append( $input, $( '<label>' ).attr( 'for', id ).text( label ) ),
		$input: $input,
		isChecked: function () {
			return $input.prop( 'checked' );
		},
		setChecked: function ( value ) {
			$input.prop( 'checked', !!value );
		}
	};
};

/**
 * Texto puro para .append(): o jQuery interpreta como HTML qualquer string com
 * "<", e boa parte do que o EADtools mostra vem do wikitexto (nomes de usuário,
 * títulos, erros da API). Strings e números viram nós de texto; o resto passa.
 */
eadtools.ui.t = function ( x ) {
	if ( x === null || x === undefined || x === '' ) {
		return null;
	}
	if ( typeof x === 'string' || typeof x === 'number' ) {
		return document.createTextNode( String( x ) );
	}
	if ( Array.isArray( x ) ) {
		return x.map( eadtools.ui.t );
	}
	return x;
};

/**
 * Caixa de mensagem com as classes de estado do jQuery UI
 * @param {string} type 'highlight' (informação) ou 'error'
 */
eadtools.ui.message = function ( type, content ) {
	return $( '<div class="ui-state-' + type + ' ui-corner-all eadtools-msg"></div>' ).append(
		$( '<span class="ui-icon"></span>' ).addClass( type === 'error' ? 'ui-icon-alert' : 'ui-icon-info' ),
		eadtools.ui.t( content )
	);
};

/** Ligação interna (abre em outra aba) */
eadtools.ui.link = function ( title, text, params ) {
	return $( '<a target="_blank" rel="noopener"></a>' )
		.attr( 'href', mw.util.getUrl( title, params ) )
		.text( text || title );
};

/** Marcador ✓ / ✗ / ? / ⚠ com classe de estado */
eadtools.ui.mark = function ( state ) {
	var symbols = { ok: '✓', erro: '✗', aviso: '⚠', talvez: '?' };

	return $( '<span class="eadtools-mark"></span>' ).addClass( 'eadtools-mark-' + state ).text( symbols[ state ] || '•' );
};

/* ------------------------------------------------------------------ *
 * Erros recentes (para o relato de erro)
 * ------------------------------------------------------------------ */

eadtools.errors = [];

eadtools.noteError = function ( text ) {
	eadtools.errors.push( new Date().toISOString().slice( 11, 19 ) + ' ' + String( text ).slice( 0, 300 ) );
	if ( eadtools.errors.length > 10 ) {
		eadtools.errors.shift();
	}
};

/**
 * Novidades desta versão (até três frases curtas, para a faixa de novidades).
 * Atualize junto com eadtools.version.
 */
eadtools.news = [
	'Novo "Candidatar…" no menu de ações do artigo: abre a candidatura à EAD com o modelo oficial, a lista e o aviso',
	'Na recandidatura, a candidatura anterior é arquivada em "/N" e o prazo de um mês é conferido',
	'Prévia de cada edição e modo de simulação também na abertura'
];

/* ------------------------------------------------------------------ *
 * Inicialização: os demais arquivos registram o que fazer em
 * eadtools.starters; a lista roda quando o documento está pronto.
 * ------------------------------------------------------------------ */

eadtools.starters = [];

eadtools.start = function () {
	if ( eadtools.started ) {
		return;
	}
	eadtools.started = true;

	mw.user.getRights().then( function ( rights ) {
		eadtools.rights = rights || [];
		eadtools.starters.forEach( function ( fn ) {
			try {
				fn();
			} catch ( e ) {
				eadtools.noteError( e && e.message );
				// eslint-disable-next-line no-console
				console.error( '[EADtools]', e );
			}
		} );
		mw.hook( 'eadtools.ready' ).fire( eadtools );
	} );
};

// jQuery 3 executa isto depois do código síncrono: todos os arquivos já foram carregados
$( function () {
	eadtools.start();
} );

}() );
