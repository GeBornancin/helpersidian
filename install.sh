#!/bin/bash

echo "🧠 BrainVault - Setup Script"
echo "=============================="
echo ""

# Cores
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Verificar se está na pasta correta
if [ ! -f "docker-compose.yml" ]; then
    echo -e "${RED}❌ Erro: Execute este script na pasta raiz do projeto${NC}"
    exit 1
fi

echo -e "${YELLOW}📋 Passo 1: Configurando arquivo .env do backend...${NC}"
if [ ! -f "backend/.env" ]; then
    cp backend/.env.example backend/.env
    echo -e "${GREEN}✅ Arquivo .env criado${NC}"
else
    echo -e "${YELLOW}⚠️  Arquivo .env já existe${NC}"
fi

echo ""
echo -e "${YELLOW}🔑 IMPORTANTE: Configure sua chave OpenAI${NC}"
echo "Edite o arquivo: backend/.env"
echo "Adicione: OPENAI_API_KEY=sk-sua-chave-aqui"
echo ""
read -p "Pressione ENTER após configurar a chave OpenAI..."

echo ""
echo -e "${YELLOW}📦 Passo 2: Iniciando containers Docker...${NC}"
docker-compose up -d

echo ""
echo -e "${YELLOW}⏳ Aguardando backend inicializar (30 segundos)...${NC}"
sleep 30

echo ""
echo -e "${GREEN}✅ Backend iniciado!${NC}"
echo "API disponível em: http://localhost:3000"

echo ""
echo -e "${YELLOW}📱 Passo 3: Instalando dependências do frontend...${NC}"
cd frontend
npm install

echo ""
echo -e "${GREEN}✅ Setup concluído!${NC}"
echo ""
echo "Para iniciar o frontend, execute:"
echo "  cd frontend"
echo "  npm start"
echo ""
echo -e "${GREEN}🎉 BrainVault está pronto para uso!${NC}"
