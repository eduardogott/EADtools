# Histórico de versões

O número da versão fica em `eadtools.version` (em `src/EADtools-core.js`) e no `package.json`, e aparece nas preferências e no console.
Esquema: `0.MENOR.CORREÇÃO` até a versão 1.0, que será a primeira oferecida como gadget. Veja como subir a versão em [docs/desenvolvimento.md](docs/desenvolvimento.md#versões).

## 0.1.0 — 28/11/2026
Primeira versão.
- **Encerramento assistido** das candidaturas da **Escolha do artigo em destaque** (artigo destacado, artigo bom, reprovada e interrompida), da **Escolha da lista em destaque** (lista destacada, lista boa), da **Escolha do portal em destaque**, da **Escolha do tópico em destaque** (tópico destacado e bom) e das **Revalidações** (mantido, rebaixado a bom, removido), inclusive as revalidações de várias páginas de uma vez.
- **Faixa no topo** de cada candidatura aberta: prazo mínimo, último comentário e contagem das avaliações, com o botão **Encerrar…** (também no menu de ações).
- **Situação da candidatura**: indicação, proponente, prazo, dias sem comentários (para o encerramento inconclusivo), avaliações válidas (sem as riscadas, uma por pessoa), participação mínima e, nas revalidações, o quórum.
- **Quem encerra**: confere o estatuto de autorrevisor, se a pessoa é a proponente ou participou da avaliação, se já candidatou algum verbete aprovado e quanto contribuiu para a página.
- **Avaliadores**: para cada participante, a avaliação, o grupo de autoconfirmado estendido e uma estimativa do conteúdo acrescentado até um mês antes do início.
- **Etapas** de cada resultado, todas com caixa de seleção, seguindo as instruções de cada processo: página da candidatura, página avaliada, discussão ({{Destacado}}, {{Bom}} ou {{História do artigo}}), lista de candidaturas, repertório temático (com a seção e o subtítulo escolhidos e em ordem alfabética), predefinições de aleatórios (com o {{Rand}} conferido), NovoCD, listagens anuais (com a página do ano nova quando falta), lista de espera da página principal e Em destaque/listagem, resumos de apresentação (com a introdução já resumida), listas de reprovadas e interrompidas, arquivo da revalidação e emblema no Wikidata.
- **Revisar alterações**: o diff de cada página antes de gravar.
- **Gravação segura**: cada edição relê a versão atual e detecta conflitos; uma falha na página da candidatura interrompe as demais etapas; no fim, o registro com o diff de cada edição e as **tarefas manuais** que sobram (por exemplo, o tempo de permanência na página principal).
- **Modo de simulação** (preferências ou `window.eadtoolsConfig = { dryRun: true }`): nada é gravado; cada escrita aparece no console.
- Leituras gentis com a API: nova tentativa depois de 5 segundos quando a wiki recusa por excesso de pedidos (HTTP 429), com mensagem clara se a recusa continuar.
- Emblemas do Wikidata conferidos na lista oficial (`wbavailablebadges`): lista boa é Q51759403 e portal destacado é Q17580674. Os demais emblemas do sitelink ficam como estão.

## Repositório — 28/11/2026
- Estrutura, versionamento, verificação, testes (jsdom com API simulada e páginas reais como base), geração das páginas da wiki, pacote de console e publicação pelo GitHub Actions, no mesmo padrão do Ronda.
