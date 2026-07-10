# Correções para Produção - api.mestresporperto.online

## Problemas Identificados

1. ✅ **CORS duplicado** - Nginx e Express enviando headers duplicados
2. ⚠️ **DATABASE_URL ausente** - Variável de ambiente não configurada
3. ✅ **Porta incorreta** - Nginx apontando para porta errada
4. ✅ **Rate limiter** - Conflito com trust proxy

## Arquivos Corrigidos Localmente

Os seguintes arquivos foram atualizados e precisam ser enviados ao servidor:

- `sites-available/mestresporperto.online` - Removido CORS, atualizado porta para 5001
- `sites-enabled/mestresporperto.online` - Removido CORS, atualizado porta para 5001
- `backend/src/middlewares/rateLimiter.ts` - Adicionado validate: { trustProxy: false }
- `backend/src/utils/jwt.ts` - Corrigido erro de tipos TypeScript
- `backend/src/config/index.ts` - Adicionado interface Config com tipos explícitos
- `backend/.env.production` - Arquivo de exemplo para produção

## Passos para Corrigir no Servidor

### 1. Fazer upload dos arquivos corrigidos

Envie estes arquivos para o servidor:
```bash
# Via SCP, FTP ou seu método preferido, enviar:
- sites-available/mestresporperto.online → /etc/nginx/sites-available/
- sites-enabled/mestresporperto.online → /etc/nginx/sites-enabled/
- backend/.env.production → /var/www/mestres-por-perto/backend/.env
- backend/src/middlewares/rateLimiter.ts
- backend/src/utils/jwt.ts
- backend/src/config/index.ts
```

### 2. Configurar variáveis de ambiente no servidor

No servidor, edite o arquivo `.env`:

```bash
cd /var/www/mestres-por-perto/backend
nano .env
```

Configure as seguintes variáveis (ajuste conforme suas credenciais):

```env
DATABASE_URL="mysql://mestres_user:SUA_SENHA@localhost:3306/mestres_db"
JWT_SECRET="gere_uma_chave_aleatoria_segura_aqui"
JWT_EXPIRES_IN="7d"
PORT=5001
NODE_ENV=production
FRONTEND_URL="https://mestresporperto.online"
MAX_FILE_SIZE=5242880
UPLOAD_PATH="./uploads"
```

**Importante**: 
- Use a senha correta do MySQL
- Gere um JWT_SECRET forte e aleatório (pode usar: `openssl rand -base64 32`)

### 3. Testar e recarregar nginx

```bash
# Testar configuração do nginx
sudo nginx -t

# Se OK, recarregar nginx
sudo systemctl reload nginx
```

### 4. Rebuild e restart do backend

```bash
cd /var/www/mestres-por-perto/backend

# Instalar dependências (se necessário)
npm install

# Build
npm run build

# Restart com PM2
pm2 restart mestres-backend

# Verificar logs
pm2 logs mestres-backend --lines 50
```

### 5. Build e restart do frontend

```bash
cd /var/www/mestres-por-perto/frontend

# Build de produção
npm run build

# Restart com PM2
pm2 restart mestres-frontend

# Verificar logs
pm2 logs mestres-frontend --lines 50
```

### 6. Verificar se está funcionando

```bash
# Testar health check do backend
curl http://localhost:5001/health

# Deve retornar: {"status":"OK","message":"API está funcionando!"}
```

## Verificação Final

Após executar todos os passos:

1. Acesse: https://mestresporperto.online
2. Abra DevTools (F12) → Console
3. Não deve haver mais erros de CORS ou 404
4. Teste o cadastro de usuário
5. Verifique se a API está respondendo

## Comandos Úteis

```bash
# Ver status dos processos PM2
pm2 status

# Ver logs em tempo real
pm2 logs

# Reiniciar tudo
pm2 restart all

# Salvar configuração PM2
pm2 save

# Ver informações detalhadas
pm2 show mestres-backend
pm2 show mestres-frontend
```

## Troubleshooting

### Se ainda houver erro de CORS:

```bash
# Verificar se o CORS está duplicado
curl -I https://api.mestresporperto.online/api/configuracao

# Deve ter APENAS UM header Access-Control-Allow-Origin
```

### Se o backend não conectar ao banco:

```bash
# Testar conexão MySQL
mysql -u mestres_user -p mestres_db

# Verificar se DATABASE_URL está correta
cd /var/www/mestres-por-perto/backend
cat .env | grep DATABASE_URL
```

### Se houver erro de permissões em uploads:

```bash
cd /var/www/mestres-por-perto/backend
mkdir -p uploads
chmod 755 uploads
chown -R www-data:www-data uploads
```
