export type UserRole = 'CLIENTE' | 'PROFISSIONAL' | 'ADMIN';

export type DisponibilidadeStatus = 'DISPONIVEL' | 'OCUPADO';

export type TipoObra = 'PEQUENA' | 'MEDIA' | 'GRANDE' | 'REPAROS';

export type StatusAprovacao = 'PENDENTE' | 'APROVADO' | 'BLOQUEADO';

export interface User {
  id: number;
  email: string;
  telefone: string;
  role: UserRole;
  ativo: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface PerfilCliente {
  id: number;
  userId: number;
  nome: string;
  cidade: string;
  estado: string;
}

export interface Categoria {
  id: number;
  nome: string;
  descricao: string | null;
  icone: string | null;
  ativo: boolean;
  _count?: {
    profissionais: number;
  };
}

export interface Badge {
  id: number;
  nome: string;
  descricao: string;
  icone: string;
  cor: string;
}

export interface BadgeProfissional {
  id: number;
  badge: Badge;
  dataInicio: string;
  dataFim?: string;
}

export interface PerfilProfissional {
  id: number;
  userId: number;
  nome: string;
  fotoPerfil?: string;
  cidade: string;
  estado: string;
  regiao: string;
  valorDiaria: number;
  valorMetroQuadrado?: number;
  telefoneWhatsApp: string;
  aceitaLigacao: boolean;
  disponibilidade: DisponibilidadeStatus;
  statusAprovacao: StatusAprovacao;
  instagram?: string;
  facebook?: string;
  descricao?: string;
  historiaProfissional?: string;
  anosExperiencia?: number;
  cnpj?: string;
  totalVisualizacoes: number;
  totalContatos: number;
  totalWhatsappCliques: number;
  totalLigacoes: number;
  scorePopularidade: number;
  mediaAvaliacoes: number;
  totalAvaliacoes: number;
  createdAt: string;
  updatedAt: string;
  profissoes?: ProfissaoProfissional[];
  tiposObra?: TipoObraProfissional[];
  portfolio?: PortfolioImagem[];
  avaliacoes?: Avaliacao[];
  badges?: BadgeProfissional[];
}

export interface ProfissaoProfissional {
  id: number;
  categoriaId: number;
  principal: boolean;
  categoria: Categoria;
}

export interface TipoObraProfissional {
  id: number;
  tipoObra: TipoObra;
}

export interface PortfolioImagem {
  id: number;
  url: string;
  descricao?: string;
  ordem: number;
  createdAt: string;
}

export interface Avaliacao {
  id: number;
  clienteId: number;
  profissionalId: number;
  estrelas: number;
  comentario?: string;
  resposta?: string;
  curtidas: number;
  createdAt: string;
  updatedAt: string;
  cliente?: PerfilCliente;
}

export interface Favorito {
  id: number;
  clienteId: number;
  profissionalId: number;
  createdAt: string;
  profissional: PerfilProfissional;
}

export interface Contato {
  id: number;
  clienteId: number;
  profissionalId: number;
  tipoContato: 'whatsapp' | 'ligacao';
  createdAt: string;
  profissional: PerfilProfissional;
}

export interface SearchFilters {
  cidade?: string;
  regiao?: string;
  categoriaId?: number;
  tipoObra?: TipoObra;
  valorMaximo?: number;
  avaliacaoMinima?: number;
  apenasDisponiveis?: boolean;
  orderBy?: 'popularidade' | 'avaliacao' | 'preco' | 'recentes';
  page?: number;
  limit?: number;
  busca?: string;
}

export interface PaginationMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface SearchResponse {
  profissionais: PerfilProfissional[];
  pagination: PaginationMeta;
}

export interface LoginResponse {
  message: string;
  token: string;
  user: {
    id: number;
    email: string;
    role: UserRole;
  };
}

export interface RegisterData {
  email: string;
  senha: string;
  telefone: string;
  role: UserRole;
  nome: string;
  cidade: string;
  estado: string;
  regiao?: string;
  valorDiaria?: number;
}
