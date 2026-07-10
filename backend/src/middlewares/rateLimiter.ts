import rateLimit from 'express-rate-limit';

// Rate limiter para login - Generoso mas protege contra brute force
export const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 200, // 200 tentativas de login em 15 min (muito generoso)
  message: 'Muitas tentativas de login. Aguarde 15 minutos.',
  standardHeaders: true,
  legacyHeaders: false,
  validate: { trustProxy: false },
});

// Rate limiter para registro - Muito generoso
export const registerLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hora
  max: 100, // 100 cadastros por hora do mesmo IP (mais que suficiente)
  message: 'Muitas tentativas de cadastro. Aguarde 1 hora.',
  skipSuccessfulRequests: true, // Não conta cadastros bem-sucedidos
  standardHeaders: true,
  legacyHeaders: false,
  validate: { trustProxy: false },
});

// Rate limiter para contato (WhatsApp/Ligação)
export const contactLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minuto
  max: 30, // 30 contatos por minuto (muito generoso)
  message: 'Muitas tentativas de contato. Aguarde um momento.',
  standardHeaders: true,
  legacyHeaders: false,
  validate: { trustProxy: false },
});

// Rate limiter geral para API - Muito permissivo
export const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 5000, // 5000 requisições em 15 min (praticamente ilimitado)
  message: 'Muitas requisições. Tente novamente em alguns minutos.',
  standardHeaders: true,
  legacyHeaders: false,
  validate: { trustProxy: false },
});

// Rate limiter para rotas administrativas - Praticamente sem limite
export const adminLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 10000, // 10000 requisições (sem limite prático)
  message: 'Muitas requisições administrativas. Tente novamente em alguns minutos.',
  standardHeaders: true,
  legacyHeaders: false,
  validate: { trustProxy: false },
});
