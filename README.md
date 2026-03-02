# BrainVault

🧠 Sistema desktop multiusuário de notas com IA integrada, inspirado no Obsidian.

## 📋 Descrição

BrainVault é uma aplicação desktop cliente-servidor para gerenciar notas em Markdown, arquivos de imagem e diagramas .drawio, com capacidade de resumo automático usando IA (OpenAI).

## 🏗 Arquitetura

- **Backend**: NestJS + PostgreSQL + TypeORM + OpenAI
- **Frontend**: Electron + React + TypeScript
- **Banco de Dados**: PostgreSQL
- **Upload**: Multer (imagens e .drawio)
- **Autenticação**: JWT com bcrypt

## 🚀 Funcionalidades

- ✅ Cadastro e autenticação de usuários
- ✅ Criação de workspaces
- ✅ Criação e edição de notas em Markdown
- ✅ Upload de imagens e arquivos .drawio
- ✅ Extração de conteúdo de diagramas .drawio
- ✅ Geração automática de resumos com OpenAI
- ✅ Interface desktop moderna e minimalista
- ✅ Tema escuro
- ✅ Auto-save de notas

## 📦 Estrutura do Projeto

```
helpersidian/
├── backend/                 # API NestJS
│   ├── src/
│   │   ├── modules/
│   │   │   ├── auth/       # Autenticação JWT
│   │   │   ├── users/      # Gerenciamento de usuários
│   │   │   ├── workspace/  # Workspaces
│   │   │   ├── notes/      # Notas
│   │   │   ├── files/      # Upload de arquivos
│   │   │   └── ai/         # Integração OpenAI
│   │   ├── config/         # Configuração TypeORM
│   │   ├── migrations/     # Migrations do banco
│   │   ├── app.module.ts
│   │   └── main.ts
│   ├── uploads/            # Arquivos enviados
│   ├── package.json
│   └── Dockerfile
├── frontend/               # Aplicação Electron + React
│   ├── public/
│   ├── src/
│   │   ├── components/    # Componentes React
│   │   ├── pages/         # Páginas
│   │   ├── services/      # Serviços API
│   │   ├── App.tsx
│   │   └── index.tsx
│   ├── electron/
│   │   └── main.js        # Processo principal Electron
│   └── package.json
└── docker-compose.yml     # Orquestração Docker
```

## 🗄 Modelagem do Banco

### Tabelas:

1. **users** - Usuários do sistema
2. **workspaces** - Espaços de trabalho
3. **notes** - Notas em Markdown
4. **files** - Arquivos anexados
5. **ai_summaries** - Resumos gerados pela IA

## 🛠 Pré-requisitos

- Node.js 18+
- PostgreSQL 15+ (ou Docker)
- Conta OpenAI com API Key

## 📥 Instalação e Execução

### Opção 1: Com Docker (Recomendado)

1. **Clone o repositório**
```bash
cd "Área de Trabalho/helpersidian"
```

2. **Configure as variáveis de ambiente**
```bash
# Copiar arquivo de exemplo
cp backend/.env.example backend/.env

# Editar e adicionar sua chave OpenAI
nano backend/.env
# Adicione: OPENAI_API_KEY=sk-your-key-here
```

3. **Suba os containers**
```bash
export OPENAI_API_KEY=sk-your-key-here
docker-compose up -d
```

4. **Acesse o backend**
- API rodando em: http://localhost:3000

5. **Execute o frontend (em outro terminal)**
```bash
cd frontend
npm install
npm start
```

### Opção 2: Instalação Manual

#### Backend:

```bash
cd backend

# Instalar dependências
npm install

# Configurar .env
cp .env.example .env
# Edite o arquivo .env com suas credenciais

# Rodar PostgreSQL local ou via Docker
docker run --name brainvault-postgres -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=brainvault -p 5432:5432 -d postgres:15-alpine

# Executar migrations
npm run build
npm run migration:run

# Iniciar servidor
npm run start:dev
```

#### Frontend:

```bash
cd frontend

# Instalar dependências
npm install

# Iniciar aplicação Electron
npm start
```

## 🔐 Configuração da API OpenAI

1. Crie uma conta em: https://platform.openai.com
2. Gere uma API Key
3. Adicione no arquivo `backend/.env`:
```
OPENAI_API_KEY=sk-your-openai-api-key-here
```

## 📖 Como Usar

1. **Registrar**: Crie uma conta na tela de login
2. **Criar Workspace**: Clique em "+ Novo Workspace"
3. **Criar Nota**: Selecione um workspace e clique em "+ Nova Nota"
4. **Editar Nota**: Escreva em Markdown - salvamento automático
5. **Upload de Arquivos**: Use o painel direito para anexar imagens ou .drawio
6. **Gerar Resumo**: Clique em "Gerar Resumo com IA" para processar o conteúdo

## 🤖 Funcionalidade de IA

O serviço de IA:
- Lê o conteúdo da nota em Markdown
- Extrai texto de diagramas .drawio anexados
- Envia para OpenAI (modelo gpt-4o-mini)
- Retorna um resumo estruturado
- Armazena histórico de resumos

## 🔧 Scripts Disponíveis

### Backend:
```bash
npm run start:dev      # Desenvolvimento
npm run start:prod     # Produção
npm run build          # Build
npm run migration:run  # Executar migrations
```

### Frontend:
```bash
npm start              # Inicia React + Electron
npm run build          # Build do React
npm run dist           # Gera executável desktop
```

## 🌐 API Endpoints

### Autenticação:
- `POST /auth/register` - Cadastro
- `POST /auth/login` - Login

### Workspaces:
- `GET /workspaces` - Listar
- `POST /workspaces` - Criar
- `DELETE /workspaces/:id` - Deletar

### Notas:
- `GET /notes?workspace_id=:id` - Listar por workspace
- `GET /notes/:id` - Buscar uma
- `POST /notes` - Criar
- `PATCH /notes/:id` - Atualizar
- `DELETE /notes/:id` - Deletar

### Arquivos:
- `POST /files/upload?note_id=:id` - Upload
- `GET /files?note_id=:id` - Listar
- `GET /files/:id/download` - Download
- `DELETE /files/:id` - Deletar

### IA:
- `POST /ai/summarize/:noteId` - Gerar resumo
- `GET /ai/summaries?note_id=:id` - Listar resumos

## 🎨 Interface

- **Tema escuro** por padrão
- **Barra lateral esquerda**: Navegação de workspaces e notas
- **Área central**: Editor Markdown
- **Painel direito**: Arquivos anexados e resumos de IA

## 🔒 Segurança

- Senhas com hash bcrypt
- Autenticação JWT
- Validação de tipos de arquivo
- Limite de 10MB por arquivo
- Proteção de rotas no backend

## 📝 Observações

- O sistema NÃO é local-first - requer conexão com backend
- Todos os dados são salvos no PostgreSQL
- Arquivos são armazenados localmente em `backend/uploads/`
- O frontend Electron se comunica via REST API

## 🐛 Troubleshooting

**Backend não inicia:**
- Verifique se o PostgreSQL está rodando
- Confirme as credenciais no .env
- Execute as migrations: `npm run migration:run`

**Frontend não conecta:**
- Confirme que o backend está em http://localhost:3000
- Verifique CORS no backend
- Veja o console do navegador (DevTools)

**IA não funciona:**
- Confirme que `OPENAI_API_KEY` está configurada
- Verifique saldo da conta OpenAI
- Veja os logs do backend

## 📄 Licença

MIT

## 👨‍💻 Desenvolvedor

Sistema desenvolvido como MVP de aplicação SaaS desktop corporativa.

---

🚀 **BrainVault** - Seu segundo cérebro, potencializado por IA
