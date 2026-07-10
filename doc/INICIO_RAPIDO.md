# 🚀 Início Rápido - Mestres

Guia para colocar o sistema no ar em minutos.

## 📋 Pré-requisitos

- **Node.js** (v18 ou superior)
- **MySQL** (v8.0 ou superior)
- **npm** ou **yarn**

## 🔧 Passo a Passo

### 1. Instalar MySQL (se ainda não tiver)

**Opção Recomendada: XAMPP (mais fácil)**
```powershell
# Baixe o XAMPP: https://www.apachefriends.org/download.html
# Execute o instalador e marque apenas "MySQL"
# Após instalar, abra o XAMPP Control Panel e inicie o MySQL
```

📖 **Guia completo**: Veja [MYSQL_INSTALACAO.md](./MYSQL_INSTALACAO.md)

### 2. Configurar Backend

```powershell
# Entre na pasta backend
cd backend

# Instale as dependências
npm install

# O arquivo .env já foi criado com:
# DATABASE_URL="mysql://root:senha123@localhost:3306/mestres_db"
# JWT_SECRET=seu_jwt_secret_super_secreto_aqui_mude_em_producao
# PORT=5000

# ⚠️ Se usar XAMPP, edite o .env e mude a senha:
# DATABASE_URL="mysql://root:@localhost:3306/mestres_db"
# (XAMPP não tem senha por padrão)
```

### 3. Criar Banco de Dados

```powershell
# Ainda na pasta backend, crie o banco
npx prisma migrate dev --name init

# Isso vai:
# ✅ Criar o banco "mestres_db"
# ✅ Criar todas as tabelas
# ✅ Gerar o Prisma Client
# ✅ Popular com dados de exemplo (seed automático)
```

**Dados de Exemplo Criados:**
- 👤 **Admin**: admin@mestres.com / senha: Admin@123
- 👥 **2 Clientes** de teste
- 🔨 **3 Profissionais** com perfis completos
- 📂 **10 Categorias** (Pedreiro, Eletricista, etc.)
- ⭐ **4 Badges** (Destaque, Verificado, etc.)

### 4. Iniciar o Backend

```powershell
# Ainda na pasta backend
npm run dev

# Você verá:
# ✅ Servidor rodando na porta 5000
# ✅ http://localhost:5000
```

### 5. Configurar e Iniciar Frontend

```powershell
# Abra um NOVO terminal PowerShell
# Entre na pasta frontend
cd frontend

# Instale as dependências
npm install

# Inicie o servidor de desenvolvimento
npm run dev

# Você verá:
# ✅ Next.js rodando na porta 3000
# ✅ http://localhost:3000
```

## 🎉 Pronto!

Abra seu navegador em **http://localhost:3000**

### 🔐 Login de Teste

**Admin:**
- Email: `admin@mestres.com`
- Senha: `Admin@123`

**Cliente:**
- Email: `joao.silva@email.com`
- Senha: `Cliente@123`

**Profissional:**
- Email: `carlos.pedreiro@email.com`
- Senha: `Profis@123`

## 🛠️ Comandos Úteis

### Backend

```powershell
cd backend

# Modo desenvolvimento (auto-reload)
npm run dev

# Ver/editar banco de dados (abre interface web)
npx prisma studio

# Recriar banco do zero
npx prisma migrate reset

# Popular dados novamente
npm run prisma:seed
```

### Frontend

```powershell
cd frontend

# Modo desenvolvimento
npm run dev

# Build de produção
npm run build

# Rodar versão de produção
npm start
```

## 🐛 Problemas Comuns

### ❌ "MySQL command not found"
- **Solução**: Instale o MySQL seguindo [MYSQL_INSTALACAO.md](./MYSQL_INSTALACAO.md)

### ❌ "Can't connect to MySQL server"
- **Solução**: Certifique-se que o MySQL está rodando
  - **XAMPP**: Abra o Control Panel e clique em "Start" no MySQL
  - **MySQL Server**: Execute `net start MySQL80` no PowerShell (como admin)

### ❌ "Access denied for user 'root'"
- **Solução**: Verifique a senha no arquivo `backend/.env`
  - **XAMPP**: Senha vazia → `mysql://root:@localhost:3306/mestres_db`
  - **MySQL Server**: Use a senha que você configurou na instalação

### ❌ "Port 3000 already in use"
- **Solução**: Outra aplicação está usando a porta
  ```powershell
  # Encontre e mate o processo
  netstat -ano | findstr :3000
  taskkill /PID <número_do_PID> /F
  ```

### ❌ "Port 5000 already in use"
- **Solução**: Mude a porta no `backend/.env`
  ```env
  PORT=5001
  ```

## 📚 Documentação Completa

- [README.md](./README.md) - Visão geral do projeto
- [DEPLOY.md](./DEPLOY.md) - Deploy em produção
- [API_DOCS.md](./API_DOCS.md) - Documentação da API
- [CONTRIBUTING.md](./CONTRIBUTING.md) - Como contribuir
- [ROADMAP.md](./ROADMAP.md) - Próximas funcionalidades

## 📞 Suporte

Se encontrar problemas:
1. Confira esta documentação
2. Veja os logs no terminal
3. Abra uma issue no GitHub

---

**Desenvolvido com ❤️ para conectar profissionais e clientes da construção civil**
