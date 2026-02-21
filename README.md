# Lazy eFatura

Extensao para Chrome que auxilia na categorizacao de faturas e associacao de receitas no portal [e-Fatura](https://faturas.portaldasfinancas.gov.pt/) das Financas portuguesas.

![Lazy eFatura](assets/promo-large-1400x560.jpg)

## O que faz?

Quando abres a pagina de **validacao de faturas** ou de **associacao de receitas** no e-Fatura, a extensao abre um painel lateral que:

1. Deteta automaticamente as faturas/receitas na tabela do portal
2. Aplica categorias previamente validadas (NIF -> categoria)
3. Permite categorizar NIFs desconhecidos atraves do painel lateral
4. Clica no botao de categoria correspondente -- o utilizador submete manualmente
5. Permite exportar e importar dados em formato JSON para backup ou migracao

## Instalar

### Chrome Web Store

_Em breve_

### Instalacao manual

**Pre-requisitos:** Node.js v22+, Yarn

```bash
yarn install
yarn build
```

1. Abre `chrome://extensions/`
2. Ativa o **Modo de programador** (toggle no canto superior direito)
3. Clica **Carregar sem compactacao**
4. Seleciona a pasta `build/`

### Utilizar

1. Abre o portal e-Fatura na pagina de [validacao de faturas](https://faturas.portaldasfinancas.gov.pt/resolverListaPendenciasAdquirenteForm.action) ou [associacao de receitas](https://faturas.portaldasfinancas.gov.pt/associarListaPossiveisReceitasForm.action)
2. Clica no icone da extensao para abrir o painel lateral
3. Os NIFs da pagina aparecem automaticamente no painel
4. Categoriza cada NIF clicando no icone de categoria
5. Clica **Submeter** quando estiveres satisfeito

## Desenvolvimento

```bash
yarn start        # Servidor de desenvolvimento
yarn build        # Build de producao
yarn build:chrome # Build + zip para Chrome Web Store
yarn test         # Correr testes
yarn lint         # Lint com OxLint
yarn format       # Formatar com Prettier
yarn icons        # Gerar PNGs a partir do icon.svg
```

### Stack

React 19, TypeScript (strict), Vite 7, Vitest 4, CSS Modules, OxLint, Prettier

## Licenca

[MIT](LICENSE)
