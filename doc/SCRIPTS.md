# 🚀 SCRIPTS DE INICIALIZAÇÃO RÁPIDA

Scripts para facilitar o desenvolvimento e deploy.

## 📁 Scripts para Windows

### `start-dev.bat` - Iniciar desenvolvimento

Crie o arquivo `start-dev.bat` na raiz do projeto:

```batch
@echo off
echo ========================================
echo   MESTRES - Iniciando Desenvolvimento
echo ========================================
echo.

echo [1/2] Iniciando Backend...
start cmd /k "cd backend && npm run dev"
timeout /t 3

echo [2/2] Iniciando Frontend...
start cmd /k "cd frontend && npm run dev"

echo.
echo ========================================
echo   Servidores iniciados com sucesso!
echo ========================================
echo   Backend:  http://localhost:5000
echo   Frontend: http://localhost:3000
echo ========================================
echo.
pause
```

### `setup.bat` - Instalação inicial

Crie o arquivo `setup.bat`:

```batch
@echo off
echo ========================================
echo   MESTRES - Instalacao Inicial
echo ========================================
echo.

echo [1/4] Instalando dependencias do Backend...
cd backend
call npm install
echo.

echo [2/4] Configurando Prisma...
call npx prisma generate
echo.

echo [3/4] Instalando dependencias do Frontend...
cd ../frontend
call npm install
echo.

echo [4/4] Configuracao concluida!
echo.
echo ========================================
echo   Proximos passos:
echo   1. Configure o arquivo backend/.env
echo   2. Execute: npx prisma migrate dev
echo   3. Execute: start-dev.bat
echo ========================================
echo.
pause
```

## 📁 Scripts para Linux/Mac

### `start-dev.sh` - Iniciar desenvolvimento

Crie o arquivo `start-dev.sh`:

```bash
#!/bin/bash

echo "========================================"
echo "  MESTRES - Iniciando Desenvolvimento"
echo "========================================"
echo

echo "[1/2] Iniciando Backend..."
cd backend && npm run dev &
BACKEND_PID=$!

sleep 3

echo "[2/2] Iniciando Frontend..."
cd ../frontend && npm run dev &
FRONTEND_PID=$!

echo
echo "========================================"
echo "  Servidores iniciados com sucesso!"
echo "========================================"
echo "  Backend:  http://localhost:5000"
echo "  Frontend: http://localhost:3000"
echo "========================================"
echo
echo "Pressione Ctrl+C para parar os servidores"

# Aguardar interrupção
wait
```

Torne executável:

```bash
chmod +x start-dev.sh
```

### `setup.sh` - Instalação inicial

Crie o arquivo `setup.sh`:

```bash
#!/bin/bash

echo "========================================"
echo "  MESTRES - Instalacao Inicial"
echo "========================================"
echo

echo "[1/4] Instalando dependencias do Backend..."
cd backend
npm install
echo

echo "[2/4] Configurando Prisma..."
npx prisma generate
echo

echo "[3/4] Instalando dependencias do Frontend..."
cd ../frontend
npm install
echo

echo "[4/4] Configuracao concluida!"
echo
echo "========================================"
echo "  Proximos passos:"
echo "  1. Configure o arquivo backend/.env"
echo "  2. Execute: npx prisma migrate dev"
echo "  3. Execute: ./start-dev.sh"
echo "========================================"
echo
```

Torne executável:

```bash
chmod +x setup.sh
```

## 🗄️ Script de Seed (Dados Iniciais)

Crie `backend/prisma/seed.ts`:

```typescript
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Iniciando seed...');

  // Criar categorias padrão
  const categorias = [
    'Pedreiro',
    'Mestre de obra',
    'Azulejista',
    'Pintor',
    'Servente',
    'Encanador',
    'Eletricista',
    'Gesseiro',
    'Carpinteiro',
    'Serralheiro',
    'Marceneiro',
    'Vidraceiro',
  ];

  for (const nome of categorias) {
    await prisma.categoria.upsert({
      where: { nome },
      update: {},
      create: { nome, ativo: true },
    });
  }

  console.log('✅ Categorias criadas');

  // Criar badges padrão
  const badges = [
    {
      nome: 'Mais Procurado',
      descricao: 'Profissional mais procurado da região',
      icone: '🔥',
      cor: '#f97316',
    },
    {
      nome: 'Top da Semana',
      descricao: 'Melhor ranking semanal',
      icone: '⭐',
      cor: '#eab308',
    },
    {
      nome: 'Bem Avaliado',
      descricao: 'Média acima de 4.5 estrelas',
      icone: '💯',
      cor: '#22c55e',
    },
  ];

  for (const badge of badges) {
    await prisma.badge.upsert({
      where: { nome: badge.nome },
      update: {},
      create: badge,
    });
  }

  console.log('✅ Badges criadas');

  // Criar cidades de exemplo
  const cidades = [
    { nome: 'São Paulo', estado: 'SP' },
    { nome: 'Rio de Janeiro', estado: 'RJ' },
    { nome: 'Belo Horizonte', estado: 'MG' },
    { nome: 'Brasília', estado: 'DF' },
    { nome: 'Salvador', estado: 'BA' },
  ];

  for (const cidade of cidades) {
    await prisma.cidade.upsert({
      where: { nome_estado: { nome: cidade.nome, estado: cidade.estado } },
      update: {},
      create: cidade,
    });
  }

  console.log('✅ Cidades criadas');

  console.log('🎉 Seed concluído com sucesso!');
}

main()
  .catch((e) => {
    console.error('❌ Erro no seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
```

Adicione ao `backend/package.json`:

```json
{
  "scripts": {
    "seed": "ts-node prisma/seed.ts"
  },
  "prisma": {
    "seed": "ts-node prisma/seed.ts"
  }
}
```

Execute:

```bash
cd backend
npm run seed
```

## 🔄 Script de Backup do Banco

### `backup-db.sh` (Linux/Mac)

```bash
#!/bin/bash

TIMESTAMP=$(date +"%Y%m%d_%H%M%S")
BACKUP_DIR="backups"
BACKUP_FILE="$BACKUP_DIR/mestres_db_$TIMESTAMP.sql"

mkdir -p $BACKUP_DIR

echo "Criando backup do banco de dados..."
mysqldump -u mestres_user -p mestres_db > $BACKUP_FILE

echo "Backup criado: $BACKUP_FILE"
```

### `backup-db.bat` (Windows)

```batch
@echo off
set TIMESTAMP=%DATE:~-4%%DATE:~3,2%%DATE:~0,2%_%TIME:~0,2%%TIME:~3,2%%TIME:~6,2%
set BACKUP_DIR=backups
set BACKUP_FILE=%BACKUP_DIR%\mestres_db_%TIMESTAMP%.sql

if not exist %BACKUP_DIR% mkdir %BACKUP_DIR%

echo Criando backup do banco de dados...
mysqldump -u mestres_user -p mestres_db > %BACKUP_FILE%

echo Backup criado: %BACKUP_FILE%
pause
```

## 📦 Build para Produção

### `build-all.sh` (Linux/Mac)

```bash
#!/bin/bash

echo "Building Backend..."
cd backend
npm run build

echo "Building Frontend..."
cd ../frontend
npm run build

echo "Build completed!"
```

## 🎯 Uso dos Scripts

### Windows

```batch
# Primeira vez
setup.bat

# Desenvolvimento
start-dev.bat

# Backup
backup-db.bat
```

### Linux/Mac

```bash
# Primeira vez
./setup.sh

# Desenvolvimento
./start-dev.sh

# Backup
./backup-db.sh

# Build
./build-all.sh
```

---

**Estes scripts facilitam muito o desenvolvimento! 🚀**
