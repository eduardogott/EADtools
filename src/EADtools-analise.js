/**
 * EADtools — análise e transformação de wikitexto (funções puras)
 *
 * Nada aqui acessa a API nem a página: cada função recebe texto e devolve
 * texto ou dados. Isso permite testar tudo fora do navegador (tests/) e
 * mostrar a prévia de cada edição antes de gravar.
 *
 *   eadtools.datas        datas e horas em português (sempre em UTC)
 *   eadtools.wt           predefinições, parâmetros, títulos e máscaras
 *   eadtools.candidatura  leitura da página de candidatura (prazos, votos, participantes)
 *   eadtools.texto        transformações de cada página (encerramento, listas, tabelas…)
 */
( function ( eadtools ) {
'use strict';

var MESES = [ 'janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho',
		'agosto', 'setembro', 'outubro', 'novembro', 'dezembro' ],
	DIA = 24 * 60 * 60 * 1000;

function semAcento( s ) {
	return String( s || '' ).normalize( 'NFD' ).replace( /[̀-ͯ]/g, '' );
}

function escapeRegExp( s ) {
	return String( s ).replace( /[\\^$.*+?()[\]{}|]/g, '\\$&' );
}

function pad( n ) {
	return ( n < 10 ? '0' : '' ) + n;
}

/* ================================================================== *
 * Datas
 * ================================================================== */
var datas = eadtools.datas = {
	MESES: MESES,

	/** Índice do mês (0–11) pelo nome, sem distinguir acentos e maiúsculas; -1 se não for mês */
	mes: function ( nome ) {
		var n = semAcento( nome ).toLowerCase().trim();

		for ( var i = 0; i < MESES.length; i++ ) {
			if ( semAcento( MESES[ i ] ) === n ) {
				return i;
			}
		}
		return -1;
	},

	nomeMes: function ( i, maiuscula ) {
		var m = MESES[ i ];

		return maiuscula ? m.charAt( 0 ).toUpperCase() + m.slice( 1 ) : m;
	},

	/** "25 de novembro de 2026" */
	data: function ( d ) {
		return d.getUTCDate() + ' de ' + MESES[ d.getUTCMonth() ] + ' de ' + d.getUTCFullYear();
	},

	/** "25 de novembro" */
	dataCurta: function ( d ) {
		return d.getUTCDate() + ' de ' + MESES[ d.getUTCMonth() ];
	},

	/** "20h33min" */
	hora: function ( d ) {
		return pad( d.getUTCHours() ) + 'h' + pad( d.getUTCMinutes() ) + 'min';
	},

	/** "25 de novembro de 2026 às 20h33min (UTC)", como nos encerramentos recentes */
	dataHora: function ( d ) {
		return datas.data( d ) + ' às ' + datas.hora( d ) + ' (UTC)';
	},

	/** "20261125" */
	ymd: function ( d ) {
		return d.getUTCFullYear() + pad( d.getUTCMonth() + 1 ) + pad( d.getUTCDate() );
	},

	lerYmd: function ( s ) {
		var m = /^(\d{4})(\d{2})(\d{2})/.exec( String( s || '' ).trim() );

		return m ? new Date( Date.UTC( +m[ 1 ], +m[ 2 ] - 1, +m[ 3 ] ) ) : null;
	},

	/**
	 * Lê a primeira data por extenso de um texto, com a hora se ela vier antes:
	 * "02h01min '''UTC''' de 17 de novembro de 2025", "20h33min de 25 de novembro de 2026 (UTC)",
	 * "17 de novembro de 2025". Sem hora, 00h00 UTC.
	 * @return {Date|null}
	 */
	ler: function ( texto ) {
		var s = String( texto || '' ).replace( /'''/g, '' ),
			m = /(?:(\d{1,2})h(\d{2})(?:min)?\s*(?:\(?UTC\)?\s*)?(?:de\s+)?)?(\d{1,2})º?\s+de\s+([A-Za-zçÇãÃéÉêÊ]+)\s+de\s+(\d{4})/i.exec( s ),
			mes;

		if ( !m ) {
			return null;
		}
		mes = datas.mes( m[ 4 ] );
		if ( mes < 0 ) {
			return null;
		}
		return new Date( Date.UTC( +m[ 5 ], mes, +m[ 3 ], m[ 1 ] ? +m[ 1 ] : 0, m[ 2 ] ? +m[ 2 ] : 0 ) );
	},

	/** Data sem ano ("2 de janeiro", "{{Nowrap|22 de fevereiro}}") → { dia, mes } ou null */
	lerDiaMes: function ( texto ) {
		var m = /(\d{1,2})\s+de\s+([A-Za-zçÇ]+)/.exec( String( texto || '' ) ),
			mes = m ? datas.mes( m[ 2 ] ) : -1;

		return mes < 0 ? null : { dia: +m[ 1 ], mes: mes };
	},

	/** Expressão das assinaturas: "02h01min de 8 de outubro de 2025 (UTC)" */
	RE_ASSINATURA: /(\d{1,2})h(\d{2})min de (\d{1,2}) de ([a-zçA-ZÇ]+) de (\d{4}) \(UTC\)/g,

	/** Todas as datas de assinatura do texto, com a posição */
	assinaturas: function ( texto ) {
		var re = new RegExp( datas.RE_ASSINATURA.source, 'g' ),
			out = [],
			m,
			mes;

		while ( ( m = re.exec( texto ) ) ) {
			mes = datas.mes( m[ 4 ] );
			if ( mes >= 0 ) {
				out.push( {
					data: new Date( Date.UTC( +m[ 5 ], mes, +m[ 3 ], +m[ 1 ], +m[ 2 ] ) ),
					inicio: m.index,
					fim: m.index + m[ 0 ].length
				} );
			}
		}
		return out;
	},

	somarDias: function ( d, n ) {
		return new Date( d.getTime() + n * DIA );
	},

	/** Dias (com fração) de a até b */
	dias: function ( a, b ) {
		return ( b.getTime() - a.getTime() ) / DIA;
	}
};

/* ================================================================== *
 * Wikitexto: títulos, máscaras, predefinições e parâmetros
 * ================================================================== */

// Nomes do domínio Usuário e Usuário Discussão na pt.wiki (com os nomes alternativos)
var NOMES_USUARIO = [ 'Usuário(a)', 'Usuário', 'Usuária', 'Utilizador(a)', 'Utilizador', 'Utilizadora', 'User', 'U' ],
	NOMES_DISCUSSAO = [ 'Usuário(a) Discussão', 'Usuário Discussão', 'Usuária Discussão', 'Utilizador(a) Discussão',
		'Utilizador Discussão', 'Utilizadora Discussão', 'User talk', 'UD' ];

var wt = eadtools.wt = {
	escapeRegExp: escapeRegExp,
	semAcento: semAcento,

	/** Título normalizado: sem marcas de direção, _ vira espaço, primeira letra maiúscula */
	titulo: function ( t ) {
		var s = String( t || '' ).replace( /[‎‏‪-‮]/g, '' ).replace( /_/g, ' ' )
			.replace( /\s+/g, ' ' ).trim().replace( /^:/, '' );

		return s.charAt( 0 ).toUpperCase() + s.slice( 1 );
	},

	mesmoTitulo: function ( a, b ) {
		return wt.titulo( a ) === wt.titulo( b );
	},

	/** Nome de predefinição normalizado (sem subst:, sem "Predefinição:") */
	nomePredef: function ( n ) {
		return wt.titulo( String( n || '' ).replace( /^\s*(?:safe)?subst\s*:/i, '' )
			.replace( /^\s*(?:Predefinição|Template|Predefinicao)\s*:/i, '' ) );
	},

	/**
	 * Mesmo comprimento do texto, com comentários, <nowiki>, <pre>, <syntaxhighlight>,
	 * <math> e <source> trocados por espaços (as quebras de linha ficam): as posições
	 * continuam valendo no texto original.
	 */
	mascara: function ( texto ) {
		return String( texto || '' ).replace( /<!--[\s\S]*?(?:-->|$)|<(nowiki|pre|syntaxhighlight|source|math)\b[^>]*>[\s\S]*?<\/\1\s*>/gi, function ( m ) {
			return m.replace( /[^\n]/g, ' ' );
		} );
	},

	semComentarios: function ( texto ) {
		return String( texto || '' ).replace( /<!--[\s\S]*?(?:-->|$)/g, '' );
	},

	/**
	 * Todas as predefinições do texto (em qualquer nível), com a posição.
	 * @return {Array} [ { inicio, fim, texto, nome, interno, nivel } ]
	 */
	predefinicoes: function ( texto ) {
		var m = wt.mascara( texto ),
			out = [],
			stack = [],
			i = 0,
			n = m.length,
			inner,
			nome;

		while ( i < n - 1 ) {
			if ( m[ i ] === '{' && m[ i + 1 ] === '{' ) {
				stack.push( i );
				i += 2;
			} else if ( m[ i ] === '}' && m[ i + 1 ] === '}' && stack.length ) {
				var ini = stack.pop();

				inner = texto.slice( ini + 2, i );
				nome = inner.split( '|' )[ 0 ].split( '\n' )[ 0 ];
				out.push( {
					inicio: ini,
					fim: i + 2,
					texto: texto.slice( ini, i + 2 ),
					interno: inner,
					nome: /^\s*#/.test( nome ) ? nome.trim() : wt.nomePredef( nome ),
					nivel: stack.length
				} );
				i += 2;
			} else {
				i++;
			}
		}
		return out.sort( function ( a, b ) {
			return a.inicio - b.inicio;
		} );
	},

	/** Predefinições com algum dos nomes (primeira letra sem distinção de maiúscula) */
	encontrar: function ( texto, nomes, todosNiveis ) {
		var alvo = ( Array.isArray( nomes ) ? nomes : [ nomes ] ).map( wt.nomePredef );

		return wt.predefinicoes( texto ).filter( function ( p ) {
			return ( todosNiveis || p.nivel === 0 ) && alvo.indexOf( p.nome ) !== -1;
		} );
	},

	tem: function ( texto, nomes ) {
		return wt.encontrar( texto, nomes ).length > 0;
	},

	/**
	 * Parâmetros de uma predefinição (o conteúdo entre {{ e }}), respeitando
	 * ligações e predefinições aninhadas. Numerados e nomeados, sem espaços nas pontas.
	 */
	parametros: function ( interno ) {
		var partes = wt.dividir( interno ),
			out = {},
			pos = 0;

		partes.slice( 1 ).forEach( function ( p ) {
			var m = /^\s*([^=]+?)\s*=([\s\S]*)$/.exec( p );

			if ( m && !/[[{]/.test( m[ 1 ] ) ) {
				out[ m[ 1 ] ] = m[ 2 ].trim();
			} else {
				pos++;
				out[ String( pos ) ] = p.trim();
			}
		} );
		return out;
	},

	/** Divide pelos "|" de nível zero (fora de [[ ]] e {{ }}) */
	dividir: function ( s ) {
		var partes = [],
			atual = '',
			chaves = 0,
			colchetes = 0;

		for ( var i = 0; i < s.length; i++ ) {
			var c = s[ i ],
				d = s.slice( i, i + 2 );

			if ( d === '{{' ) {
				chaves++;
				atual += d;
				i++;
			} else if ( d === '}}' && chaves ) {
				chaves--;
				atual += d;
				i++;
			} else if ( d === '[[' ) {
				colchetes++;
				atual += d;
				i++;
			} else if ( d === ']]' && colchetes ) {
				colchetes--;
				atual += d;
				i++;
			} else if ( c === '|' && !chaves && !colchetes ) {
				partes.push( atual );
				atual = '';
			} else {
				atual += c;
			}
		}
		partes.push( atual );
		return partes;
	},

	/**
	 * Remove as predefinições com esses nomes (nível zero). Se a predefinição
	 * ocupava a linha inteira, a linha sai junto.
	 */
	remover: function ( texto, nomes ) {
		var achadas = wt.encontrar( texto, nomes ).sort( function ( a, b ) {
			return b.inicio - a.inicio;
		} );

		achadas.forEach( function ( p ) {
			var ini = p.inicio,
				fim = p.fim,
				iniLinha = texto.lastIndexOf( '\n', ini - 1 ) + 1,
				fimLinha = texto.indexOf( '\n', fim );

			if ( fimLinha === -1 ) {
				fimLinha = texto.length;
			}
			if ( !texto.slice( iniLinha, ini ).trim() && !wt.semComentarios( texto.slice( fim, fimLinha ) ).trim() ) {
				// A linha só tinha a predefinição (e talvez comentários): sai a linha
				texto = texto.slice( 0, iniLinha ) + texto.slice( Math.min( fimLinha + 1, texto.length ) );
			} else {
				texto = texto.slice( 0, ini ) + texto.slice( fim );
			}
		} );
		return texto;
	},

	/** Troca a primeira predefinição com esses nomes pelo texto novo (no mesmo lugar) */
	trocar: function ( texto, nomes, novo ) {
		var p = wt.encontrar( texto, nomes )[ 0 ];

		return p ? texto.slice( 0, p.inicio ) + novo + texto.slice( p.fim ) : texto;
	},

	/**
	 * Valor seguro para um parâmetro de predefinição: "|" fora de ligações e
	 * predefinições vira {{!}} e "}}" solto vira &#125;&#125;. Use parâmetros
	 * nomeados ("1=") quando o valor puder ter "=".
	 */
	seguro: function ( valor ) {
		var s = String( valor === undefined || valor === null ? '' : valor ),
			out = '',
			chaves = 0,
			colchetes = 0;

		for ( var i = 0; i < s.length; i++ ) {
			var d = s.slice( i, i + 2 );

			if ( d === '{{' ) {
				chaves++;
				out += d;
				i++;
			} else if ( d === '}}' ) {
				if ( chaves ) {
					chaves--;
					out += d;
				} else {
					out += '&#125;&#125;';
				}
				i++;
			} else if ( d === '[[' ) {
				colchetes++;
				out += d;
				i++;
			} else if ( d === ']]' && colchetes ) {
				colchetes--;
				out += d;
				i++;
			} else if ( s[ i ] === '|' && !chaves && !colchetes ) {
				out += '{{!}}';
			} else {
				out += s[ i ];
			}
		}
		// Predefinições ou ligações abertas e não fechadas: fecha para não engolir o resto da página
		return out + ( colchetes ? ']]'.repeat( colchetes ) : '' ) + ( chaves ? '}}'.repeat( chaves ) : '' );
	},

	/** Texto do usuário inserido numa linha de lista: sem quebras de linha */
	umaLinha: function ( valor ) {
		return String( valor || '' ).replace( /\s*\n+\s*/g, ' ' ).trim();
	},

	/** Ligação [[Título]] ou [[Título|texto]], com ":" para categorias e ficheiros */
	ligacao: function ( titulo, texto ) {
		var t = wt.titulo( titulo ),
			pre = /^(?:Categoria|Category|Ficheiro|Arquivo|File|Imagem|Image)\s*:/i.test( t ) ? ':' : '';

		return '[[' + pre + t + ( texto && texto !== t ? '|' + texto : '' ) + ']]';
	},

	/** Destinos das ligações internas de um trecho, na ordem */
	destinos: function ( texto ) {
		var re = /\[\[\s*:?([^\]|#\n]+)(?:#[^\]|\n]*)?(?:\|([^\]\n]*))?\]\]/g,
			out = [],
			m;

		while ( ( m = re.exec( texto ) ) ) {
			out.push( { alvo: wt.titulo( m[ 1 ] ), texto: m[ 2 ] !== undefined ? m[ 2 ] : m[ 1 ] } );
		}
		return out;
	},

	/** Expressão que encontra uma ligação de usuário ou de discussão de usuário e captura o nome */
	reUsuario: function ( nomes ) {
		var todos = ( nomes || NOMES_DISCUSSAO.concat( NOMES_USUARIO ) ).slice().sort( function ( a, b ) {
			return b.length - a.length;
		} ).map( function ( n ) {
			return escapeRegExp( n ).replace( /\\? /g, '[ _]+' );
		} );

		// Nome: só caracteres válidos em títulos (sem < > [ ] { } | #)
		return new RegExp( '\\[\\[\\s*:?\\s*(?:' + todos.join( '|' ) + ')\\s*:\\s*([^|\\]\\[\\/#\\n<>{}]+)', 'gi' );
	},

	NOMES_USUARIO: NOMES_USUARIO,
	NOMES_DISCUSSAO: NOMES_DISCUSSAO,

	/** Nomes dos domínios 2 e 3 a partir de wgNamespaceIds (no navegador) */
	nomesDeUsuario: function ( ids ) {
		var nomes = [];

		Object.keys( ids || {} ).forEach( function ( k ) {
			if ( ids[ k ] === 2 || ids[ k ] === 3 ) {
				nomes.push( k.replace( /_/g, ' ' ) );
			}
		} );
		return nomes.length ? nomes.concat( [ 'U', 'UD' ] ) : null;
	},

	/** Primeira imagem do texto: parâmetro de infocaixa ou [[Ficheiro:…]] */
	primeiraImagem: function ( texto ) {
		var t = wt.semComentarios( texto ),
			m = /\|\s*(?:imagem|image|img|imagem1|foto)\s*=\s*(?:\[\[\s*(?:Ficheiro|Arquivo|File|Imagem|Image)\s*:)?\s*([^|\]}\n]+?\.(?:jpe?g|png|gif|svg|tiff?|webp))/i.exec( t ) ||
				/\[\[\s*(?:Ficheiro|Arquivo|File|Imagem|Image)\s*:\s*([^|\]\n]+)/i.exec( t );

		return m ? wt.titulo( m[ 1 ] ) : '';
	},

	/**
	 * Resumo da introdução para a página de arquivo: o primeiro parágrafo da
	 * introdução (como nos resumos existentes), sem predefinições, ficheiros,
	 * referências, tabelas e comentários. Com todos: a introdução inteira.
	 */
	resumoIntroducao: function ( texto, todos ) {
		var intro = wt.introducaoLimpa( texto );

		return todos ? intro : intro.split( /\n\s*\n/ )[ 0 ].trim();
	},

	/** A introdução inteira, limpa (base do resumo) */
	introducaoLimpa: function ( texto ) {
		var t = wt.semComentarios( texto ),
			corte = t.search( /^==[^=]/m );

		if ( corte > 0 ) {
			t = t.slice( 0, corte );
		}
		// Predefinições (de dentro para fora)
		wt.predefinicoes( t ).filter( function ( p ) {
			return p.nivel === 0;
		} ).sort( function ( a, b ) {
			return b.inicio - a.inicio;
		} ).forEach( function ( p ) {
			t = t.slice( 0, p.inicio ) + t.slice( p.fim );
		} );
		t = t
			.replace( /<ref\b[^>/]*\/>/gi, '' )
			.replace( /<ref\b[^>]*>[\s\S]*?<\/ref\s*>/gi, '' )
			.replace( /<(gallery|imagemap|timeline|graph|mapframe|templatestyles)\b[\s\S]*?<\/\1\s*>/gi, '' )
			.replace( /^\{\|[\s\S]*?^\|\}/gm, '' )
			.replace( /__[A-ZÇÃÕÁÉÍÓÚ_]+__/g, '' );
		t = wt.removerFicheiros( t );
		return t.split( '\n' ).map( function ( l ) {
			return l.replace( /[ \t]+$/, '' );
		} ).join( '\n' ).replace( /\n{3,}/g, '\n\n' ).trim();
	},

	/** Remove [[Ficheiro:…]] (com ligações na legenda) */
	removerFicheiros: function ( t ) {
		var re = /\[\[\s*(?:Ficheiro|Arquivo|File|Imagem|Image)\s*:/gi,
			m;

		while ( ( m = re.exec( t ) ) ) {
			var i = m.index + 2,
				nivel = 1;

			while ( i < t.length && nivel ) {
				if ( t.slice( i, i + 2 ) === '[[' ) {
					nivel++;
					i += 2;
				} else if ( t.slice( i, i + 2 ) === ']]' ) {
					nivel--;
					i += 2;
				} else {
					i++;
				}
			}
			t = t.slice( 0, m.index ) + t.slice( i );
			re.lastIndex = m.index;
		}
		return t;
	}
};

/** Aplica $variáveis a um modelo de texto (valores inseridos como estão) */
eadtools.preencher = function ( modelo, vars ) {
	return String( modelo ).replace( /\$([a-zA-Z]+)/g, function ( m, k ) {
		return Object.prototype.hasOwnProperty.call( vars, k ) ? String( vars[ k ] ) : m;
	} );
};

/* ================================================================== *
 * Leitura da página de candidatura
 * ================================================================== */

var RE_ABERTA = /\{\{\s*E[ALPT]D[ _]não[ _]concluída\s*(?:\|[^{}]*)?\}\}/i,
	RE_FECHADA = /\{\{\s*(?:Resultado[ _]E[ALPT]D|Resultado[ _]RAD|Candidatura[ _]interrompida)\s*[|}]/i,
	RE_COMENTARIOS = /^(?:;|={2,4})\s*Comentários\s+e\s+sugestões/im,
	RE_CONCLUSAO = /^(={2,4})\s*Conclusão\s+d[oa]\s+(?:consenso|votação|discussão)\s*\1\s*$/im;

// Marcas de avaliação: predefinições e as versões já substituídas (imagem + texto em negrito)
var VOTOS_PREDEF = {
		'Apoio': 'apoio',
		'A favor': 'apoio',
		'Favor': 'apoio',
		'Não apoio': 'contra',
		'Nao apoio': 'contra',
		'Contra': 'contra',
		'Manter': 'manter',
		'Remover': 'remover',
		'Mudar': 'mudar'
	},
	VOTOS_IMAGEM = {
		support: 'apoio',
		oppose: 'contra',
		keep: 'manter',
		'delete': 'remover',
		redirect: 'mudar'
	};

var candidatura = eadtools.candidatura = {
	RE_ABERTA: RE_ABERTA,
	RE_FECHADA: RE_FECHADA,

	/** Trechos riscados (<s>, <strike>, <del>), como [ início, fim ] */
	riscados: function ( texto ) {
		var re = /<(s|strike|del)\b[^>]*>[\s\S]*?(?:<\/\1\s*>|$)/gi,
			out = [],
			m;

		while ( ( m = re.exec( texto ) ) ) {
			out.push( [ m.index, m.index + m[ 0 ].length ] );
		}
		// Risco aberto sem fechamento vale até o fim da linha
		return out;
	},

	/** Marcas de avaliação do texto, com a posição */
	marcas: function ( texto ) {
		var out = [],
			reImg = /\[\[\s*(?:Imagem|Ficheiro|Arquivo|File|Image)\s*:\s*Symbol[ _](support|oppose|keep|delete|redirect)[ _]vote\.svg[^\]]*\]\]\s*(?:'''([^'\n]*)''')?/gi,
			m;

		wt.predefinicoes( texto ).forEach( function ( p ) {
			var tipo = VOTOS_PREDEF[ p.nome ],
				params;

			if ( !tipo ) {
				return;
			}
			params = wt.parametros( p.interno );
			if ( tipo === 'apoio' && /bo[am]\b/i.test( params[ '1' ] || '' ) ) {
				tipo = 'bom';
			}
			out.push( { tipo: tipo, inicio: p.inicio, fim: p.fim } );
		} );
		while ( ( m = reImg.exec( texto ) ) ) {
			var t = VOTOS_IMAGEM[ m[ 1 ].toLowerCase() ];

			if ( t === 'apoio' && /bo[am]\b/i.test( m[ 2 ] || '' ) ) {
				t = 'bom';
			}
			out.push( { tipo: t, inicio: m.index, fim: m.index + m[ 0 ].length } );
		}
		return out.sort( function ( a, b ) {
			return a.inicio - b.inicio;
		} );
	},

	/**
	 * Assinaturas: cada data de assinatura com o último usuário ligado antes dela
	 * (desde a assinatura anterior).
	 */
	assinaturasComUsuario: function ( texto, nomes ) {
		var datasAss = datas.assinaturas( texto ),
			re = wt.reUsuario( nomes ),
			usuarios = [],
			m,
			out = [],
			anterior = 0;

		while ( ( m = re.exec( texto ) ) ) {
			usuarios.push( { nome: wt.titulo( m[ 1 ] ), pos: m.index } );
		}
		datasAss.forEach( function ( a ) {
			var u = null;

			usuarios.forEach( function ( x ) {
				if ( x.pos >= anterior && x.pos < a.inicio ) {
					u = x;
				}
			} );
			// Só conta se a ligação estiver perto da data (assinatura, não menção no texto)
			if ( u && a.inicio - u.pos <= 700 && texto.slice( u.pos, a.inicio ).indexOf( '\n' ) === -1 ) {
				out.push( { usuario: u.nome, data: a.data, inicio: u.pos, fim: a.fim } );
			}
			anterior = a.fim;
		} );
		return out;
	},

	/**
	 * Lê a página de candidatura.
	 * @param {string} texto
	 * @param {Object} [opts] { titulo, processo (EAD…), nomes (domínios de usuário) }
	 */
	ler: function ( texto, opts ) {
		opts = opts || {};
		var masc = wt.mascara( texto ),
			info = {
				titulo: opts.titulo || '',
				processo: opts.processo || null,
				aberta: RE_ABERTA.test( masc ),
				fechada: RE_FECHADA.test( masc ),
				prazo: null,
				prazoAproximado: false,
				inicio: null,
				indicacao: null,
				proponente: null,
				assuntos: [],
				votos: [],
				riscados: 0,
				contagem: { apoio: 0, bom: 0, contra: 0, manter: 0, remover: 0, mudar: 0 },
				participantes: [],
				ultimoComentario: null,
				temConclusao: RE_CONCLUSAO.test( masc ),
				topico: null
			},
			m,
			iniComent,
			fimComent,
			trecho,
			riscos,
			assinaturas,
			porUsuario = {};

		// Prazo: <onlyinclude>02h01min '''UTC''' de 17 de novembro de 2025</onlyinclude>
		m = /<onlyinclude>([\s\S]*?)<\/onlyinclude>/i.exec( texto );
		if ( m ) {
			info.prazo = datas.ler( m[ 1 ] );
		}
		if ( !info.prazo ) {
			m = RE_ABERTA.exec( masc );
			if ( m ) {
				info.prazo = datas.lerYmd( wt.parametros( m[ 0 ].slice( 2, -2 ) )[ '1' ] );
				info.prazoAproximado = !!info.prazo;
			}
		}
		// Início: "das 02h01min '''UTC''' de 8 de outubro de 2025 até"
		m = /\bdas\s+([\s\S]{0,80}?)\s+até/i.exec( texto );
		if ( m ) {
			info.inicio = datas.ler( m[ 1 ] );
		}

		// Indicação: "* Indicação para: artigo destacado / bom"
		m = /Indicação\s+para\s*:\s*([^\n]*)/i.exec( wt.semComentarios( texto ) );
		if ( m ) {
			var ind = m[ 1 ].toLowerCase(),
				dest = /destacad|destaque/.test( ind ),
				bom = /\bbo[am]\b/.test( ind );

			info.indicacao = dest && bom ? null : ( dest ? 'destacado' : ( bom ? 'bom' : null ) );
		}

		// Página(s) avaliada(s): {{Artigo|X}} antes do proponente, ou o título da seção "== [[X]] =="
		var antesProp = masc.split( /^;\s*Proponente/im )[ 0 ];

		wt.encontrar( antesProp, [ 'Artigo' ], true ).forEach( function ( p ) {
			var a = wt.parametros( p.interno )[ '1' ];

			if ( a && info.assuntos.indexOf( wt.titulo( a ) ) === -1 ) {
				info.assuntos.push( wt.titulo( a ) );
			}
		} );
		if ( !info.assuntos.length ) {
			m = /^==\s*\[\[\s*:?([^\]|\n]+)[^\]\n]*\]\][^=\n]*==\s*$/m.exec( masc );
			if ( m ) {
				info.assuntos.push( wt.titulo( m[ 1 ] ) );
			}
		}

		// Proponente: a primeira assinatura depois de ";Proponente"
		var posProp = masc.search( /^;\s*Proponente/im );

		assinaturas = candidatura.assinaturasComUsuario( texto, opts.nomes );
		if ( posProp >= 0 ) {
			for ( var i = 0; i < assinaturas.length; i++ ) {
				if ( assinaturas[ i ].inicio > posProp ) {
					info.proponente = assinaturas[ i ].usuario;
					if ( !info.inicio ) {
						info.inicio = assinaturas[ i ].data;
					}
					break;
				}
			}
		}

		// Comentários: de "Comentários e sugestões" até "Conclusão do consenso" (ou o fim)
		iniComent = masc.search( RE_COMENTARIOS );
		if ( iniComent < 0 ) {
			m = /^;\s*(?:Período|Prazo)[^\n]*$/im.exec( masc );
			iniComent = m ? m.index + m[ 0 ].length : 0;
		}
		fimComent = masc.slice( iniComent ).search( RE_CONCLUSAO );
		fimComent = fimComent < 0 ? texto.length : iniComent + fimComent;
		trecho = masc.slice( iniComent, fimComent );
		riscos = candidatura.riscados( trecho );

		function riscado( pos ) {
			return riscos.some( function ( r ) {
				return pos >= r[ 0 ] && pos < r[ 1 ];
			} );
		}

		var assTrecho = candidatura.assinaturasComUsuario( texto.slice( iniComent, fimComent ), opts.nomes ),
			marcas = candidatura.marcas( trecho );

		marcas.forEach( function ( v, k ) {
			var prox = marcas[ k + 1 ],
				ass = null;

			// A assinatura do voto é a primeira depois da marca (antes da próxima marca)
			for ( var j = 0; j < assTrecho.length; j++ ) {
				if ( assTrecho[ j ].fim > v.fim && ( !prox || assTrecho[ j ].inicio < prox.inicio || assTrecho[ j ].fim <= prox.inicio ) ) {
					ass = assTrecho[ j ];
					break;
				}
			}
			var voto = {
				tipo: v.tipo,
				usuario: ass ? ass.usuario : null,
				data: ass ? ass.data : null,
				// Posição da marca no texto inteiro (para riscar a avaliação depois)
				inicio: iniComent + v.inicio,
				fim: iniComent + v.fim,
				// Riscado: dentro de <s>…</s> ou com o comentário riscado logo depois ("{{subst:Apoio}} <s>…")
				riscado: riscado( v.inicio ) || /^[\s,.;:'"—–-]*<(?:s|strike|del)\b/i.test( trecho.slice( v.fim, v.fim + 40 ) )
			};

			info.votos.push( voto );
			if ( voto.riscado ) {
				info.riscados++;
			}
		} );

		// Só o último voto válido de cada usuário conta (quem muda de ideia risca ou vota de novo)
		var ultimoVoto = {};

		info.votos.forEach( function ( v, k ) {
			if ( !v.riscado ) {
				ultimoVoto[ v.usuario || ( '?' + k ) ] = v;
			}
		} );
		info.votos.forEach( function ( v ) {
			v.contado = !v.riscado && ultimoVoto[ v.usuario || '' ] === v;
			if ( !v.usuario && !v.riscado ) {
				v.contado = true;
			}
			if ( v.contado ) {
				info.contagem[ v.tipo ]++;
			}
		} );

		assTrecho.forEach( function ( a ) {
			var p = porUsuario[ a.usuario ];

			if ( !p ) {
				p = porUsuario[ a.usuario ] = { usuario: a.usuario, comentarios: 0, primeiro: a.data, ultimo: a.data, votos: [] };
				info.participantes.push( p );
			}
			p.comentarios++;
			if ( a.data > p.ultimo ) {
				p.ultimo = a.data;
			}
			if ( a.data < p.primeiro ) {
				p.primeiro = a.data;
			}
			if ( !info.ultimoComentario || a.data > info.ultimoComentario ) {
				info.ultimoComentario = a.data;
			}
		} );
		info.votos.forEach( function ( v ) {
			if ( v.usuario && porUsuario[ v.usuario ] && v.contado ) {
				porUsuario[ v.usuario ].votos.push( v.tipo );
			}
		} );

		// Tópico: a caixa {{Tópico em destaque}} da proposta
		var top = wt.encontrar( texto, [ 'Tópico em destaque' ] )[ 0 ];

		if ( top ) {
			info.topico = top.texto;
		}
		return info;
	}
};

/* ================================================================== *
 * Transformações
 * ================================================================== */

/** Índice da linha onde começa o rodapé da lista ({{Conteúdo destacado}}, categorias) */
function rodape( linhas, desde ) {
	for ( var i = desde || 0; i < linhas.length; i++ ) {
		if ( /^\s*(?:\{\{\s*(?:Conteúdo destacado|Candidaturas aprovadas)\s*\}\}|\[\[\s*Categoria\s*:|<noinclude>)/i.test( linhas[ i ] ) ) {
			return i;
		}
	}
	return linhas.length;
}

/** Expressão de um título de grupo ("=== $1 ===", ";$1") com o valor dado (ou o padrão) */
function reGrupo( formato, valor ) {
	var partes = String( formato ).split( '$1' );

	return new RegExp( '^\\s*' + partes.map( function ( p ) {
		return escapeRegExp( p.trim() ).replace( /\s+/g, '\\s*' );
	} ).join( '\\s*(?:' + valor + ')\\s*' ) + '\\s*$', 'i' );
}

var RE_MESES = '(?:' + MESES.map( function ( m ) {
	return m + '|' + semAcento( m );
} ).join( '|' ) + ')';

var texto = eadtools.texto = {

	/* ---------------- Página de candidatura ---------------- */

	/**
	 * Encerra a página de candidatura.
	 * @param {string} t
	 * @param {Object} o { topo, conclusao (texto já com ~~~~, ou ''), fecho ('Resultado EAD/2') }
	 */
	fecharCandidatura: function ( t, o ) {
		var masc = wt.mascara( t ),
			m = RE_ABERTA.exec( masc ),
			fecho = '{{' + o.fecho + '}}',
			linhas,
			idx,
			fimSecao,
			j;

		if ( m ) {
			var fim = m.index + m[ 0 ].length,
				fimLinha = t.indexOf( '\n', fim );

			if ( fimLinha === -1 ) {
				fimLinha = t.length;
			}
			// Comentários que seguem a marca na mesma linha ("Substitua por {{Resultado…}}") saem junto
			if ( !wt.semComentarios( t.slice( fim, fimLinha ) ).trim() ) {
				fim = fimLinha;
			}
			t = t.slice( 0, m.index ) + o.topo + t.slice( fim );
		} else {
			t = o.topo + '\n' + t.replace( /^\s+/, '' );
		}

		if ( new RegExp( '\\{\\{\\s*' + escapeRegExp( o.fecho ).replace( /\\? /g, '[ _]' ) + '\\s*\\}\\}', 'i' ).test( wt.mascara( t ) ) ) {
			// Já tem o fecho: só a conclusão, antes dele
			if ( o.conclusao ) {
				t = t.replace( new RegExp( '\\{\\{\\s*' + escapeRegExp( o.fecho ).replace( /\\? /g, '[ _]' ) + '\\s*\\}\\}', 'i' ), o.conclusao + '\n$&' );
			}
			return t;
		}

		linhas = t.split( '\n' );
		idx = -1;
		masc = wt.mascara( t ).split( '\n' );
		for ( j = 0; j < masc.length; j++ ) {
			if ( RE_CONCLUSAO.test( masc[ j ] ) ) {
				idx = j;
				break;
			}
		}
		if ( idx >= 0 ) {
			var nivel = /^(=+)/.exec( linhas[ idx ] )[ 1 ].length,
				corpo;

			fimSecao = linhas.length;
			for ( j = idx + 1; j < linhas.length; j++ ) {
				var h = /^(=+)[^=].*\1\s*$/.exec( masc[ j ] );

				if ( h && h[ 1 ].length <= nivel ) {
					fimSecao = j;
					break;
				}
			}
			// Linhas só com comentários (instruções do modelo) ou vazias saem
			corpo = linhas.slice( idx + 1, fimSecao ).filter( function ( l ) {
				return wt.semComentarios( l ).trim() !== '';
			} );
			var novo = corpo.concat( o.conclusao ? [ o.conclusao ] : [], [ fecho ] );

			linhas.splice.apply( linhas, [ idx + 1, fimSecao - idx - 1 ].concat( novo ) );
			if ( fimSecao < masc.length ) {
				linhas.splice( idx + 1 + novo.length, 0, '' );
			}
			return linhas.join( '\n' );
		}

		// Sem seção de conclusão: entra depois do comentário "INSIRA {{Resultado…/2}}" ou no fim
		var bloco = '=== Conclusão do consenso ===\n' + ( o.conclusao ? o.conclusao + '\n' : '' ) + fecho;

		for ( j = linhas.length - 1; j >= 0; j-- ) {
			if ( /<!--[^>]*INSIRA[^>]*Resultado[^>]*\/2/i.test( linhas[ j ] ) ) {
				linhas.splice( j, 1, bloco );
				return linhas.join( '\n' ).replace( /\s+$/, '' ) + '\n';
			}
		}
		return t.replace( /\s+$/, '' ) + '\n\n' + bloco + '\n';
	},

	/* ---------------- Página avaliada ---------------- */

	/** Acrescenta a predefinição de estatuto no fim (abaixo das categorias) */
	adicionarEstatuto: function ( t, predef ) {
		if ( wt.tem( t, predef ) ) {
			return t;
		}
		return t.replace( /\s+$/, '' ) + '\n\n{{' + predef + '}}';
	},

	/** Estatuto atual pela predefinição na página ('AD', 'AB', 'LD', 'LB', 'PD') ou null */
	estatutoDaPagina: function ( t ) {
		var achado = null;

		wt.predefinicoes( t ).some( function ( p ) {
			if ( p.nivel === 0 && eadtools.predefEstatuto[ p.nome ] ) {
				achado = eadtools.predefEstatuto[ p.nome ];
				return true;
			}
			return false;
		} );
		return achado;
	},

	/* ---------------- Página de discussão ---------------- */

	/** Insere um bloco logo depois dos cabeçalhos de discussão ({{Página de discussão}} etc.) */
	inserirNaDiscussao: function ( t, bloco ) {
		var pos = 0,
			prede = wt.predefinicoes( t ).filter( function ( p ) {
				return p.nivel === 0;
			} ),
			cab = eadtools.cabecalhosDiscussao.map( wt.nomePredef ),
			k = 0;

		if ( !t.trim() ) {
			return bloco;
		}
		while ( true ) {
			var resto = t.slice( pos ),
				espaco = /^\s*/.exec( resto )[ 0 ].length,
				p = prede[ k ];

			while ( p && p.inicio < pos + espaco ) {
				p = prede[ ++k ];
			}
			if ( p && p.inicio === pos + espaco && cab.indexOf( p.nome ) !== -1 ) {
				pos = p.fim;
				k++;
				continue;
			}
			break;
		}
		var resto = t.slice( pos ).replace( /^\s+/, '' );

		if ( !pos ) {
			return bloco + ( resto ? '\n\n' + resto : '' );
		}
		return t.slice( 0, pos ).replace( /\s+$/, '' ) + '\n' + bloco + ( resto ? '\n\n' + resto : '' );
	},

	/** Caixa {{Destacado|data=…|oldid=…}} ou {{Bom|…}} */
	caixaEstatuto: function ( nome, data, oldid, tipo ) {
		return '{{' + nome + '|data=' + data + ( oldid ? '|oldid=' + oldid : '' ) + ( tipo ? '|tipo=' + tipo : '' ) + '}}';
	},

	/**
	 * Lê a {{História do artigo}} da discussão
	 * @return {Object|null} { inicio, fim, acoes: [ { n, codigo, data, ligacao, resultado, oldid } ], estatuto, prefixo, nomeEstatuto }
	 */
	lerHistoria: function ( t ) {
		var p = wt.encontrar( t, [ 'História do artigo', 'Historia do artigo', 'ArticleHistory' ] )[ 0 ],
			params,
			acoes = {},
			prefixo = 'ação';

		if ( !p ) {
			return null;
		}
		params = wt.parametros( p.interno );
		Object.keys( params ).forEach( function ( k ) {
			var m = /^ac?ç[ãa]o(\d+)(.*)$/i.exec( k );

			if ( m ) {
				if ( /^acção/i.test( k ) ) {
					prefixo = 'acção';
				}
				acoes[ m[ 1 ] ] = acoes[ m[ 1 ] ] || { n: +m[ 1 ] };
				acoes[ m[ 1 ] ][ ( m[ 2 ] || 'codigo' ).toLowerCase() ] = params[ k ];
			}
		} );
		return {
			inicio: p.inicio,
			fim: p.fim,
			texto: p.texto,
			acoes: Object.keys( acoes ).map( function ( k ) {
				return acoes[ k ];
			} ).sort( function ( a, b ) {
				return a.n - b.n;
			} ),
			estatuto: params.estatutoatual || params.estatutoactual || '',
			nomeEstatuto: Object.prototype.hasOwnProperty.call( params, 'estatutoactual' ) ? 'estatutoactual' : 'estatutoatual',
			prefixo: prefixo
		};
	},

	/** Linhas de uma ação no estilo do modelo da {{História do artigo}} */
	linhasAcao: function ( n, a, prefixo ) {
		prefixo = prefixo || 'ação';
		// Alinha o "=" logo depois do nome mais longo ("ação1resultado"), como no modelo da documentação
		var largura = ( prefixo + n + 'resultado' ).length;

		function linha( suf, valor ) {
			var nome = prefixo + n + suf;

			return '| ' + nome + new Array( Math.max( 1, largura - nome.length + 1 ) ).join( ' ' ) + ' = ' + valor;
		}
		var out = [
			linha( '', a.codigo ),
			linha( 'data', a.data ),
			linha( 'ligação', a.ligacao ),
			linha( 'resultado', a.resultado )
		];

		if ( a.oldid ) {
			out.push( linha( 'oldid', a.oldid ) );
		}
		return out;
	},

	/** {{História do artigo}} nova, com as ações e o estatuto */
	novaHistoria: function ( acoes, estatuto ) {
		var linhas = [ '{{História do artigo' ];

		acoes.forEach( function ( a, i ) {
			if ( i ) {
				linhas.push( '' );
			}
			linhas = linhas.concat( texto.linhasAcao( i + 1, a ) );
		} );
		linhas.push( '', '| estatutoatual  = ' + estatuto, '}}' );
		return linhas.join( '\n' );
	},

	/** Acrescenta uma ação à {{História do artigo}} existente e troca o estatuto */
	acrescentarAcao: function ( t, acao, estatuto ) {
		var h = texto.lerHistoria( t ),
			bloco,
			linhas,
			ultima = -1,
			n,
			nomeEst,
			temEst = false;

		if ( !h ) {
			return t;
		}
		n = h.acoes.length ? h.acoes[ h.acoes.length - 1 ].n + 1 : 1;
		linhas = h.texto.split( '\n' );
		linhas.forEach( function ( l, i ) {
			if ( /^\s*\|\s*ac?ç[ãa]o\d+/i.test( l ) ) {
				ultima = i;
			}
		} );
		var novas = texto.linhasAcao( n, acao, h.prefixo );

		if ( ultima >= 0 ) {
			linhas.splice.apply( linhas, [ ultima + 1, 0, '' ].concat( novas ) );
		} else {
			linhas.splice.apply( linhas, [ 1, 0 ].concat( novas, [ '' ] ) );
		}
		nomeEst = h.nomeEstatuto;
		linhas = linhas.map( function ( l ) {
			var m = new RegExp( '^(\\s*\\|\\s*' + nomeEst + '\\s*=)\\s*([^|}]*?)(\\s*(?:\\}\\})?)$' ).exec( l );

			if ( m ) {
				temEst = true;
				return m[ 1 ] + ' ' + estatuto + m[ 3 ];
			}
			return l;
		} );
		bloco = linhas.join( '\n' );
		if ( !temEst ) {
			bloco = bloco.replace( /\s*\}\}$/, '\n| ' + nomeEst + '  = ' + estatuto + '\n}}' );
		}
		return t.slice( 0, h.inicio ) + bloco + t.slice( h.fim );
	},

	/**
	 * Ação equivalente a uma caixa {{Destacado}} ou {{Bom}} (para convertê-la em
	 * {{História do artigo}} sem perder a data e a versão).
	 */
	acaoDaCaixa: function ( caixa, assunto, familia ) {
		var p = wt.parametros( caixa.interno ),
			lista = p.tipo === 'lista' || familia === 'lista',
			portal = familia === 'portal',
			bom = caixa.nome === 'Bom',
			prefixo = portal ? 'Wikipédia:Escolha do portal em destaque/' :
				( lista ? 'Wikipédia:Escolha da lista em destaque/' : 'Wikipédia:Escolha do artigo em destaque/' );

		return {
			codigo: portal ? 'EPD' : ( lista ? ( bom ? 'ELB' : 'ELD' ) : ( bom ? 'EAB' : 'EAD' ) ),
			data: p.data || p[ '1' ] || '',
			ligacao: prefixo + wt.titulo( p.link || assunto ),
			resultado: 'promovido',
			oldid: p.oldid || '',
			estatuto: portal ? 'PD' : ( lista ? ( bom ? 'LB' : 'LD' ) : ( bom ? 'AB' : 'AD' ) )
		};
	},

	/**
	 * Registra o resultado na discussão.
	 * - com {{História do artigo}}: acrescenta a ação e troca o estatuto;
	 * - com {{Destacado}}/{{Bom}} e um estatuto novo: converte tudo numa {{História do artigo}};
	 * - promoção sem nada antes: a caixa {{Destacado}}/{{Bom}} (como pedem as instruções);
	 * - reprovação sem nada antes: {{História do artigo}} nova.
	 * @param {Object} o { acao: { codigo, data, ligacao, resultado, oldid }, estatuto, caixa: { nome, tipo }|null, assunto, familia, remover: [nomes] }
	 */
	registrarNaDiscussao: function ( t, o ) {
		var caixas;

		t = t || '';
		if ( o.remover && o.remover.length ) {
			t = wt.remover( t, o.remover );
		}
		if ( texto.lerHistoria( t ) ) {
			// A caixa antiga, se houver junto, sai (a História já registra tudo)
			return texto.acrescentarAcao( wt.remover( t, [ 'Destacado', 'Bom' ] ), o.acao, o.estatuto );
		}
		caixas = wt.encontrar( t, [ 'Destacado', 'Bom' ] );
		if ( caixas.length ) {
			var anteriores = caixas.map( function ( c ) {
					return texto.acaoDaCaixa( c, o.assunto, o.familia );
				} ),
				nova = texto.novaHistoria( anteriores.concat( [ o.acao ] ), o.estatuto );

			t = wt.remover( t, [ 'Destacado', 'Bom' ] );
			return texto.inserirNaDiscussao( t, nova );
		}
		if ( o.caixa ) {
			return texto.inserirNaDiscussao( t, texto.caixaEstatuto( o.caixa.nome, o.acao.data, o.acao.oldid, o.caixa.tipo ) );
		}
		return texto.inserirNaDiscussao( t, texto.novaHistoria( [ o.acao ], o.estatuto ) );
	},

	/* ---------------- Lista de candidaturas abertas ---------------- */

	/**
	 * Remove a linha da candidatura da lista ({{#invoke:ECD|linha|X}} ou {{LinkRAD|X}}).
	 * @return {Object} { texto, removida, tema }
	 */
	removerDaLista: function ( t, titulo, modo ) {
		var linhas = t.split( '\n' ),
			alvo = wt.titulo( titulo ),
			semPortal = alvo.replace( /^Portal:\s*/i, '' ),
			tema = null,
			removida = false;

		for ( var i = 0; i < linhas.length; i++ ) {
			var l = linhas[ i ],
				h = /^==\s*(.*?)\s*==\s*$/.exec( l ),
				m;

			if ( h ) {
				tema = texto.limparTitulo( h[ 1 ] );
			}
			if ( modo === 'rad' ) {
				m = /^\s*\{\{\s*LinkR[ALPT]D\d?\s*\|\s*([^|}]+?)\s*(?:\|[^}]*)?\}\}\s*$/i.exec( l );
			} else {
				m = /^\s*\{\{\s*#invoke:\s*ECD\s*\|\s*linha\s*\|\s*([^|}]+?)\s*\}\}\s*$/i.exec( l );
			}
			if ( m ) {
				var nome = wt.titulo( m[ 1 ] );

				if ( nome === alvo || nome === semPortal || 'Portal:' + nome === alvo ) {
					// Numa tabela com "|-" entre as linhas, o separador que sobraria sai junto
					if ( i > 0 && /^\s*\|-\s*$/.test( linhas[ i - 1 ] ) && ( i + 1 >= linhas.length || /^\s*\|[-}]/.test( linhas[ i + 1 ] ) ) ) {
						linhas.splice( i - 1, 2 );
					} else {
						linhas.splice( i, 1 );
					}
					removida = true;
					break;
				}
			}
		}
		return { texto: linhas.join( '\n' ), removida: removida, tema: removida ? tema : null };
	},

	/** Tema (seção) da candidatura na lista de candidaturas abertas */
	temaNaLista: function ( t, titulo ) {
		return texto.removerDaLista( t, titulo, 'ecd' ).tema;
	},

	/** Título de seção sem ficheiros, âncoras e contagens */
	limparTitulo: function ( s ) {
		var t = wt.removerFicheiros( String( s || '' ) );

		t = t.replace( /\{\{\s*âncora\s*\|[^}]*\}\}/gi, '' ).replace( /\(\d+\)\s*$/, '' )
			.replace( /'''?/g, '' ).replace( /\[\[(?:[^\]|]*\|)?([^\]]*)\]\]/g, '$1' );
		return t.replace( /\s+/g, ' ' ).trim();
	},

	/* ---------------- Repertórios (Artigos destacados/Conteúdo etc.) ---------------- */

	/**
	 * Seções e subtítulos do repertório.
	 * @return {Array} [ { titulo, linha, subs: [ { titulo, linha } ] } ]
	 */
	secoes: function ( t ) {
		var linhas = wt.mascara( t ).split( '\n' ),
			out = [],
			atual = null;

		linhas.forEach( function ( l, i ) {
			var h = /^==\s*([^=].*?)\s*==\s*$/.exec( l ),
				s;

			if ( h ) {
				atual = { titulo: texto.limparTitulo( h[ 1 ] ), linha: i, subs: [] };
				out.push( atual );
				return;
			}
			s = /^(?:===+\s*(.+?)\s*===+|'''([^'\n]+?)'''\s*:?|''([^'\n]+?)''\s*:?)\s*$/.exec( l );
			if ( atual && s ) {
				atual.subs.push( { titulo: texto.limparTitulo( s[ 1 ] || s[ 2 ] || s[ 3 ] ), linha: i } );
			}
		} );
		return out;
	},

	/** Chave de ordenação de um item ("* "[[A|B]]"" → "b") */
	chaveItem: function ( item ) {
		var s = String( item ).replace( /^\s*[*#:]+\s*/, '' ),
			m = /\[\[([^\]|]*)(?:\|([^\]]*))?\]\]/.exec( s ),
			base = m ? ( m[ 2 ] !== undefined ? m[ 2 ] : m[ 1 ] ) : s;

		base = base.replace( /^Portal:/i, '' ).replace( /\{\{[^}]*\|([^|}]+)\}\}/g, '$1' );
		return semAcento( base.replace( /['"“”‘’«»]/g, '' ).replace( /^[^0-9A-Za-zÀ-ÿ]+/, '' ) ).toLowerCase();
	},

	/**
	 * Insere um item no repertório, na seção e subtítulo escolhidos.
	 * @param {Object} o { secao (título), sub (título ou ''), linha ("* [[X]]"), ordenar }
	 * @return {Object} { texto, inserida, motivo }
	 */
	inserirNoRepertorio: function ( t, o ) {
		var linhas = t.split( '\n' ),
			secoes = texto.secoes( t ),
			sec = null,
			inicio,
			fim,
			k,
			alvo = texto.destinoItem( o.linha );

		secoes.forEach( function ( s ) {
			if ( !sec && texto.mesmoTema( s.titulo, o.secao ) ) {
				sec = s;
			}
		} );
		if ( !sec ) {
			return { texto: t, inserida: false, motivo: 'secao' };
		}
		if ( alvo && texto.encontrarItem( t, alvo ) >= 0 ) {
			return { texto: t, inserida: false, motivo: 'existe' };
		}
		var idx = secoes.indexOf( sec ),
			fimSec = idx + 1 < secoes.length ? secoes[ idx + 1 ].linha : rodape( linhas, sec.linha + 1 ),
			sub = null;

		if ( o.sub ) {
			sec.subs.forEach( function ( s ) {
				if ( !sub && texto.limparTitulo( s.titulo ) === texto.limparTitulo( o.sub ) ) {
					sub = s;
				}
			} );
		}
		inicio = ( sub ? sub.linha : sec.linha ) + 1;
		// O grupo vai até o próximo subtítulo (ou o fim da seção)
		fim = fimSec;
		sec.subs.forEach( function ( s ) {
			if ( s.linha >= inicio && s.linha < fim ) {
				fim = s.linha;
			}
		} );
		// Itens do grupo: linhas de lista (ou de transclusão, nos tópicos)
		var itens = [];

		for ( k = inicio; k < fim; k++ ) {
			if ( /^\s*(?:\*|#|\{\{)/.test( linhas[ k ] ) ) {
				itens.push( k );
			}
		}
		var pos;

		if ( !itens.length ) {
			pos = inicio;
		} else if ( o.ordenar === false ) {
			pos = itens[ itens.length - 1 ] + 1;
		} else {
			var chave = texto.chaveItem( o.linha );

			pos = itens[ itens.length - 1 ] + 1;
			for ( k = 0; k < itens.length; k++ ) {
				if ( texto.chaveItem( linhas[ itens[ k ] ] ).localeCompare( chave, 'pt' ) > 0 ) {
					pos = itens[ k ];
					break;
				}
			}
		}
		linhas.splice( pos, 0, o.linha );
		return { texto: linhas.join( '\n' ), inserida: true };
	},

	/** Destino do item de lista ("* "[[A|B]]"" → "A"; "{{Wikipédia:Tópicos destacados/X}}" → essa página) */
	destinoItem: function ( item ) {
		var d = wt.destinos( item )[ 0 ],
			m;

		if ( d ) {
			return d.alvo;
		}
		m = /\{\{\s*([^|}]+?)\s*\}\}/.exec( item );
		return m ? wt.titulo( m[ 1 ] ) : null;
	},

	/** Linha do item cujo destino é o título (-1 se não houver) */
	encontrarItem: function ( t, titulo ) {
		var linhas = wt.mascara( t ).split( '\n' ),
			alvo = wt.titulo( titulo );

		for ( var i = 0; i < linhas.length; i++ ) {
			if ( /^\s*(?:[*#]|\{\{)/.test( linhas[ i ] ) && texto.destinoItem( linhas[ i ] ) === alvo ) {
				return i;
			}
		}
		return -1;
	},

	/** Remove o item do repertório */
	removerDoRepertorio: function ( t, titulo ) {
		var i = texto.encontrarItem( t, titulo ),
			linhas;

		if ( i < 0 ) {
			return { texto: t, removida: false };
		}
		linhas = t.split( '\n' );
		linhas.splice( i, 1 );
		return { texto: linhas.join( '\n' ), removida: true };
	},

	/** Mesmo tema de seção ("Ciência naturais e exatas" × "Ciências naturais e exatas", "Desporto / Esporte" × "Desporto") */
	mesmoTema: function ( a, b ) {
		function norm( s ) {
			return semAcento( texto.limparTitulo( s ) ).toLowerCase().replace( /[^a-z0-9 ]+/g, ' ' ).replace( /\s+/g, ' ' ).trim();
		}
		var x = norm( a ),
			y = norm( b );

		if ( !x || !y ) {
			return false;
		}
		if ( x === y ) {
			return true;
		}
		// Primeira palavra igual (sem plural) e o restante igual, ou uma contida na outra
		var px = x.split( ' ' ),
			py = y.split( ' ' );

		return px[ 0 ].replace( /s$/, '' ) === py[ 0 ].replace( /s$/, '' ) &&
			( px.slice( 1 ).join( ' ' ) === py.slice( 1 ).join( ' ' ) || px.length === 1 || py.length === 1 );
	},

	/** Seção do repertório que corresponde ao tema (ou null) */
	secaoDoTema: function ( t, tema ) {
		var achada = null;

		texto.secoes( t ).forEach( function ( s ) {
			if ( !achada && tema && texto.mesmoTema( s.titulo, tema ) ) {
				achada = s.titulo;
			}
		} );
		return achada;
	},

	/* ---------------- Listas de reprovadas, interrompidas e arquivo da revalidação ---------------- */

	/**
	 * Insere uma linha num registro agrupado por ano e/ou mês.
	 * @param {Object} cfg { ano: '=== $1 ===', mes: ';$1', posicao: 'inicio'|'fim' }
	 * @param {Date} d
	 */
	registrar: function ( t, cfg, d, linha ) {
		var linhas = t.split( '\n' ),
			masc = wt.mascara( t ).split( '\n' ),
			ano = String( d.getUTCFullYear() ),
			mes = datas.nomeMes( d.getUTCMonth(), true ),
			ini = 0,
			fim = rodape( masc ),
			i,
			novo = [];

		function acha( re, de, ate ) {
			for ( var j = de; j < ate; j++ ) {
				if ( re.test( masc[ j ] ) ) {
					return j;
				}
			}
			return -1;
		}

		function inserir( pos, itens ) {
			linhas.splice.apply( linhas, [ pos, 0 ].concat( itens ) );
			masc.splice.apply( masc, [ pos, 0 ].concat( itens ) );
		}

		if ( cfg.ano ) {
			i = acha( reGrupo( cfg.ano, ano ), 0, masc.length );
			if ( i < 0 ) {
				// Ano novo: antes do primeiro ano já listado (o mais recente primeiro)
				var primeiro = acha( reGrupo( cfg.ano, '\\d{4}' ), 0, masc.length );

				novo = [ cfg.ano.replace( '$1', ano ) ];
				if ( cfg.mes ) {
					novo.push( cfg.mes.replace( '$1', mes ) );
				}
				novo.push( linha, '' );
				inserir( primeiro >= 0 ? primeiro : fim, novo );
				return linhas.join( '\n' );
			}
			ini = i + 1;
			var prox = acha( reGrupo( cfg.ano, '\\d{4}' ), ini, masc.length );

			fim = prox >= 0 ? prox : rodape( masc, ini );
		}
		if ( cfg.mes ) {
			i = acha( reGrupo( cfg.mes, mes + '|' + semAcento( mes ) ), ini, fim );
			if ( i < 0 ) {
				// Mês novo: antes do primeiro mês do grupo (o mais recente primeiro)
				var primeiroMes = acha( reGrupo( cfg.mes, RE_MESES ), ini, fim );

				novo = [ cfg.mes.replace( '$1', mes ), linha ];
				if ( primeiroMes >= 0 ) {
					novo.push( '' );
					inserir( primeiroMes, novo );
				} else {
					// Grupo vazio: logo depois do título do ano (ou no fim do texto livre)
					var pos = cfg.ano ? ini : fim;

					while ( !cfg.ano && pos > 0 && !linhas[ pos - 1 ].trim() ) {
						pos--;
					}
					if ( !cfg.ano ) {
						novo.unshift( '' );
						novo.push( '' );
					}
					inserir( pos, novo );
				}
				return linhas.join( '\n' );
			}
			ini = i + 1;
			var proxMes = acha( reGrupo( cfg.mes, RE_MESES ), ini, fim );

			if ( proxMes >= 0 ) {
				fim = proxMes;
			}
		}
		if ( cfg.posicao === 'fim' ) {
			var ult = ini - 1;

			for ( i = ini; i < fim; i++ ) {
				if ( /^\s*[*#]/.test( masc[ i ] ) ) {
					ult = i;
				}
			}
			inserir( ult + 1, [ linha ] );
		} else {
			// Logo depois do título (pulando comentários e linhas vazias de abertura)
			var p = ini;

			while ( p < fim && !/^\s*[*#;=]/.test( masc[ p ] ) && !wt.semComentarios( linhas[ p ] ).trim() ) {
				p++;
			}
			inserir( p < fim && /^\s*[*#]/.test( masc[ p ] ) ? p : ini, [ linha ] );
		}
		return linhas.join( '\n' );
	},

	/** Arquivo anual da revalidação: linha numerada na seção do resultado */
	registrarRevalidacao: function ( t, secao, linha ) {
		var linhas,
			idx = -1,
			fim,
			ult;

		if ( !t.trim() ) {
			t = [ '== Mantidos ==', '', '== Rebaixados a artigo bom ==', '', '== Removidos ==' ].join( '\n' );
		}
		linhas = t.split( '\n' );
		linhas.forEach( function ( l, i ) {
			if ( idx < 0 && new RegExp( '^==\\s*' + escapeRegExp( secao ) + '\\s*==\\s*$', 'i' ).test( l ) ) {
				idx = i;
			}
		} );
		if ( idx < 0 ) {
			return t.replace( /\s+$/, '' ) + '\n\n== ' + secao + ' ==\n' + linha;
		}
		fim = linhas.length;
		for ( var i = idx + 1; i < linhas.length; i++ ) {
			if ( /^==[^=]/.test( linhas[ i ] ) ) {
				fim = i;
				break;
			}
		}
		ult = idx;
		for ( i = idx + 1; i < fim; i++ ) {
			if ( /^\s*#/.test( linhas[ i ] ) ) {
				ult = i;
			}
		}
		linhas.splice( ult + 1, 0, linha );
		return linhas.join( '\n' );
	},

	/** Índice do arquivo da revalidação: "=== 2026 ===\n*[[/2026]]" no fim da lista de anos */
	indiceRevalidacao: function ( t, ano ) {
		if ( new RegExp( '\\[\\[\\s*/' + ano + '\\s*\\]\\]' ).test( t ) ) {
			return t;
		}
		var linhas = t.split( '\n' ),
			ult = -1;

		linhas.forEach( function ( l, i ) {
			if ( /^\s*\*\s*\[\[\s*\/\d{4}\s*\]\]/.test( l ) || /^===\s*\d{4}\s*===\s*$/.test( l ) ) {
				ult = i;
			}
		} );
		var bloco = [ '', '=== ' + ano + ' ===', '*[[/' + ano + ']]' ];

		if ( ult < 0 ) {
			return t.replace( /\s+$/, '' ) + '\n' + bloco.join( '\n' );
		}
		linhas.splice.apply( linhas, [ ult + 1, 0 ].concat( bloco ) );
		return linhas.join( '\n' );
	},

	/**
	 * Página anual nova a partir da do ano anterior: o cabeçalho e o rodapé
	 * ficam (com o ano trocado); as entradas ou as linhas da tabela saem.
	 */
	novaPaginaAnual: function ( anterior, anoAnterior, ano ) {
		var linhas = anterior.split( '\n' ),
			out = [],
			naTabela = false,
			trocar = function ( l ) {
				return l.replace( new RegExp( '\\b' + anoAnterior + '\\b', 'g' ), String( ano ) );
			};

		linhas.forEach( function ( l ) {
			if ( /^\s*\{\|/.test( l ) ) {
				naTabela = true;
				out.push( l );
				return;
			}
			if ( naTabela ) {
				// Da tabela ficam só a abertura, o cabeçalho ("!") e o fecho
				if ( /^\s*\|\}/.test( l ) ) {
					naTabela = false;
					out.push( l );
				} else if ( /^\s*!/.test( l ) ) {
					out.push( l );
				}
				return;
			}
			// Entradas de registro (linhas de lista e títulos de grupo) saem
			if ( /^\s*[*#]/.test( l ) || /^\s*(?:={2,4}[^=].*={2,4}|;\s*\S.*)\s*$/.test( l ) ) {
				return;
			}
			out.push( trocar( l ) );
		} );
		return out.join( '\n' ).replace( /\n{3,}/g, '\n\n' );
	},

	/* ---------------- Tabelas das listagens ---------------- */

	/**
	 * Primeira tabela do texto.
	 * @return {Object|null} { inicio, fim (linha do "|}"), cabecalho: [nomes], linhas: [ { inicio, fim, celulas: [ { linha, atributos, conteudo } ] } ] }
	 */
	tabela: function ( t ) {
		var linhas = t.split( '\n' ),
			tab = null,
			atual = null;

		for ( var i = 0; i < linhas.length; i++ ) {
			var l = linhas[ i ];

			if ( !tab ) {
				if ( /^\s*\{\|/.test( l ) ) {
					tab = { inicio: i, fim: -1, cabecalho: [], linhas: [] };
				}
				continue;
			}
			if ( /^\s*\|\}/.test( l ) ) {
				tab.fim = i;
				if ( atual ) {
					atual.fim = i;
				}
				break;
			}
			if ( /^\s*\|-/.test( l ) ) {
				if ( atual ) {
					atual.fim = i;
				}
				atual = { inicio: i, fim: -1, celulas: [] };
				tab.linhas.push( atual );
				continue;
			}
			if ( /^\s*!/.test( l ) ) {
				l.replace( /^\s*!/, '' ).split( '!!' ).forEach( function ( c ) {
					var partes = wt.dividir( c );

					tab.cabecalho.push( texto.limparTitulo( partes[ partes.length - 1 ].replace( /<br\s*\/?>/gi, ' ' ) ) );
				} );
				continue;
			}
			if ( atual && /^\s*\|/.test( l ) ) {
				var conteudo = l.replace( /^\s*\|/, '' ),
					partes = wt.dividir( conteudo ),
					attr = '';

				if ( partes.length > 1 && /=/.test( partes[ 0 ] ) && !/\[\[|\{\{/.test( partes[ 0 ] ) ) {
					attr = partes[ 0 ];
					conteudo = partes.slice( 1 ).join( '|' );
				}
				atual.celulas.push( { linha: i, atributos: attr.trim(), conteudo: conteudo.trim() } );
			}
		}
		return tab && tab.fim >= 0 ? tab : null;
	},

	/** Último número da tabela e a largura usada ("0650" → { numero: 650, largura: 4 }) */
	ultimoNumero: function ( t ) {
		var tab = texto.tabela( t ),
			ult = null;

		( tab ? tab.linhas : [] ).forEach( function ( r ) {
			var c = r.celulas[ 0 ],
				m = c && /^(\d+)$/.exec( c.conteudo );

			if ( m ) {
				ult = { numero: +m[ 1 ], largura: m[ 1 ].length };
			}
		} );
		return ult;
	},

	numeroFormatado: function ( n, largura ) {
		var s = String( n );

		while ( s.length < ( largura || 0 ) ) {
			s = '0' + s;
		}
		return s;
	},

	/** Insere uma linha (texto que começa em "|-") antes do "|}" da primeira tabela */
	inserirLinhaTabela: function ( t, linha ) {
		var tab = texto.tabela( t ),
			linhas;

		if ( !tab ) {
			return null;
		}
		linhas = t.split( '\n' );
		linhas.splice( tab.fim, 0, linha );
		return linhas.join( '\n' );
	},

	/** Linha da tabela cuja célula liga ao título */
	linhaDoTitulo: function ( tab, titulo ) {
		var alvo = wt.titulo( titulo ),
			achada = null;

		( tab ? tab.linhas : [] ).forEach( function ( r ) {
			if ( !achada && r.celulas.some( function ( c ) {
				return wt.destinos( c.conteudo ).some( function ( d ) {
					return d.alvo === alvo;
				} );
			} ) ) {
				achada = r;
			}
		} );
		return achada;
	},

	/**
	 * Troca o conteúdo de uma coluna (pelo nome do cabeçalho) na linha do título.
	 * @return {Object} { texto, trocada }
	 */
	atualizarColuna: function ( t, titulo, coluna, valor ) {
		var tab = texto.tabela( t ),
			r = texto.linhaDoTitulo( tab, titulo ),
			k = -1,
			linhas;

		if ( !r ) {
			return { texto: t, trocada: false };
		}
		tab.cabecalho.forEach( function ( c, i ) {
			if ( k < 0 && semAcento( c ).toLowerCase().indexOf( semAcento( coluna ).toLowerCase() ) === 0 ) {
				k = i;
			}
		} );
		if ( k < 0 || !r.celulas[ k ] ) {
			return { texto: t, trocada: false };
		}
		linhas = t.split( '\n' );
		var c = r.celulas[ k ];

		linhas[ c.linha ] = '| ' + ( c.atributos ? c.atributos + '|' : '' ) + valor;
		return { texto: linhas.join( '\n' ), trocada: true };
	},

	/**
	 * Datas da listagem de espera (coluna "Semana"), com o ano deduzido pela sequência.
	 * @return {Array} [ { numero, data: Date, titulo } ]
	 */
	datasDaEspera: function ( t, anoPagina ) {
		var tab = texto.tabela( t ),
			ano = anoPagina,
			mesAnterior = -1,
			out = [];

		( tab ? tab.linhas : [] ).forEach( function ( r ) {
			var num = r.celulas[ 0 ] && /^(\d+)$/.exec( r.celulas[ 0 ].conteudo ),
				dm = r.celulas[ 2 ] && datas.lerDiaMes( r.celulas[ 2 ].conteudo ),
				destino = r.celulas[ 1 ] && wt.destinos( r.celulas[ 1 ].conteudo ).pop();

			if ( !num || !dm ) {
				return;
			}
			if ( mesAnterior >= 0 && dm.mes < mesAnterior ) {
				ano++;
			}
			mesAnterior = dm.mes;
			out.push( { numero: +num[ 1 ], data: new Date( Date.UTC( ano, dm.mes, dm.dia ) ), titulo: destino ? destino.alvo : '' } );
		} );
		return out;
	},

	/* ---------------- Aleatórios ({{#switch: {{Rand|N}} |0 = A |1 = B …}}) ---------------- */

	/** Entradas numeradas do aleatório */
	entradasAleatorio: function ( t ) {
		var re = /^\|\s*(\d+)\s*=\s*(.*?)\s*$/gm,
			out = [],
			m;

		while ( ( m = re.exec( t ) ) ) {
			out.push( { chave: +m[ 1 ], titulo: m[ 2 ], inicio: m.index, fim: m.index + m[ 0 ].length } );
		}
		return out;
	},

	/**
	 * Acrescenta uma entrada no fim e atualiza o {{Rand|N}} (que fica com o maior número,
	 * como a comunidade já faz).
	 * @return {Object} { texto, chave, avisos: [] }
	 */
	adicionarAleatorio: function ( t, titulo ) {
		var ent = texto.entradasAleatorio( t ),
			avisos = [],
			max = -1,
			linhaMax = null,
			vistas = {},
			rand = /\{\{\s*Rand\s*\|\s*(\d+)\s*\}\}/i.exec( t );

		if ( ent.some( function ( e ) {
			return wt.mesmoTitulo( e.titulo, titulo );
		} ) ) {
			return { texto: t, chave: null, avisos: [ 'existe' ] };
		}
		ent.forEach( function ( e ) {
			if ( vistas[ e.chave ] ) {
				avisos.push( 'duplicada:' + e.chave );
			}
			vistas[ e.chave ] = true;
			if ( e.chave > max ) {
				max = e.chave;
			}
			if ( e.chave === max ) {
				linhaMax = e;
			}
		} );
		if ( rand && +rand[ 1 ] !== max ) {
			avisos.push( 'rand:' + rand[ 1 ] + ':' + max );
		}
		var chave = max + 1,
			nova = '|' + chave + ' = ' + titulo,
			pos = linhaMax ? linhaMax.fim : t.search( /\n?\}\}/ );

		t = t.slice( 0, pos ) + '\n' + nova + t.slice( pos );
		if ( rand ) {
			t = t.replace( /\{\{\s*Rand\s*\|\s*\d+\s*\}\}/i, '{{Rand|' + chave + '}}' );
		}
		return { texto: t, chave: chave, avisos: avisos };
	},

	/**
	 * Tira uma entrada: a última passa para o lugar dela (diferença mínima) e o
	 * {{Rand|N}} diminui.
	 */
	removerAleatorio: function ( t, titulo ) {
		var ent = texto.entradasAleatorio( t ),
			alvo = null,
			ultima = null;

		ent.forEach( function ( e ) {
			if ( !alvo && wt.mesmoTitulo( e.titulo, titulo ) ) {
				alvo = e;
			}
			if ( !ultima || e.chave >= ultima.chave ) {
				ultima = e;
			}
		} );
		if ( !alvo ) {
			return { texto: t, removida: false };
		}
		if ( alvo !== ultima ) {
			// Primeiro a última linha (mais abaixo), depois a do alvo
			var ini = t.lastIndexOf( '\n', ultima.inicio - 1 );

			t = t.slice( 0, ini < 0 ? ultima.inicio : ini ) + t.slice( ultima.fim );
			t = t.slice( 0, alvo.inicio ) + '|' + alvo.chave + ' = ' + ultima.titulo + t.slice( alvo.fim );
		} else {
			var ini2 = t.lastIndexOf( '\n', alvo.inicio - 1 );

			t = t.slice( 0, ini2 < 0 ? alvo.inicio : ini2 ) + t.slice( alvo.fim );
		}
		t = t.replace( /\{\{\s*Rand\s*\|\s*(\d+)\s*\}\}/i, function ( m, n ) {
			return '{{Rand|' + Math.max( 0, ultima.chave - 1 ) + '}}';
		} );
		return { texto: t, removida: true };
	},

	/**
	 * Portal destacado aleatório: entrada com imagem e o "max" atualizado.
	 */
	adicionarPortalAleatorio: function ( t, nome, imagem ) {
		var re = /<includeonly>\|<\/includeonly>(\d+)<includeonly>=<\/includeonly>/g,
			m,
			max = 0,
			fimUltima = -1;

		if ( t.indexOf( '[[Portal:' + nome + ']]' ) !== -1 ) {
			return { texto: t, chave: null, avisos: [ 'existe' ] };
		}
		while ( ( m = re.exec( t ) ) ) {
			max = Math.max( max, +m[ 1 ] );
		}
		var bigs = /<big>'''\[\[Portal:[^\]]+\]\]'''<\/big>/g;

		while ( ( m = bigs.exec( t ) ) ) {
			fimUltima = m.index + m[ 0 ].length;
		}
		if ( fimUltima < 0 ) {
			return { texto: t, chave: null, avisos: [ 'formato' ] };
		}
		var chave = max + 1,
			entrada = '\n<includeonly>|</includeonly>' + chave + '<includeonly>=</includeonly><imagemap>Ficheiro:' + imagem + '|100x100px|' + nome +
				'\nrect 0 0 9000 9000 [[Portal:' + nome + ']]\ndesc none</imagemap>\n<big>\'\'\'[[Portal:' + nome + '|' + nome + ']]\'\'\'</big>';

		t = t.slice( 0, fimUltima ) + entrada + t.slice( fimUltima );
		t = t.replace( /\{\{\{max\|\d+\}\}\}/, '{{{max|' + chave + '}}}' );
		return { texto: t, chave: chave, avisos: [] };
	},

	/* ---------------- NovoCD e Em destaque/listagem ---------------- */

	/**
	 * Põe o item no topo do bloco da NovoCD e tira o excedente do fim.
	 * @return {Object} { texto, anteriores: [itens antes da inclusão], inserida }
	 */
	adicionarNovoCD: function ( t, bloco, item, limite ) {
		var linhas = t.split( '\n' ),
			idx = -1,
			itens = [],
			alvo = texto.destinoItem( item );

		linhas.forEach( function ( l, i ) {
			if ( idx < 0 && new RegExp( '<!--\\s*' + escapeRegExp( bloco ) + '\\s*\\(' ).test( l ) ) {
				idx = i;
			}
		} );
		if ( idx < 0 ) {
			return { texto: t, anteriores: [], inserida: false };
		}
		for ( var i = idx + 1; i < linhas.length && /^\s*\*/.test( linhas[ i ] ); i++ ) {
			itens.push( linhas[ i ] );
		}
		var anteriores = itens.map( function ( l ) {
			return l.replace( /^\s*\*\s*/, '' );
		} );

		if ( alvo && itens.some( function ( l ) {
			return texto.destinoItem( l ) === alvo;
		} ) ) {
			return { texto: t, anteriores: anteriores, inserida: false };
		}
		var novos = [ '* ' + item ].concat( itens ).slice( 0, limite || 15 );

		linhas.splice.apply( linhas, [ idx + 1, itens.length ].concat( novos ) );
		return { texto: linhas.join( '\n' ), anteriores: anteriores, inserida: true };
	},

	/** Predefinição:Em destaque/listagem: "| N = Título" antes do fecho do #switch */
	adicionarEmDestaque: function ( t, numero, titulo ) {
		var re = /^\|\s*(\d+)\s*=\s*(.*?)\s*$/gm,
			m,
			ult = null,
			max = 0;

		while ( ( m = re.exec( t ) ) ) {
			if ( wt.mesmoTitulo( m[ 2 ], titulo ) ) {
				return { texto: t, inserida: false, aviso: 'existe' };
			}
			ult = m;
			max = Math.max( max, +m[ 1 ] );
		}
		var linha = '| ' + numero + ' = ' + titulo;

		if ( ult ) {
			var fim = ult.index + ult[ 0 ].length;

			return {
				texto: t.slice( 0, fim ) + '\n' + linha + t.slice( fim ),
				inserida: true,
				aviso: numero !== max + 1 ? 'numero:' + max : null
			};
		}
		return { texto: t.replace( /(\n?\s*\|?\s*\}\}\s*<\/includeonly>)/, '\n' + linha + '$1' ), inserida: true, aviso: null };
	},

	/* ---------------- Arquivos (resumos de apresentação) ---------------- */

	/**
	 * Texto da página de arquivo.
	 * @param {string} formato 'AD', 'AB', 'LD' ou 'LB'
	 * @param {Object} o { titulo, resumo, imagem, legenda, recentes: [itens] }
	 */
	paginaArquivo: function ( formato, o ) {
		var resumo = ( o.resumo || '' ).trim() || '<!-- Coloque aqui o resumo da introdução -->',
			cat = {
				AD: 'artigos destacados',
				AB: 'artigos bons',
				LD: 'listas destacadas',
				LB: 'listas boas'
			}[ formato ],
			rodapeCat = '<noinclude>\n[[Categoria:!Resumos de apresentação de ' + cat + '|{{SUBPAGENAME}}]]\n</noinclude>';

		if ( formato === 'AD' ) {
			var recentes = ( o.recentes || [] ).slice( 0, 3 );

			return [
				o.imagem ? '<imagemap>' : '<!-- <imagemap>',
				'Ficheiro:' + ( o.imagem || 'Coloque aqui o nome do ficheiro' ) + '|150px|borda|direita',
				'default [[' + o.titulo + ']]',
				o.imagem ? '</imagemap>' : '</imagemap> -->',
				resumo + ' {{ADCOMPLETO|' + o.titulo + '}}',
				'',
				'{{ADlistarecente|'
			].concat( recentes.map( function ( r ) {
				return '* ' + r;
			} ), [ '}}' + rodapeCat ] ).join( '\n' );
		}
		if ( formato === 'AB' ) {
			return resumo + '\n<div style="text-align:right;margin-right:10px;margin-bottom:4px;">\'\'\'[[' + o.titulo + '|Leia o conteúdo completo...]]\'\'\'</div>' + rodapeCat;
		}
		if ( formato === 'LD' ) {
			return ( o.imagem ? '[[Ficheiro:' + o.imagem + '|miniatura|direita|' + ( o.legenda || '' ) + ']]\n' : '' ) +
				resumo + '<div style="text-align:right;margin-right:10px;margin-bottom:4px;">\'\'\'[[' + o.titulo + '|Leia mais...]]\'\'\'</div>\n' + rodapeCat;
		}
		return ( o.imagem ? '[[Ficheiro:' + o.imagem + '|miniatura|direita|' + ( o.legenda || '' ) + ']]\n' : '' ) +
			resumo + " ('''[[" + o.titulo + "|leia mais...]]''') " + rodapeCat;
	},

	/* ---------------- Avaliação ---------------- */

	/**
	 * Insere uma avaliação no fim da seção de comentários (antes de "Conclusão do
	 * consenso" ou do comentário "INSIRA {{Resultado…/2}}"), num parágrafo novo.
	 */
	inserirAvaliacao: function ( t, linha ) {
		var linhas = t.split( '\n' ),
			masc = wt.mascara( t ).split( '\n' ),
			alvo = -1,
			i;

		for ( i = 0; i < masc.length; i++ ) {
			if ( RE_CONCLUSAO.test( masc[ i ] ) ) {
				alvo = i;
				break;
			}
		}
		if ( alvo < 0 ) {
			for ( i = linhas.length - 1; i >= 0; i-- ) {
				if ( /<!--[^>]*INSIRA[^>]*Resultado[^>]*\/2/i.test( linhas[ i ] ) ) {
					alvo = i;
					break;
				}
			}
		}
		if ( alvo < 0 ) {
			return t.replace( /\s+$/, '' ) + '\n\n' + linha + '\n';
		}
		// Depois da última linha com conteúdo antes do alvo, com uma linha vazia antes e depois
		var ult = alvo - 1;

		while ( ult >= 0 && !linhas[ ult ].trim() ) {
			ult--;
		}
		linhas.splice( ult + 1, alvo - ult - 1, '', linha, '' );
		return linhas.join( '\n' );
	},

	/**
	 * Risca uma avaliação como pedem as instruções: a predefinição passa a
	 * {{subst:…}} e o comentário da mesma linha fica entre <s> e </s>.
	 * @param {Object} voto { inicio, fim } (de eadtools.candidatura.ler)
	 */
	riscarAvaliacao: function ( t, voto ) {
		var iniLinha = t.lastIndexOf( '\n', voto.inicio - 1 ) + 1,
			fimLinha = t.indexOf( '\n', voto.fim ),
			marca = t.slice( voto.inicio, voto.fim ),
			resto;

		if ( fimLinha < 0 ) {
			fimLinha = t.length;
		}
		resto = t.slice( voto.fim, fimLinha );
		if ( /^\{\{/.test( marca ) && !/^\{\{\s*(?:safe)?subst:/i.test( marca ) ) {
			marca = marca.replace( /^\{\{\s*/, '{{subst:' );
		}
		// Já riscada: nada a fazer
		if ( /^\s*<(?:s|strike|del)\b/i.test( resto ) ) {
			return t;
		}
		return t.slice( 0, voto.inicio ) + marca + ( resto.trim() ? ' <s>' + resto.trim() + '</s>' : '' ) + t.slice( fimLinha );
	},

	/* ---------------- Tópicos ---------------- */

	/** Caixa {{Tópico em destaque}} da proposta, com o estatuto */
	paginaTopico: function ( caixa, estatuto ) {
		var t = String( caixa || '' ).replace( /^\{\{\s*subst:/i, '{{' );

		if ( /\|\s*estatuto\s*=/.test( t ) ) {
			return t.replace( /(\|\s*estatuto\s*=)[^|}\n]*/, '$1 ' + estatuto );
		}
		return t.replace( /\s*\}\}\s*$/, '\n |estatuto= ' + estatuto + '\n}}' );
	}
};

}( window.eadtools ) );
