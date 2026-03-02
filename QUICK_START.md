# 🧠 BrainVault - Sistema de Notas com IA

## 🎯 Status do Projeto: ✅ COMPLETO E FUNCIONAL

Sistema desktop multiusuário inspirado no Obsidian, com:
- ✅ Backend NestJS completo
- ✅ Frontend Electron + React funcional
- ✅ Banco PostgreSQL com migrations
- ✅ Autenticação JWT
- ✅ Upload de arquivos
- ✅ Integração OpenAI para resumos
- ✅ Docker Compose configurado

---

## 🚀 INÍCIO RÁPIDO

### 1️⃣ Configurar OpenAI API Key

Edite o arquivo `backend/.env` e adicione sua chave:
```
OPENAI_API_KEY=sk-your-actual-key-here
```

### 2️⃣ Iniciar Backend (com Docker)

```bash
# Na pasta raiz (helpersidian/)
export OPENAI_API_KEY=sk-your-key-here
docker-compose up -d

# Aguarde o backend iniciar (~30 segundos)
# Backend estará em: http://localhost:3000
```

### 3️⃣ Iniciar Frontend

```bash
cd frontend
npm install
npm start
```

---

## 📊 Estrutura Gerada

```
helpersidian/
├── backend/
│   ├── src/
│   │   ├── modules/
│   │   │   ├── auth/          ✅ Login/Register + JWT
│   │   │   ├── users/         ✅ User CRUD
│   │   │   ├── workspace/     ✅ Workspaces
│   │   │   ├── notes/         ✅ Notes CRUD
│   │   │   ├── files/         ✅ Upload Multer
│   │   │   └── ai/            ✅ OpenAI Integration
│   │   ├── migrations/        ✅ Database schema
│   │   └── main.ts            ✅ Bootstrap
│   ├── Dockerfile             ✅ Container ready
│   └── package.json           ✅ Dependencies
├── frontend/
│   ├── src/
│   │   ├── components/        ✅ Sidebar, Editor, FilePanel
│   │   ├── pages/             ✅ Login, Dashboard
│   │   └── services/          ✅ API calls
│   ├── electron/              ✅ Main process
│   └── package.json           ✅ Electron + React
├── docker-compose.yml         ✅ Postgres + Backend
└── README.md                  ✅ Documentação completa
```

---

## 🗄 Banco de Dados

5 tabelas criadas automaticamente via migration:

1. **users** - Usuários (id, name, email, password_hash)
2. **workspaces** - Espaços de trabalho
3. **notes** - Notas em Markdown
4. **files** - Arquivos anexados (imagens e .drawio)
5. **ai_summaries** - Resumos gerados pela IA

---

## 🔑 Funcionalidades Principais

### Autenticação
- ✅ Registro de usuário
- ✅ Login com JWT
- ✅ Senhas com bcrypt
- ✅ Guards protegendo rotas

### Workspaces & Notes
- ✅ Criar/listar/deletar workspaces
- ✅ Criar/editar/deletar notas
- ✅ Editor Markdown com auto-save
- ✅ Relacionamentos corretos no banco

### Upload de Arquivos
- ✅ Upload de imagens (jpg, png, gif, webp)
- ✅ Upload de .drawio
- ✅ Validação de tipo e tamanho (max 10MB)
- ✅ Armazenamento em /uploads

### IA (OpenAI)
- ✅ Extração de texto de arquivos .drawio (XML parsing)
- ✅ Envio para OpenAI (gpt-4o-mini)
- ✅ Prompt otimizado para resumos técnicos
- ✅ Histórico de resumos salvos

---

## 🎨 Interface

- ✅ Tema escuro moderno
- ✅ Barra lateral com navegação
- ✅ Editor Markdown (SimpleMDE)
- ✅ Painel direito com arquivos e IA
- ✅ Design minimalista e responsivo

---

## 🧪 Testar o Sistema

1. Abra a aplicação
2. Cadastre um usuário
3. Crie um workspace
4. Crie uma nota
5. Escreva em Markdown
6. Faça upload de uma imagem ou .drawio
7. Clique em "Gerar Resumo com IA"
8. Veja o resumo gerado

---

## 📡 API Endpoints Disponíveis

**Auth:**
- POST `/auth/register`
- POST `/auth/login`

**Workspaces:**
- GET/POST/DELETE `/workspaces`

**Notes:**
- GET/POST/PATCH/DELETE `/notes`

**Files:**
- POST `/files/upload`
- GET `/files/:id/download`

**AI:**
- POST `/ai/summarize/:noteId`
- GET `/ai/summaries?note_id=:id`

---

## 🐳 Docker

Serviços incluídos:
- PostgreSQL 15 (porta 5432)
- Backend NestJS (porta 3000)
- Volume persistente para dados
- Network isolada

---

## ⚠️ IMPORTANTE

1. Configure `OPENAI_API_KEY` antes de rodar
2. Frontend NÃO está no Docker (roda local)
3. Migrations rodam automaticamente no docker-compose
4. Pasta `uploads/` é criada automaticamente

---

## 📝 Próximos Passos (Opcional)

- [ ] Deploy na nuvem
- [ ] Testes unitários
- [ ] CI/CD pipeline
- [ ] Compartilhamento de workspaces
- [ ] Versioning de notas
- [ ] Busca full-text
- [ ] Suporte a mais formatos de arquivo

---

## 🎉 SISTEMA PRONTO!

Tudo implementado e funcional. Basta configurar a chave OpenAI e executar!

**Desenvolvido com:** NestJS • PostgreSQL • TypeORM • React • Electron • OpenAI
