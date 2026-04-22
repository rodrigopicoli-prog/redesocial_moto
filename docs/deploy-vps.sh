#!/bin/bash
# ============================================================
# MotoRede — Script de deploy na VPS
# Execute como root dentro da VPS
# ============================================================
set -e

echo "=== [1/6] Verificando dependências ==="
if ! command -v docker &>/dev/null; then
  echo "Instalando Docker..."
  curl -fsSL https://get.docker.com | sh
fi
if ! command -v git &>/dev/null; then
  apt-get install -y git
fi

echo "=== [2/6] Criando pasta do projeto ==="
mkdir -p /srv/redesocial_moto
cd /srv/redesocial_moto

echo "=== [3/6] Clonando repositório ==="
if [ -d ".git" ]; then
  git pull origin claude/motorcycle-social-network-GYhVI
else
  git clone -b claude/motorcycle-social-network-GYhVI \
    https://github.com/rodrigopicoli-prog/redesocial_moto.git .
fi

echo "=== [4/6] Criando .env ==="
if [ ! -f ".env" ]; then
  cp .env.example .env
  # Gera um JWT_SECRET aleatório
  JWT_SECRET=$(tr -dc 'A-Za-z0-9!@#%^&*' </dev/urandom | head -c 48)
  sed -i "s|TROQUE_ESTE_SECRET_LONGO_E_ALEATORIO|${JWT_SECRET}|g" .env
  sed -i "s|TROQUE_ESTA_SENHA_SEGURA|MotoRede@2025!|g" .env
  sed -i "s|http://SEU_DOMINIO_OU_IP:3107|http://187.77.254.122:3107|g" .env
  sed -i "s|http://SEU_DOMINIO_OU_IP:4107/api/auth/google/callback|http://187.77.254.122:4107/api/auth/google/callback|g" .env
  echo ".env criado com sucesso"
else
  echo ".env já existe, mantendo configurações atuais"
fi

echo "=== [5/6] Subindo containers ==="
docker compose pull 2>/dev/null || true
docker compose up -d --build

echo "=== Aguardando banco ficar pronto ==="
sleep 10

echo "=== [6/6] Aplicando migrations do banco ==="
docker exec redesocial_moto_backend node src/db/migrate.js

echo ""
echo "============================================"
echo "  Deploy concluído com sucesso!"
echo "============================================"
echo "  Frontend: http://187.77.254.122:3107"
echo "  API:      http://187.77.254.122:4107/api/health"
echo ""
echo "  Para criar o primeiro admin:"
echo "  1. Crie uma conta no site"
echo "  2. Execute:"
echo "     docker exec -it redesocial_moto_db psql -U moto_user -d redesocial_moto"
echo "     UPDATE users SET role='admin' WHERE email='seu@email.com';"
echo "============================================"
