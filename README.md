# EADtools

Versão **0.3.0** — veja o [histórico de versões](CHANGELOG.md).

Encerramento assistido das escolhas de conteúdo destacado da **Wikipédia em português**: **EAD** (artigos destacados e bons), **ELD** (listas), **EPD** (portais), **ETD** (tópicos) e **Revalidação**. Numa candidatura aberta, o EADtools resume a situação (prazo, último comentário, avaliações válidas), confere os critérios de quem encerra e de quem avaliou e faz, com prévia de cada edição, todas as etapas que as instruções de cada processo pedem: a página da candidatura, a página avaliada, a discussão, as listas, as listagens anuais, os aleatórios, a NovoCD, os resumos de apresentação e o emblema no Wikidata.

Para quem **propõe**, o item **Candidatar…** no menu de ações do artigo abre a candidatura à EAD como pedem as instruções: confere o estatuto de autorrevisor, o artigo e as candidaturas anteriores (o prazo de um mês para recandidatar), arquiva a anterior em `/N`, cria a página a partir do modelo oficial, inclui o artigo na tabela do tema na lista de candidaturas e põe o aviso no topo do artigo, com prévia de cada edição.

Para quem **avalia**, o botão **Avaliar…** grava a avaliação (apoio para destaque, apoio para bom, não apoio ou comentário) no lugar certo, confere quem pode avaliar e risca a avaliação anterior quando a pessoa muda de ideia; a **Checklist…** percorre os critérios de [WP:OQAD](https://pt.wikipedia.org/wiki/WP:OQAD), diz quais itens não foram cumpridos e passa as respostas para a checklist de [WP:OQAB](https://pt.wikipedia.org/wiki/WP:OQAB).

**Estado:** beta, para uso como script de usuário na pt.wiki. Nada foi publicado na wiki ainda.

## Usar

A documentação para usuários fica na wiki: **[Usuário:Hyperxzy/EADtools](https://pt.wikipedia.org/wiki/Usuário:Hyperxzy/EADtools)** (o texto-fonte está em [docs/documentacao.wiki](docs/documentacao.wiki)). Para instalar, acrescente à sua [common.js](https://pt.wikipedia.org/wiki/Especial:Minha_página/common.js):

```js
importScript( 'Usuário:Hyperxzy/Scripts/EADtools-loader.js' );
```

Para experimentar sem gravar nada, ligue o **modo de simulação** em *preferências*, na faixa do EADtools, ou use `window.eadtoolsConfig = { dryRun: true };` antes da linha acima.

## Desenvolver

```sh
npm install          # Node.js 18 ou mais novo
npm run verificar    # sintaxe, versão, mensagens e resumos
npm test             # testes (jsdom, API simulada, encerramentos reais como base)
npm run construir    # verifica, testa e gera wiki/ e dist/
```

O código fica em `src/`; as pastas `wiki/` (o conteúdo de cada página da wiki) e `dist/` (o pacote para o console) são geradas. Para testar sem criar páginas, abra uma candidatura e cole `dist/EADtools-console.js` no console: ele já vem no modo de simulação.

| Documento | Para quê |
|---|---|
| [docs/desenvolvimento.md](docs/desenvolvimento.md) | Estrutura, comandos, testes, versões, integração contínua e publicação na wiki |
| [docs/referencia.md](docs/referencia.md) | Princípios, módulos, etapas, configuração, mensagens e API interna |
| [docs/processos.md](docs/processos.md) | O que cada encerramento faz, página por página, com as fontes das instruções; regras da avaliação e da checklist |
| [docs/roteiro.md](docs/roteiro.md) | O que já foi feito, o que falta e as decisões para a 1.0 |
| [CONTRIBUTING.md](CONTRIBUTING.md) | Como relatar erros e enviar alterações |

As apresentações em wikitexto ficam em `docs/`: [documentacao.wiki](docs/documentacao.wiki) (página do script), [etapas.wiki](docs/etapas.wiki) (subpágina /Etapas) e [apresentacao.wiki](docs/apresentacao.wiki) (texto para apresentar a ferramenta à comunidade).

## Créditos e licença

Código sob a [licença MIT](LICENSE); textos e documentação sob a CC BY-SA 4.0. Detalhes em [CREDITOS.md](CREDITOS.md).

A estrutura do repositório, o versionamento e as ferramentas seguem o [Ronda](https://github.com/LittSun/Ronda). O comportamento esperado de cada etapa foi conferido nas instruções dos processos e nos encerramentos recentes, inclusive os feitos com o [Assistente de Encerramento de Candidaturas](https://pt.wikipedia.org/wiki/Usuário:VítoR_Valente/AEC) de VítoR Valente (sem uso do código dele). Desenvolvimento: [Hyperxzy](https://pt.wikipedia.org/wiki/Usuário:Hyperxzy).
