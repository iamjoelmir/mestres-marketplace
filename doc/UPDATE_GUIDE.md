# 📝 Guia de Atualização em Produção

## 🔄 Processo de Atualização

### Opção 1: Script Automático (Recomendado)

```bash
cd /var/www/mestres-por-perto
./update.sh
```

### Opção 2: Manual

#### 1. Fazer backup antes de atualizar

```bash
# Backup do banco
/usr/local/bin/backup-mestres-db.sh

# Backup dos uploads (fotos)
tar -czf uploads-backup-$(date +%Y%m%d).tar.gz /var/www/mestres-por-perto/backend/dist/uploads/
```

#### 2. Baixar atualizações do Git

```bash
cd /var/www/mestres-por-perto
git stash  # Guardar alterações locais se houver
git pull origin main
git stash pop  # Restaurar alterações locais se necessário
```

#### 3. Atualizar Backend

```bash
cd backend

# Instalar novas dependências
npm install --production=false

# Gerar cliente Prisma atualizado
npx prisma generate

# Executar migrations pendentes
npx prisma migrate deploy

# Recompilar código
npm run build
```

#### 4. Atualizar Frontend

```bash
cd ../frontend

# Instalar novas dependências
npm install

# Rebuild
npm run build
```

#### 5. Reiniciar Aplicações

```bash
cd ..
pm2 restart all

# Verificar se está tudo OK
pm2 status
pm2 logs --lines 50
```

#### 6. Verificar Funcionamento

```bash
# Testar API
curl https://mestresporperto.online/api/health

# Verificar frontend
curl -I https://mestresporperto.online
```

## 🚨 Rollback (em caso de problemas)

### 1. Voltar para versão anterior do código

```bash
cd /var/www/mestres-por-perto

# Ver histórico de commits
git log --oneline -10

# Voltar para commit anterior (substitua HASH pelo hash do commit)
git reset --hard HASH

# Rebuild
cd backend && npm run build
cd ../frontend && npm run build
cd ..
pm2 restart all
```

### 2. Restaurar banco de dados

```bash
# Listar backups disponíveis
ls -lh /var/backups/mestres-db/

# Restaurar backup específico
gunzip < /var/backups/mestres-db/backup_YYYYMMDD_HHMMSS.sql.gz | mysql -u mestres_user -p mestres_db
```

## 📊 Checklist Pós-Atualização

- [ ] `pm2 status` - Todos os processos rodando
- [ ] `pm2 logs --err --lines 20` - Sem erros críticos
- [ ] API respondendo: `curl https://mestresporperto.online/api/health`
- [ ] Frontend carregando: `curl -I https://mestresporperto.online`
- [ ] Login funciona
- [ ] Upload de imagens funciona
- [ ] Busca de profissionais funciona

## 🔔 Notificações

### Configurar alerta por email em caso de erro (opcional)

```bash
# Instalar utilitário de email
sudo apt install mailutils -y

# Configurar PM2 para enviar email em caso de erro
pm2 install pm2-auto-pull
pm2 set pm2-auto-pull:errorEmail "seu@email.com"
```

## 💡 Dicas

1. **Sempre faça backup antes de atualizar**
2. **Teste em ambiente de desenvolvimento primeiro**
3. **Atualize em horários de baixo tráfego**
4. **Mantenha logs de todas as atualizações**
5. **Documente mudanças importantes**

## 📅 Manutenção Regular

### Diária
- Verificar logs: `pm2 logs --lines 100`
- Verificar status: `pm2 status`

### Semanal
- Verificar espaço em disco: `df -h`
- Limpar logs antigos: `pm2 flush`
- Revisar backups: `ls -lh /var/backups/mestres-db/`

### Mensal
- Atualizar sistema: `sudo apt update && sudo apt upgrade -y`
- Renovar certificado SSL (automático): `sudo certbot renew`
- Revisar métricas de performance

## 🛠️ Troubleshooting Comum

### Erro: "Port already in use"

```bash
# Verificar processo usando a porta
sudo lsof -i :5000
sudo lsof -i :3000

# Matar processo se necessário
sudo kill -9 PID
```

### Erro: "Database migration failed"

```bash
# Ver status das migrations
cd backend
npx prisma migrate status

# Forçar aplicação de migration específica
npx prisma migrate resolve --applied "NOME_DA_MIGRATION"
```

### Erro: "Module not found"

```bash
# Limpar cache e reinstalar
cd backend
rm -rf node_modules package-lock.json
npm install

cd ../frontend
rm -rf node_modules package-lock.json .next
npm install
npm run build
```

### Site carregando versão antiga

```bash
# Limpar cache do Next.js
cd frontend
rm -rf .next
npm run build

# Limpar cache do navegador ou testar em aba anônima
# Ctrl+Shift+R para hard refresh
```

---

**Mantenha sempre um ambiente de desenvolvimento local para testar antes de fazer deploy em produção!**
