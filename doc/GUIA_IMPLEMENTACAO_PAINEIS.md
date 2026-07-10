# 🚀 Guia de Implementação dos Painéis - Sistema Mestres

## ✅ Já Implementado

### 1. Modal de Solicitação de Orçamento via WhatsApp
- ✅ Componente `ModalSolicitacaoOrcamento.tsx` criado
- ✅ Integrado ao `ProfissionalCard.tsx`
- ✅ Campos: nome, tamanho obra, endereço, tipo (orçamento/imediato), descrição
- ✅ Mensagem formatada automaticamente para WhatsApp
- ✅ Model `SolicitacaoOrcamento` adicionado ao Prisma schema
- ✅ Migration criada e aplicada

**Como usar:**
1. Cliente faz login
2. Clica em "WhatsApp" no card do profissional
3. Preenche formulário com detalhes da obra
4. Mensagem formatada abre automaticamente no WhatsApp

---

## 📋 Próximos Passos - Implementação Manual

Devido ao tamanho dos código, aqui está a estrutura completa que você precisa implementar:

### 2. Painel do Profissional

#### Backend - Criar Endpoints

Arquivo: `backend/src/routes/profissional.ts`

Adicione estas rotas:
```typescript
// Painel do profissional
router.get('/meu-perfil', auth, profissionalController.getMeuPerfil);
router.put('/atualizar-perfil', auth, profissionalController.atualizarPerfil);
router.post('/upload-foto-perfil', auth, upload.single('foto'), profissionalController.uploadFotoPerfil);
router.post('/upload-foto-portfolio', auth, upload.single('foto'), profissionalController.uploadFotoPortfolio);
router.delete('/portfolio/:fotoId', auth, profissionalController.deletarFotoPortfolio);
```

Arquivo: `backend/src/controllers/profissionalController.ts`

Adicione estes métodos:
- `getMeuPerfil`: Buscar dados do perfil com include de profissões, portfolio, badges
- `atualizarPerfil`: Atualizar dados pessoais, descrição, experiência
- `uploadFotoPerfil`: Upload de foto de perfil (use multer)
- `uploadFotoPortfolio`: Upload de fotos de trabalhos realizados
- `deletarFotoPortfolio`: Remover foto do portfólio

#### Frontend - Painel Completo

Arquivo: `frontend/src/app/painel/profissional/page.tsx`

Sistema de tabs com 4 seções:

**1. Dashboard** (Estatísticas)
- Total de visualizações
- Total de contatos
- Média de avaliações
- Score de popularidade
- Dicas para melhorar perfil

**2. Editar Perfil**
- Upload de foto de perfil
- Nome, cidade, estado, região
- Valor da diária
- Telefone WhatsApp
- Aceita ligação (checkbox)
- Anos de experiência
- Instagram e Facebook

**3. Portfólio**
- Grid de fotos dos trabalhos
- Botão "Adicionar Foto"
- Upload múltiplo de imagens
- Descrição opcional para cada foto
- Botão deletar em cada foto

**4. Experiência**
- Campo "Descrição Profissional" (textarea)
- Campo "História Profissional" (textarea longa)
- Salvar alterações

---

### 3. Painel do Cliente

#### Backend - Criar Endpoints

Arquivo: `backend/src/routes/cliente.ts`

```typescript
// Painel do cliente
router.get('/meu-perfil', auth, clienteController.getMeuPerfil);
router.put('/atualizar-perfil', auth, clienteController.atualizarPerfil);
router.get('/favoritos', auth, clienteController.getFavoritos);
router.post('/favoritos/:profissionalId', auth, clienteController.addFavorito);
router.delete('/favoritos/:favoritoId', auth, clienteController.removeFavorito);
router.get('/meus-comentarios', auth, clienteController.getMeusComentarios);
router.put('/alterar-senha', auth, clienteController.alterarSenha);
```

#### Frontend - Painel Completo

Arquivo: `frontend/src/app/painel/cliente/page.tsx`

Sistema de tabs com 4 seções:

**1. Dashboard**
- Seus favoritos (lista cards)
- Últimos comentários
- Solicitações de orçamento enviadas

**2. Contatos Favoritos**
- Lista de profissionais favoritados
- Botão WhatsApp/Ligar para cada um
- Botão remover dos favoritos
- Filtros por categoria

**3. Meus Comentários**
- Lista de todas as avaliações feitas
- Status: Respondido/Não respondido
- Total de curtidas recebidas
- Link para o perfil do profissional
- Opção de editar/deletar

**4. Editar Perfil**
- Nome, cidade, estado
- Email (somente leitura)
- Telefone
- Alterar senha (campos: senha atual, nova senha, confirmar)
- Foto de perfil

---

### 4. Dashboard Admin

#### Backend - Criar Endpoints

Arquivo: `backend/src/routes/admin.ts`

```typescript
// Dashboard e estatísticas
router.get('/dashboard', auth, authorize('ADMIN'), adminController.getDashboard);
router.get('/clientes', auth, authorize('ADMIN'), adminController.getClientes);
router.get('/profissionais', auth, authorize('ADMIN'), adminController.getProfissionais);
router.put('/profissionais/:id/aprovar', auth, authorize('ADMIN'), adminController.aprovarProfissional);
router.put('/profissionais/:id/reprovar', auth, authorize('ADMIN'), adminController.reprovarProfissional);
router.get('/estatisticas', auth, authorize('ADMIN'), adminController.getEstatisticas);
```

#### Frontend - Dashboard Completo

Arquivo: `frontend/src/app/painel/admin/page.tsx`

Sistema de tabs com 5 seções:

**1. Dashboard (Visão Geral)**
```
┌────────────────────────────────────────┐
│  Cards de Métricas (4 colunas)        │
│  - Total Usuários                      │
│  - Total Profissionais Ativos          │
│  - Total Clientes                      │
│  - Avaliações Hoje                     │
├────────────────────────────────────────┤
│  Gráficos                              │
│  - Cadastros por mês (linha)           │
│  - Profissionais por categoria (barra) │
│  - Contatos por dia (área)             │
└────────────────────────────────────────┘
```

**2. Gestão de Profissionais**
- Tabela com todos os profissionais
- Colunas: Nome, Categoria, Cidade, Status, Ações
- Filtros: Status (Pendente/Aprovado/Reprovado), Categoria, Cidade
- Ações: Aprovar, Reprovar, Ver perfil, Desativar
- Paginação

**3. Gestão de Clientes**
- Tabela com todos os clientes
- Colunas: Nome, Email, Cidade, Data Cadastro, Ações
- Filtro por cidade
- Ações: Ver detalhes, Desativar
- Paginação

**4. Categorias**
- Lista de categorias
- Adicionar nova categoria
- Editar/Desativar categorias
- Contador de profissionais por categoria

**5. Badges**
- Lista de badges disponíveis
- Criar novo badge (nome, descrição, ícone, cor)
- Atribuir badge a profissional
- Remover badges

---

## 🎨 Componentes Úteis para Criar

### 1. Componente de Upload de Imagem
```tsx
// frontend/src/components/ImageUploader.tsx
interface ImageUploaderProps {
  onUpload: (file: File) => Promise<void>;
  currentImage?: string;
  label: string;
}
```

### 2. Componente de Tabs
```tsx
// frontend/src/components/Tabs.tsx
interface Tab {
  id: string;
  label: string;
  icon: React.ComponentType;
  content: React.ReactNode;
}
```

### 3. Card de Estatística
```tsx
// frontend/src/components/StatsCard.tsx
interface StatsCardProps {
  title: string;
  value: string | number;
  icon: React.ComponentType;
  color: 'blue' | 'green' | 'yellow' | 'purple';
}
```

---

## 📦 Bibliotecas que Podem Ajudar

### Para Gráficos no Dashboard Admin:
```bash
npm install recharts
# ou
npm install chart.js react-chartjs-2
```

### Para Upload de Arquivos:
```bash
npm install multer @types/multer
```

### Para Validação de Formulários:
```bash
npm install zod react-hook-form @hookform/resolvers
```

---

## 🔐 Segurança

Lembre-se de:
1. ✅ Sempre validar autenticação nos endpoints
2. ✅ Verificar permissões (middleware `authorize`)
3. ✅ Validar tamanho de arquivos (máx 5MB para imagens)
4. ✅ Sanitizar inputs do usuário
5. ✅ Usar HTTPS em produção
6. ✅ Configurar CORS corretamente

---

## 📝 Exemplo de Uso do Multer

```typescript
// backend/src/config/multer.ts
import multer from 'multer';
import path from 'path';

const storage = multer.diskStorage({
  destination: './uploads/',
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

export const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|webp/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    
    if (mimetype && extname) {
      return cb(null, true);
    }
    cb(new Error('Apenas imagens são permitidas!'));
  }
});
```

---

## 🚀 Ordem de Implementação Sugerida

1. ✅ Modal de orçamento WhatsApp (COMPLETO)
2. 🔄 Painel Profissional - Backend
3. 🔄 Painel Profissional - Frontend
4. 🔄 Painel Cliente - Backend
5. 🔄 Painel Cliente - Frontend
6. 🔄 Dashboard Admin - Backend
7. 🔄 Dashboard Admin - Frontend

---

## 📱 Teste com as Credenciais

```
Profissional: joao.pedreiro@example.com / profissional123
Cliente: cliente1@example.com / cliente123
Admin: admin@mestres.com / admin123
```

---

**Nota**: O código base está pronto. Agora é questão de implementar seguindo este guia! 🎯
