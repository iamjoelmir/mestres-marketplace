-- SQL para verificar configuração e anúncios

-- 1. Verificar configuração do sistema
SELECT 
  id,
  nomeProjeto,
  anunciosAtivos,
  updatedAt
FROM Configuracao;

-- 2. Verificar anúncios cadastrados
SELECT 
  id,
  titulo,
  ativo,
  posicao,
  visualizacoes,
  cliques,
  horaInicio,
  horaFim,
  dataInicio,
  dataFim,
  createdAt
FROM Anuncio
ORDER BY id DESC;

-- 3. Contar profissionais ativos
SELECT COUNT(*) as total_profissionais
FROM PerfilProfissional
WHERE aprovado = true;

-- 4. Para ATIVAR sistema de anúncios (se necessário)
-- UPDATE Configuracao SET anunciosAtivos = true WHERE id = 1;

-- 5. Para ATIVAR um anúncio específico (se necessário)
-- UPDATE Anuncio SET ativo = true WHERE id = 1;

-- 6. Para CRIAR anúncio de teste (se não houver nenhum)
-- INSERT INTO Anuncio (titulo, imagemUrl, linkDestino, ativo, posicao) 
-- VALUES ('Teste', 'https://via.placeholder.com/400x300/FF6B6B/FFFFFF?text=TESTE', 'https://google.com', true, 1);
