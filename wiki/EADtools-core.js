// @target Usuário:Hyperxzy/Scripts/EADtools-loader.js
// EADtools — núcleo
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
( function () {
'use strict';

var uid = 0,
	api = new mw.Api( { parameters: { formatversion: 2 } } ),
	eadtools = window.eadtools = {
		version: '0.3.0',
		api: api,
		config: {
			summarySuffix: ' (via [[Usuário:Hyperxzy/EADtools|EADtools]] #EADtools)',
			tag: null,
			dryRun: false,
			watchlist: 'nochange',
			wikidata: true,
			wikidataApi: 'https://www.wikidata.org/w/api.php',
			pausa: 400,
			maxVersoes: 2000,
			docPage: 'Usuário:Hyperxzy/EADtools',
			proponentesPage: 'Usuário:Hyperxzy/Scripts/EADtools-proponentes.json',
			reportPage: 'Usuário Discussão:Hyperxzy/EADtools',
			github: 'https://github.com/eduardogott/EADtools'
		}
	};

eadtools.messages = $.extend( {}, window.eadtoolsMessages || {}, ( window.eadtoolsConfig && window.eadtoolsConfig.messages ) || {} );

eadtools.msg = function ( key ) {
	var args = [].slice.call( arguments, 1 ),
		text = Object.prototype.hasOwnProperty.call( eadtools.messages, key ) ? eadtools.messages[ key ] : null;

	if ( text === null ) {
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

eadtools.PREFS = [ 'dryRun', 'wikidata', 'watchlist' ];

eadtools.savedPrefs = ( function () {
	var raw = mw.user.options.get( 'userjs-eadtools' ),
		saved = {};

	try {
		saved = raw ? JSON.parse( raw ) : {};
	} catch ( e ) {
		saved = {};
	}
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

eadtools.savePrefs = function ( changes ) {
	var current = $.extend( {}, eadtools.savedPrefs, changes );

	eadtools.savedPrefs = current;
	mw.user.options.set( 'userjs-eadtools', JSON.stringify( current ) );
	return api.saveOption( 'userjs-eadtools', JSON.stringify( current ) );
};

eadtools.rights = [];

eadtools.can = function ( right ) {
	return eadtools.rights.indexOf( right ) !== -1;
};

eadtools.withSuffix = function ( text ) {
	var suffix = eadtools.config.summarySuffix;

	if ( !suffix || !text || text.slice( -suffix.length ) === suffix ) {
		return text;
	}
	return text + suffix;
};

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

eadtools.edit = function ( title, transform, novaTentativa ) {
	var NOCHANGE = 'eadtools-sem-alteracao';

	return api.edit( title, function ( rev ) {
		var r = transform( rev.content, rev );

		if ( !r || r.text === rev.content ) {
			return $.Deferred().reject( NOCHANGE ).promise();
		}
		return eadtools.params( {
			text: r.text,
			summary: r.summary,
			nocreate: true,
			minor: false,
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
		if ( code === 'http' && data && data.xhr && data.xhr.status === 429 && !novaTentativa ) {
			return eadtools.wait( 5000 ).then( function () {
				return eadtools.edit( title, transform, true );
			} );
		}
		return $.Deferred().reject( code, data ).promise();
	} );
};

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

eadtools.errorText = function ( code, data ) {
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

eadtools.wait = function ( ms ) {
	var d = $.Deferred();

	setTimeout( d.resolve, ms || 0 );
	return d.promise();
};

eadtools.wikidataApi = function () {
	if ( !eadtools.foreign ) {
		eadtools.foreign = new mw.ForeignApi( eadtools.config.wikidataApi, { anonymous: false } );
		if ( eadtools.config.dryRun ) {
			simulate( eadtools.foreign, 'Wikidata' );
		}
	}
	return eadtools.foreign;
};

eadtools.simulated = [];

function simulate( target, label ) {
	target.postWithToken = function ( tokenType, params ) {
		var p = $.extend( {}, params );

		eadtools.simulated.push( p );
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

eadtools.ui = {};

eadtools.ui.id = function ( prefix ) {
	return 'eadtools-' + prefix + '-' + ( ++uid );
};

eadtools.ui.dialog = function ( opts ) {
	var $dlg = $( '<div class="eadtools-form"></div>' ).append( opts.content ),
		width = opts.width || 640,
		narrow = $( window ).width() < width + 32;

	$dlg.dialog( {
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

eadtools.ui.message = function ( type, content ) {
	return $( '<div class="ui-state-' + type + ' ui-corner-all eadtools-msg"></div>' ).append(
		$( '<span class="ui-icon"></span>' ).addClass( type === 'error' ? 'ui-icon-alert' : 'ui-icon-info' ),
		eadtools.ui.t( content )
	);
};

eadtools.ui.link = function ( title, text, params ) {
	return $( '<a target="_blank" rel="noopener"></a>' )
		.attr( 'href', mw.util.getUrl( title, params ) )
		.text( text || title );
};

eadtools.ui.mark = function ( state ) {
	var symbols = { ok: '✓', erro: '✗', aviso: '⚠', talvez: '?' };

	return $( '<span class="eadtools-mark"></span>' ).addClass( 'eadtools-mark-' + state ).text( symbols[ state ] || '•' );
};

eadtools.errors = [];

eadtools.noteError = function ( text ) {
	eadtools.errors.push( new Date().toISOString().slice( 11, 19 ) + ' ' + String( text ).slice( 0, 300 ) );
	if ( eadtools.errors.length > 10 ) {
		eadtools.errors.shift();
	}
};

eadtools.news = [
	'Novo "Candidatar…" no menu de ações do artigo: abre a candidatura à EAD com o modelo oficial, a lista e o aviso',
	'Na recandidatura, a candidatura anterior é arquivada em "/N" e o prazo de um mês é conferido',
	'Prévia de cada edição e modo de simulação também na abertura'
];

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
				console.error( '[EADtools]', e );
			}
		} );
		mw.hook( 'eadtools.ready' ).fire( eadtools );
	} );
};

$( function () {
	eadtools.start();
} );

}() );
//</nowiki>
