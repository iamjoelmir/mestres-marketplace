import { PrismaClient } from '@prisma/client';
import { hashPassword } from '../src/utils/password';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Iniciando seed do banco de dados...');

  // Criar categorias de profissionais
  console.log('📋 Criando categorias...');
  const categorias = await Promise.all([
    prisma.categoria.create({ data: { nome: 'Pedreiro', descricao: 'Construção e alvenaria' } }),
    prisma.categoria.create({ data: { nome: 'Mestre de Obra', descricao: 'Gestão de obras' } }),
    prisma.categoria.create({ data: { nome: 'Azulejista', descricao: 'Assentamento de azulejos' } }),
    prisma.categoria.create({ data: { nome: 'Pintor', descricao: 'Pintura residencial e comercial' } }),
    prisma.categoria.create({ data: { nome: 'Servente', descricao: 'Serviços gerais de obra' } }),
    prisma.categoria.create({ data: { nome: 'Encanador', descricao: 'Instalações hidráulicas' } }),
    prisma.categoria.create({ data: { nome: 'Eletricista', descricao: 'Instalações elétricas' } }),
    prisma.categoria.create({ data: { nome: 'Gesseiro', descricao: 'Trabalhos em gesso' } }),
    prisma.categoria.create({ data: { nome: 'Carpinteiro', descricao: 'Trabalhos em madeira' } }),
    prisma.categoria.create({ data: { nome: 'Serralheiro', descricao: 'Trabalhos em metal' } }),
  ]);
  console.log(`✅ ${categorias.length} categorias criadas`);

  // Criar badges
  console.log('🏅 Criando badges...');
  const badges = await Promise.all([
    prisma.badge.create({
      data: {
        nome: 'Mais Procurado',
        descricao: 'Profissional com mais contatos',
        icone: '🔥',
        cor: '#ef4444',
      },
    }),
    prisma.badge.create({
      data: {
        nome: 'Top da Semana',
        descricao: 'Melhor ranking semanal',
        icone: '⭐',
        cor: '#f59e0b',
      },
    }),
    prisma.badge.create({
      data: {
        nome: 'Bem Avaliado',
        descricao: 'Média 4.5+ estrelas',
        icone: '💯',
        cor: '#10b981',
      },
    }),
    prisma.badge.create({
      data: {
        nome: 'Premium',
        descricao: 'Assinante premium',
        icone: '👑',
        cor: '#8b5cf6',
      },
    }),
  ]);
  console.log(`✅ ${badges.length} badges criados`);

  // Criar usuário admin
  console.log('👨‍💼 Criando usuário admin...');
  const senhaAdmin = await hashPassword('admin123');
  await prisma.user.create({
    data: {
      email: 'admin@mestres.com',
      senha: senhaAdmin,
      telefone: '11999999999',
      role: 'ADMIN',
    },
  });
  console.log('✅ Admin criado - Email: admin@mestres.com | Senha: admin123');

  // Criar alguns clientes de exemplo
  console.log('👤 Criando clientes de exemplo...');
  const senhaCliente = await hashPassword('cliente123');
  
  await prisma.user.create({
    data: {
      email: 'cliente1@example.com',
      senha: senhaCliente,
      telefone: '11988888888',
      role: 'CLIENTE',
      perfilCliente: {
        create: {
          nome: 'João Silva',
          cidade: 'São Paulo',
          estado: 'SP',
        },
      },
    },
  });

  await prisma.user.create({
    data: {
      email: 'cliente2@example.com',
      senha: senhaCliente,
      telefone: '11977777777',
      role: 'CLIENTE',
      perfilCliente: {
        create: {
          nome: 'Maria Santos',
          cidade: 'Rio de Janeiro',
          estado: 'RJ',
        },
      },
    },
  });
  console.log('✅ 2 clientes criados - Senha: cliente123');

  // Criar profissionais de exemplo
  console.log('👷 Criando profissionais de exemplo...');
  const senhaProfissional = await hashPassword('profissional123');

  const profissionais = [];

  // Profissional 1 - Pedreiro em SP
  const prof1User = await prisma.user.create({
    data: {
      email: 'joao.pedreiro@example.com',
      senha: senhaProfissional,
      telefone: '11966666666',
      role: 'PROFISSIONAL',
    },
  });

  const prof1 = await prisma.perfilProfissional.create({
    data: {
      userId: prof1User.id,
      nome: 'João Pedreiro',
      cidade: 'São Paulo',
      estado: 'SP',
      regiao: 'Zona Norte',
      valorDiaria: 250.00,
      valorMetroQuadrado: 50.00,
      telefoneWhatsApp: '11966666666',
      aceitaLigacao: true,
      disponibilidade: 'DISPONIVEL',
      statusAprovacao: 'APROVADO',
      descricao: 'Pedreiro com 15 anos de experiência. Especializado em construção e reforma.',
      anosExperiencia: 15,
      totalVisualizacoes: 125,
      totalContatos: 35,
      totalWhatsappCliques: 28,
      totalLigacoes: 7,
      scorePopularidade: 150.5,
      mediaAvaliacoes: 4.8,
      totalAvaliacoes: 12,
      profissoes: {
        create: {
          categoriaId: categorias[0].id, // Pedreiro
          principal: true,
        },
      },
      tiposObra: {
        create: [
          { tipoObra: 'PEQUENA' },
          { tipoObra: 'MEDIA' },
          { tipoObra: 'GRANDE' },
        ],
      },
    },
  });
  profissionais.push(prof1);

  // Profissional 2 - Eletricista no RJ
  const prof2User = await prisma.user.create({
    data: {
      email: 'carlos.eletricista@example.com',
      senha: senhaProfissional,
      telefone: '21955555555',
      role: 'PROFISSIONAL',
    },
  });

  const prof2 = await prisma.perfilProfissional.create({
    data: {
      userId: prof2User.id,
      nome: 'Carlos Eletricista',
      cidade: 'Rio de Janeiro',
      estado: 'RJ',
      regiao: 'Copacabana',
      valorDiaria: 300.00,
      telefoneWhatsApp: '21955555555',
      aceitaLigacao: true,
      disponibilidade: 'DISPONIVEL',
      statusAprovacao: 'APROVADO',
      descricao: 'Eletricista residencial e comercial. Trabalho com instalações e manutenção.',
      anosExperiencia: 10,
      totalVisualizacoes: 98,
      totalContatos: 28,
      totalWhatsappCliques: 22,
      totalLigacoes: 6,
      scorePopularidade: 125.3,
      mediaAvaliacoes: 4.9,
      totalAvaliacoes: 8,
      profissoes: {
        create: {
          categoriaId: categorias[6].id, // Eletricista
          principal: true,
        },
      },
      tiposObra: {
        create: [
          { tipoObra: 'PEQUENA' },
          { tipoObra: 'MEDIA' },
          { tipoObra: 'REPAROS' },
        ],
      },
    },
  });
  profissionais.push(prof2);

  // Profissional 3 - Pintor em SP
  const prof3User = await prisma.user.create({
    data: {
      email: 'paulo.pintor@example.com',
      senha: senhaProfissional,
      telefone: '11944444444',
      role: 'PROFISSIONAL',
    },
  });

  const prof3 = await prisma.perfilProfissional.create({
    data: {
      userId: prof3User.id,
      nome: 'Paulo Pintor',
      cidade: 'São Paulo',
      estado: 'SP',
      regiao: 'Zona Sul',
      valorDiaria: 200.00,
      telefoneWhatsApp: '11944444444',
      aceitaLigacao: false,
      disponibilidade: 'OCUPADO',
      statusAprovacao: 'APROVADO',
      descricao: 'Pintor residencial e comercial. Especialista em texturas.',
      anosExperiencia: 8,
      totalVisualizacoes: 75,
      totalContatos: 18,
      totalWhatsappCliques: 18,
      totalLigacoes: 0,
      scorePopularidade: 95.0,
      mediaAvaliacoes: 4.5,
      totalAvaliacoes: 6,
      profissoes: {
        create: {
          categoriaId: categorias[3].id, // Pintor
          principal: true,
        },
      },
      tiposObra: {
        create: [
          { tipoObra: 'PEQUENA' },
          { tipoObra: 'MEDIA' },
        ],
      },
    },
  });
  profissionais.push(prof3);

  console.log(`✅ ${profissionais.length} profissionais criados - Senha: profissional123`);

  // Atribuir badges aos profissionais
  console.log('🏅 Atribuindo badges...');
  await prisma.badgeProfissional.create({
    data: {
      profissionalId: prof1.id,
      badgeId: badges[0].id, // Mais Procurado
    },
  });

  await prisma.badgeProfissional.create({
    data: {
      profissionalId: prof2.id,
      badgeId: badges[2].id, // Bem Avaliado
    },
  });

  console.log('✅ Badges atribuídos');

  // Criar algumas cidades
  console.log('🏙️ Criando cidades...');
  await prisma.cidade.createMany({
    data: [
      { nome: 'São Paulo', estado: 'SP' },
      { nome: 'Rio de Janeiro', estado: 'RJ' },
      { nome: 'Belo Horizonte', estado: 'MG' },
      { nome: 'Curitiba', estado: 'PR' },
      { nome: 'Porto Alegre', estado: 'RS' },
    ],
  });
  console.log('✅ 5 cidades criadas');

  console.log('\n🎉 Seed concluído com sucesso!');
  console.log('\n📝 Credenciais criadas:');
  console.log('┌─────────────────────────────────────────────┐');
  console.log('│ ADMIN                                       │');
  console.log('│ Email: admin@mestres.com                    │');
  console.log('│ Senha: admin123                             │');
  console.log('├─────────────────────────────────────────────┤');
  console.log('│ CLIENTES                                    │');
  console.log('│ Email: cliente1@example.com                 │');
  console.log('│ Email: cliente2@example.com                 │');
  console.log('│ Senha: cliente123                           │');
  console.log('├─────────────────────────────────────────────┤');
  console.log('│ PROFISSIONAIS                               │');
  console.log('│ Email: joao.pedreiro@example.com            │');
  console.log('│ Email: carlos.eletricista@example.com       │');
  console.log('│ Email: paulo.pintor@example.com             │');
  console.log('│ Senha: profissional123                      │');
  console.log('└─────────────────────────────────────────────┘');
}

main()
  .catch((e) => {
    console.error('❌ Erro no seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
