# Correção de Erros 404 na API em Produção

## Problema Identificado

O projeto em produção está retornando erros 404 para todas as requisições da API porque:

1. O frontend está configurado para chamar `api.mestresporperto.online` (subdomínio)
2. Mas o nginx só está configurado para `mestresporperto.online/api` (path)
3. Algumas chamadas ainda estão indo para `localhost:5000` (erro de configuração)

### Erros observados:
- `api.mestresporperto.online/profissionais/search` → 404
- `api.mestresporperto.online/auth/register` → 404
- `localhost:5000/api/configuracao` → ERR_CONNECTION_REFUSED

## Soluções Disponíveis

### Solução 1: Usar Subdomínio API (RECOMENDADO)

Esta solução mantém a URL atual `api.mestresporperto.online` e configura o nginx para suportá-la.

#### Passo 1: Configurar DNS

No provedor de DNS (Registro.br, Cloudflare, etc.), adicione um registro A:
```
Tipo: A
Nome: api
Valor: [IP do servidor]
TTL: 3600
```

#### Passo 2: Instalar Certificado SSL para o Subdomínio

No servidor, execute:

```bash
sudo certbot certonly --nginx -d api.mestresporperto.online
```

#### Passo 3: Configurar Nginx

Copie o arquivo de configuração do nginx:

```bash
# No servidor
sudo cp /caminho/para/nginx-api-subdomain.conf /etc/nginx/sites-available/api.mestresporperto.online

# Crie o link simbólico
sudo ln -s /etc/nginx/sites-available/api.mestresporperto.online /etc/nginx/sites-enabled/

# Teste a configuração
sudo nginx -t

# Se OK, recarregue o nginx
sudo systemctl reload nginx
```

#### Passo 4: Configurar Variável de Ambiente do Frontend

No servidor, edite o arquivo `.env` do frontend:

```bash
cd /var/www/mestres-por-perto/frontend
nano .env
```

Adicione ou modifique:
```
NEXT_PUBLIC_API_URL=https://api.mestresporperto.online
```

**IMPORTANTE**: Note que NÃO tem `/api` no final, pois o nginx do subdomínio já adiciona automaticamente.

#### Passo 5: Rebuild do Frontend

```bash
cd /var/www/mestres-por-perto/frontend
npm run build
pm2 restart frontend
```

---

### Solução 2: Usar Path no Domínio Principal (ALTERNATIVA)

Esta solução usa `mestresporperto.online/api` em vez do subdomínio.

#### Passo 1: Configurar Variável de Ambiente do Frontend

No servidor, edite o arquivo `.env` do frontend:

```bash
cd /var/www/mestres-por-perto/frontend
nano .env
```

Adicione ou modifique:
```
NEXT_PUBLIC_API_URL=https://mestresporperto.online/api
```

#### Passo 2: Rebuild do Frontend

```bash
cd /var/www/mestres-por-perto/frontend
npm run build
pm2 restart frontend
```

#### Passo 3: Verificar Configuração do Nginx

O arquivo `nginx-config-example.conf` já está correto para esta abordagem. Certifique-se de que está aplicado:

```bash
sudo nginx -t
sudo systemctl reload nginx
```

---

## Verificação

Após aplicar uma das soluções, verifique:

### 1. Teste a API diretamente

**Para Solução 1 (subdomínio):**
```bash
curl https://api.mestresporperto.online/categorias
```

**Para Solução 2 (path):**
```bash
curl https://mestresporperto.online/api/categorias
```

Ambos devem retornar uma lista de categorias.

### 2. Verifique o Console do Navegador

Acesse o site e abra o DevTools (F12). As requisições devem estar indo para:
- **Solução 1**: `https://api.mestresporperto.online/profissionais/search`
- **Solução 2**: `https://mestresporperto.online/api/profissionais/search`

E retornando status 200.

### 3. Teste Login e Cadastro

- Tente fazer login em: `https://mestresporperto.online/login`
- Tente criar uma conta em: `https://mestresporperto.online/cadastro`

Ambos devem funcionar sem erros 404.

---

## Troubleshooting

### Ainda vejo chamadas para localhost:5000

**Causa**: A variável de ambiente não foi definida corretamente ou o frontend não foi reconstruído.

**Solução**:
```bash
cd /var/www/mestres-por-perto/frontend

# Verifique se o .env existe e está correto
cat .env

# Se não existir, crie:
echo "NEXT_PUBLIC_API_URL=https://api.mestresporperto.online" > .env

# Rebuild
npm run build
pm2 restart frontend

# Limpe o cache do navegador (Ctrl+Shift+Delete)
```

### Erro de CORS

**Causa**: O nginx não está permitindo requisições do domínio principal.

**Solução**: Certifique-se de que a configuração do nginx inclui os headers CORS apropriados (já incluídos no `nginx-api-subdomain.conf`).

### Certificado SSL inválido para api.mestresporperto.online

**Causa**: Certbot não gerou certificado para o subdomínio.

**Solução**:
```bash
sudo certbot certonly --nginx -d api.mestresporperto.online
sudo systemctl reload nginx
```

### Backend não está rodando

**Causa**: O processo do backend pode ter parado.

**Solução**:
```bash
# Verifique se está rodando
pm2 list

# Se não estiver, inicie:
cd /var/www/mestres-por-perto/backend
npm run build
pm2 start dist/server.js --name backend

# Ou restart se já existe:
pm2 restart backend
```

---

## Checklist de Verificação

Antes de considerar o problema resolvido, certifique-se de que:

- [ ] DNS está configurado (apenas para Solução 1)
- [ ] Certificado SSL está instalado (apenas para Solução 1)
- [ ] Nginx está configurado e reload foi executado
- [ ] `.env` do frontend tem a URL correta
- [ ] Frontend foi reconstruído (`npm run build`)
- [ ] PM2 foi reiniciado para frontend e backend
- [ ] Teste com curl retorna 200
- [ ] Login funciona
- [ ] Cadastro funciona
- [ ] Busca de profissionais funciona
- [ ] Não há erros 404 no console do navegador
- [ ] Não há chamadas para localhost:5000

---

## Recomendação

**Use a Solução 1** (subdomínio `api.mestresporperto.online`) porque:

1. É mais profissional e escalável
2. Facilita deploy em servidores separados no futuro
3. Permite cache e rate limiting específicos para API
4. Segue as melhores práticas de arquitetura de APIs

A configuração do nginx para esta solução já foi criada em `nginx-api-subdomain.conf`.
