# 🔐 Credenciais de Teste

Após executar o seed do banco de dados (`npx prisma db seed`), os seguintes usuários de teste são criados:

## 👨‍💼 Admin

- **Email**: `admin@mestres.com`
- **Senha**: `admin123`
- **Acesso**: Painel administrativo completo

## 👤 Clientes

### Cliente 1
- **Email**: `cliente1@example.com`
- **Senha**: `cliente123`
- **Nome**: João Silva
- **Cidade**: São Paulo, SP

### Cliente 2
- **Email**: `cliente2@example.com`
- **Senha**: `cliente123`
- **Nome**: Maria Santos
- **Cidade**: Rio de Janeiro, RJ

## 🔨 Profissionais

### Pedreiro
- **Email**: `joao.pedreiro@example.com`
- **Senha**: `profissional123`
- **Nome**: João Pedreiro
- **Especialidade**: Pedreiro
- **Cidade**: São Paulo, SP (Zona Norte)
- **Valor Diária**: R$ 250,00
- **Rating**: 4.8 ⭐ (12 avaliações)
- **Status**: ✅ Aprovado e Disponível

### Eletricista
- **Email**: `carlos.eletricista@example.com`
- **Senha**: `profissional123`
- **Nome**: Carlos Eletricista
- **Especialidade**: Eletricista
- **Cidade**: Rio de Janeiro, RJ (Copacabana)
- **Valor Diária**: R$ 300,00
- **Rating**: 4.9 ⭐ (8 avaliações)
- **Status**: ✅ Aprovado e Disponível

### Pintor
- **Email**: `paulo.pintor@example.com`
- **Senha**: `profissional123`
- **Nome**: Paulo Pintor
- **Especialidade**: Pintor
- **Cidade**: São Paulo, SP (Zona Sul)
- **Valor Diária**: R$ 200,00
- **Rating**: 4.5 ⭐ (6 avaliações)
- **Status**: ✅ Aprovado mas OCUPADO
- **Rating**: 4.9 ⭐
- **Status**: ⏳ Pendente (para testar aprovação de admin)

---

## 🧪 Como Testar

1. **Login como Cliente**:
   - Faça login com `cliente1@example.com` / `cliente123`
   - Busque profissionais
   - Favorite profissionais
   - Entre em contato (WhatsApp/Telefone)
   - Deixe avaliações

2. **Login como Profissional**:
   - Faça login com `carlos.pedreiro@email.com` / `profissional123`
   - Acesse o painel de profissional
   - Edite seu perfil
   - Veja suas avaliações
   - Acompanhe estatísticas

3. **Login como Admin**:
   - Faça login com `admin@mestres.com` / `admin123`
   - Acesse o painel administrativo
   - Aprove profissionais pendentes
   - Gerencie categorias
   - Veja estatísticas gerais

---

## ⚠️ Importante

Essas credenciais são apenas para **desenvolvimento e testes**.  
**NUNCA** use essas senhas em produção!

Em produção:
- Remova ou altere todos os usuários de teste
- Use senhas fortes e únicas
- Implemente verificação de email
- Configure autenticação de dois fatores (2FA)
