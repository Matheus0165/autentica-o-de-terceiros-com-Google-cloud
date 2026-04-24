# OAuth Google Demo com persistência de usuário

# Aplicação web com Google OAuth compatível com Node 25

Este projeto implementa apenas o que foi pedido:

- Login com Google via OAuth 2.0
- Obtenção de dados básicos do usuário autenticado
- Área protegida com sessão

## Tecnologias

- Node.js
- Express
- Passport.js
- Google OAuth 2.0
- express-session
- EJS

## Como executar

### 1) Instale as dependências

```bash
npm install
```

### 2) Crie o arquivo `.env`

Crie manualmente um `.env` com este conteúdo:

```env
PORT=3000
SESSION_SECRET=troque-por-uma-chave-segura
GOOGLE_CLIENT_ID=seu_client_id_google
GOOGLE_CLIENT_SECRET=seu_client_secret_google
GOOGLE_CALLBACK_URL=http://localhost:3000/auth/google/callback
```

### 3) Configure o Google Cloud

Crie credenciais OAuth 2.0 e adicione a URL de redirecionamento:

```text
http://localhost:3000/auth/google/callback
```

### 4) Rode o projeto

```bash
npm run dev
```

ou

```bash
npm start
```

Acesse:

```text
http://localhost:3000
```

## Rotas principais

- `/` → página inicial
- `/auth/google` → inicia login com Google
- `/auth/google/callback` → retorno do Google
- `/dashboard` → área protegida
- `/usuarios` → lista usuários salvos após autenticação
- `/api/me` → dados básicos do usuário autenticado em JSON
- `/logout` → encerra sessão

## Fluxo implementado

1. Usuário clica em **Entrar com Google**
2. É redirecionado para autenticação do Google
3. Autoriza a aplicação
4. Volta para o sistema
5. O sistema cria a sessão
6. O usuário acessa a área protegida


## Extra implementado

- Salvar usuário no banco de dados local em arquivo JSON (`data/users.json`) após autenticação com Google.
- Atualizar nome, foto, email, último login e contador de acessos.
- Restaurar o usuário salvo na sessão usando o `googleId`.
# autentica-o-de-terceiros-com-Google-cloud
# autentica-o-de-terceiros-com-Google-cloud
