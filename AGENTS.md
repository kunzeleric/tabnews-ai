# AGENTS.md

Este arquivo reúne diretrizes e informações duráveis do projeto para orientar agentes de IA e desenvolvedores em qualquer sessão de trabalho.

## Visão Geral e Stack

Aplicação web desenvolvida em **Next.js** (App Router) com **React**, **JavaScript** (sem TypeScript) e **CSS puro** (sem Tailwind ou CSS-in-JS), com conteúdo em português do Brasil (`pt-BR`) e deploy configurado para **Vercel** (`vercel.json`).

- **Código da aplicação:** diretório `app/` (`layout.js`, `page.js`, `globals.css`).
- **Infraestrutura:** `infra/database.js` concentra o acesso ao Postgres (driver `pg`); rotas consultam o banco por ele.
- **Configuração:** `package.json`, `next.config.mjs`, `vercel.json`, `eslint.config.mjs` (ESLint) e `.prettierrc` / `.prettierignore` (Prettier).

## Comandos Úteis

```bash
# Instalar dependências
npm install

# Rodar servidor de desenvolvimento (http://localhost:3000)
npm run dev

# Gerar build de produção
npm run build

# Iniciar servidor de produção após o build
npm start

# Rodar o ESLint (configuração em eslint.config.mjs)
npm run lint

# Formatar todos os arquivos com o Prettier
npm run format

# Verificar a formatação sem alterar arquivos
npm run format:check

# Subir o banco, gerar o build e rodar os testes (Vitest) contra o servidor de produção
npm test
```

## Banco de dados local

O `compose.yaml` sobe o **Postgres 19.0** no Docker, acessível só em `localhost:5432`. As credenciais ficam no `.env.development`, que é versionado: use-o só para valores de desenvolvimento local, nunca para segredos reais.

```bash
# Subir o banco e aguardar ficar pronto
npm run service:up

# Abrir o psql
docker compose exec database sh -c 'psql -U "$POSTGRES_USER" "$POSTGRES_DB"'

# Parar o banco, mantendo o container
npm run service:stop

# Parar e remover o container (os dados continuam no volume)
npm run service:down
```

O Postgres só lê usuário, senha e nome do banco na primeira inicialização. Mudar esses valores depois exige recriar o volume com `docker compose down -v`, o que **apaga os dados**.

## Testes

O `npm test` sobe o banco (`service:up`), gera o build e roda o **Vitest** sobre os arquivos `tests/**/*.test.js`. O `tests/global-setup.js` sobe o `next start` em uma porta livre antes dos testes, expõe o endereço via `inject("baseUrl")` e desliga o servidor ao final, mesmo se houver falha.

O `global-setup.js` também carrega o `.env.development`, para que o servidor e os testes acessem o banco local. O banco continua no ar depois dos testes; o Docker precisa estar aberto.

**Regra obrigatória:** toda rota precisa de um teste E2E, que faz requisições HTTP ao servidor de verdade e usa o banco de dados de verdade, sem mocks. Crie ou atualize o teste junto com a rota, em `tests/` com o mesmo caminho do endereço (ex.: `/api/v1/status` em `tests/api/v1/status.test.js`).

O ESLint aplica as regras recomendadas do `@vitest/eslint-plugin` aos arquivos `tests/**/*.test.js`.

## Hook de pre-commit

O **Husky** (`.husky/pre-commit`) roda o **lint-staged** a cada commit, só nos arquivos staged (configuração na chave `lint-staged` do `package.json`):

- `*.{js,jsx,mjs,cjs}`: `eslint --fix --max-warnings=0` e depois `prettier --write`.
- Demais arquivos: `prettier --write --ignore-unknown`.

Erros de lint que o `--fix` não corrige (ou avisos) e arquivos que o Prettier não consegue analisar bloqueiam o commit. O hook é instalado pelo script `prepare` ao rodar `npm install`.

## Convenções e Diretrizes

- **Idioma:** Todo o conteúdo visível ao usuário, metadados e textos interativos devem ser escritos em português (`pt-BR`).
- **Simplicidade e dependências:** Evite adicionar bibliotecas externas desnecessárias; dê preferência a recursos nativos da plataforma web (como Canvas e Web Audio API) salvo solicitação contrária.
- **Estilização:** Mantenha a estilização em CSS puro e utilize as variáveis CSS definidas em `:root` no arquivo `app/globals.css`.
- **Verificação:** Após alterações no código, execute `npm run format`, `npm run lint` e `npm run build` para garantir que os arquivos estão formatados, sem erros de lint e que o build do Next.js conclui sem erros.
