# 🛠️ BrainVault - Comandos Úteis

## 🚀 Início Rápido

### Primeira execução:
```bash
# 1. Configurar variáveis de ambiente
cd backend
cp .env.example .env
nano .env  # Adicionar OPENAI_API_KEY

# 2. Subir backend com Docker
cd ..
docker-compose up -d

# 3. Instalar e iniciar frontend
cd frontend
npm install
npm start
```

---

## 🐳 Docker

### Gerenciar containers:
```bash
# Iniciar serviços
docker-compose up -d

# Ver logs
docker-compose logs -f backend
docker-compose logs -f postgres

# Parar serviços
docker-compose down

# Parar e remover volumes (limpar banco)
docker-compose down -v

# Restart apenas backend
docker-compose restart backend

# Ver status
docker-compose ps
```

### Acessar container:
```bash
# Backend
docker-compose exec backend sh

# PostgreSQL
docker-compose exec postgres psql -U postgres -d brainvault
```

---

## 🗄️ Banco de Dados

### Migrations:
```bash
cd backend

# Executar migrations
npm run migration:run

# Gerar nova migration
npm run migration:generate src/migrations/NomeDaMigration

# Reverter última migration
npm run migration:revert
```

### Queries diretas no PostgreSQL:
```bash
docker-compose exec postgres psql -U postgres -d brainvault

# Dentro do psql:
\dt                          # Listar tabelas
\d users                     # Descrever tabela users
SELECT * FROM users;         # Ver todos os usuários
```

---

## 🔧 Backend

### Desenvolvimento:
```bash
cd backend

# Instalar dependências
npm install

# Desenvolvimento (hot-reload)
npm run start:dev

# Build
npm run build

# Produção
npm run start:prod

# Linter
npm run lint
```

### Testar endpoints:
```bash
# Registrar usuário
curl -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Test User","email":"test@test.com","password":"123456"}'

# Login
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@test.com","password":"123456"}'

# Listar workspaces (precisa do token)
curl http://localhost:3000/workspaces \
  -H "Authorization: Bearer SEU_TOKEN_AQUI"
```

---

## 💻 Frontend

### Desenvolvimento:
```bash
cd frontend

# Instalar dependências
npm install

# Desenvolver (Electron + React)
npm start

# Apenas React (browser)
npm run start:react

# Build
npm run build

# Gerar executável desktop
npm run dist
```

### Limpar cache:
```bash
cd frontend
rm -rf node_modules package-lock.json
npm install
```

---

## 📊 Monitoramento

### Ver logs em tempo real:
```bash
# Backend
docker-compose logs -f backend

# PostgreSQL
docker-compose logs -f postgres

# Ambos
docker-compose logs -f
```

### Verificar espaço usado:
```bash
docker system df
docker volume ls
```

---

## 🐛 Troubleshooting

### Backend não sobe:
```bash
# Ver logs
docker-compose logs backend

# Rebuild sem cache
docker-compose build --no-cache backend
docker-compose up -d

# Verificar se o PostgreSQL está pronto
docker-compose exec postgres pg_isready -U postgres
```

### Frontend não conecta:
```bash
# Verificar se o backend está rodando
curl http://localhost:3000

# Ver console do navegador
# Abrir DevTools no Electron: Ctrl+Shift+I
```

### Resetar banco de dados:
```bash
# ATENÇÃO: Remove todos os dados!
docker-compose down -v
docker-compose up -d
```

### Erro de permissão em uploads:
```bash
cd backend
mkdir -p uploads
chmod 755 uploads
```

---

## 🧪 Testes

### Testar fluxo completo:

1. **Registrar usuário**
```bash
curl -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"João Silva","email":"joao@example.com","password":"senha123"}'
```

2. **Fazer login** (salvar o token retornado)
```bash
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"joao@example.com","password":"senha123"}'
```

3. **Criar workspace** (usar o token)
```bash
TOKEN="seu_token_aqui"
curl -X POST http://localhost:3000/workspaces \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"name":"Meu Workspace"}'
```

4. **Criar nota**
```bash
WORKSPACE_ID="id_do_workspace"
curl -X POST http://localhost:3000/notes \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d "{\"title\":\"Minha Nota\",\"content\":\"# Teste\",\"workspace_id\":\"$WORKSPACE_ID\"}"
```

---

## 📦 Deploy

### Build para produção:
```bash
# Backend
cd backend
npm run build

# Frontend (executável)
cd ../frontend
npm run dist
```

### Variáveis de ambiente para produção:
```env
DATABASE_HOST=seu-db-host
DATABASE_PORT=5432
DATABASE_USER=seu-usuario
DATABASE_PASSWORD=senha-segura
DATABASE_NAME=brainvault
JWT_SECRET=chave-super-secreta-aleatoria-123
OPENAI_API_KEY=sk-sua-chave-real
PORT=3000
```

---

## 🔍 Úteis

### Ver estrutura do projeto:
```bash
tree -L 3 -I 'node_modules|dist|build'
```

### Contar linhas de código:
```bash
find . -name "*.ts" -o -name "*.tsx" | xargs wc -l
```

### Buscar em arquivos:
```bash
grep -r "palavra-chave" backend/src/
```

### Verificar portas em uso:
```bash
lsof -i :3000  # Backend
lsof -i :3001  # Frontend
lsof -i :5432  # PostgreSQL
```

---

## 🎓 Referências

- **NestJS**: https://docs.nestjs.com
- **TypeORM**: https://typeorm.io
- **React**: https://react.dev
- **Electron**: https://www.electronjs.org
- **OpenAI API**: https://platform.openai.com/docs
