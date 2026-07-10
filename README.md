# 🏗️ MESTRES - Marketplace de Profissionais da Construção Civil

Sistema completo para cadastro, busca e ranqueamento de profissionais da construção civil.

## 🎯 Funcionalidades Principais

- ✅ Cadastro de profissionais e clientes
- 🔍 Busca avançada com múltiplos filtros
- 📊 Ranqueamento automático por popularidade
- ⭐ Sistema de avaliações com estrelas
- 📱 Contato via WhatsApp e ligação
- 👨‍💼 Painel administrativo completo
- 📈 Métricas e analytics
- 🔒 Sistema de autenticação seguro (JWT)

## 🚀 Tecnologias

### Backend
- Node.js + Express + TypeScript
- MySQL + Prisma ORM
- JWT para autenticação
- Multer para upload de imagens
- Bcrypt para criptografia

### Frontend
- Next.js 14 + TypeScript
- Tailwind CSS
- React Hook Form + Zod
- Axios
- SWR para cache

## 📂 Estrutura do Projeto

```
MESTRES/
├── backend/              # API Node.js + Express
│   ├── src/
│   │   ├── config/      # Configurações
│   │   ├── controllers/ # Controladores
│   │   ├── middlewares/ # Middlewares
│   │   ├── models/      # Models Prisma
│   │   ├── routes/      # Rotas da API
│   │   ├── services/    # Lógica de negócio
│   │   ├── utils/       # Utilitários
│   │   └── server.ts    # Servidor principal
│   ├── prisma/
│   │   └── schema.prisma # Schema do banco
│   ├── uploads/         # Arquivos enviados
│   └── package.json
│
├── frontend/            # Next.js App
│   ├── src/
│   │   ├── app/        # App Router (Next.js 14)
│   │   ├── components/ # Componentes React
│   │   ├── contexts/   # Context API
│   │   ├── hooks/      # Custom Hooks
│   │   ├── lib/        # Bibliotecas
│   │   ├── services/   # API calls
│   │   ├── types/      # TypeScript types
│   │   └── utils/      # Utilitários
│   ├── public/         # Arquivos estáticos
│   └── package.json
│
└── README.md           # Este arquivo
```

## ⚙️ Instalação e Configuração

### 1. Clonar o repositório

```bash
cd MESTRES
```

### 2. Configurar Backend

```bash
cd backend
npm install
```

Criar arquivo `.env`:

```env
DATABASE_URL="mysql://user:password@localhost:3306/mestres_db"
JWT_SECRET="seu_secret_super_seguro_aqui"
JWT_EXPIRES_IN="7d"
PORT=5000
FRONTEND_URL="http://localhost:3000"
```

Executar migração do banco:

```bash
npx prisma migrate dev
npx prisma generate
```

Iniciar servidor:

```bash
npm run dev
```

### 3. Configurar Frontend

```bash
cd frontend
npm install
```

Criar arquivo `.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

Iniciar aplicação:

```bash
npm run dev
```

Acessar: `http://localhost:3000`

## 👥 Tipos de Usuário

### 1. Cliente
- Buscar profissionais
- Favoritar profissionais
- Avaliar com estrelas
- Ver histórico de contatos

### 2. Profissional
- Criar perfil completo
- Upload de portfólio
- Gerenciar disponibilidade
- Ver métricas de popularidade
- Responder avaliações

### 3. Admin
- Aprovar/bloquear profissionais
- Moderar avaliações
- Gerenciar categorias
- Ver estatísticas completas
- Criar destaques

## 📊 Sistema de Ranqueamento

O algoritmo de ranking considera:

1. **Cliques no WhatsApp** (peso alto)
2. **Cliques em ligação** (peso médio)
3. **Avaliações recebidas**
4. **Média de estrelas**
5. **Frequência de contatos**

Quanto mais o profissional é procurado, mais ele sobe no ranking!

## 🏅 Badges e Destaques

- 🔥 **Mais Procurado** - Profissionais com mais contatos
- ⭐ **Top da Semana** - Melhor ranking semanal
- 💯 **Bem Avaliado** - Média 4.5+ estrelas

## 📱 Mobile First

Todo o sistema é otimizado para dispositivos móveis, com design responsivo e performance otimizada.

## 🔐 Segurança

- Senhas criptografadas com bcrypt
- Autenticação JWT
- Rate limiting
- Validação de inputs
- Proteção contra SQL Injection
- CORS configurado
- Sanitização de dados

## 📈 Futuras Melhorias

- [ ] Plano Premium para profissionais
- [ ] Chat interno em tempo real
- [ ] Sistema de orçamento
- [ ] Geolocalização com mapa
- [ ] Integração com pagamento
- [ ] Aplicativo mobile nativo
- [ ] Sistema de assinatura
- [ ] Notificações push

## 📞 Suporte

Para dúvidas ou sugestões, entre em contato.

---

**Desenvolvido com ❤️ para conectar profissionais e clientes da construção civil**
