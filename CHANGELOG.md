# Histórico de versões

O número da versão fica em `eadtools.version` (em `src/EADtools-core.js`) e no `package.json`, e aparece nas preferências e no console.
Esquema: `0.MENOR.CORREÇÃO` até a versão 1.0, que será a primeira oferecida como gadget. Veja como subir a versão em [docs/desenvolvimento.md](docs/desenvolvimento.md#versões).

## 0.3.0 — 10/12/2026
Abertura de candidaturas à Escolha do artigo em destaque, inspirada no [AAC](https://pt.wikipedia.org/wiki/Usuário:Heylenny/AAC.js) de Heylenny (sem uso do código dele).
- **Candidatar…** no menu de ações de todo artigo (versão atual, leitura), para autorrevisores. Nos artigos, o carregador só baixa o necessário para a abertura, e só para quem é autorrevisor, eliminador, administrador ou burocrata (ou está no modo de simulação).
- **Verificações**: estatuto de autorrevisor; o artigo existe e não é redirecionamento nem desambiguação; sem `{{Candidato a destaque}}`/`{{Candidato a bom}}`; estatuto atual (um destacado não é candidatado; um bom só para destaque); sem candidatura aberta com o mesmo título; o artigo ainda não está na lista; e, nas recandidaturas, as candidaturas anteriores (`/1`, `/2`…) com o resultado e o fim, e o prazo de **um mês** desde o fim da última.
- **Campos**: indicação para destacado ou bom, tema (lido da própria lista de candidaturas), categoria adicional do modelo (`cultura popular`, `música`, `canções`, `álbuns`, `wikijogos`, lidas do modelo) e os motivos da candidatura. Quando a anterior foi reprovada, lembra que é preciso dizer como cada problema foi corrigido.
- **Etapas**, com prévia (diff) e registro: arquivar a candidatura anterior em `/N` (o primeiro número livre, com a discussão); criar a página a partir de [Predefinição:EAD/Nova votação](https://pt.wikipedia.org/wiki/Predefinição:EAD/Nova_votação), como o "Criar proposta" da lista (prazo de 40 dias e assinatura entram por substituição; o título vem do artigo, inclusive com "/"); incluir `{{#invoke:ECD|linha|Título}}` no fim da tabela do tema; pôr o aviso no topo do artigo; e apontar as ligações da discussão do artigo (como a `{{História do artigo}}`) para a candidatura arquivada. Fica como tarefa manual conferir as outras páginas que ligam ao título.
- A página da candidatura é vigiada; ela só é criada sobre um título livre, um redirecionamento ou a candidatura que a etapa anterior acabou de arquivar, e, se essa etapa falhar, nada mais é feito.
- O motor das etapas ganhou a etapa de mover página (`tipo: 'mover'`), usada pelo arquivamento, e a criação de páginas aceita a vigilância.

## 0.2.0 — 29/11/2026
Avaliação das candidaturas e checklist dos critérios.
- **Avaliar…** (na faixa da candidatura e no menu de ações), em toda candidatura aberta: **Apoiar para destaque** (só quando a indicação não é para bom), **Apoiar para bom** e **Não apoiar**; nas revalidações, **Manter**, **Mudar para bom** (só para destacados) e **Remover**; e **Só comentar**. Campo de comentário em wikitexto; a linha gravada é `{{Apoio}} comentário ~~~~` (ou `{{Apoio|Apoio para bom}}`, `{{Não apoio}}`, `{{Comentário}}`; nas listas, `{{Apoio|Apoio para boa}}`), no fim da seção de comentários, antes da conclusão do consenso. As predefinições ficam sem `subst:`, para o Módulo:ECD contar.
- **Quem avalia**: na EAD, confere o autoconfirmado estendido e estima a parcela do conteúdo do artigo acrescentada até um mês antes do início (acima de um terço, a avaliação não conta); na ELD, as edições e a idade da conta (aproximação). Quem não cumpre um requisito ainda pode comentar. Avisa quando quem avalia é o proponente.
- **Mudança de avaliação**: quem já avaliou vê a avaliação anterior e pode riscá-la como pedem as instruções (`{{subst:…}}` e `<s>…</s>`); de cada pessoa, conta a última.
- Prévia (diff) da avaliação antes de publicar, opção de vigiar a candidatura e modo de simulação.
- **Checklist…** (nas candidaturas de artigos): todos os itens de [WP:OQAD](https://pt.wikipedia.org/wiki/WP:OQAD) (critérios 1 a 8 e, nas recandidaturas, o 9), com "cumpre", "não cumpre" e, nos itens condicionais, "não se aplica"; recomendações à parte; uma observação por critério. Indícios automáticos tirados do artigo: tamanho do wikitexto (limite de 190 kB), imagens, infocaixa, seção de curiosidades, referências repetidas, mistura de Harvnb/Sfn e `<ref>`, ligações vermelhas na introdução e edições revertidas nos últimos 30 dias.
- **Resultado da checklist**: os itens que faltam responder, os não cumpridos (ou que todos foram cumpridos) e as recomendações não seguidas. Sem o destaque, a opção **Fazer a checklist de artigo bom**, que já vem com os itens de [WP:OQAB](https://pt.wikipedia.org/wiki/WP:OQAB) garantidos pelas respostas de OQAD (AD 1 → AB 1 e 4, AD 2 → AB 5, AD 3 → AB 7, AD 4 → AB 2 e 8, AD 5 e 8 → AB 6, AD 7 → AB 3) e mostra quais itens de OQAD não cumpridos pedem avaliar o de AB. Quando a indicação é para bom, a checklist abre direto em OQAB.
- **Usar na avaliação**: leva o resultado da checklist (itens não cumpridos e observações) para o comentário, com a avaliação sugerida já marcada.
- O progresso da checklist fica salvo no navegador por 30 dias, por candidatura.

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
