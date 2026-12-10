# EADtools — desenvolvimento

Como o repositório está organizado e como gerar, testar e publicar o EADtools. Para a API interna e as etapas, veja [referencia.md](referencia.md); para o que cada encerramento faz, [processos.md](processos.md).

## Estrutura

| Pasta ou arquivo | Conteúdo |
|---|---|
| `src/EADtools-loader.js` | Carregador para uso como script de usuário (não faz parte do gadget). Só age nas páginas dos processos |
| `src/EADtools-mensagens.js` | Mensagens de interface: todos os textos que a interface mostra, por chave. Roda antes do núcleo |
| `src/EADtools-core.js` | Versão, configuração, preferências, API (leitura em lote, edição com detecção de conflito, criação), modo de simulação, componentes de interface e inicialização |
| `src/EADtools-processos.js` | Catálogo: processos, estatutos, páginas, predefinições, formatos das listas, emblemas do Wikidata, resumos de edição e comentários de conclusão sugeridos |
| `src/EADtools-analise.js` | Funções puras: datas, predefinições e parâmetros, leitura da candidatura (prazo, votos, participantes) e todas as transformações de wikitexto |
| `src/EADtools-passos.js` | As etapas de cada encerramento (`eadtools.passos.planejar`), sem acesso à API |
| `src/EADtools-encerrar.js` | Detecção da candidatura, faixa, diálogo, verificações, prévia, execução e preferências |
| `src/EADtools-criterios.js` | Critérios de WP:OQAD e WP:OQAB, conversão entre eles e a lógica pura da checklist (resultado, comentário, indícios) |
| `src/EADtools-avaliar.js` | Diálogo de avaliação (apoio, apoio para bom, não apoio, comentário) e diálogo da checklist |
| `src/EADtools-abrir.js` | Abertura de candidaturas: "Candidatar…" no artigo, verificações, etapas (arquivar, criar, lista, aviso, discussão) e diálogo |
| `src/EADtools.css` | Faixa, layout dos diálogos e modo escuro |
| `ferramentas/` | Scripts em Node: verificar, gerar os arquivos da wiki, gerar o pacote de console, publicar na wiki, carregar no console a partir de um servidor local e gerar a lista de proponentes |
| `dados/renomeacoes.json` | Renomeações de usuários (antigo → atual) mantidas à mão, aplicadas pelo gerador de proponentes além dos registros da pt.wiki e do Meta |
| `dados/proponentes.json` | Lista de proponentes de candidaturas aprovadas, gerada por `npm run proponentes` e publicada como `Usuário:Hyperxzy/Scripts/EADtools-proponentes.json` (veja [Lista de proponentes](#lista-de-proponentes)) |
| `tests/` | Testes em jsdom com API simulada; `tests/fixtures/` tem páginas reais (antes e depois de encerramentos de novembro de 2026) |
| `wiki/` | **Gerado.** Conteúdo exato de cada página em `Usuário:Hyperxzy/Scripts/` (sem comentários, com o cabeçalho) e das páginas de documentação |
| `dist/EADtools-console.js` | **Gerado.** Pacote único para colar no console |
| `docs/` | Referência técnica, processos, roteiro e as apresentações em wikitexto (`documentacao.wiki`, `etapas.wiki`, `apresentacao.wiki`) |

Edite só `src/`, `ferramentas/`, `tests/` e `docs/`. As pastas `wiki/` e `dist/` são geradas e o GitHub Actions as atualiza sozinho no `main`.

## Preparar

Precisa do [Node.js](https://nodejs.org/) 18 ou mais novo.

```sh
npm install
```

## Comandos

| Comando | O que faz |
|---|---|
| `npm test` | Roda os testes de `tests/` (nada sai para a rede) |
| `npm run verificar` | Confere a sintaxe de todos os arquivos, se a versão do `package.json` é a mesma de `eadtools.version` e a primeira do `CHANGELOG.md`, se toda chave de mensagem usada existe em `src/EADtools-mensagens.js` e se todo resumo usado nas etapas existe no catálogo |
| `npm run wiki` | Gera `wiki/` |
| `npm run console` | Gera `dist/EADtools-console.js` |
| `npm run construir` | Verifica, testa e gera (`verificar`, `test`, `wiki` e `console`, nessa ordem) |
| `npm run publicar` | Publica na wiki as páginas de `wiki/` que mudaram (veja [Publicar](#publicar-na-wiki)) |
| `npm run proponentes` | Lê na wiki as candidaturas aprovadas e grava `dados/proponentes.json` (veja [Lista de proponentes](#lista-de-proponentes)) |

O gerador da wiki tira os comentários com um analisador de JavaScript (não toca em strings nem em expressões regulares), acrescenta o cabeçalho (`@target` para o carregador, descrição, ligação para a documentação e o código-fonte, ligações para todos os arquivos, `<nowiki>`; no CSS, as mesmas linhas como comentários de CSS) e confere se o resultado continua válido. Para outro prefixo de páginas, use a variável `EADTOOLS_BASE`; para outra página de documentação, `EADTOOLS_DOC_PAGE`.

## Testes

| Arquivo | O que cobre |
|---|---|
| `tests/regressao.test.js` | Três encerramentos reais (artigo destacado, artigo bom e reprovada): cada etapa, aplicada ao texto de antes, tem de dar exatamente o texto de depois de cada página |
| `tests/analise.test.js` | Datas, predefinições, leitura da candidatura (votos riscados, apoio para bom, voto substituído, o último de cada pessoa), encerramento da página, discussão, listas de candidaturas, repertórios, registros de reprovadas e interrompidas de cada processo, arquivo da revalidação, listagens, aleatórios e NovoCD, com páginas reais |
| `tests/fluxo.test.js` | Preparar → planejar → gravar em cada processo (EAD, ELD, EPD, ETD, revalidação), simulação, falha da etapa essencial, Wikidata sem sessão, o diálogo inteiro e a faixa |
| `tests/abertura.test.js` | Abertura de candidaturas com o modelo e a lista reais: temas, linha na tabela, página da candidatura, aviso, candidatura anterior e prazo, ligações da discussão, candidatura nova e recandidatura de ponta a ponta, verificações, etapa essencial, simulação e o diálogo |
| `tests/seguranca.test.js` | Conteúdo da wiki não vira HTML no diálogo; títulos com caracteres de expressão regular; assinatura repetida; candidatura já encerrada |

As bases de `tests/fixtures/` são recortadas nos trechos iguais entre antes e depois (com um comentário `<!-- [recortado: N linhas] -->` no lugar), mantendo títulos de seção e de tabela.

## Testar antes de publicar

Não é preciso criar nenhuma página na wiki. Nas duas formas abaixo, a faixa aparece com a marca **Simulação**: as leituras vão para a API normalmente, mas nenhuma escrita é enviada. Cada edição aparece no console com todos os parâmetros, e a lista fica em `eadtools.simulated`.

**A. Pacote único.** Gere `npm run console`, abra uma candidatura aberta (por exemplo, uma da [lista do EAD](https://pt.wikipedia.org/wiki/Wikipédia:Escolha_do_artigo_em_destaque/Lista)), abra o console (F12), cole o conteúdo inteiro de `dist/EADtools-console.js` e pressione Enter.

**B. Arquivos do seu computador.** Na pasta `src/`, rode `python3 -m http.server 8000` (ou `npx http-server -p 8000`) e cole `ferramentas/carregar-no-console.js` no console. Os arquivos são baixados sem cache; a cada alteração, basta colar o trecho de novo.

Dicas:
- Sem sessão iniciada, o diálogo abre e a simulação funciona, mas as verificações de quem encerra ficam como "sem sessão".
- O botão **Revisar alterações** mostra o diff de cada página: é a forma mais rápida de conferir uma mudança.
- Para gravar de verdade, troque `dryRun: true` por `dryRun: false` no início do pacote, só numa candidatura que você vai mesmo encerrar.

## Lista de proponentes

Ao encerrar, o EADtools confere se quem encerra "candidatou ao menos um verbete aprovado". A busca da wiki (`insource:` nas categorias de aprovadas) falha com frequência e não acha candidaturas antigas, por isso o EADtools lê antes uma lista pronta, `Usuário:Hyperxzy/Scripts/EADtools-proponentes.json`; se a pessoa não estiver nela, usa a busca. A mensagem do diálogo diz a data da lista.

**Renomeações:** as candidaturas antigas trazem a assinatura com o nome da época. O gerador junta cada proponente ao nome atual seguindo, em cadeia, as renomeações de `dados/renomeacoes.json` (mantido à mão, vale por cima dos registros; já traz Eduardo Gottert → Hyperxzy e Bernardo Botto → Bottoo), do registro de renomeações da pt.wiki (`renameuser`) e, para os nomes que não existem mais como conta, do registro de renomeações globais do Meta (`gblrename`). O arquivo gerado mostra as trocas feitas em `renomeacoes` e, em `semConta`, os nomes sem conta e sem renomeação encontrada (bons candidatos a entrar em `dados/renomeacoes.json`).

**Automático:** o workflow [Proponentes](../.github/workflows/proponentes.yml) roda todo dia 1.º de cada mês (e pelo "Run workflow" na aba Actions, com a opção de só simular). Ele gera a lista, grava `dados/proponentes.json` no `main` se ela mudou e publica só a página da lista na wiki, com a mesma senha de robô e o mesmo ambiente `wiki` da publicação (se o ambiente exigir aprovação, a publicação espera por ela). A senha de robô precisa da permissão "Editar o seu CSS/JSON/JavaScript de usuário". `npm run publicar` aceita `PUBLICAR_SOMENTE=EADtools-proponentes.json` para publicar só esse arquivo.

**À mão**, quando for preciso:

1. `npm run proponentes`: lê os membros de `eadtools.paginas.categoriasAprovadas` e o proponente de cada candidatura (com `eadtools.candidatura.ler`), com pausa entre os lotes e nova tentativa quando a wiki pede para esperar. Leva alguns minutos.
2. Confira o diff de `dados/proponentes.json`. As candidaturas sem proponente identificado ficam em `semProponente`; quem faltar pode ser acrescentado à mão em `manuais` (`{ "Usuário": [ "página" ] }`), que o gerador mantém.
3. Faça o commit no `main` (por pull request); para acrescentar alguém em `manuais`, é este o caminho. O Actions copia o arquivo para `wiki/EADtools-proponentes.json`, e a publicação o grava na wiki como as demais páginas. Por ser uma subpágina `.json` de usuário, só o dono da conta (e administradores de interface) pode editá-la.

## Versões

1. Suba o número em **dois** lugares: `version` em `src/EADtools-core.js` e em `package.json` (o `npm run verificar` acusa se ficarem diferentes).
2. Atualize `eadtools.news` em `src/EADtools-core.js` (até três frases curtas com as novidades). Acrescente a entrada no **topo** do [CHANGELOG.md](../CHANGELOG.md) (o verificador confere) e atualize a versão no topo do [README](../README.md). A versão da infobox da documentação é preenchida na geração, ligada ao histórico (`[[/Changelog#0.1.0|0.1.0]]`).
3. Para marcar uma versão fechada: `git tag v1.0.0 && git push --tags`. O Actions anexa `EADtools-wiki.zip` e `EADtools-console.js` à versão no GitHub.

Esquema: `0.MENOR.CORREÇÃO` até a 1.0, que será a primeira oferecida como gadget. MENOR sobe com funcionalidade nova ou mudança de comportamento; CORREÇÃO, com correções e ajustes de formato.

## Integração contínua

O workflow [`.github/workflows/construir.yml`](../.github/workflows/construir.yml) roda `npm run construir`:

| Quando | O que faz |
|---|---|
| Pull request | Verifica, testa e gera; os arquivos ficam para download na aba *Actions* |
| Push no `main` que mexa em `src/`, `ferramentas/`, `package*.json`, `CHANGELOG.md` ou `docs/*.wiki` | Verifica, testa, gera e grava `wiki/` e `dist/` num único commit do robô (se mudaram). Publica na wiki só se a variável do repositório `PUBLICAR_NA_WIKI` valer `sim` |
| *Run workflow* | O mesmo, sob demanda; com **Publicar na wiki** marcado, publica; com **Só simular**, mostra o que mudaria na wiki, sem editar |
| Tag `v*` | Anexa os arquivos gerados à versão |

Como o robô grava no `main` depois de cada push, rode `git pull --rebase` antes do próximo `git push`.

## Publicar na wiki

**A publicação é opcional.** Por padrão, nada vai para a wiki: o push no `main` só verifica e gera. Para publicar a cada push, crie em *Settings › Secrets and variables › Actions › Variables* a variável `PUBLICAR_NA_WIKI` com o valor `sim`; para publicar uma vez, use *Run workflow* com **Publicar na wiki** marcado.

**Aprovação manual (recomendado):** em *Settings › Environments*, crie o ambiente `wiki` e marque **Required reviewers** com a sua conta. Assim, cada publicação espera um clique de aprovação na aba *Actions*.

| Origem | Página |
|---|---|
| `wiki/EADtools-*.js`, `wiki/EADtools.css` | `Usuário:Hyperxzy/Scripts/<arquivo>` (o carregador por último) |
| [CHANGELOG.md](../CHANGELOG.md) | `Usuário:Hyperxzy/EADtools/Changelog` (convertido em wikitexto; cada versão com âncora; seções que não são versões ficam de fora) |
| [docs/etapas.wiki](etapas.wiki) | `Usuário:Hyperxzy/EADtools/Etapas` |
| [docs/apresentacao.wiki](apresentacao.wiki) | `Usuário:Hyperxzy/EADtools/Apresentação` |
| [docs/documentacao.wiki](documentacao.wiki) | `Usuário:Hyperxzy/EADtools` (com a versão da infobox atualizada) |

**Edições feitas na wiki:** as páginas de documentação só são substituídas se a última edição foi da própria publicação (resumo "Atualização do EADtools…"). Se alguém editou na wiki, a página é pulada com um aviso no Actions: leve a mudança para o arquivo do repositório e rode o workflow com **Substituir a documentação mesmo se editada na wiki**.

1. Em [Especial:BotPasswords](https://pt.wikipedia.org/wiki/Especial:BotPasswords), crie uma senha de robô (ex.: `EADtools`) com as permissões **Editar páginas existentes**, **Criar, editar e mover páginas** e **Editar o seu CSS/JSON/JavaScript de usuário**.
2. No repositório, em *Settings › Secrets and variables › Actions*, crie os segredos `WIKI_BOT_USER` (ex.: `Hyperxzy@EADtools`) e `WIKI_BOT_PASSWORD`. Sem eles, a publicação é pulada.

No computador: `WIKI_BOT_USER=… WIKI_BOT_PASSWORD=… npm run publicar` (com `DRY_RUN=true` para simular).

## Instalação

### Como script de usuário

Acrescente ao `common.js` (ou ao `global.js` no Meta para valer em todos os temas):

```js
importScript( 'Usuário:Hyperxzy/Scripts/EADtools-loader.js' );
```

O carregador só age nas páginas do domínio Wikipédia que começam por `Escolha do artigo/da lista/do portal/do tópico em destaque/` ou `Revalidação/`. Lá, pede todos os arquivos ao mesmo tempo e os executa na ordem; um arquivo com erro não derruba os demais.

### Como gadget

1. Crie as páginas `MediaWiki:Gadget-<arquivo>` com o conteúdo de cada arquivo de `wiki/` (exceto o carregador).
2. Acrescente a definição em `MediaWiki:Gadgets-definition`, **nesta ordem**:

   ```
   * EADtools[ResourceLoader|dependencies=jquery.ui,mediawiki.api,mediawiki.ForeignApi,mediawiki.util,mediawiki.user,mediawiki.storage,mediawiki.notification|namespaces=4]|EADtools-mensagens.js|EADtools-core.js|EADtools-processos.js|EADtools-analise.js|EADtools-passos.js|EADtools-encerrar.js|EADtools-criterios.js|EADtools-avaliar.js|EADtools-abrir.js|EADtools.css
   ```

   Para o "Candidatar…" nos artigos, o gadget também precisa do domínio principal (`namespaces=0,4`).

3. Crie `MediaWiki:Gadget-EADtools` com a descrição exibida nas preferências.
