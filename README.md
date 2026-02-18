# MeuRH Estágio

Aplicação de gestão de RH para estagiários, desenvolvida com **Ionic/Angular**, consumindo dados de um servidor JSON (json-server).

Este guia contém instruções para configurar o ambiente de desenvolvimento e executar o projeto.

## Pré-requisitos

- **Git** – [https://git-scm.com/](https://git-scm.com/)
- **Node.js e npm** – [https://nodejs.org/](https://nodejs.org/)
- **Ionic CLI** – instalação global: `npm install -g ionic`
- **json-server** – instalação global: `npm install -g json-server`
- **Visual Studio Code** (opcional) – [https://code.visualstudio.com/](https://code.visualstudio.com/)

### Extensões VSCode (opcional)

Para desenvolvimento com Angular: "Angular Essentials" e "Material Icon Theme".

## Configuração

### 1. Clonar o repositório

```bash
git clone URL_DO_REPO
cd meurh-estagiario
```

### 2. Instalar dependências

```bash
npm install
```

### 3. Configurar ambiente

Edite `src/environments/environment.ts` com as URLs do seu backend e SSO:

- `pathRequest.sso` – URL do serviço de autenticação (SSO)
- `pathRequest.apiUrlEstagiario` – URL da API de estagiários
- `pathRequest.frontendUrl` – URL do frontend

### 4. Logo e identidade visual

Para usar a logo da sua instituição, substitua os arquivos:

- `src/assets/logo.svg` – logo principal
- Ou utilize a pasta `src/assets/images/` e ajuste as referências nos templates (login, home, auth).

## Executar o projeto

### Subir o json-server (simulação de API)

Em um terminal:

```bash
json-server --no-cors --watch server/db.json
```

### Subir a aplicação

Em outro terminal:

```bash
npm start
```

Ou, com Ionic:

```bash
ionic serve
```

A aplicação estará disponível em `http://localhost:4200`.

## Scripts

| Comando       | Descrição                |
|---------------|--------------------------|
| `npm start`   | Sobe o servidor de desenvolvimento |
| `npm run build` | Gera o build de produção   |
| `npm test`    | Executa os testes         |
| `npm run lint`| Executa o linter          |

## Tecnologias

- Angular 16
- Ionic 7
- MSAL (autenticação)
- json-server (ambiente de desenvolvimento)

## Licença

Projeto de demonstração/portfólio. Ajuste a licença conforme o uso.
