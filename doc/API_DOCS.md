# 📚 API DOCUMENTATION - MESTRES

Documentação completa das rotas da API.

## Base URL

```
http://localhost:5000/api
```

## Autenticação

A maioria das rotas requer autenticação via JWT. Inclua o token no header:

```
Authorization: Bearer {token}
```

---

## 🔐 Auth Routes

### POST /auth/register

Registrar novo usuário.

**Body:**
```json
{
  "email": "user@example.com",
  "senha": "password123",
  "telefone": "11999999999",
  "role": "CLIENTE",
  "nome": "João Silva",
  "cidade": "São Paulo",
  "estado": "SP"
}
```

**Response:**
```json
{
  "message": "Usuário criado com sucesso",
  "token": "jwt_token_here",
  "user": {
    "id": 1,
    "email": "user@example.com",
    "role": "CLIENTE"
  }
}
```

### POST /auth/login

Fazer login.

**Body:**
```json
{
  "email": "user@example.com",
  "senha": "password123"
}
```

### GET /auth/profile

Buscar perfil do usuário autenticado.

**Headers:** `Authorization: Bearer {token}`

---

## 👷 Profissionais Routes

### GET /profissionais/search

Buscar profissionais com filtros.

**Query Params:**
- `cidade` - Filtrar por cidade
- `regiao` - Filtrar por região
- `categoriaId` - Filtrar por categoria
- `tipoObra` - Filtrar por tipo de obra
- `valorMaximo` - Valor máximo da diária
- `avaliacaoMinima` - Avaliação mínima
- `apenasDisponiveis` - true/false
- `orderBy` - popularidade, avaliacao, preco, recentes
- `page` - Número da página
- `limit` - Itens por página
- `busca` - Buscar por nome

**Response:**
```json
{
  "profissionais": [...],
  "pagination": {
    "total": 50,
    "page": 1,
    "limit": 20,
    "totalPages": 3
  }
}
```

### GET /profissionais/:id

Buscar profissional por ID.

### POST /profissionais/contato

Registrar contato com profissional.

**Headers:** `Authorization: Bearer {token}`

**Body:**
```json
{
  "profissionalId": 1,
  "tipoContato": "whatsapp"
}
```

### PUT /profissionais/perfil

Atualizar perfil do profissional.

**Headers:** `Authorization: Bearer {token}`  
**Role:** PROFISSIONAL

---

## ⭐ Avaliações Routes

### POST /avaliacoes

Criar avaliação.

**Headers:** `Authorization: Bearer {token}`  
**Role:** CLIENTE

**Body:**
```json
{
  "profissionalId": 1,
  "estrelas": 5,
  "comentario": "Excelente trabalho!"
}
```

### POST /avaliacoes/responder

Responder avaliação.

**Headers:** `Authorization: Bearer {token}`  
**Role:** PROFISSIONAL

**Body:**
```json
{
  "avaliacaoId": 1,
  "resposta": "Obrigado pelo feedback!"
}
```

### POST /avaliacoes/curtir

Curtir avaliação.

**Body:**
```json
{
  "avaliacaoId": 1
}
```

### DELETE /avaliacoes/:id

Deletar avaliação.

**Headers:** `Authorization: Bearer {token}`

---

## 💙 Cliente Routes

### POST /clientes/favoritos

Adicionar aos favoritos.

**Headers:** `Authorization: Bearer {token}`  
**Role:** CLIENTE

**Body:**
```json
{
  "profissionalId": 1
}
```

### DELETE /clientes/favoritos/:profissionalId

Remover dos favoritos.

### GET /clientes/favoritos

Listar favoritos.

### GET /clientes/contatos

Listar histórico de contatos.

---

## 👨‍💼 Admin Routes

**Todas as rotas requerem role ADMIN**

### GET /admin/stats

Estatísticas do dashboard.

**Response:**
```json
{
  "stats": {
    "totalProfissionais": 150,
    "totalClientes": 500,
    "totalAvaliacoes": 300,
    "totalContatos": 1000,
    "profissionaisPendentes": 10,
    "crescimentoMensal": {
      "profissionais": 20,
      "clientes": 50
    }
  },
  "maisProcurados": [...]
}
```

### GET /admin/profissionais/pendentes

Lista profissionais pendentes de aprovação.

### PUT /admin/profissionais/:id/aprovar

Aprovar profissional.

### PUT /admin/profissionais/:id/bloquear

Bloquear profissional.

### DELETE /admin/usuarios/:id

Deletar usuário.

### POST /admin/categorias

Criar categoria.

**Body:**
```json
{
  "nome": "Pintor",
  "descricao": "Profissional de pintura"
}
```

### GET /admin/categorias

Listar categorias.

### PUT /admin/categorias/:id

Atualizar categoria.

### DELETE /admin/categorias/:id

Deletar categoria.

### POST /admin/badges

Criar badge.

**Body:**
```json
{
  "nome": "Top da Semana",
  "descricao": "Melhor da semana",
  "icone": "⭐",
  "cor": "#f59e0b"
}
```

### POST /admin/badges/atribuir

Atribuir badge a profissional.

**Body:**
```json
{
  "profissionalId": 1,
  "badgeId": 1,
  "dataFim": "2024-12-31"
}
```

---

## ⚠️ Códigos de Erro

- `200` - Sucesso
- `201` - Criado
- `400` - Requisição inválida
- `401` - Não autenticado
- `403` - Acesso negado
- `404` - Não encontrado
- `409` - Conflito (já existe)
- `429` - Muitas requisições (rate limit)
- `500` - Erro interno

---

## 🔒 Rate Limiting

- **Login:** 5 tentativas / 15 minutos
- **Registro:** 3 tentativas / 1 hora
- **Contato:** 10 contatos / 1 minuto
- **API Geral:** 100 requisições / 15 minutos

---

**Para mais detalhes, consulte o código fonte dos controllers.**
