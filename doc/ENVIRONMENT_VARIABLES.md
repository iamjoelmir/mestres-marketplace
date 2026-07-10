# 🔐 Variáveis de Ambiente

## Backend (.env)

Localização: `backend/.env`

```bash
# Ambiente (development ou production)
NODE_ENV=production

# Porta do servidor backend
PORT=5000

# URL do banco de dados MySQL
# Formato: mysql://usuario:senha@host:porta/database
DATABASE_URL="mysql://mestres_user:SuaSenhaSegura123!@localhost:3306/mestres_db"

# Secret para JWT (gerar com: openssl rand -base64 32)
JWT_SECRET=sua_chave_secreta_muito_segura_aqui_32_caracteres_minimo

# URL do frontend (para CORS)
FRONTEND_URL=https://mestresporperto.online
```

## Frontend (.env.production)

Localização: `frontend/.env.production`

```bash
# URL da API backend
NEXT_PUBLIC_API_URL=https://mestresporperto.online/api
```

## Frontend (.env.local) - Desenvolvimento

Localização: `frontend/.env.local`

```bash
# URL da API backend em desenvolvimento
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

## 🔧 Como Gerar Valores Seguros

### JWT Secret

```bash
openssl rand -base64 32
```

### Senha MySQL Forte

```bash
openssl rand -base64 24
```

## 📝 Notas Importantes

1. **NUNCA** commite arquivos `.env` no Git
2. Os arquivos `.env` devem ter permissões restritas: `chmod 600 .env`
3. Use senhas diferentes para cada ambiente (dev, staging, prod)
4. Troque as senhas periodicamente
5. Mantenha backup seguro das variáveis de ambiente

## 🔒 Checklist de Segurança

- [ ] `.env` está no `.gitignore`
- [ ] Senhas têm no mínimo 16 caracteres
- [ ] JWT_SECRET é único e aleatório
- [ ] DATABASE_URL não usa senha padrão
- [ ] Permissões do arquivo: `chmod 600 backend/.env`
- [ ] Backup das variáveis em local seguro
- [ ] Senhas diferentes em dev/prod

## 📋 Template para Produção

Copie e preencha com valores reais:

### backend/.env
```bash
NODE_ENV=production
PORT=5000
DATABASE_URL="mysql://mestres_user:___SENHA___@localhost:3306/mestres_db"
JWT_SECRET=___GERAR_COM_OPENSSL___
FRONTEND_URL=https://mestresporperto.online
```

### frontend/.env.production
```bash
NEXT_PUBLIC_API_URL=https://mestresporperto.online/api
```

## 🛡️ Boas Práticas

1. **Rotação de Senhas**: Troque senhas a cada 90 dias
2. **Auditoria**: Registre quando e quem teve acesso às variáveis
3. **Encriptação**: Use ferramentas como `ansible-vault` ou `git-crypt` para versionar `.env` com segurança
4. **Monitoramento**: Configure alertas para acessos suspeitos
5. **Backup**: Mantenha backup das variáveis em cofre digital (1Password, Bitwarden, etc)
