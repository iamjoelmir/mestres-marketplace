# 🤝 CONTRIBUINDO PARA O MESTRES

Obrigado por considerar contribuir para o projeto MESTRES! 

## 📜 Código de Conduta

- Seja respeitoso e inclusivo
- Aceite críticas construtivas
- Foque no que é melhor para a comunidade
- Mostre empatia com outros membros

## 🐛 Reportar Bugs

### Antes de Reportar

- Verifique se já não existe uma issue semelhante
- Teste na versão mais recente
- Colete informações relevantes

### Como Reportar

Abra uma issue incluindo:

1. **Título claro e descritivo**
2. **Passos para reproduzir**
   - Seja específico
   - Forneça código de exemplo se possível
3. **Comportamento esperado**
4. **Comportamento atual**
5. **Screenshots** (se aplicável)
6. **Ambiente**
   - OS
   - Node version
   - MySQL version
   - Browser

## 💡 Sugerir Melhorias

Issues para melhorias são bem-vindas! Inclua:

- **Descrição detalhada** da funcionalidade
- **Casos de uso**
- **Mockups ou exemplos** (se possível)
- **Porque seria útil** para os usuários

## 🔧 Pull Requests

### Processo

1. **Fork** o repositório
2. **Clone** seu fork
3. **Crie uma branch** para sua feature
   ```bash
   git checkout -b feature/nome-da-feature
   ```
4. **Faça suas alterações**
5. **Teste** suas alterações
6. **Commit** com mensagens claras
   ```bash
   git commit -m "feat: adiciona nova funcionalidade X"
   ```
7. **Push** para seu fork
   ```bash
   git push origin feature/nome-da-feature
   ```
8. **Abra um Pull Request**

### Padrões de Commit

Usar [Conventional Commits](https://www.conventionalcommits.org/):

- `feat:` Nova funcionalidade
- `fix:` Correção de bug
- `docs:` Documentação
- `style:` Formatação, missing semi colons, etc
- `refactor:` Refatoração de código
- `test:` Adicionar testes
- `chore:` Manutenção

### Exemplo

```bash
feat: adiciona sistema de notificações
fix: corrige erro no login
docs: atualiza guia de instalação
```

## 🏗️ Desenvolvimento

### Setup Local

```bash
# Clone
git clone https://github.com/seu-usuario/mestres.git
cd mestres

# Backend
cd backend
npm install
cp .env.example .env
# Configure .env
npx prisma migrate dev
npm run dev

# Frontend
cd ../frontend
npm install
cp .env.local.example .env.local
npm run dev
```

### Estrutura de Branches

- `main` - Produção
- `develop` - Desenvolvimento
- `feature/*` - Novas features
- `fix/*` - Correções
- `hotfix/*` - Correções urgentes

### Testes

```bash
# Backend
cd backend
npm test

# Frontend
cd frontend
npm test
```

## 📝 Estilo de Código

### Backend (TypeScript)

- Use TypeScript strict mode
- Siga ESLint configurado
- Documente funções complexas
- Use async/await ao invés de callbacks

### Frontend (React/Next.js)

- Componentes funcionais
- Hooks para estado
- TypeScript para props
- CSS Modules ou Tailwind

### Formatting

```bash
# Prettier
npm run format

# Lint
npm run lint
```

## 🧪 Checklist PR

Antes de submeter um PR, verifique:

- [ ] Código compila sem erros
- [ ] Testes passam
- [ ] Código segue estilo do projeto
- [ ] Documentação atualizada
- [ ] Commits seguem padrão
- [ ] Branch atualizada com main
- [ ] Sem conflitos
- [ ] Screenshots/GIFs (se UI)

## 📚 Áreas para Contribuir

### Iniciante

- Correção de typos
- Atualização de documentação
- Tradução
- Melhorias de UI/UX

### Intermediário

- Novas funcionalidades pequenas
- Refatoração de código
- Performance
- Testes

### Avançado

- Arquitetura
- Segurança
- Escalabilidade
- Integrações complexas

## 🎯 Roadmap

Veja [ROADMAP.md](ROADMAP.md) para features planejadas.

## ❓ Dúvidas

- Abra uma issue com tag `question`
- Entre em contato via email
- Junte-se ao Discord (se houver)

## 🏆 Reconhecimento

Todos os contribuidores serão listados no README.

---

**Obrigado por contribuir! 🙌**
