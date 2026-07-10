# 📦 Arquivos de Deploy Criados

## Scripts de Deploy

### 1. `deploy.sh` - Script Principal de Deploy
- ✅ Verifica e seleciona portas disponíveis automaticamente
- ✅ Instala todas as dependências necessárias
- ✅ Configura Nginx como reverse proxy
- ✅ Configura SSL/HTTPS com Let's Encrypt
- ✅ Configura PM2 para gerenciar processos
- ✅ Configura backups automáticos do banco
- ✅ Configura firewall UFW
- ✅ Cria script de atualização

**Uso:**
```bash
chmod +x deploy.sh
./deploy.sh
```

### 2. `check-ports.sh` - Verificador de Portas
- Verifica quais portas estão em uso
- Sugere portas disponíveis para backend e frontend
- Lista todos os serviços rodando

**Uso:**
```bash
chmod +x check-ports.sh
./check-ports.sh
```

### 3. `git-init.sh` - Inicializar Git
- Inicializa repositório Git
- Faz commit inicial com todos os arquivos
- Instruções para configurar remote

**Uso:**
```bash
chmod +x git-init.sh
./git-init.sh
```

## Documentação

### 4. `DEPLOY.md` - Guia Completo de Deploy
Inclui:
- 📋 Pré-requisitos
- 🚀 Instalação passo a passo
- 🔐 Configuração do banco de dados
- 🌐 Configuração de DNS
- 🔒 Configuração SSL
- 📊 Comandos de gerenciamento (PM2, Nginx)
- 🔧 Troubleshooting completo
- 🔐 Dicas de segurança
- 📈 Otimizações de performance

### 5. `UPDATE_GUIDE.md` - Guia de Atualização
Inclui:
- 🔄 Processo de atualização automática
- 📝 Processo manual detalhado
- 🚨 Rollback em caso de problemas
- ✅ Checklist pós-atualização
- 🛠️ Troubleshooting comum
- 📅 Manutenção regular

### 6. `ENVIRONMENT_VARIABLES.md` - Variáveis de Ambiente
Inclui:
- 🔐 Templates para backend (.env)
- 🔐 Templates para frontend (.env.production)
- 🔧 Como gerar valores seguros
- 🔒 Checklist de segurança
- 🛡️ Boas práticas

### 7. `README.md` - Documentação Principal
Inclui:
- 🚀 Instruções de deploy rápido
- 🛠️ Setup desenvolvimento local
- 📊 Stack tecnológico
- 🔑 Lista de funcionalidades
- 📞 Comandos úteis
- 🔒 Informações de segurança

## Arquivos de Configuração

### 8. `nginx-config-example.conf` - Exemplo Nginx
Configuração completa do Nginx incluindo:
- Rate limiting
- SSL/HTTPS
- Proxy reverso para backend e frontend
- Cache de arquivos estáticos
- Compressão gzip
- Headers de segurança
- Upload de arquivos

### 9. `.gitignore` - Arquivos Ignorados
Configurado para ignorar:
- node_modules
- .env e variáveis de ambiente
- Builds (dist, .next)
- Logs
- Uploads de usuários
- Backups

### 10. `backend/dist/uploads/.gitkeep`
- Mantém a pasta uploads no Git
- Pasta será usada para fotos de perfil em produção

## Estrutura de Produção

Após o deploy, a estrutura em `/var/www/mestres-por-perto/` será:

```
/var/www/mestres-por-perto/
├── backend/
│   ├── dist/               # Código compilado
│   │   └── uploads/        # Fotos de perfil
│   ├── prisma/             # Schemas e migrations
│   └── .env                # Variáveis de ambiente
├── frontend/
│   ├── .next/              # Build do Next.js
│   └── .env.production     # Variáveis de ambiente
├── ecosystem.config.js     # Configuração PM2
├── update.sh              # Script de atualização
└── logs/                  # Logs das aplicações
    ├── backend-*.log
    └── frontend-*.log
```

## Backups

### Banco de Dados
- Localização: `/var/backups/mestres-db/`
- Frequência: Diária (2h da manhã)
- Retenção: 7 dias
- Script: `/usr/local/bin/backup-mestres-db.sh`

## Ports

O script `deploy.sh` verifica automaticamente portas disponíveis:

**Padrão:**
- Backend: 5000 (ou próxima disponível)
- Frontend: 3000 (ou próxima disponível)

**Nginx:**
- 80 (HTTP - redireciona para HTTPS)
- 443 (HTTPS - porta pública)

## Comandos Principais

### Deploy Inicial
```bash
./deploy.sh
```

### Verificar Portas
```bash
./check-ports.sh
```

### Atualizar Aplicação
```bash
/var/www/mestres-por-perto/update.sh
```

### Gerenciar PM2
```bash
pm2 status
pm2 logs
pm2 restart all
```

### Gerenciar Nginx
```bash
sudo nginx -t
sudo systemctl restart nginx
```

### Backup Manual
```bash
/usr/local/bin/backup-mestres-db.sh
```

## Checklist de Deploy

- [ ] VPS com Ubuntu 20.04+ configurada
- [ ] Acesso SSH root funcionando
- [ ] MySQL instalado e configurado
- [ ] DNS apontando para IP da VPS
- [ ] Clonar repositório em `/var/www/`
- [ ] Executar `chmod +x deploy.sh`
- [ ] Executar `./deploy.sh`
- [ ] Editar `backend/.env` com credenciais reais
- [ ] Aguardar propagação do DNS
- [ ] Configurar SSL com certbot
- [ ] Testar aplicação em https://mestresporperto.online
- [ ] Configurar backup
- [ ] Documentar senhas em local seguro

## Próximos Passos Após Deploy

1. **Configurar DNS**: Apontar domínio para IP da VPS
2. **Aguardar Propagação**: 5min a 48h (geralmente 30min)
3. **Configurar SSL**: `sudo certbot --nginx -d mestresporperto.online -d www.mestresporperto.online`
4. **Testar Aplicação**: Acessar https://mestresporperto.online
5. **Monitorar Logs**: `pm2 logs`
6. **Configurar Monitoramento**: PM2 Plus, NewRelic, etc (opcional)
7. **Documentar**: Guardar credenciais em gerenciador de senhas

## Suporte

Para problemas, consulte:
- `DEPLOY.md` - Seção Troubleshooting
- `UPDATE_GUIDE.md` - Seção Troubleshooting Comum
- Logs: `pm2 logs` e `/var/log/nginx/`

---

✅ **Tudo pronto para deploy em produção!**
