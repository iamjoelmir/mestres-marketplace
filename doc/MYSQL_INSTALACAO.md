# 💾 GUIA DE INSTALAÇÃO DO MYSQL NO WINDOWS

## Opção 1: XAMPP (Mais Fácil - Recomendado)

### Download e Instalação

1. **Baixar XAMPP**: https://www.apachefriends.org/download.html
2. **Executar instalador** como administrador
3. **Selecionar componentes**: MySQL e phpMyAdmin
4. **Instalar** (deixe o caminho padrão: `C:\xampp`)

### Iniciar MySQL

1. Abra o **XAMPP Control Panel**
2. Clique em **Start** ao lado de MySQL
3. MySQL estará rodando na porta 3306

### Criar Banco de Dados

1. Abra o navegador: http://localhost/phpmyadmin
2. Clique em **Novo** (New)
3. Nome do banco: `mestres_db`
4. Cotejamento: `utf8mb4_unicode_ci`
5. Clique em **Criar**

### Configurar Senha (Opcional)

Por padrão, XAMPP usa:
- **Usuário**: `root`
- **Senha**: *(vazia)*

Para adicionar senha:
```sql
ALTER USER 'root'@'localhost' IDENTIFIED BY 'sua_senha';
FLUSH PRIVILEGES;
```

### Atualizar `.env`

Se usar senha vazia:
```env
DATABASE_URL="mysql://root:@localhost:3306/mestres_db"
```

Se usar senha:
```env
DATABASE_URL="mysql://root:sua_senha@localhost:3306/mestres_db"
```

---

## Opção 2: MySQL Community Server

### Download

1. Acesse: https://dev.mysql.com/downloads/mysql/
2. Escolha: **MySQL Installer for Windows**
3. Baixe a versão **Full** ou **Web**

### Instalação

1. Execute o instalador
2. Escolha: **Developer Default** ou **Server only**
3. Clique em **Next** e **Execute**
4. Configure a senha do root quando solicitado
5. Mantenha a porta: **3306**
6. Complete a instalação

### Adicionar ao PATH (Opcional)

Para usar `mysql` no PowerShell:

1. Copie o caminho: `C:\Program Files\MySQL\MySQL Server 8.0\bin`
2. Abra: **Painel de Controle** → **Sistema** → **Configurações Avançadas**
3. Clique em: **Variáveis de Ambiente**
4. Em **Variáveis do Sistema**, edite **Path**
5. Adicione o caminho copiado
6. Clique **OK** e reinicie o PowerShell

### Criar Banco via CLI

```powershell
mysql -u root -p
```

Depois digite:
```sql
CREATE DATABASE mestres_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
EXIT;
```

---

## Opção 3: Docker (Para Desenvolvedores)

### Pré-requisito

- Docker Desktop para Windows instalado

### Executar

```powershell
# Baixar e rodar MySQL
docker run --name mestres-mysql -e MYSQL_ROOT_PASSWORD=senha123 -e MYSQL_DATABASE=mestres_db -p 3306:3306 -d mysql:8.0

# Verificar se está rodando
docker ps
```

### Conectar

```env
DATABASE_URL="mysql://root:senha123@localhost:3306/mestres_db"
```

### Comandos Úteis

```powershell
# Parar
docker stop mestres-mysql

# Iniciar
docker start mestres-mysql

# Ver logs
docker logs mestres-mysql

# Acessar CLI
docker exec -it mestres-mysql mysql -u root -p
```

---

## ✅ Após Instalar MySQL

### 1. Atualizar `.env` do Backend

Edite `backend\.env`:

```env
DATABASE_URL="mysql://root:SUA_SENHA@localhost:3306/mestres_db"
```

### 2. Executar Migrações Prisma

```powershell
cd backend
npx prisma migrate dev --name init
npx prisma generate
```

### 3. Popular Banco (Seed)

```powershell
npx prisma db seed
```

### 4. Verificar Conexão

```powershell
npx prisma studio
```

Isso abrirá uma interface visual em `http://localhost:5555`

---

## 🔧 Resolver Problemas Comuns

### Erro: "Can't connect to MySQL server"

```powershell
# Verificar se MySQL está rodando
Get-Service -Name MySQL*  # MySQL Server
# OU
# Abrir XAMPP Control Panel e ver status
```

### Erro: "Access denied for user 'root'@'localhost'"

- Senha incorreta no `.env`
- Verifique a senha usada na instalação
- No XAMPP, a senha padrão é vazia

### Erro: "Unknown database 'mestres_db'"

```sql
-- Conectar ao MySQL e criar manualmente
mysql -u root -p
CREATE DATABASE mestres_db;
EXIT;
```

### Porta 3306 em uso

```powershell
# Verificar o que está usando a porta
netstat -ano | findstr :3306

# Parar o processo (use o PID encontrado)
Stop-Process -Id PID_AQUI -Force
```

### Reiniciar MySQL

**XAMPP**:
- Abra XAMPP Control Panel
- Stop → Start MySQL

**MySQL Server**:
```powershell
net stop MySQL80
net start MySQL80
```

---

## 📊 Testar Conexão

Crie um arquivo de teste `backend/test-db.js`:

```javascript
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  console.log('Testando conexão...');
  const result = await prisma.$queryRaw`SELECT 1`;
  console.log('✅ Conexão bem-sucedida!', result);
}

main()
  .catch((e) => {
    console.error('❌ Erro na conexão:', e);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
```

Execute:
```powershell
node test-db.js
```

---

## 🎯 Recomendação

Para desenvolvimento local no Windows:
1. **XAMPP** - Mais fácil e rápido
2. **Docker** - Se já usa Docker
3. **MySQL Server** - Se precisa de features avançadas

Após escolher e instalar, volte para executar:
```powershell
cd C:\Users\Windows\Desktop\MESTRES\backend
npx prisma migrate dev
npm run dev
```

Sucesso! 🎉
