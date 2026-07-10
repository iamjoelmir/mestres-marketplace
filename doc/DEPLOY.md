# 🚀 GUIA DE DEPLOY - MESTRES

Guia para fazer deploy do sistema em produção.

## 📋 Opções de Deploy

### Opção 1: VPS (Recomendado)
- DigitalOcean
- AWS EC2
- Google Cloud
- Azure

### Opção 2: Serverless
- Vercel (Frontend)
- Railway (Backend + DB)
- PlanetScale (DB)

### Opção 3: Hospedagem Compartilhada
- Hostinger
- Hostgator
- (menos recomendado)

---

## 🌐 Deploy em VPS (Ubuntu)

### 1. Preparar Servidor

```bash
# Atualizar sistema
sudo apt update && sudo apt upgrade -y

# Instalar Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs

# Instalar MySQL
sudo apt install mysql-server -y
sudo mysql_secure_installation

# Instalar Nginx
sudo apt install nginx -y

# Instalar PM2 (process manager)
sudo npm install -g pm2
```

### 2. Configurar MySQL

```bash
sudo mysql

CREATE DATABASE mestres_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'mestres_user'@'localhost' IDENTIFIED BY 'SENHA_FORTE_AQUI';
GRANT ALL PRIVILEGES ON mestres_db.* TO 'mestres_user'@'localhost';
FLUSH PRIVILEGES;
EXIT;
```

### 3. Clonar Projeto

```bash
cd /var/www
sudo git clone <seu-repositorio> mestres
cd mestres
sudo chown -R $USER:$USER /var/www/mestres
```

### 4. Configurar Backend

```bash
cd backend

# Instalar dependências
npm install

# Configurar .env
nano .env
```

Adicione:

```env
DATABASE_URL="mysql://mestres_user:SENHA@localhost:3306/mestres_db"
JWT_SECRET="GERE_UM_SECRET_SEGURO"
JWT_EXPIRES_IN="7d"
PORT=5000
NODE_ENV=production
FRONTEND_URL="https://seudominio.com"
```

```bash
# Executar migrações
npx prisma migrate deploy
npx prisma generate

# Build
npm run build

# Iniciar com PM2
pm2 start dist/server.js --name mestres-backend
pm2 save
pm2 startup
```

### 5. Configurar Frontend

```bash
cd ../frontend

# Instalar dependências
npm install

# Configurar .env.local
nano .env.local
```

Adicione:

```env
NEXT_PUBLIC_API_URL=https://api.seudominio.com/api
```

```bash
# Build
npm run build

# Iniciar com PM2
pm2 start npm --name mestres-frontend -- start
pm2 save
```

### 6. Configurar Nginx

```bash
sudo nano /etc/nginx/sites-available/mestres
```

Adicione:

```nginx
# Backend API
server {
    listen 80;
    server_name api.seudominio.com;

    location / {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }

    location /uploads {
        alias /var/www/mestres/backend/uploads;
    }
}

# Frontend
server {
    listen 80;
    server_name seudominio.com www.seudominio.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

```bash
# Ativar configuração
sudo ln -s /etc/nginx/sites-available/mestres /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

### 7. Configurar SSL (HTTPS)

```bash
# Instalar Certbot
sudo apt install certbot python3-certbot-nginx -y

# Obter certificados
sudo certbot --nginx -d seudominio.com -d www.seudominio.com
sudo certbot --nginx -d api.seudominio.com

# Renovação automática
sudo certbot renew --dry-run
```

---

## 🚀 Deploy no Vercel + Railway

### Frontend no Vercel

1. Crie conta em https://vercel.com
2. Conecte ao GitHub
3. Importe o repositório
4. Configure:
   - **Root Directory**: `frontend`
   - **Framework**: Next.js
   - **Build Command**: `npm run build`
   - **Environment Variables**:
     - `NEXT_PUBLIC_API_URL`: URL do backend Railway

5. Deploy!

### Backend no Railway

1. Crie conta em https://railway.app
2. Novo projeto → Deploy from GitHub
3. Selecione repositório
4. Configure:
   - **Root Directory**: `backend`
   - **Start Command**: `npm start`
   - **Environment Variables**:
     - Adicione todas do `.env`

5. Adicione MySQL database no Railway
6. Conecte ao projeto
7. Deploy!

### Executar Migrações no Railway

```bash
# Instale Railway CLI
npm i -g @railway/cli

# Login
railway login

# Executar comando
railway run npx prisma migrate deploy
```

---

## 📊 Monitoramento

### PM2 Monitoring

```bash
# Ver logs
pm2 logs

# Ver status
pm2 status

# Reiniciar
pm2 restart all

# Parar
pm2 stop all
```

### Logs Nginx

```bash
# Access logs
sudo tail -f /var/log/nginx/access.log

# Error logs
sudo tail -f /var/log/nginx/error.log
```

---

## 🔒 Segurança em Produção

### Checklist

- [ ] Trocar todas as senhas padrão
- [ ] Configurar firewall (UFW)
- [ ] Habilitar SSL/HTTPS
- [ ] Configurar CORS adequadamente
- [ ] Rate limiting habilitado
- [ ] Backups automáticos configurados
- [ ] Monitoramento de erros (Sentry)
- [ ] Atualizar dependências regularmente

### Configurar Firewall

```bash
sudo ufw default deny incoming
sudo ufw default allow outgoing
sudo ufw allow ssh
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw enable
```

---

## 💾 Backup Automático

### Script de Backup

Crie `/home/backup-mestres.sh`:

```bash
#!/bin/bash

TIMESTAMP=$(date +"%Y%m%d_%H%M%S")
BACKUP_DIR="/home/backups"
DB_NAME="mestres_db"

mkdir -p $BACKUP_DIR

# Backup banco
mysqldump -u mestres_user -p$DB_PASSWORD $DB_NAME > $BACKUP_DIR/db_$TIMESTAMP.sql

# Backup uploads
tar -czf $BACKUP_DIR/uploads_$TIMESTAMP.tar.gz /var/www/mestres/backend/uploads

# Manter apenas últimos 7 dias
find $BACKUP_DIR -name "*.sql" -mtime +7 -delete
find $BACKUP_DIR -name "*.tar.gz" -mtime +7 -delete

echo "Backup concluído: $TIMESTAMP"
```

### Agendar com Cron

```bash
crontab -e
```

Adicione:

```
# Backup diário às 3h da manhã
0 3 * * * /home/backup-mestres.sh >> /var/log/backup-mestres.log 2>&1
```

---

## 🔄 Atualizações

### Atualizar em Produção

```bash
cd /var/www/mestres

# Pull alterações
git pull origin main

# Backend
cd backend
npm install
npm run build
pm2 restart mestres-backend

# Frontend
cd ../frontend
npm install
npm run build
pm2 restart mestres-frontend
```

---

## 🆘 Troubleshooting

### Servidor não inicia

```bash
# Verificar logs
pm2 logs mestres-backend --lines 100

# Verificar porta em uso
sudo netstat -tulpn | grep :5000
```

### Banco não conecta

```bash
# Testar conexão
mysql -u mestres_user -p mestres_db

# Ver logs MySQL
sudo tail -f /var/log/mysql/error.log
```

### Nginx erro

```bash
# Testar configuração
sudo nginx -t

# Recarregar
sudo systemctl reload nginx

# Ver status
sudo systemctl status nginx
```

---

## 📈 Otimizações

### Node.js

```bash
# Usar NODE_ENV=production
export NODE_ENV=production

# Limitar memória PM2
pm2 start app.js --max-memory-restart 500M
```

### MySQL

```bash
# Otimizar tabelas
mysqlcheck -o mestres_db -u mestres_user -p
```

### Nginx Cache

Adicione ao bloco `server`:

```nginx
location ~* \.(jpg|jpeg|png|gif|ico|css|js)$ {
    expires 30d;
    add_header Cache-Control "public, immutable";
}
```

---

**Seu sistema MESTRES está no ar! 🎉**
