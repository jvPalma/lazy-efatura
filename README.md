# Lazy efatura

Extensao para Chrome e Firefox que auxilia na categorizacao de faturas e associacao de receitas no portal [e-Fatura](https://faturas.portaldasfinancas.gov.pt/) das Financas portuguesas.

## O que faz?

Quando abres a pagina de **validacao de faturas** ou de **associacao de receitas** no e-Fatura, a extensao abre um painel lateral que:

1. Deteta automaticamente as faturas/receitas na tabela do portal
2. Aplica categorias previamente validadas (NIF -> categoria)
3. Permite categorizar NIFs desconhecidos atraves do painel lateral
4. Clica no botao de categoria correspondente -- o utilizador submete manualmente

### Faturas

Categoriza automaticamente NIFs ja conhecidos. NIFs desconhecidos ficam disponiveis para categorizacao manual. Deteta rejeicoes do portal e permite recategorizar.

| Descricao                                                                                                                                                          | UI                                                      |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------- |
| Categoriza automaticamente NIFs ja conhecidos. NIFs desconhecidos ficam disponiveis para categorizacao manual. Deteta rejeicoes do portal e permite recategorizar. | ![Painel lateral - tab Faturas](assets/faturas-tab.jpg) |
| Clicar no icone de categoria abre o seletor com todas as categorias do e-Fatura:                                                                                   | ![Seletor de categorias](assets/faturas-picker.jpg)     |

### Receitas

| Descricao                                                                                                                                        | UI                                                        |
| ------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------- |
| Permite associar receitas (Sim/Nao) e definir cobertura (Total/Metade/Personalizado). Aplica automaticamente configuracoes a NIFs ja conhecidos. | ![Painel lateral - tab Receitas](assets/receitas-tab.jpg) |

## Instalar

A extensao ainda nao esta publicada nas lojas. Para a utilizar, compila e carrega localmente.

### Pre-requisitos

- Node.js v22+
- Yarn

### Compilar

```bash
yarn install
yarn build
```

### Chrome

1. Abre `chrome://extensions/`
2. Ativa o **Modo de programador** (toggle no canto superior direito)
3. Clica **Carregar sem compactacao**
4. Seleciona a pasta `build/` gerada pelo comando acima

### Firefox

1. Abre `about:debugging#/runtime/this-firefox`
2. Clica **Carregar extensao temporaria**
3. Seleciona o ficheiro `build/manifest.json`

### Utilizar

1. Abre o portal e-Fatura na pagina de [validacao de faturas](https://faturas.portaldasfinancas.gov.pt/resolverListaPendenciasAdquirenteForm.action) ou [associacao de receitas](https://faturas.portaldasfinancas.gov.pt/associarListaPossiveisReceitasForm.action)
2. Clica no icone da extensao para abrir o painel lateral
3. Os NIFs da pagina aparecem automaticamente no painel
4. Categoriza cada NIF clicando no icone de categoria
5. Clica **Submeter** quando estiveres satisfeito

## Exportar / Importar dados

A extensao permite exportar e importar os dados de NIFs e receitas em formato JSON atraves dos botoes no painel lateral. Util para backup ou migracao entre browsers.

## Desenvolvimento

```bash
yarn start        # Servidor de desenvolvimento
yarn build        # Build de producao
yarn test         # Correr testes
yarn lint         # Lint com OxLint
yarn format       # Formatar com Prettier
```

### Stack

- React 19, TypeScript (strict), Vite 7, Vitest 4, CSS Modules, OxLint, Prettier

## Licenca

[MIT](LICENSE)
