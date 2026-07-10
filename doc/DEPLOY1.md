# 🚀 Guia de Deploy - Mestres Por Perto

## 📋 Pré-requisitos

- VPS com Ubuntu 20.04 ou superior
- Acesso root via SSH
- Domínio: `mestresporperto.online` configurado no registrador
- Pelo menos 2GB de RAM
- MySQL instalado ou disponível

## 🔧 Instalação Rápida

### 1. Conectar na VPS

```bash
ssh root@seu-ip-da-vps
```

### 2. Clonar o Repositório

```bash
cd /var/www
git clone https://github.com/seu-usuario/mestres-por-perto.git mestres-por-perto
cd mestres-por-perto
```

### 3. Executar Script de Deploy

```bash
chmod +x deploy.sh
./deploy.sh
```

O script irá:
- ✅ Verificar portas disponíveis automaticamente
- ✅ Instalar Node.js, Nginx, PM2, Certbot
- ✅ Configurar banco de dados
- ✅ Fazer build do frontend e backend
- ✅ Configurar Nginx como reverse proxy
- ✅ Configurar SSL (HTTPS) com Let's Encrypt
- ✅ Configurar backups automáticos
- ✅ Configurar auto-start no boot

## 🔐 Configuração do Banco de Dados

### Criar usuário e banco MySQL

```bash
sudo mysql -u root -p
```

```sql
CREATE DATABASE mestres_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'mestres_user'@'localhost' IDENTIFIED BY 'SuaSenhaSegura123!';
GRANT ALL PRIVILEGES ON mestres_db.* TO 'mestres_user'@'localhost';
FLUSH PRIVILEGES;
EXIT;
```

### Editar arquivo .env

```bash
nano /var/www/mestres-por-perto/backend/.env
```

Atualize a linha `DATABASE_URL`:

```
DATABASE_URL="mysql://mestres_user:SuaSenhaSegura123!@localhost:3306/mestres_db"
```

## 🌐 Configuração do DNS

No seu registrador de domínio (Registro.br, GoDaddy, etc), adicione:

| Tipo | Nome | Valor | TTL |
|------|------|-------|-----|
| A | @ | IP_DA_SUA_VPS | 3600 |
| A | www | IP_DA_SUA_VPS | 3600 |

Aguarde até 48h para propagação completa (geralmente 5-30 minutos).

## 🔒 Configuração SSL/HTTPS

Após o DNS propagar, execute:

```bash
sudo certbot --nginx -d mestresporperto.online -d www.mestresporperto.online
```

O certificado será renovado automaticamente.

## 📊 Gerenciamento da Aplicação

### PM2 - Gerenciador de Processos

```bash
# Ver status
pm2 status

# Ver logs em tempo real
pm2 logs

# Ver logs apenas do backend
pm2 logs mestres-por-perto-backend

# Ver logs apenas do frontend
pm2 logs mestres-por-perto-frontend

# Reiniciar tudo
pm2 restart all

# Reiniciar apenas backend
pm2 restart mestres-por-perto-backend

# Reiniciar apenas frontend
pm2 restart mestres-por-perto-frontend

# Parar aplicação
pm2 stop all

# Iniciar aplicação
pm2 start ecosystem.config.js

# Ver monitoramento
pm2 monit
```

### Nginx

```bash
# Testar configuração
sudo nginx -t

# Reiniciar Nginx
sudo systemctl restart nginx

# Ver status
sudo systemctl status nginx

# Ver logs de acesso
sudo tail -f /var/log/nginx/mestresporperto.online.access.log

# Ver logs de erro
sudo tail -f /var/log/nginx/mestresporperto.online.error.log
```

### Banco de Dados

```bash
# Backup manual
/usr/local/bin/backup-mestres-db.sh

# Restaurar backup
gunzip < /var/backups/mestres-db/backup_20260222_020000.sql.gz | mysql -u mestres_user -p mestres_db

# Ver backups
ls -lh /var/backups/mestres-db/
```

## 🔄 Atualização da Aplicação

### Método Automático (Recomendado)

```bash
cd /var/www/mestres-por-perto
./update.sh
```

### Método Manual

```bash
cd /var/w/mestres-por-perto

# Baixar atualizações
git pull origin main

# Atualizar backend
cd backend
npm install
npx prisma generate
npx prisma migrate deploy
npm run build

# Atualizar frontend
cd ../frontend
npm install
npm run build

# Reiniciar
cd ..
pm2 restart all
```

## 📈 Monitoramento

### Verificar Uso de Recursos

```bash
# CPU e Memória
htop

# Espaço em disco
df -h

# Processos Node
ps aux | grep node
```

### Verificar Portas Abertas

```bash
sudo lsof -i -P -n | grep LISTEN
```

### Verificar Logs do Sistema

```bash
# Logs do PM2
pm2 logs --lines 100

# Logs do Nginx
sudo tail -f /var/log/nginx/error.log

# Logs do sistema
sudo journalctl -xe
```

## 🔧 Troubleshooting

### Aplicação não inicia

```bash
# Ver logs detalhados
pm2 logs --err

# Verificar se portas estão livres
sudo lsof -i :5000
sudo lsof -i :3000

# Reiniciar PM2
pm2 delete all
pm2 start ecosystem.config.js
```

### Erro 502 Bad Gateway no Nginx

```bash
# Verificar se backend está rodando
pm2 status

# Verificar logs do Nginx
sudo tail -f /var/log/nginx/error.log

# Reiniciar Nginx
sudo systemctl restart nginx
```

### Erro de Conexão com Banco de Dados

```bash
# Verificar se MySQL está rodando
sudo systemctl status mysql

# Testar conexão
mysql -u mestres_user -p mestres_db

# Ver logs do MySQL
sudo tail -f /var/log/mysql/error.log
```

### Upload de Imagens Não Funciona

```bash
# Verificar permissões
sudo chown -R www-data:www-data /var/www/mestres-por-perto/backend/dist/uploads
sudo chmod -R 755 /var/www/mestres-por-perto/backend/dist/uploads

# Verificar configuração do Nginx
sudo nginx -t
```

## 🔐 Segurança

### Firewall (UFW)

```bash
# Ver status
sudo ufw status

# Permitir apenas necessário
sudo ufw allow OpenSSH
sudo ufw allow 'Nginx Full'
sudo ufw enable
```

### Fail2Ban (Opcional - Proteção contra ataques)

```bash
sudo apt install fail2ban -y
sudo systemctl enable fail2ban
sudo systemctl start fail2ban
```

### Atualizações de Segurança

```bash
# Atualizar sistema
sudo apt update && sudo apt upgrade -y

# Renovar certificado SSL (automático, mas pode forçar)
sudo certbot renew --dry-run
```

## 📊 Performance

### Otimização do Node.js

O arquivo `ecosystem.config.js` já está configurado para:
- 2 instâncias em modo cluster
- Restart automático em caso de crash
- Logs rotacionados

### Cache do Nginx

Já configurado para:
- Cache de arquivos estáticos (1 ano)
- Compressão gzip
- Rate limiting

### Otimização do MySQL

```bash
sudo nano /etc/mysql/mysql.conf.d/mysqld.cnf
```

Adicionar:
```ini
[mysqld]
innodb_buffer_pool_size = 1G
query_cache_size = 16M
query_cache_limit = 1M
```

Reiniciar:
```bash
sudo systemctl restart mysql
```

## 📞 Suporte

Se encontrar problemas:

1. Verifique os logs: `pm2 logs`
2. Verifique status: `pm2 status`
3. Verifique Nginx: `sudo nginx -t`
4. Verifique portas: `sudo lsof -i -P -n | grep LISTEN`

## 🎯 Checklist Final

- [ ] DNS configurado e propagado
- [ ] SSL/HTTPS funcionando
- [ ] Backend respondendo em `/api/health`
- [ ] Frontend acessível em `https://mestresporperto.online`
- [ ] Upload de imagens funcionando
- [ ] Login/Cadastro funcionando
- [ ] Backup automático configurado
- [ ] PM2 configurado para auto-start
- [ ] Firewall ativo
- [ ] Logs sendo gerados corretamente

---

**Aplicação pronta para produção! 🚀**
