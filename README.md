# MotoRede — Rede Social de Motociclistas

Plataforma web completa para a comunidade de motociclistas brasileiros, com foco em eventos, bandas e comunidade.

---

## Stack

| Camada      | Tecnologia                          |
|-------------|-------------------------------------|
| Frontend    | React 18 + Vite + React Router      |
| Backend     | Node.js + Express                   |
| Banco       | PostgreSQL 16                       |
| Auth        | JWT + Google OAuth 2.0              |
| Deploy      | Docker Compose + Nginx              |
| Uploads     | Local (volume Docker)               |

---

## Estrutura de Pastas

```
/srv/redesocial_moto/          ← raiz do projeto na VPS
├── backend/
│   ├── src/
│   │   ├── config/            ← database.js, passport.js
│   │   ├── controllers/       ← auth, events, bands, favorites
│   │   ├── services/          ← lógica de negócio
│   │   ├── middlewares/       ← auth JWT, upload, erros
│   │   ├── routes/            ← rotas da API
│   │   ├── db/
│   │   │   └── migrations/    ← SQL inicial
│   │   └── utils/             ← jwt helpers
│   ├── uploads/               ← imagens enviadas (volume)
│   ├── server.js
│   ├── package.json
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── components/        ← Layout, Navbar, Footer, Cards
│   │   ├── contexts/          ← AuthContext
│   │   ├── pages/             ← todas as páginas
│   │   ├── services/          ← api.js (axios)
│   │   └── styles/            ← global.css
│   ├── nginx.conf             ← nginx interno do container
│   ├── vite.config.js
│   ├── package.json
│   └── Dockerfile
├── docs/
│   └── nginx-subdominio.conf  ← exemplo para Nginx externo da VPS
├── docker-compose.yml
├── .env.example
└── README.md
```

---

## Variáveis de Ambiente

Copie o arquivo de exemplo e preencha com seus valores reais:

```bash
cp .env.example .env
nano .env
```

| Variável              | Descrição                                          |
|-----------------------|----------------------------------------------------|
| `DB_PASSWORD`         | Senha do PostgreSQL (obrigatório alterar)          |
| `JWT_SECRET`          | Secret do JWT (use string longa e aleatória)       |
| `FRONTEND_URL`        | URL do frontend (para o backend redirecionar OAuth)|
| `GOOGLE_CLIENT_ID`    | Client ID do Google OAuth                          |
| `GOOGLE_CLIENT_SECRET`| Client Secret do Google OAuth                      |
| `GOOGLE_CALLBACK_URL` | URL de callback OAuth (ver seção abaixo)           |

---

## Portas Utilizadas

| Serviço    | Porta host | Porta interna | Observação                          |
|------------|-----------|---------------|--------------------------------------|
| Frontend   | **3107**  | 80            | Nginx servindo o build do React      |
| Backend    | **4107**  | 4107          | API Express                          |
| PostgreSQL | **5437**  | 5432          | Porta externa diferente do padrão    |

> Essas portas foram escolhidas para não conflitar com outros sistemas na VPS.
> Se houver conflito, altere as portas do host no `docker-compose.yml` e no `.env`.

---

## Como Rodar Localmente

```bash
# 1. Clone e entre na pasta
cd /srv/redesocial_moto

# 2. Copie e edite o .env
cp .env.example .env
# Preencha ao menos DB_PASSWORD e JWT_SECRET

# 3. Suba os containers
docker compose up -d --build

# 4. Aplique as migrations do banco
docker exec redesocial_moto_backend node src/db/migrate.js

# 5. Acesse no navegador
# Frontend: http://localhost:3107
# API:      http://localhost:4107/api/health
```

---

## Como Subir na VPS (sem afetar outros projetos)

Este projeto é **totalmente isolado**:
- Network Docker exclusiva: `redesocial_moto_net`
- Volumes exclusivos: `redesocial_moto_pg_data`, `redesocial_moto_uploads`
- Containers com nomes exclusivos: `redesocial_moto_db`, `redesocial_moto_backend`, `redesocial_moto_frontend`
- Portas próprias: 3107, 4107, 5437

```bash
# 1. Na VPS, crie a pasta
mkdir -p /srv/redesocial_moto

# 2. Envie os arquivos (via git clone ou rsync)
cd /srv/redesocial_moto

# 3. Configure o .env
cp .env.example .env
nano .env   # preencha senhas e secrets

# 4. Suba tudo
docker compose up -d --build

# 5. Aplique o banco
docker exec redesocial_moto_backend node src/db/migrate.js
```

---

## Criar o Primeiro Admin

Após o banco estar criado, promova um usuário existente:

```bash
docker exec -it redesocial_moto_db psql -U moto_user -d redesocial_moto
```

```sql
-- Substitua pelo e-mail do usuário desejado
UPDATE users SET role = 'admin' WHERE email = 'seu@email.com';
```

---

## Iniciar, Parar e Reiniciar apenas este projeto

```bash
# Iniciar
docker compose up -d

# Parar (sem remover dados)
docker compose stop

# Parar e remover containers (dados persistem nos volumes)
docker compose down

# Remover tudo incluindo volumes (CUIDADO: apaga o banco)
docker compose down -v

# Ver logs
docker compose logs -f

# Ver logs só do backend
docker logs -f redesocial_moto_backend
```

---

## Atualizar o Projeto

```bash
# 1. Faça pull das mudanças
git pull origin main

# 2. Rebuild e reinicie
docker compose up -d --build

# 3. Se houver nova migration, aplique:
docker exec redesocial_moto_backend node src/db/migrate.js
```

---

## Configurar Subdomínio via Nginx (VPS)

Copie o arquivo de exemplo:

```bash
sudo cp /srv/redesocial_moto/docs/nginx-subdominio.conf /etc/nginx/sites-available/motorede
sudo nano /etc/nginx/sites-available/motorede
# Edite o server_name para seu subdomínio real

sudo ln -s /etc/nginx/sites-available/motorede /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx
```

### SSL com Let's Encrypt

```bash
sudo certbot --nginx -d motonet.seudominio.com.br
```

---

## Configurar Login com Google OAuth 2.0

### 1. Criar o projeto no Google Cloud Console

1. Acesse: https://console.cloud.google.com/apis/credentials
2. Crie um novo projeto (ou selecione um existente)
3. Em **Credenciais**, clique em **Criar credenciais → OAuth 2.0 Client ID**
4. Tipo de aplicativo: **Web application**

### 2. URIs de redirecionamento autorizados

Adicione exatamente essas URLs (ajuste para seu domínio/IP):

**Desenvolvimento local:**
```
http://localhost:4107/api/auth/google/callback
```

**Produção (VPS com subdomínio):**
```
https://motonet.seudominio.com.br/api/auth/google/callback
```
ou se acessar diretamente pela porta:
```
http://IP_DA_VPS:4107/api/auth/google/callback
```

### 3. Configurar no .env

```env
GOOGLE_CLIENT_ID=123456789-abc.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=GOCSPX-seu_secret_aqui
GOOGLE_CALLBACK_URL=https://motonet.seudominio.com.br/api/auth/google/callback
FRONTEND_URL=https://motonet.seudominio.com.br
```

> **Importante:** O `GOOGLE_CALLBACK_URL` deve ser a URL do **backend** (porta 4107),
> não do frontend. O backend processa o callback e redireciona para o frontend.

---

## Comandos Docker Úteis

```bash
# Listar containers deste projeto
docker compose ps

# Acessar o banco de dados
docker exec -it redesocial_moto_db psql -U moto_user -d redesocial_moto

# Acessar o shell do backend
docker exec -it redesocial_moto_backend sh

# Ver uso de recursos
docker stats redesocial_moto_backend redesocial_moto_db

# Inspecionar a network isolada
docker network inspect redesocial_moto_net
```

---

## Rotas da API

### Auth
| Método | Rota                         | Acesso        |
|--------|------------------------------|---------------|
| POST   | `/api/auth/register`         | Público       |
| POST   | `/api/auth/login`            | Público       |
| GET    | `/api/auth/me`               | Autenticado   |
| PUT    | `/api/auth/profile`          | Autenticado   |
| GET    | `/api/auth/google`           | Público       |
| GET    | `/api/auth/google/callback`  | OAuth callback|

### Eventos
| Método | Rota                         | Acesso        |
|--------|------------------------------|---------------|
| GET    | `/api/events`                | Público       |
| GET    | `/api/events/my`             | Autenticado   |
| GET    | `/api/events/:id`            | Público       |
| POST   | `/api/events`                | Autenticado   |
| PUT    | `/api/events/:id`            | Autor/Admin   |
| PATCH  | `/api/events/:id/status`     | Admin         |
| POST   | `/api/events/:id/favorite`   | Autenticado   |
| DELETE | `/api/events/:id/favorite`   | Autenticado   |

### Bandas
| Método | Rota                         | Acesso        |
|--------|------------------------------|---------------|
| GET    | `/api/bands`                 | Público       |
| GET    | `/api/bands/:id`             | Público       |
| POST   | `/api/bands`                 | Autenticado   |
| PUT    | `/api/bands/:id`             | Dono/Admin    |
| PATCH  | `/api/bands/:id/status`      | Admin         |

---

## Cuidados para não Afetar Outros Sistemas

- **Nunca altere** o `docker-compose.yml` de outros projetos
- **Nunca use** `docker system prune` — pode remover containers de outros sistemas
- **Nunca rode** `docker stop $(docker ps -q)` — para todos os containers da VPS
- Para parar **apenas este projeto**: `docker compose stop` (dentro desta pasta)
- Os volumes têm nomes únicos com prefixo `redesocial_moto_` — não há risco de colisão
