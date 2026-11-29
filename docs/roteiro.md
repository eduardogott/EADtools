# EADtools — roteiro e decisões

## Feito na 0.1

- [x] Encerramento de EAD (destacado, bom, reprovada, interrompida)
- [x] Encerramento de ELD (lista destacada, lista boa, reprovada, interrompida)
- [x] Encerramento de EPD (portal destacado, reprovada, interrompida)
- [x] Encerramento de ETD (tópico destacado e bom, com a página do tópico e as marcas dos membros)
- [x] Encerramento de revalidações (mantido, rebaixado a bom, removido, interrompida), inclusive de várias páginas
- [x] Situação da candidatura, critérios de quem encerra e de quem avaliou
- [x] Prévia do diff de cada página; modo de simulação
- [x] Repertório temático com seção, subtítulo e ordem alfabética
- [x] Listagens anuais com a página do ano nova; lista de espera com a próxima semana
- [x] Resumos de apresentação com a introdução resumida
- [x] Emblemas do Wikidata conferidos na lista oficial
- [x] Testes de regressão com encerramentos reais

## A fazer

- [ ] Testar numa conta com sessão iniciada, em simulação, nas candidaturas abertas de cada processo, antes da primeira gravação de verdade
- [ ] Painel nas listas de candidaturas com as que já passaram do prazo (a partir de `Categoria:!EADs a encerrar`)
- [ ] Pedido de ajuste do tempo na página principal já preenchido (hoje é tarefa manual)
- [ ] Reorganizar a lista de espera quando dois artigos seguidos têm o mesmo tema (hoje é tarefa manual)
- [ ] Acrescentar `TDnome`/`TBnome` às discussões das páginas de um tópico promovido (hoje é tarefa manual)
- [ ] Seções do repertório e da lista de ex-destacados por página nas revalidações de várias páginas
- [ ] Portal destacado aleatório na revalidação (retirar a entrada)
- [ ] "Desfazer" depois do encerramento (como no Ronda), a partir do registro de edições
- [ ] Usar o XTools para a parcela de autoria, quando a API estiver acessível pelo navegador
- [ ] Criar a etiqueta `eadtools` em Especial:Etiquetas e ligá-la (`config.tag`)

## Decisões

| Tema | Decisão |
|---|---|
| Relação com o AEC | Ferramenta nova, com código próprio (MIT); o AEC é referência de comportamento e está nos créditos |
| Processos | EAD, ELD, EPD, ETD e Revalidação desde a 0.1 |
| Interface | jQuery UI do MediaWiki, como o Ronda (sem migração para Codex ou OOUI sem decisão explícita) |
| Hospedagem | `Usuário:Hyperxzy/Scripts/` (código) e `Usuário:Hyperxzy/EADtools` (documentação) |
| Prazo | Antes do prazo mínimo, só a interrupção; os demais critérios são avisos, não bloqueios |
| Gravação | Uma página por vez, relendo a versão atual; a página da candidatura primeiro, e uma falha nela para tudo |
| Formato das linhas | O das entradas mais recentes feitas à mão em cada página |
| `{{Rand}}` | Segue a convenção da comunidade (igual ao maior número) |
| Versão 1.0 | Primeira oferecida como gadget, depois de encerramentos reais sem correções |
