-- Script para limpar usuários órfãos e duplicados
-- Execute no MySQL Workbench ou via linha de comando

-- Ver todos os usuários órfãos (sem perfil)
SELECT u.* FROM User u
LEFT JOIN PerfilCliente pc ON u.id = pc.userId
LEFT JOIN PerfilProfissional pp ON u.id = pp.userId
WHERE pc.id IS NULL AND pp.id IS NULL;

-- Deletar usuários órfãos criados recentemente (IDs 8, 9, 10, etc)
DELETE FROM User WHERE id IN (8, 9, 10);

-- Deletar por email específico se necessário
DELETE FROM User WHERE email = 'suportebotpapo@gmail.com';

-- Verificar limpeza
SELECT * FROM User ORDER BY id DESC LIMIT 10;
