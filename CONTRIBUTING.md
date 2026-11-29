# Como contribuir

Obrigado pelo interesse no EADtools! Toda ajuda é bem-vinda: relatos de erro, sugestões, revisão de textos e código.

## Relatar um erro ou sugerir algo

- Pelo GitHub: abra uma *issue* descrevendo a candidatura em que aconteceu, o resultado escolhido, o que esperava e o que aconteceu. Se possível, inclua o que apareceu no console do navegador (F12) e o registro do diálogo.
- Pela wiki: deixe uma mensagem em [Usuário Discussão:Hyperxzy/EADtools](https://pt.wikipedia.org/wiki/Usuário_Discussão:Hyperxzy/EADtools) (o diálogo tem a ligação "relatar um problema").

Quando uma página da comunidade mudar de formato (uma lista, uma listagem, uma predefinição), diga qual e, se der, a edição que mudou: o EADtools segue os formatos atuais dessas páginas.

## Enviar alterações

1. Leia [docs/desenvolvimento.md](docs/desenvolvimento.md) e rode `npm install`.
2. Crie um branch a partir do `main`. Altere só `src/`, `ferramentas/`, `tests/` e `docs/`; `wiki/` e `dist/` são gerados.
3. Teste no console da wiki com o modo de simulação (`npm run console` e o pacote `dist/EADtools-console.js`).
4. Rode `npm run verificar` e `npm test` antes de abrir o pull request.
5. No pull request, descreva a mudança e como testou.

## Convenções

- **Interface:** só o jQuery UI 1.9.2 que vem com o MediaWiki (`dialog`, `button`, `progressbar`), controles nativos do HTML e classes nativas, como no Ronda. Nada de APIs do jQuery UI 1.10+.
- **Texto vindo da wiki é texto:** nomes de usuário, títulos, avisos e erros da API entram no diálogo por `.text()` ou `eadtools.ui.t()`, nunca como HTML.
- **Edição segura:** toda gravação passa por `eadtools.edit` (que usa `mw.Api#edit`, relê a versão atual e detecta conflitos) ou `eadtools.create` (`createonly`). Nada de sobrescrever uma página com um texto lido antes.
- **Funções puras:** o que muda o texto de uma página fica em `src/EADtools-analise.js` e em `aplicar` de cada etapa (`src/EADtools-passos.js`), sem acesso à API, para poder ser testado e mostrado na prévia.
- **Catálogo separado da lógica:** nomes de páginas, predefinições, formatos, emblemas e resumos ficam em `src/EADtools-processos.js`.
- **Textos:** todo texto da interface vai em `src/EADtools-mensagens.js` e é usado com `eadtools.msg( 'chave' )`. Conteúdo gravado na wiki (resumos, predefinições, comentário de conclusão sugerido) fica no catálogo.
- **Idioma:** português do Brasil, em textos, comentários e mensagens de commit; frases completas e sem jargão desnecessário.
- **Estilo:** tabulação para indentar e espaços dentro de parênteses e colchetes, como no código do MediaWiki.
- **Versão e histórico:** toda mudança visível ganha uma entrada no [CHANGELOG.md](CHANGELOG.md) (veja [Versões](docs/desenvolvimento.md#versões)).
- **Testes:** cada formato de página novo ou alterado ganha um teste com o texto real da página (em `tests/fixtures/` ou no próprio teste).

## Licença

Ao contribuir, você concorda em licenciar o código sob a [MIT](LICENSE) e os textos sob a CC BY-SA 4.0, como descrito em [CREDITOS.md](CREDITOS.md).
