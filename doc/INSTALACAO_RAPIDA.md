# 🚀 INSTALAÇÃO RÁPIDA - VPS

## ⚡ Passo a Passo Rápido

### 1️⃣ Preparar VPS

```bash
# Conectar na VPS via SSH
ssh root@SEU_IP_DA_VPS

# Atualizar sistema
sudo apt update && sudo apt upgrade -y
```

### 2️⃣ Enviar Arquivos para VPS

**Opção A: Via Git (Recomendado)**

```bash
# No seu computador
cd c:\Users\Windows\Desktop\MESTRES
git init
git add .
git commit -m "Initial commit"

# Criar repo no GitHub e depois:
git remote add origin https://github.com/SEU_USUARIO/mestres-por-perto.git
git push -u origin main

# Na VPS
cd /var/www
git clone https://github.com/SEU_USUARIO/mestres-por-perto.git
```

**Opção B: Via SCP**

```bash
# No seu computador (PowerShell ou Git Bash)
scp -r c:\Users\Windows\Desktop\MESTRES root@SEU_IP_DA_VPS:/var/www/mestres-por-perto
```

### 3️⃣ Executar Deploy

```bash
# Na VPS
cd /var/www/mestres-por-perto
chmod +x deploy.sh
./deploy.sh
```

O script vai:
- ✅ Verificar portas disponíveis automaticamente
- ✅ Instalar Node.js, Nginx, PM2, MySQL
- ✅ Fazer build do projeto
- ✅ Configurar Nginx e SSL
- ✅ Iniciar aplicação

### 4️⃣ Configurar Banco de Dados

```bash
# Criar banco e usuário MySQL
sudo mysql -u root -p

# No MySQL, executar:
CREATE DATABASE mestres_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'mestres_user'@'localhost' IDENTIFIED BY 'SuaSenhaSegura123!';
GRANT ALL PRIVILEGES ON mestres_db.* TO 'mestres_user'@'localhost';
FLUSH PRIVILEGES;
EXIT;

# Editar .env com as credenciais
nano /var/www/mestres-por-perto/backend/.env

# Alterar a linha DATABASE_URL:
DATABASE_URL="mysql://mestres_user:SuaSenhaSegura123!@localhost:3306/mestres_db"

# Salvar: Ctrl+O, Enter, Ctrl+X

# Reiniciar backend
pm2 restart mestres-por-perto-backend
```

### 5️⃣ Configurar DNS

No seu registrador de domínio:

| Tipo | Nome | Valor | TTL |
|------|------|-------|-----|
| A | @ | IP_DA_VPS | 3600 |
| A | www | IP_DA_VPS | 3600 |

Aguarde 5-30 minutos para propagar.

### 6️⃣ Configurar SSL

```bash
# Após DNS propagar
sudo certbot --nginx -d mestresporperto.online -d www.mestresporperto.online

# Seguir instruções do certbot
```

### 7️⃣ Testar

```bash
# Ver status
pm2 status

# Ver logs
pm2 logs

# Acessar site
# https://mestresporperto.online
```

## ✅ PRONTO!

Seu site está no ar em: **https://mestresporperto.online**

---

## 📋 Comandos Úteis

```bash
# Ver status da aplicação
pm2 status

# Ver logs em tempo real
pm2 logs

# Reiniciar tudo
pm2 restart all

# Atualizar aplicação (após git push)
cd /var/www/mestres-por-perto
./update.sh

# Verificar portas
./check-ports.sh

# Backup manual do banco
/usr/local/bin/backup-mestres-db.sh

# Ver logs do Nginx
sudo tail -f /var/log/nginx/mestresporperto.online.access.log
sudo tail -f /var/log/nginx/mestresporperto.online.error.log

# Reiniciar Nginx
sudo systemctl restart nginx
```

## 🆘 Problemas Comuns

### Site não abre (502 Bad Gateway)

```bash
# Verificar se aplicação está rodando
pm2 status

# Se não estiver, iniciar
pm2 start ecosystem.config.js

# Ver logs de erro
pm2 logs --err
```

### Erro de conexão com banco

```bash
# Verificar se MySQL está rodando
sudo systemctl status mysql

# Reiniciar MySQL
sudo systemctl restart mysql

# Verificar credenciais no .env
nano /var/www/mestres-por-perto/backend/.env
```

### Upload de fotos não funciona

```bash
# Dar permissão na pasta de uploads
sudo chown -R www-data:www-data /var/www/mestres-por-perto/backend/dist/uploads
sudo chmod -R 755 /var/www/mestres-por-perto/backend/dist/uploads
```

### SSL não funcionando

```bash
# Verificar se DNS propagou
nslookup mestresporperto.online

# Executar certbot novamente
sudo certbot --nginx -d mestresporperto.online -d www.mestresporperto.online
```

## 📞 Documentação Completa

Para mais detalhes, consulte:
- [DEPLOY.md](./DEPLOY.md) - Guia completo
- [UPDATE_GUIDE.md](./UPDATE_GUIDE.md) - Atualização
- [ENVIRONMENT_VARIABLES.md](./ENVIRONMENT_VARIABLES.md) - Variáveis

---

**🎉 Boa sorte com seu projeto!**
