# Debug - Anúncios não aparecem na página principal

## ✅ Correções Aplicadas

### 1. Backend - Retorno de Array
**Arquivo**: `backend/src/controllers/anuncioController.ts`

**Antes**: Retornava `{ anuncios: [] }`  
**Depois**: Retorna array direto `[]`

### 2. Frontend - Logs adicionados
**Arquivo**: `frontend/src/app/page.tsx`

Logs para debug:
- Console mostra anúncios carregados
- Console mostra quando anúncio é inserido

---

## 🔍 Checklist para Verificar

### Passo 1: Verificar Configuração
1. Acesse: `http://localhost:3000/painel/admin`
2. Vá para aba "Customização"
3. **VERIFIQUE**: Checkbox "Ativar sistema de anúncios" está marcado?
4. Se não estiver, marque e salve

### Passo 2: Verificar Anúncio
1. Ainda no painel admin, vá para aba "Anúncios"
2. **VERIFIQUE**: Existe pelo menos 1 anúncio?
3. **VERIFIQUE**: Status do anúncio está "Ativo" (verde)?
4. **VERIFIQUE**: Campo "Posição" tem um número válido (ex: 1, 2, 3)?
   - Posição 1 = anúncio aparece após cada profissional
   - Posição 3 = anúncio aparece a cada 3 profissionais

### Passo 3: Verificar Profissionais
1. Acesse: `http://localhost:3000`
2. **VERIFIQUE**: Tem profissionais cadastrados na listagem?
3. **IMPORTANTE**: Se o anúncio tem posição=3, você precisa ter pelo menos 3 profissionais para ver o primeiro anúncio

### Passo 4: Console do Navegador
1. Abra DevTools (F12)
2. Vá para aba Console
3. Recarregue a página
4. **PROCURE POR**:
   - "Anúncios carregados: [...]" - deve mostrar array com anúncios
   - "Inserindo anúncio X após profissional Y" - deve aparecer quando anúncio é exibido

---

## 🛠️ Soluções Comuns

### Problema: "Anúncios carregados: []"
**Causa**: Sistema de anúncios desativado ou nenhum anúncio ativo
**Solução**: 
1. Vá para Customização → Marque "Ativar sistema de anúncios"
2. Vá para Anúncios → Clique em um anúncio inativo → Ative-o

### Problema: "Anúncios carregados: [...]" mas não aparece na página
**Causa**: Posição muito alta ou poucos profissionais
**Solução**: 
1. Edite o anúncio
2. Altere "Posição" para 1 ou 2
3. Certifique-se de ter profissionais suficientes

### Problema: Anúncio não respeita horário
**Causa**: Campos horaInicio/horaFim configurados
**Solução**: 
1. Edite o anúncio
2. Deixe campos de hora vazios (ou configure corretamente)

---

## 🎯 Exemplo de Anúncio Funcional

```
Título: Teste Anúncio
Imagem URL: https://via.placeholder.com/400x300/FF6B6B/FFFFFF?text=TESTE
Link: https://google.com
Posição: 1
Status: Ativo ✅
Hora Início: (vazio)
Hora Fim: (vazio)
Data Início: (vazio)
Data Fim: (vazio)
```

Com essa configuração, o anúncio aparecerá após CADA profissional.

---

## 🔄 Reiniciar Servidores

Se nada funcionar, reinicie:

```bash
# Terminal 1 - Backend
cd backend
npm run dev

# Terminal 2 - Frontend  
cd frontend
npm run dev
```

Depois recarregue a página com Ctrl + Shift + R (hard refresh)
