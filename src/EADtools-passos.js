/**
 * EADtools — etapas de cada encerramento
 *
 * eadtools.passos.planejar( dados, escolha ) devolve a lista de etapas de um
 * encerramento. Cada etapa diz qual página muda e como (aplicar: texto atual →
 * texto novo), sem acessar a API: o diálogo usa a mesma lista para a prévia
 * (diff de cada página) e para gravar, e os testes a usam com páginas reais.
 *
 * Etapa: {
 *   id, grupo, rotulo, titulo,
 *   tipo: 'editar' (página existente) | 'criar' (página nova; se existir, é pulada)
 *         | 'editarOuCriar' | 'wikidata' | 'manual',
 *   marcada (padrão), critica (se falhar, as seguintes não rodam),
 *   aplicar( texto, ctx, info ) → { texto, resumo, avisos } ou null (sem alteração),
 *   depois( resultado, ctx ), titulos (outras páginas que aplicar lê em ctx.paginas),
 *   wikidata: { item, titulo, emblemas, remover }, texto (etapa manual), ligacoes
 * }
 *
 * dados: { proc, pagina, subpagina, cand, assuntos: [ { titulo, nome, existe, texto, revid,
 *   estatuto, discussao: { titulo, existe, texto }, item, imagem } ], lista: { titulo, texto },
 *   membros: [títulos] (ETD), listagemAnterior: { titulo } }
 * escolha: { resultado, conclusao, motivo, secao, sub, forma, dataEspera (Date), resumo,
 *   imagem, legenda, wikidata, imagemPortal, exSecao, exSub, bomSecao, bomSub, conclusaoAssinada }
 */
/* global $ */
( function ( eadtools ) {
'use strict';

var wt = eadtools.wt,
	datas = eadtools.datas,
	tx = eadtools.texto;

function fmt( modelo ) {
	var args = [].slice.call( arguments, 1 );

	return String( modelo ).replace( /\$(\d+)/g, function ( m, n ) {
		return args[ n - 1 ] === undefined ? m : String( args[ n - 1 ] );
	} );
}

function resumo( chave ) {
	return fmt.apply( null, [ eadtools.resumos[ chave ] ].concat( [].slice.call( arguments, 1 ) ) );
}

/** Rótulo do resultado para a família ("artigo destacado", "lista boa"…) */
function rotulo( resultado, familia ) {
	var r = eadtools.rotulosResultado[ resultado ];

	return typeof r === 'object' ? ( r[ familia ] || r.artigo ) : r;
}

/** Página de discussão de um título (domínios usados pelos processos) */
function discussaoDe( titulo ) {
	var t = wt.titulo( titulo ),
		m = /^(Portal|Wikipédia|Predefinição|Categoria|Anexo)\s*:\s*(.*)$/.exec( t );

	if ( m ) {
		return m[ 1 ] + ' Discussão:' + m[ 2 ];
	}
	return 'Discussão:' + t;
}

/** "Portal:X" → "X"; "Wikipédia:Tópicos destacados/X" → "X" */
function nomeCurto( titulo ) {
	return wt.titulo( titulo ).replace( /^Portal:\s*/i, '' ).replace( /^Wikipédia:Tópicos (?:destacados|bons)\//i, '' );
}

/** URL de uma versão, como nas listagens ("Título_verde&oldid=73550237") */
function urlVersao( titulo, oldid ) {
	var t = encodeURIComponent( wt.titulo( titulo ).replace( / /g, '_' ) )
		.replace( /%2F/g, '/' ).replace( /%3A/g, ':' ).replace( /%28/g, '(' ).replace( /%29/g, ')' )
		.replace( /%2C/g, ',' ).replace( /%27/g, "'" );

	return 'https://pt.wikipedia.org/w/index.php?title=' + t + '&oldid=' + oldid;
}

function oldidDe( ctx, a ) {
	return ( ctx.oldid && ctx.oldid[ a.titulo ] ) || a.revid || '';
}

/* ------------------------------------------------------------------ *
 * Peças comuns
 * ------------------------------------------------------------------ */

/**
 * Situação da listagem de espera (AD): o próximo número, a próxima data (a última + 7 dias)
 * e o artigo que está agora na página principal (a última data já alcançada).
 * @param {Object} paginas { título: { exists, text } } com a listagem do ano e as anteriores
 * @return {Object} { proximaData, ultimo: { numero, data, titulo }, atual: { numero, … } , diferenca }
 */
function situacaoEspera( paginas, ano, agora, modelo ) {
	var linhas = [];

	modelo = modelo || eadtools.estatutos.AD.listagem;
	for ( var y = ano - 2; y <= ano; y++ ) {
		var p = paginas && paginas[ modelo.replace( '$ano', y ) ];

		if ( p && p.exists ) {
			linhas = linhas.concat( tx.datasDaEspera( p.text, y ) );
		}
	}
	if ( !linhas.length ) {
		return null;
	}
	var ultimo = linhas[ linhas.length - 1 ],
		atual = null;

	linhas.forEach( function ( l ) {
		if ( l.data <= agora ) {
			atual = l;
		}
	} );
	// Uma semana depois da última data; se a fila acabou, a próxima semana no mesmo ritmo
	var proxima = datas.somarDias( ultimo.data, 7 );

	while ( proxima < agora ) {
		proxima = datas.somarDias( proxima, 7 );
	}
	return {
		ultimo: ultimo,
		atual: atual,
		proximaData: proxima,
		diferenca: atual ? ultimo.numero + 1 - atual.numero : null
	};
}

/** Linha de topo da candidatura encerrada */
function topoCandidatura( proc, escolha, ctx, dados ) {
	var d = datas.dataHora( ctx.agora ),
		res = escolha.resultado,
		par = proc.parametroData === '1' ? '1=' : 'data=',
		tipo = '',
		ex = '';

	if ( proc.revalidacao ) {
		var bom = dados.assuntos.length && dados.assuntos.every( function ( a ) {
			return a.estatuto && eadtools.estatutos[ a.estatuto ] && eadtools.estatutos[ a.estatuto ].nivel === 'bom';
		} );

		ex = bom ? '|ex=bom' : '';
		tipo = { mantido: bom ? '2' : '1', rebaixado: '2', removido: '', interrompida: bom ? '2' : '1' }[ res ];
		tipo = '|tipo=' + tipo;
	} else if ( res === 'destacado' ) {
		tipo = '|tipo=1';
	} else if ( res === 'bom' ) {
		tipo = '|tipo=2';
	} else if ( res === 'reprovada' && proc.tipoReprovada ) {
		tipo = '|tipo=' + proc.tipoReprovada;
	}
	var topo = '{{' + proc.resultado + ex + '|' + par + d + tipo + '}}';

	if ( res === 'interrompida' ) {
		var motivo = wt.umaLinha( escolha.motivo );

		topo += '\n{{Candidatura interrompida|' + ( /=/.test( motivo ) ? '1=' + wt.seguro( motivo ) + '|2=' : wt.seguro( motivo ) + '|' ) + ctx.assinatura + '}}';
	}
	return topo;
}

/** Comentário de conclusão, com a assinatura */
function conclusaoAssinada( escolha, ctx ) {
	var c = String( escolha.conclusao || '' ).trim().replace( /\s*-*\s*~{3,5}\s*$/, '' );

	return c ? c + ' ' + ctx.assinatura : '';
}

function passoCandidatura( dados, escolha ) {
	var proc = dados.proc;

	return {
		id: 'candidatura',
		grupo: 'candidatura',
		titulo: dados.pagina,
		tipo: 'editar',
		critica: true,
		marcada: true,
		rotulo: eadtools.msg( 'passo-candidatura' ),
		aplicar: function ( t, ctx ) {
			if ( !eadtools.candidatura.RE_ABERTA.test( wt.mascara( t ) ) && eadtools.candidatura.RE_FECHADA.test( wt.mascara( t ) ) ) {
				throw new Error( eadtools.msg( 'erro-ja-encerrada' ) );
			}
			return {
				texto: tx.fecharCandidatura( t, {
					topo: topoCandidatura( proc, escolha, ctx, dados ),
					conclusao: conclusaoAssinada( escolha, ctx ),
					fecho: proc.resultado2
				} ),
				resumo: resumo( proc.revalidacao ? 'revalidacao' : 'candidatura', rotulo( escolha.resultado, proc.familia ) )
			};
		}
	};
}

function passoLista( dados ) {
	var proc = dados.proc,
		alvo = proc.revalidacao ? dados.subpagina : dados.assuntos[ 0 ].titulo;

	return {
		id: 'lista',
		grupo: 'listas',
		titulo: proc.lista,
		tipo: 'editar',
		marcada: true,
		rotulo: eadtools.msg( 'passo-lista' ),
		aplicar: function ( t ) {
			var r = tx.removerDaLista( t, alvo, proc.linhaLista );

			if ( !r.removida && proc.revalidacao ) {
				r = tx.removerDaLista( t, alvo.replace( /^Tópicos destacados\//, '' ), proc.linhaLista );
			}
			return r.removida ? { texto: r.texto, resumo: resumo( 'lista', dados.pagina ) } : { texto: t, avisos: [ eadtools.msg( 'aviso-nao-esta-na-lista' ) ] };
		}
	};
}

/** Remove as marcas de candidatura/revalidação da página avaliada e ajusta a predefinição de estatuto */
function passoPagina( dados, a, o ) {
	return {
		id: 'pagina:' + a.titulo,
		grupo: 'pagina',
		titulo: a.titulo,
		tipo: 'editar',
		marcada: true,
		rotulo: o.rotulo,
		aplicar: function ( t ) {
			var n = wt.remover( t, eadtools.marcasCandidatura );

			if ( o.remover ) {
				n = wt.remover( n, o.remover );
			}
			if ( o.trocar ) {
				n = wt.tem( n, o.trocar.de ) ? wt.trocar( n, o.trocar.de, '{{' + o.trocar.para + '}}' ) : tx.adicionarEstatuto( n, o.trocar.para );
			}
			if ( o.adicionar ) {
				n = tx.adicionarEstatuto( n, o.adicionar );
			}
			return n === t ? null : { texto: n, resumo: o.resumo };
		},
		depois: function ( r, ctx, info ) {
			ctx.oldid = ctx.oldid || {};
			ctx.oldid[ a.titulo ] = ( r && r.newrevid ) || ( info && info.revid ) || a.revid;
		}
	};
}

/** Registro na discussão (História do artigo ou caixa) */
function passoDiscussao( dados, a, o ) {
	var dt = a.discussao ? a.discussao.titulo : discussaoDe( a.titulo );

	return {
		id: 'discussao:' + a.titulo,
		grupo: 'discussao',
		titulo: dt,
		tipo: 'editarOuCriar',
		marcada: o.marcada !== false,
		rotulo: o.rotulo,
		aplicar: function ( t, ctx, info ) {
			var n = o.aplicar( t || '', ctx );

			if ( info && !info.exists && /^Discussão:/.test( dt ) && !/\{\{\s*(?:Página de discussão|PD)\b/i.test( n ) ) {
				n = '{{Página de discussão}}\n' + n;
			}
			return n === t ? null : { texto: n, resumo: o.resumo };
		}
	};
}

/** Inclusão num repertório (ou etapa manual, sem seção escolhida) */
function passoRepertorio( id, titulo, linha, secao, sub, rot ) {
	if ( !secao ) {
		return {
			id: id,
			grupo: 'listas',
			tipo: 'manual',
			titulo: titulo,
			rotulo: rot,
			texto: eadtools.msg( 'manual-repertorio', titulo, linha )
		};
	}
	return {
		id: id,
		grupo: 'listas',
		titulo: titulo,
		tipo: 'editar',
		marcada: true,
		rotulo: rot,
		aplicar: function ( t ) {
			var r = tx.inserirNoRepertorio( t, { secao: secao, sub: sub, linha: linha } );

			if ( !r.inserida ) {
				return { texto: t, avisos: [ eadtools.msg( r.motivo === 'existe' ? 'aviso-ja-no-repertorio' : 'aviso-secao-nao-encontrada', secao ) ] };
			}
			return { texto: r.texto, resumo: resumo( 'repertorio', tx.destinoItem( linha ) || titulo ) };
		}
	};
}

function passoRemoverRepertorio( id, titulo, assunto, motivo ) {
	return {
		id: id,
		grupo: 'listas',
		titulo: titulo,
		tipo: 'editar',
		marcada: true,
		rotulo: eadtools.msg( 'passo-repertorio-remover', titulo ),
		aplicar: function ( t ) {
			var r = tx.removerDoRepertorio( t, assunto );

			return r.removida ? { texto: r.texto, resumo: resumo( 'repertorioRemocao', assunto, motivo ) } : { texto: t, avisos: [ eadtools.msg( 'aviso-nao-esta-no-repertorio' ) ] };
		}
	};
}

function avisosAleatorio( lista ) {
	return ( lista || [] ).filter( function ( a ) {
		return a !== 'existe';
	} ).map( function ( a ) {
		var p = a.split( ':' );

		if ( p[ 0 ] === 'rand' ) {
			return eadtools.msg( 'aviso-rand', p[ 1 ], p[ 2 ] );
		}
		if ( p[ 0 ] === 'duplicada' ) {
			return eadtools.msg( 'aviso-chave-duplicada', p[ 1 ] );
		}
		return a;
	} );
}

function passoAleatorio( id, titulo, assunto, remover, motivo ) {
	return {
		id: id,
		grupo: 'listas',
		titulo: titulo,
		tipo: 'editar',
		marcada: true,
		rotulo: eadtools.msg( remover ? 'passo-aleatorio-remover' : 'passo-aleatorio', titulo ),
		aplicar: function ( t ) {
			var r;

			if ( remover ) {
				r = tx.removerAleatorio( t, assunto );
				return r.removida ? { texto: r.texto, resumo: resumo( 'aleatorioRemocao', assunto, motivo ) } : { texto: t, avisos: [ eadtools.msg( 'aviso-nao-esta-no-aleatorio' ) ] };
			}
			r = tx.adicionarAleatorio( t, assunto );
			if ( r.chave === null ) {
				return { texto: t, avisos: [ eadtools.msg( 'aviso-ja-no-aleatorio' ) ] };
			}
			return { texto: r.texto, resumo: resumo( 'aleatorio', assunto ), avisos: avisosAleatorio( r.avisos ) };
		}
	};
}

function passoWikidata( a, emblemaNovo, rot, rotuloEmblema ) {
	return {
		id: 'wikidata:' + a.titulo,
		grupo: 'wikidata',
		tipo: 'wikidata',
		titulo: a.item ? 'd:' + a.item : a.titulo,
		marcada: true,
		rotulo: rot,
		wikidata: { item: a.item || null, titulo: a.titulo, emblema: emblemaNovo || null, rotulo: rotuloEmblema || null },
		aplicar: function ( atuais ) {
			// atuais: emblemas do sitelink da ptwiki; os que não são de qualidade ficam
			var novos = ( atuais || [] ).filter( function ( b ) {
				return eadtools.emblemasQualidade.indexOf( b ) === -1;
			} );

			if ( emblemaNovo ) {
				novos.push( emblemaNovo );
			}
			return novos;
		}
	};
}

function manual( id, texto, ligacoes ) {
	return { id: id, grupo: 'manual', tipo: 'manual', rotulo: texto, texto: texto, ligacoes: ligacoes || [] };
}

/* ------------------------------------------------------------------ *
 * Listagens anuais
 * ------------------------------------------------------------------ */

/** Títulos da listagem do ano e dos anos anteriores (para continuar a numeração) */
function titulosListagem( modelo, ano ) {
	var out = [];

	for ( var i = 0; i <= 6; i++ ) {
		out.push( modelo.replace( '$ano', ano - i ) );
	}
	return out;
}

/** Listagem mais recente que existe entre as lidas: { titulo, texto, ano } */
function listagemBase( modelo, ano, ctx ) {
	for ( var i = 0; i <= 6; i++ ) {
		var t = modelo.replace( '$ano', ano - i ),
			p = ctx.paginas && ctx.paginas[ t ];

		if ( p && p.exists ) {
			return { titulo: t, texto: p.text, ano: ano - i };
		}
	}
	return null;
}

function linhaListagem( formato, o ) {
	var c = [];

	switch ( formato ) {
		case 'espera':
			c = [ o.num, 'align=left|[[' + o.arquivo + '|→]] [[' + o.titulo + ']]', o.dataCurta, 'a destacar', '[[' + o.pagina + '|consenso]]', "'''Não'''" ];
			break;
		case 'bom':
			c = [ o.num, 'align=left|[[' + o.arquivo + '|→]] [[' + o.titulo + ']]', o.dataCurta, '[' + o.url + ' em destaque]', '[[' + o.pagina + '|consenso]]', "'''Não'''", "'''Não'''" ];
			break;
		case 'lista':
			c = [ o.num, 'align=left|[[' + o.arquivo + '|→]] [[' + o.titulo + ']]', o.dataCurta, '[' + o.url + ' em destaque]', '[[' + o.pagina + '|consenso]]', "'''Não'''" ];
			break;
		case 'listaBoa':
			c = [ o.num, 'align=left|[[' + o.arquivo + '|→]] [[' + o.titulo + ']]', o.dataCurta, '[' + o.url + ' versão]', '[[' + o.pagina + '|consenso]]', "'''Não'''", "'''Não'''" ];
			break;
		case 'portal':
			c = [ o.num, 'align=left|[[' + o.titulo + '|' + o.nome + ']]', o.dataCurta, '[' + o.url + ' em destaque]', '[[' + o.pagina + '|votação]]', "'''Não'''" ];
			break;
		case 'topico':
			c = [ o.num, 'align=left|[[' + o.titulo + '|' + o.nome + ']]', '{{sort|' + o.numero + '|' + o.data + '}}', '[[' + o.pagina + '|consenso]]', "'''Não'''" ];
			break;
		case 'topicoBom':
			c = [ o.num, 'align=left|[[' + o.titulo + '|' + o.nome + ']]', '{{sort|' + o.numero + '|' + o.data + '}}', '[[' + o.pagina + '|consenso]]', "'''Não'''", "'''Não'''" ];
			break;
	}
	return '|-\n' + c.map( function ( x ) {
		return '| ' + x;
	} ).join( '\n' );
}

/**
 * Ano da listagem em que o assunto entra. Na lista de espera (AD) as páginas
 * anuais são as das semanas na página principal: um artigo encerrado em
 * dezembro para destacar em janeiro entra na listagem do ano seguinte.
 */
function anoListagem( est, escolha ) {
	var d = est.listagemFormato === 'espera' && escolha.dataEspera ? escolha.dataEspera : escolha.agora;

	return d.getUTCFullYear();
}

/**
 * Etapa da listagem (com página nova no ano novo, copiada da anterior).
 * o: { est, assunto, pagina, data (Date da coluna Data/Semana), arquivo }
 */
function passoListagem( dados, est, a, escolha ) {
	var ano = anoListagem( est, escolha ),
		anual = /\$ano/.test( est.listagem ),
		titulo = est.listagem.replace( '$ano', ano );

	return {
		id: 'listagem:' + a.titulo,
		grupo: 'listas',
		titulo: titulo,
		tipo: anual ? 'editarOuCriar' : 'editar',
		marcada: true,
		rotulo: eadtools.msg( 'passo-listagem', titulo ),
		titulos: anual ? titulosListagem( est.listagem, ano ) : [],
		aplicar: function ( t, ctx, info ) {
			var base = t,
				criada = false,
				ult;

			if ( anual && info && !info.exists ) {
				var ant = listagemBase( est.listagem, ano - 1, ctx );

				if ( !ant ) {
					throw new Error( eadtools.msg( 'erro-listagem-sem-base', titulo ) );
				}
				base = tx.novaPaginaAnual( ant.texto, ant.ano, ano );
				ult = tx.ultimoNumero( ant.texto );
				criada = true;
			} else {
				ult = tx.ultimoNumero( t );
				if ( !ult && anual ) {
					var ant2 = listagemBase( est.listagem, ano - 1, ctx );

					ult = ant2 && tx.ultimoNumero( ant2.texto );
				}
			}
			if ( tx.linhaDoTitulo( tx.tabela( base ), a.titulo ) ) {
				return { texto: t, avisos: [ eadtools.msg( 'aviso-ja-na-listagem' ) ] };
			}
			var numero = ( ult ? ult.numero : 0 ) + 1,
				dataLinha = est.listagemFormato === 'espera' && escolha.dataEspera ? escolha.dataEspera : ctx.agora,
				linha = linhaListagem( est.listagemFormato, {
					num: tx.numeroFormatado( numero, ult ? ult.largura : 4 ),
					numero: numero,
					titulo: a.titulo,
					nome: nomeCurto( a.titulo ),
					pagina: dados.pagina,
					arquivo: est.arquivo ? est.arquivo.replace( '$titulo', a.titulo ) : '',
					dataCurta: datas.dataCurta( dataLinha ),
					data: datas.data( dataLinha ),
					url: urlVersao( a.titulo, oldidDe( ctx, a ) )
				} ),
				novo = tx.inserirLinhaTabela( base, linha );

			if ( novo === null ) {
				throw new Error( eadtools.msg( 'erro-tabela', titulo ) );
			}
			ctx.numeroListagem = numero;
			if ( est.listagemFormato === 'espera' ) {
				var paginas = $.extend( {}, ctx.paginas );

				paginas[ titulo ] = { exists: true, text: base };
				var sit = situacaoEspera( paginas, ano, ctx.agora, est.listagem );

				if ( sit && sit.atual ) {
					ctx.diferencaEspera = numero - sit.atual.numero;
				}
			}
			return { texto: novo, resumo: resumo( 'listagem', a.titulo ), avisos: criada ? [ eadtools.msg( 'aviso-pagina-nova', titulo ) ] : [] };
		}
	};
}

/** Coluna de outra listagem (revalidação, "Elevado ou rebaixado de destaque") */
function passoColuna( id, pagina, a, coluna, valor, rot ) {
	if ( !pagina ) {
		return manual( id, eadtools.msg( 'manual-coluna', coluna, a.titulo, valor ) );
	}
	return {
		id: id,
		grupo: 'listas',
		titulo: pagina,
		tipo: 'editar',
		marcada: true,
		rotulo: rot,
		aplicar: function ( t ) {
			var r = tx.atualizarColuna( t, a.titulo, coluna, valor );

			return r.trocada ? { texto: r.texto, resumo: resumo( 'listagemColuna', a.titulo, coluna ) } : { texto: t, avisos: [ eadtools.msg( 'aviso-linha-nao-encontrada', a.titulo ) ] };
		}
	};
}

/* ------------------------------------------------------------------ *
 * Promoção (destacado/bom) — EAD, ELD, EPD, ETD
 * ------------------------------------------------------------------ */
function promocao( dados, escolha, passos ) {
	var proc = dados.proc,
		res = escolha.resultado,
		est = eadtools.estatutos[ proc.estatutoDe[ res ] ],
		a = dados.assuntos[ 0 ],
		eraBom = !!a.estatuto && eadtools.estatutos[ a.estatuto ] && eadtools.estatutos[ a.estatuto ].nivel === 'bom',
		anterior = eraBom ? eadtools.estatutos[ a.estatuto ] : null,
		forma = escolha.forma || ( proc.familia === 'portal' ? '[[' + a.titulo + '|' + nomeCurto( a.titulo ) + ']]' : '[[' + a.titulo + ']]' ),
		r = rotulo( res, proc.familia ),
		topico = proc.familia === 'topico',
		tituloTopico = topico ? proc.paginaTopico.replace( '$nome', a.nome ) : null;

	// Tópico: a página do tópico é criada a partir da caixa da proposta
	if ( topico ) {
		passos.push( {
			id: 'topico',
			grupo: 'pagina',
			titulo: tituloTopico,
			tipo: 'editarOuCriar',
			marcada: true,
			rotulo: eadtools.msg( 'passo-topico', tituloTopico ),
			aplicar: function ( t ) {
				if ( !dados.cand.topico ) {
					throw new Error( eadtools.msg( 'erro-sem-caixa-topico' ) );
				}
				var novo = tx.paginaTopico( dados.cand.topico, res === 'bom' ? 'bom' : 'destacado' );

				return t && t.trim() ? { texto: t, avisos: [ eadtools.msg( 'aviso-pagina-existe' ) ] } :
					{ texto: novo, resumo: resumo( 'topico', a.nome, dados.pagina ) };
			},
			depois: function ( x, ctx, info ) {
				ctx.oldid = ctx.oldid || {};
				ctx.oldid[ tituloTopico ] = ( x && x.newrevid ) || ( info && info.revid ) || '';
			}
		} );
		passos.push( {
			id: 'discussao:' + tituloTopico,
			grupo: 'discussao',
			titulo: discussaoDe( tituloTopico ),
			tipo: 'editarOuCriar',
			marcada: true,
			rotulo: eadtools.msg( 'passo-discussao-caixa', est.caixa ),
			aplicar: function ( t, ctx ) {
				var caixa = tx.caixaEstatuto( est.caixa, datas.data( ctx.agora ), ctx.oldid && ctx.oldid[ tituloTopico ] );

				return wt.tem( t || '', [ 'Destacado', 'Bom' ] ) ? null : { texto: tx.inserirNaDiscussao( t || '', caixa ), resumo: resumo( 'discussao', est.rotulo, dados.pagina ) };
			}
		} );
	} else {
		passos.push( passoPagina( dados, a, {
			rotulo: eadtools.msg( 'passo-pagina-estatuto', '{{' + est.predef + '}}' ),
			remover: anterior && anterior.predef ? [ anterior.predef ] : null,
			adicionar: est.predef,
			resumo: resumo( 'estatuto', est.rotulo, dados.pagina )
		} ) );
		if ( proc.familia === 'portal' ) {
			// Portais: a caixa {{Destacado}} na discussão, sem História do artigo
			passos.push( passoDiscussao( dados, a, {
				rotulo: eadtools.msg( 'passo-discussao-caixa', 'Destacado' ),
				resumo: resumo( 'discussao', est.rotulo, dados.pagina ),
				aplicar: function ( t, ctx ) {
					var n = wt.remover( t, eadtools.marcasCandidatura );

					return wt.tem( n, [ 'Destacado' ] ) ? n : tx.inserirNaDiscussao( n, tx.caixaEstatuto( 'Destacado', datas.data( ctx.agora ), oldidDe( ctx, a ) ) );
				}
			} ) );
		} else {
			passos.push( passoDiscussao( dados, a, {
				rotulo: eadtools.msg( 'passo-discussao-promocao' ),
				resumo: resumo( 'discussao', est.rotulo, dados.pagina ),
				aplicar: function ( t, ctx ) {
					var bomDeDestaque = res === 'bom' && dados.cand.indicacao !== 'bom',
						codigo = bomDeDestaque ? proc.acao.destacado : proc.acao[ res ];

					return tx.registrarNaDiscussao( t, {
						acao: {
							codigo: codigo,
							data: datas.data( ctx.agora ),
							ligacao: dados.pagina,
							resultado: bomDeDestaque ? ( proc.familia === 'lista' ? 'promovido a boa' : 'promovido a bom' ) : 'promovido',
							oldid: oldidDe( ctx, a )
						},
						estatuto: est.id,
						caixa: { nome: est.caixa, tipo: est.caixaTipo },
						assunto: a.titulo,
						familia: proc.familia,
						remover: eadtools.marcasCandidatura
					} );
				}
			} ) );
		}
	}

	passos.push( passoLista( dados ) );

	passos.push( passoRepertorio( 'repertorio', est.repertorio,
		est.repertorioLinha ? eadtools.preencher( est.repertorioLinha, { nome: a.nome } ) : '* ' + forma,
		escolha.secao, escolha.sub, eadtools.msg( 'passo-repertorio', est.repertorio ) ) );

	if ( anterior && res === 'destacado' ) {
		passos.push( passoRemoverRepertorio( 'repertorio-anterior', anterior.repertorio, a.titulo, est.rotulo ) );
		if ( anterior.aleatorio ) {
			passos.push( passoAleatorio( 'aleatorio-anterior', anterior.aleatorio, a.titulo, true, est.rotulo ) );
		}
	}

	if ( est.aleatorio ) {
		passos.push( passoAleatorio( 'aleatorio', est.aleatorio, a.titulo, false ) );
	} else if ( est.aleatorioPortal ) {
		if ( escolha.imagemPortal ) {
			passos.push( {
				id: 'aleatorio-portal',
				grupo: 'listas',
				titulo: est.aleatorioPortal,
				tipo: 'editar',
				marcada: true,
				rotulo: eadtools.msg( 'passo-aleatorio', est.aleatorioPortal ),
				aplicar: function ( t ) {
					var x = tx.adicionarPortalAleatorio( t, nomeCurto( a.titulo ), escolha.imagemPortal );

					return x.chave === null ? { texto: t, avisos: [ eadtools.msg( 'aviso-ja-no-aleatorio' ) ] } : { texto: x.texto, resumo: resumo( 'aleatorio', a.titulo ) };
				}
			} );
		} else {
			passos.push( manual( 'aleatorio-portal', eadtools.msg( 'manual-portal-aleatorio', est.aleatorioPortal ), [ est.aleatorioPortal ] ) );
		}
	}

	if ( est.novocd ) {
		passos.push( {
			id: 'novocd',
			grupo: 'listas',
			titulo: eadtools.paginas.novocd,
			tipo: 'editar',
			marcada: true,
			rotulo: eadtools.msg( 'passo-novocd' ),
			aplicar: function ( t, ctx ) {
				// Na NovoCD as canções vão sem as aspas do repertório ("[[X]]" → [[X]])
				var item = topico ? '[[' + tituloTopico + '|' + a.nome + ']]' : forma.replace( /^\s*["“]+\s*|\s*["”]+\s*$/g, '' ),
					x = tx.adicionarNovoCD( t, est.novocd, item, eadtools.novocdLimites[ est.novocd ] );

				ctx.recentes = x.anteriores.filter( function ( i ) {
					return tx.destinoItem( i ) !== a.titulo;
				} ).map( function ( i ) {
					// Itens com uma só ligação viram "[[Título]]", como nos arquivos existentes
					var d = wt.destinos( i );

					return d.length === 1 && /^\W*\[\[[^\]]+\]\]\W*$/.test( i ) ? '[[' + d[ 0 ].alvo + ']]' : i;
				} );
				return x.inserida ? { texto: x.texto, resumo: resumo( 'novocd', a.titulo ) } : { texto: t, avisos: [ eadtools.msg( 'aviso-ja-na-novocd' ) ] };
			}
		} );
	}

	passos.push( passoListagem( dados, est, a, escolha ) );

	if ( est.listagemFormato === 'espera' ) {
		passos.push( {
			id: 'em-destaque',
			grupo: 'listas',
			titulo: eadtools.paginas.emDestaqueListagem,
			tipo: 'editar',
			marcada: true,
			rotulo: eadtools.msg( 'passo-em-destaque' ),
			aplicar: function ( t, ctx ) {
				if ( !ctx.numeroListagem ) {
					throw new Error( eadtools.msg( 'erro-sem-numero' ) );
				}
				var x = tx.adicionarEmDestaque( t, ctx.numeroListagem, a.titulo );

				if ( !x.inserida ) {
					return { texto: t, avisos: [ eadtools.msg( 'aviso-ja-em-destaque' ) ] };
				}
				return {
					texto: x.texto,
					resumo: resumo( 'emDestaque', a.titulo, ctx.numeroListagem ),
					avisos: x.aviso ? [ eadtools.msg( 'aviso-numero-em-destaque', x.aviso.split( ':' )[ 1 ], ctx.numeroListagem ) ] : []
				};
			}
		} );
	}

	if ( est.arquivo ) {
		var tituloArquivo = est.arquivo.replace( '$titulo', a.titulo );

		passos.push( {
			id: 'arquivo',
			grupo: 'listas',
			titulo: tituloArquivo,
			tipo: 'criar',
			marcada: true,
			rotulo: eadtools.msg( 'passo-arquivo', tituloArquivo ),
			aplicar: function ( t, ctx ) {
				return {
					texto: tx.paginaArquivo( est.arquivoFormato, {
						titulo: a.titulo,
						resumo: escolha.resumo,
						imagem: escolha.imagem,
						legenda: escolha.legenda,
						recentes: ctx.recentes || []
					} ),
					resumo: resumo( 'arquivo', a.titulo )
				};
			}
		} );
	}

	if ( anterior && res === 'destacado' && anterior.listagem ) {
		passos.push( passoColuna( 'listagem-anterior', dados.listagemAnterior && dados.listagemAnterior.titulo, a,
			'Elevado', "'''Sim''' [[Imagem:Symbol support vote.svg|Destaque|15px]]",
			eadtools.msg( 'passo-listagem-anterior' ) ) );
	}

	if ( est.emblema ) {
		passos.push( passoWikidata( a, est.emblema, eadtools.msg( 'passo-wikidata', est.rotulo ), est.rotulo ) );
	}

	// Membros do tópico: tirar {{CTD|Nome}}/{{CTB|Nome}}
	if ( topico ) {
		membrosTopico( dados, res, passos );
		passos.push( manual( 'topico-membros', eadtools.msg( 'manual-topico-membros', a.nome ) ) );
	}

	if ( est.listagemFormato === 'espera' ) {
		passos.push( {
			id: 'pagina-principal',
			grupo: 'manual',
			tipo: 'manual',
			rotulo: eadtools.msg( 'manual-pagina-principal-rotulo' ),
			texto: function ( ctx ) {
				return eadtools.msg( 'manual-pagina-principal', ctx.diferencaEspera === undefined ? '?' : ctx.diferencaEspera,
					eadtools.espera.pedirSeteDias, eadtools.espera.pedirCincoDias );
			},
			ligacoes: [ eadtools.paginas.pedidosProtegidas, est.listagem.replace( '$ano', anoListagem( est, escolha ) ) ]
		} );
		passos.push( manual( 'tema-repetido', eadtools.msg( 'manual-tema-repetido' ) ) );
	}
	if ( est.arquivo && ( !escolha.resumo || ( est.arquivoFormato === 'AD' && !escolha.imagem ) ) ) {
		passos.push( manual( 'arquivo-revisar', eadtools.msg( 'manual-arquivo', est.arquivo.replace( '$titulo', a.titulo ) ),
			[ est.arquivo.replace( '$titulo', a.titulo ) ] ) );
	}
	return passos;
}

function membrosTopico( dados, res, passos ) {
	var proc = dados.proc,
		nome = dados.assuntos[ 0 ].nome;

	( dados.membros || [] ).forEach( function ( m ) {
		passos.push( {
			id: 'membro:' + m,
			grupo: 'pagina',
			titulo: m,
			tipo: 'editar',
			marcada: true,
			rotulo: eadtools.msg( 'passo-membro', m ),
			aplicar: function ( t ) {
				var achadas = wt.encontrar( t, [ 'CTD', 'CTB' ] ).filter( function ( p ) {
						return wt.mesmoTitulo( wt.parametros( p.interno )[ '1' ] || '', nome );
					} ),
					n = t;

				achadas.sort( function ( x, y ) {
					return y.inicio - x.inicio;
				} ).forEach( function ( p ) {
					n = n.slice( 0, p.inicio ) + n.slice( p.fim ).replace( /^[ \t]*\n/, '' );
				} );
				return n === t ? null : { texto: n, resumo: resumo( 'membro', nome, dados.pagina ) };
			}
		} );
	} );
	return proc;
}

/* ------------------------------------------------------------------ *
 * Reprovação e interrupção — EAD, ELD, EPD, ETD
 * ------------------------------------------------------------------ */
function semPromocao( dados, escolha, passos ) {
	var proc = dados.proc,
		res = escolha.resultado,
		a = dados.assuntos[ 0 ],
		reg = res === 'interrompida' ? proc.interrompidas : proc.reprovadas,
		ano = escolha.agora.getUTCFullYear(),
		tituloReg = reg.pagina.replace( '$ano', ano ),
		indicacaoBom = dados.cand.indicacao === 'bom' || ( !dados.cand.indicacao && a.estatuto && eadtools.estatutos[ a.estatuto ] && eadtools.estatutos[ a.estatuto ].nivel === 'bom' ),
		chave = indicacaoBom && proc.acao.bom ? 'bom' : 'destacado';

	if ( proc.familia === 'topico' ) {
		membrosTopico( dados, res, passos );
	} else {
		passos.push( passoPagina( dados, a, {
			rotulo: eadtools.msg( 'passo-pagina-marca' ),
			resumo: resumo( 'marcaRemovida', dados.pagina, rotulo( res, proc.familia ) )
		} ) );
		if ( proc.familia === 'portal' ) {
			passos.push( passoDiscussao( dados, a, {
				rotulo: eadtools.msg( 'passo-discussao-marca' ),
				resumo: resumo( 'marcaRemovida', dados.pagina, rotulo( res, proc.familia ) ),
				aplicar: function ( t ) {
					return wt.remover( t, eadtools.marcasCandidatura );
				}
			} ) );
		} else {
			passos.push( passoDiscussao( dados, a, {
				rotulo: eadtools.msg( 'passo-discussao-reprovacao' ),
				resumo: resumo( 'discussao', rotulo( res, proc.familia ), dados.pagina ),
				aplicar: function ( t, ctx ) {
					var atual = a.estatuto && eadtools.estatutos[ a.estatuto ];

					return tx.registrarNaDiscussao( t, {
						acao: {
							codigo: proc.acao[ chave ],
							data: datas.data( ctx.agora ),
							ligacao: dados.pagina,
							resultado: 'falhado'
						},
						// Quem já era bom e tentou destaque continua bom
						estatuto: atual && atual.familia === proc.familia ? atual.id : proc.exCandidatura[ chave ],
						caixa: null,
						assunto: a.titulo,
						familia: proc.familia,
						remover: eadtools.marcasCandidatura
					} );
				}
			} ) );
		}
	}

	passos.push( passoLista( dados ) );

	passos.push( {
		id: 'registro',
		grupo: 'listas',
		titulo: tituloReg,
		tipo: reg.anual ? 'editarOuCriar' : 'editar',
		marcada: true,
		rotulo: eadtools.msg( res === 'interrompida' ? 'passo-interrompidas' : 'passo-reprovadas', tituloReg ),
		titulos: reg.anual ? [ reg.pagina.replace( '$ano', ano - 1 ), reg.pagina.replace( '$ano', ano - 2 ) ] : [],
		aplicar: function ( t, ctx, info ) {
			var base = t,
				avisos = [];

			if ( info && !info.exists ) {
				var ant = [ ano - 1, ano - 2 ].map( function ( y ) {
					var p = ctx.paginas && ctx.paginas[ reg.pagina.replace( '$ano', y ) ];

					return p && p.exists ? { texto: p.text, ano: y } : null;
				} ).filter( Boolean )[ 0 ];

				base = ant ? tx.novaPaginaAnual( ant.texto, ant.ano, ano ) : '{{Conteúdo destacado}}';
				avisos.push( eadtools.msg( 'aviso-pagina-nova', tituloReg ) );
			}
			if ( tx.encontrarItem( base, dados.pagina ) >= 0 ) {
				return { texto: t, avisos: [ eadtools.msg( 'aviso-ja-registrada' ) ] };
			}
			var motivo = wt.umaLinha( escolha.motivo || '' ).replace( /([^.!?])$/, '$1.' ),
				linha = eadtools.preencher( reg.linha, {
					pagina: dados.pagina,
					nome: nomeCurto( a.titulo ),
					titulo: a.titulo,
					hora: datas.hora( ctx.agora ),
					data: datas.data( ctx.agora ),
					dataCurta: datas.dataCurta( ctx.agora ),
					motivo: motivo
				} );

			return {
				texto: tx.registrar( base, reg, ctx.agora, linha ),
				resumo: resumo( 'registro', dados.pagina, rotulo( res, proc.familia ) ),
				avisos: avisos
			};
		}
	} );
	return passos;
}

/* ------------------------------------------------------------------ *
 * Revalidação
 * ------------------------------------------------------------------ */
function revalidacao( dados, escolha, passos ) {
	var proc = dados.proc,
		res = escolha.resultado,
		ano = escolha.agora.getUTCFullYear(),
		unico = dados.assuntos.length === 1,
		reg = proc.arquivo;

	dados.assuntos.forEach( function ( a ) {
		var est = eadtools.estatutos[ a.estatuto ],
			novo = res === 'rebaixado' && est && est.rebaixa ? eadtools.estatutos[ est.rebaixa ] : null,
			rot = res === 'rebaixado' ? eadtools.msg( 'passo-pagina-rebaixar', a.titulo ) :
				( res === 'removido' ? eadtools.msg( 'passo-pagina-remover', a.titulo ) : eadtools.msg( 'passo-pagina-marca-de', a.titulo ) );

		if ( !est ) {
			passos.push( manual( 'sem-estatuto:' + a.titulo, eadtools.msg( 'manual-sem-estatuto', a.titulo ), [ a.titulo ] ) );
			return;
		}
		if ( res === 'rebaixado' && !novo ) {
			passos.push( manual( 'sem-rebaixa:' + a.titulo, eadtools.msg( 'manual-sem-rebaixa', a.titulo, est.rotulo ), [ a.titulo ] ) );
			return;
		}

		// Página: marcas de revalidação e predefinição de estatuto
		if ( est.familia !== 'topico' ) {
			passos.push( passoPagina( dados, a, {
				rotulo: rot,
				remover: res === 'removido' && est.predef ? [ est.predef ] : null,
				trocar: novo && est.predef ? { de: [ est.predef ], para: novo.predef } : null,
				resumo: res === 'removido' ? resumo( 'estatutoRemovido', est.rotulo, dados.pagina ) :
					( novo ? resumo( 'estatutoRebaixado', novo.rotulo, dados.pagina ) : resumo( 'marcaRemovida', dados.pagina, rotulo( res ) ) )
			} ) );
		} else {
			passos.push( {
				id: 'pagina:' + a.titulo,
				grupo: 'pagina',
				titulo: a.titulo,
				tipo: 'editar',
				marcada: res !== 'mantido',
				rotulo: rot,
				aplicar: function ( t ) {
					var n = wt.remover( t, eadtools.marcasCandidatura );

					if ( novo ) {
						n = n.replace( /(\|\s*estatuto\s*=)\s*destacado/i, '$1 bom' );
					}
					return n === t ? null : { texto: n, resumo: novo ? resumo( 'estatutoRebaixado', novo.rotulo, dados.pagina ) : resumo( 'marcaRemovida', dados.pagina, rotulo( res ) ) };
				}
			} );
		}

		// Discussão
		passos.push( passoDiscussao( dados, a, {
			rotulo: eadtools.msg( 'passo-discussao-revalidacao' ),
			resumo: resumo( 'discussao', rotulo( res ), dados.pagina ),
			aplicar: function ( t, ctx ) {
				var n = wt.remover( t, eadtools.marcasCandidatura );

				if ( !est.historia ) {
					// Portais e tópicos: {{Destacado}} → {{Ex-destacado}} na remoção; {{Bom}} no rebaixamento
					if ( res === 'removido' ) {
						return wt.tem( n, [ 'Destacado', 'Bom' ] ) ? wt.trocar( n, [ 'Destacado', 'Bom' ], '{{Ex-destacado}}' ) : tx.inserirNaDiscussao( n, '{{Ex-destacado}}' );
					}
					if ( novo ) {
						var cx = wt.encontrar( n, [ 'Destacado' ] )[ 0 ],
							p = cx ? wt.parametros( cx.interno ) : {};

						return cx ? wt.trocar( n, [ 'Destacado' ], tx.caixaEstatuto( 'Bom', p.data || datas.data( ctx.agora ), p.oldid ) ) : n;
					}
					return n;
				}
				return tx.registrarNaDiscussao( n, {
					acao: {
						codigo: est.acaoRevalidacao,
						data: datas.data( ctx.agora ),
						ligacao: dados.pagina,
						resultado: { mantido: 'mantido', rebaixado: 'rebaixado a bom', removido: 'removido', interrompida: 'mantido' }[ res ],
						oldid: res === 'interrompida' ? '' : oldidDe( ctx, a )
					},
					estatuto: res === 'removido' ? est.ex : ( novo ? novo.id : est.id ),
					caixa: null,
					assunto: a.titulo,
					familia: est.familia
				} );
			}
		} ) );

		if ( res === 'removido' || res === 'rebaixado' ) {
			passos.push( passoRemoverRepertorio( 'repertorio:' + a.titulo, est.repertorio, a.titulo, rotulo( res ) ) );
			// Lista de ex-destacados (seção escolhida só quando há uma página)
			if ( est.exPagina ) {
				passos.push( passoRepertorio( 'ex:' + a.titulo, est.exPagina, '* [[' + a.titulo + ']]',
					unico ? escolha.exSecao : null, unico ? escolha.exSub : null, eadtools.msg( 'passo-repertorio', est.exPagina ) ) );
			}
			if ( novo ) {
				passos.push( passoRepertorio( 'repertorio-novo:' + a.titulo, novo.repertorio,
					novo.repertorioLinha ? eadtools.preencher( novo.repertorioLinha, { nome: nomeCurto( a.titulo ) } ) : '* [[' + a.titulo + ']]',
					unico ? escolha.bomSecao : null, unico ? escolha.bomSub : null, eadtools.msg( 'passo-repertorio', novo.repertorio ) ) );
			}
			if ( est.aleatorio ) {
				passos.push( passoAleatorio( 'aleatorio:' + a.titulo, est.aleatorio, a.titulo, true, rotulo( res ) ) );
			} else if ( est.aleatorioPortal ) {
				passos.push( manual( 'aleatorio-portal:' + a.titulo, eadtools.msg( 'manual-portal-aleatorio-remover', est.aleatorioPortal, a.titulo ), [ est.aleatorioPortal ] ) );
			}
			if ( novo && novo.aleatorio ) {
				passos.push( passoAleatorio( 'aleatorio-novo:' + a.titulo, novo.aleatorio, a.titulo, false ) );
			}
			if ( novo && novo.arquivo ) {
				var tituloArq = novo.arquivo.replace( '$titulo', a.titulo );

				passos.push( {
					id: 'arquivo:' + a.titulo,
					grupo: 'listas',
					titulo: tituloArq,
					tipo: 'criar',
					marcada: true,
					rotulo: eadtools.msg( 'passo-arquivo', tituloArq ),
					aplicar: function () {
						return {
							texto: tx.paginaArquivo( novo.arquivoFormato, { titulo: a.titulo, resumo: wt.resumoIntroducao( a.texto || '' ) } ),
							resumo: resumo( 'arquivo', a.titulo )
						};
					}
				} );
			}
			if ( est.emblema ) {
				passos.push( passoWikidata( a, novo ? novo.emblema : null,
					eadtools.msg( novo ? 'passo-wikidata' : 'passo-wikidata-remover', novo ? novo.rotulo : est.rotulo ),
					novo ? novo.rotulo : null ) );
			}
		}

		// Coluna "Revalidação" da listagem em que a página foi promovida
		if ( res !== 'interrompida' ) {
			var valor = '[[' + dados.pagina + '|Sim]]' + ( res === 'mantido' ? '' : ' {{Ícone|REB}}' );

			passos.push( passoColuna( 'listagem-revalidacao:' + a.titulo, a.listagemOriginal, a, 'Revalidação', valor,
				eadtools.msg( 'passo-listagem-revalidacao', a.listagemOriginal || '' ) ) );
		}
	} );

	passos.push( passoLista( dados ) );

	// Arquivo anual da revalidação
	var tituloArquivo = reg.pagina.replace( '$ano', ano );

	passos.push( {
		id: 'arquivo-revalidacao',
		grupo: 'listas',
		titulo: tituloArquivo,
		tipo: 'editarOuCriar',
		marcada: res !== 'interrompida',
		rotulo: eadtools.msg( 'passo-arquivo-revalidacao', tituloArquivo ),
		aplicar: function ( t, ctx, info ) {
			if ( tx.encontrarItem( t || '', dados.pagina ) >= 0 ) {
				return { texto: t, avisos: [ eadtools.msg( 'aviso-ja-registrada' ) ] };
			}
			ctx.arquivoNovo = info && !info.exists;
			return {
				texto: tx.registrarRevalidacao( t || '', reg.secoes[ res ], eadtools.preencher( reg.linha, { pagina: dados.pagina, nome: dados.subpagina } ) ),
				resumo: resumo( 'registro', dados.pagina, rotulo( res ) )
			};
		}
	} );
	passos.push( {
		id: 'arquivo-revalidacao-indice',
		grupo: 'listas',
		titulo: reg.indice,
		tipo: 'editar',
		marcada: res !== 'interrompida',
		rotulo: eadtools.msg( 'passo-arquivo-indice', reg.indice ),
		aplicar: function ( t ) {
			var n = tx.indiceRevalidacao( t, ano );

			return n === t ? null : { texto: n, resumo: resumo( 'registro', tituloArquivo, String( ano ) ) };
		}
	} );
	if ( !unico && ( res === 'removido' || res === 'rebaixado' ) ) {
		passos.push( manual( 'ex-varios', eadtools.msg( 'manual-ex-varias', dados.assuntos.length ) ) );
	}
	return passos;
}

/* ------------------------------------------------------------------ *
 * Plano
 * ------------------------------------------------------------------ */
eadtools.passos = {
	situacaoEspera: situacaoEspera,
	titulosListagem: titulosListagem,
	discussaoDe: discussaoDe,
	nomeCurto: nomeCurto,
	urlVersao: urlVersao,
	linhaListagem: linhaListagem,
	topoCandidatura: topoCandidatura,
	rotulo: rotulo,

	/**
	 * Etapas do encerramento, na ordem em que são gravadas.
	 * @param {Object} dados
	 * @param {Object} escolha { resultado, agora (Date), … }
	 */
	planejar: function ( dados, escolha ) {
		var passos = [ passoCandidatura( dados, escolha ) ],
			res = escolha.resultado;

		if ( dados.proc.revalidacao ) {
			revalidacao( dados, escolha, passos );
		} else if ( res === 'destacado' || res === 'bom' ) {
			promocao( dados, escolha, passos );
		} else {
			semPromocao( dados, escolha, passos );
		}
		if ( escolha.wikidata === false ) {
			passos.forEach( function ( p ) {
				if ( p.tipo === 'wikidata' ) {
					p.marcada = false;
				}
			} );
		}
		return passos;
	},

	/** Resultados possíveis para a candidatura (pela regra do prazo e pela indicação) */
	resultadosPossiveis: function ( dados, agora, ignorarPrazo ) {
		var proc = dados.proc,
			a = dados.assuntos[ 0 ] || {},
			est = a.estatuto && eadtools.estatutos[ a.estatuto ],
			prazoOk = ignorarPrazo || !dados.cand.prazo || agora >= dados.cand.prazo;

		return proc.resultados.filter( function ( r ) {
			if ( !prazoOk && r !== 'interrompida' ) {
				return false;
			}
			if ( r === 'destacado' && dados.cand.indicacao === 'bom' ) {
				return false;
			}
			// Quem já é bom não volta a ser promovido a bom
			if ( r === 'bom' && est && est.nivel === 'bom' && est.familia === proc.familia ) {
				return false;
			}
			if ( r === 'rebaixado' ) {
				return dados.assuntos.some( function ( x ) {
					var e = x.estatuto && eadtools.estatutos[ x.estatuto ];

					return e && e.rebaixa;
				} );
			}
			return true;
		} );
	}
};

}( window.eadtools ) );
