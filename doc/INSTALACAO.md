# 📦 GUIA DE INSTALAÇÃO COMPLETO

Este guia contém instruções passo a passo para instalar e configurar o sistema MESTRES.

## 📋 Pré-requisitos

Certifique-se de ter instalado em seu computador:

- **Node.js** (v18 ou superior) - [Download](https://nodejs.org/)
- **MySQL** (v8 ou superior) - [Download](https://www.mysql.com/downloads/)
- **Git** - [Download](https://git-scm.com/)
- **npm** ou **yarn** (geralmente vem com Node.js)

## 🗄️ 1. Configurar Banco de Dados

### Instalar MySQL

1. Baixe e instale o MySQL do site oficial
2. Durante a instalação, anote a senha do usuário `root`

### Criar Banco de Dados

Abra o MySQL:

```bash
mysql -u root -p
```

Execute os comandos SQL:

```sql
CREATE DATABASE mestres_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'mestres_user'@'localhost' IDENTIFIED BY 'sua_senha_segura';
GRANT ALL PRIVILEGES ON mestres_db.* TO 'mestres_user'@'localhost';
FLUSH PRIVILEGES;
EXIT;
```

## 🔧 2. Configurar Backend

### Navigate até a pasta backend

```bash
cd backend
```

### Instalar dependências

```bash
npm install
```

### Configurar variáveis de ambiente

Copie o arquivo de exemplo:

```bash
cp .env.example .env
```

Edite o arquivo `.env` com suas configurações:

```env
DATABASE_URL="mysql://mestres_user:sua_senha_segura@localhost:3306/mestres_db"
JWT_SECRET="gere_uma_string_aleatoria_super_segura_aqui"
JWT_EXPIRES_IN="7d"
PORT=5000
NODE_ENV=development
FRONTEND_URL="http://localhost:3000"
MAX_FILE_SIZE=5242880
UPLOAD_PATH="./uploads"
```

**Dica:** Para gerar um JWT_SECRET seguro:

```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

### Executar migrações do banco

```bash
npx prisma migrate dev --name init
```

### Gerar Prisma Client

```bash
npx prisma generate
```

### (Opcional) Seed inicial de dados

Crie categorias padrão manualmente ou usando Prisma Studio:

```bash
npx prisma studio
```

### Iniciar servidor backend

```bash
npm run dev
```

O servidor deve iniciar em `http://localhost:5000`

Teste acessando: `http://localhost:5000/health`

## 🎨 3. Configurar Frontend

### Abra um novo terminal e navegue até a pasta frontend

```bash
cd frontend
```

### Instalar dependências

```bash
npm install
```

### Configurar variáveis de ambiente

Copie o arquivo de exemplo:

```bash
cp .env.local.example .env.local
```

Edite o arquivo `.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

### Iniciar servidor frontend

```bash
npm run dev
```

O frontend deve iniciar em `http://localhost:3000`

## ✅ 4. Verificar Instalação

1. Acesse `http://localhost:3000` no navegador
2. Você deve ver a página inicial do MESTRES
3. Teste criar uma conta de cliente
4. Teste criar uma conta de profissional

## 👨‍💼 5. Criar Conta Admin (Primeira Vez)

O admin precisa ser criado manualmente no banco de dados:

### Opção 1: Usando Prisma Studio

```bash
cd backend
npx prisma studio
```

1. Abra a tabela `User`
2. Crie um novo registro com `role: ADMIN`
3. Use uma senha hasheada (veja opção 2)

### Opção 2: Usando MySQL direto

Primeiro, gere um hash bcrypt da senha. Crie um arquivo temporário `hash.js`:

```javascript
const bcrypt = require('bcryptjs');
const senha = 'SuaSenhaAdmin123';
bcrypt.hash(senha, 10).then(hash => console.log(hash));
```

Execute:

```bash
node hash.js
```

Copie o hash gerado e execute no MySQL:

```sql
USE mestres_db;

INSERT INTO User (email, senha, telefone, role, ativo, createdAt, updatedAt)
VALUES ('admin@mestres.com', 'HASH_GERADO_AQUI', '11999999999', 'ADMIN', 1, NOW(), NOW());
```

## 🚀 6. Scripts Úteis

### Backend

```bash
# Desenvolvimento
npm run dev

# Build para produção
npm run build

# Iniciar produção
npm start

# Prisma Studio (GUI do banco)
npm run prisma:studio

# Resetar banco de dados
npx prisma migrate reset
```

### Frontend

```bash
# Desenvolvimento
npm run dev

# Build para produção
npm run build

# Iniciar produção
npm start

# Lint
npm run lint
```

## 🔧 7. Resolução de Problemas

### Erro de conexão com banco de dados

- Verifique se o MySQL está rodando
- Confirme as credenciais no arquivo `.env`
- Teste a conexão: `mysql -u mestres_user -p mestres_db`

### Porta já em uso

Backend:
```bash
# Windows
netstat -ano | findstr :5000
taskkill /PID <PID> /F

# Linux/Mac
lsof -i :5000
kill -9 <PID>
```

Frontend:
```bash
# Altere a porta no package.json
"dev": "next dev -p 3001"
```

### Erro ao instalar dependências

```bash
# Limpar cache
npm cache clean --force

# Deletar node_modules e reinstalar
rm -rf node_modules package-lock.json
npm install
```

### Erro Prisma

```bash
# Regenerar Prisma Client
npx prisma generate

# Reset completo do banco
npx prisma migrate reset
npx prisma migrate dev
```

## 📝 8. Próximos Passos

1. ✅ Criar categorias de profissionais no admin
2. ✅ Cadastrar alguns profissionais de teste
3. ✅ Fazer upload de imagens de perfil
4. ✅ Testar busca e filtros
5. ✅ Testar sistema de avaliações
6. ✅ Verificar ranking automático

## 🔐 9. Segurança (Produção)

Antes de colocar em produção:

- [ ] Altere todas as senhas padrão
- [ ] Use variáveis de ambiente seguras
- [ ] Configure HTTPS
- [ ] Habilite rate limiting
- [ ] Configure CORS adequadamente
- [ ] Use senhas fortes para banco de dados
- [ ] Mantenha dependências atualizadas
- [ ] Configure backups automáticos do banco

## 📧 Suporte

Se encontrar problemas, verifique:
- Logs do backend (terminal onde rodou `npm run dev`)
- Console do navegador (F12)
- Logs do MySQL

---

**Pronto! O sistema MESTRES está instalado e funcionando! 🎉**
