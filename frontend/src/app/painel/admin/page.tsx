'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useConfig } from '@/contexts/ConfigContext';
import { useRouter } from 'next/navigation';
import Loading from '@/components/Loading';
import { 
  FiUsers, FiBriefcase, FiStar, FiTrendingUp, 
  FiCheckCircle, FiXCircle, FiEye, FiSettings,
  FiEdit2, FiTrash2, FiLock, FiUnlock, FiAward, FiPlus, FiX
} from 'react-icons/fi';
import { toast } from 'react-toastify';

type TabType = 'dashboard' | 'profissionais' | 'clientes' | 'categorias' | 'customizacao' | 'anuncios';

interface DashboardStats {
  totalUsuarios: number;
  totalProfissionais: number;
  totalClientes: number;
  totalAvaliacoes: number;
  profissionaisPendentes: number;
  profissionaisAtivos: number;
}

interface ModalCategoriaData {
  id?: number;
  nome: string;
  descricao: string;
  ativo: boolean;
}

export default function PainelAdminPage() {
  const { user, loading: authLoading, hasRole } = useAuth();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<TabType>('dashboard');
  const [stats, setStats] = useState<DashboardStats>({
    totalUsuarios: 0,
    totalProfissionais: 0,
    totalClientes: 0,
    totalAvaliacoes: 0,
    profissionaisPendentes: 0,
    profissionaisAtivos: 0,
  });
  const [profissionais, setProfissionais] = useState<any[]>([]);
  const [clientes, setClientes] = useState<any[]>([]);
  const [categorias, setCategorias] = useState<any[]>([]);
  const [anuncios, setAnuncios] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  
  // Modal categoria
  const [showModalCategoria, setShowModalCategoria] = useState(false);
  const [categoriaEdit, setCategoriaEdit] = useState<ModalCategoriaData>({
    nome: '',
    descricao: '',
    ativo: true
  });

  // Customização
  const [configuracao, setConfiguracao] = useState({
    nomeProjeto: 'Mestres da Obra',
    corPrimaria: '#F97316',
    corSecundaria: '#FB923C',
    corRodape: '#1F2937',
    logoUrl: '',
    faviconUrl: '',
    anunciosAtivos: false,
  });

  // Anúncios
  const [showModalAnuncio, setShowModalAnuncio] = useState(false);
  const [anuncioEdit, setAnuncioEdit] = useState<any>({
    titulo: '',
    imagemUrl: '',
    linkDestino: '',
    posicao: 3,
    horaInicio: '',
    horaFim: '',
    dataInicio: '',
    dataFim: '',
  });
  const [metricas, setMetricas] = useState<any>(null);
  const [anuncioSelecionado, setAnuncioSelecionado] = useState<number | null>(null);

  useEffect(() => {
    if (!authLoading && (!user || !hasRole('ADMIN'))) {
      router.push('/login');
    } else if (user && hasRole('ADMIN')) {
      carregarDados();
    }
  }, [user, authLoading, hasRole, router]);

  const carregarDados = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      
      // Carregar estatísticas
      const statsRes = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'https://api.mestresporperto.online'}/api/admin/stats`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (statsRes.ok) {
        const data = await statsRes.json();
        setStats({
          totalUsuarios: (data.stats?.totalProfissionais || 0) + (data.stats?.totalClientes || 0),
          totalProfissionais: data.stats?.totalProfissionais || 0,
          totalClientes: data.stats?.totalClientes || 0,
          totalAvaliacoes: data.stats?.totalAvaliacoes || 0,
          profissionaisPendentes: data.stats?.profissionaisPendentes || 0,
          profissionaisAtivos: data.stats?.totalProfissionais || 0,
        });
      }

      // Carregar profissionais
      const profRes = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'https://api.mestresporperto.online'}/api/admin/profissionais`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (profRes.ok) {
        const data = await profRes.json();
        setProfissionais(data);
      }

      // Carregar clientes
      const clientesRes = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'https://api.mestresporperto.online'}/api/admin/clientes`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (clientesRes.ok) {
        const data = await clientesRes.json();
        setClientes(data);
      }

      // Carregar categorias
      const catRes = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'https://api.mestresporperto.online'}/api/categorias`);
      if (catRes.ok) {
        const data = await catRes.json();
        setCategorias(data);
      }

      // Carregar configuração
      const configRes = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'https://api.mestresporperto.online'}/api/configuracao`);
      if (configRes.ok) {
        const data = await configRes.json();
        setConfiguracao(data);
      }

      // Carregar anúncios
      const anunciosRes = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'https://api.mestresporperto.online'}/api/anuncios`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (anunciosRes.ok) {
        const data = await anunciosRes.json();
        setAnuncios(data.anuncios || []);
      }
    } catch (error) {
      console.error('Erro ao carregar dados:', error);
      toast.error('Erro ao carregar dados');
    } finally {
      setLoading(false);
    }
  };

  // Ações Profissionais
  const handleAprovarProfissional = async (id: number) => {
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'https://api.mestresporperto.online'}/api/admin/profissionais/${id}/aprovar`, {
        method: 'PUT',
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      if (res.ok) {
        toast.success('Profissional aprovado!');
        carregarDados();
      }
    } catch (error) {
      toast.error('Erro ao aprovar profissional');
    }
  };

  const handleReprovarProfissional = async (id: number) => {
    if (!confirm('Deseja reprovar este profissional?')) return;
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'https://api.mestresporperto.online'}/api/admin/profissionais/${id}/reprovar`, {
        method: 'PUT',
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      if (res.ok) {
        toast.success('Profissional reprovado');
        carregarDados();
      }
    } catch (error) {
      toast.error('Erro ao reprovar profissional');
    }
  };

  const handleBloquearProfissional = async (id: number, bloquear: boolean) => {
    if (!confirm(`Deseja ${bloquear ? 'bloquear' : 'desbloquear'} este profissional?`)) return;
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'https://api.mestresporperto.online'}/api/admin/profissionais/${id}/bloquear`, {
        method: 'PUT',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}` 
        },
        body: JSON.stringify({ bloquear })
      });
      if (res.ok) {
        toast.success(`Profissional ${bloquear ? 'bloqueado' : 'desbloqueado'}!`);
        carregarDados();
      }
    } catch (error) {
      toast.error('Erro ao bloquear/desbloquear');
    }
  };

  const handleDestacarProfissional = async (id: number, destacar: boolean) => {
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'https://api.mestresporperto.online'}/api/admin/profissionais/${id}/destacar`, {
        method: 'PUT',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}` 
        },
        body: JSON.stringify({ destacar })
      });
      if (res.ok) {
        toast.success(`Profissional ${destacar ? 'destacado' : 'removido dos destaques'}!`);
        carregarDados();
      }
    } catch (error) {
      toast.error('Erro ao destacar profissional');
    }
  };

  const handleExcluirProfissional = async (id: number) => {
    if (!confirm('ATENÇÃO: Deseja excluir permanentemente este profissional? Esta ação não pode ser desfeita!')) return;
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'https://api.mestresporperto.online'}/api/admin/profissionais/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      if (res.ok) {
        toast.success('Profissional excluído');
        carregarDados();
      }
    } catch (error) {
      toast.error('Erro ao excluir profissional');
    }
  };

  // Ações Clientes
  const handleBloquearCliente = async (id: number, bloquear: boolean) => {
    if (!confirm(`Deseja ${bloquear ? 'bloquear' : 'desbloquear'} este cliente?`)) return;
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'https://api.mestresporperto.online'}/api/admin/clientes/${id}/bloquear`, {
        method: 'PUT',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}` 
        },
        body: JSON.stringify({ bloquear })
      });
      if (res.ok) {
        toast.success(`Cliente ${bloquear ? 'bloqueado' : 'desbloqueado'}!`);
        carregarDados();
      }
    } catch (error) {
      toast.error('Erro ao bloquear/desbloquear cliente');
    }
  };

  const handleExcluirCliente = async (id: number) => {
    if (!confirm('ATENÇÃO: Deseja excluir permanentemente este cliente? Esta ação não pode ser desfeita!')) return;
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'https://api.mestresporperto.online'}/api/admin/clientes/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      if (res.ok) {
        toast.success('Cliente excluído');
        carregarDados();
      }
    } catch (error) {
      toast.error('Erro ao excluir cliente');
    }
  };

  // Ações Categorias
  const abrirModalCategoria = (categoria?: any) => {
    if (categoria) {
      setCategoriaEdit({
        id: categoria.id,
        nome: categoria.nome,
        descricao: categoria.descricao || '',
        ativo: categoria.ativo
      });
    } else {
      setCategoriaEdit({
        nome: '',
        descricao: '',
        ativo: true
      });
    }
    setShowModalCategoria(true);
  };

  const salvarCategoria = async () => {
    if (!categoriaEdit.nome.trim()) {
      toast.error('Nome da categoria é obrigatório');
      return;
    }

    try {
      const token = localStorage.getItem('token');
      const url = categoriaEdit.id 
        ? `${process.env.NEXT_PUBLIC_API_URL || 'https://api.mestresporperto.online'}/api/admin/categorias/${categoriaEdit.id}`
        : `${process.env.NEXT_PUBLIC_API_URL || 'https://api.mestresporperto.online'}/api/admin/categorias`;
      
      const res = await fetch(url, {
        method: categoriaEdit.id ? 'PUT' : 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(categoriaEdit)
      });

      if (res.ok) {
        toast.success(categoriaEdit.id ? 'Categoria atualizada!' : 'Categoria criada!');
        setShowModalCategoria(false);
        carregarDados();
      } else {
        toast.error('Erro ao salvar categoria');
      }
    } catch (error) {
      toast.error('Erro ao salvar categoria');
    }
  };

  const handleExcluirCategoria = async (id: number) => {
    if (!confirm('Deseja excluir esta categoria?')) return;
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'https://api.mestresporperto.online'}/api/admin/categorias/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      if (res.ok) {
        toast.success('Categoria excluída');
        carregarDados();
      } else {
        const data = await res.json();
        toast.error(data.error || 'Erro ao excluir categoria');
      }
    } catch (error) {
      toast.error('Erro ao excluir categoria');
    }
  };

  // Funções de Customização
  const salvarCustomizacao = async () => {
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'https://api.mestresporperto.online'}/api/configuracao`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify(configuracao)
      });
      if (res.ok) {
        toast.success('Configuração salva com sucesso!');
        carregarDados();
        // Recarregar configurações globais
        if (typeof window !== 'undefined') {
          window.location.reload();
        }
      } else {
        toast.error('Erro ao salvar configuração');
      }
    } catch (error) {
      toast.error('Erro ao salvar configuração');
    }
  };

  // Funções de Anúncios
  const salvarAnuncio = async () => {
    try {
      const method = anuncioEdit.id ? 'PUT' : 'POST';
      const url = anuncioEdit.id 
        ? `${process.env.NEXT_PUBLIC_API_URL || 'https://api.mestresporperto.online'}/api/anuncios/${anuncioEdit.id}`
        : `${process.env.NEXT_PUBLIC_API_URL || 'https://api.mestresporperto.online'}/api/anuncios`;

      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify(anuncioEdit)
      });

      if (res.ok) {
        toast.success(anuncioEdit.id ? 'Anúncio atualizado!' : 'Anúncio criado!');
        setShowModalAnuncio(false);
        setAnuncioEdit({
          titulo: '',
          imagemUrl: '',
          linkDestino: '',
          posicao: 3,
          horaInicio: '',
          horaFim: '',
          dataInicio: '',
          dataFim: '',
        });
        carregarDados();
      } else {
        toast.error('Erro ao salvar anúncio');
      }
    } catch (error) {
      toast.error('Erro ao salvar anúncio');
    }
  };

  const toggleAnuncio = async (id: number) => {
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'https://api.mestresporperto.online'}/api/anuncios/${id}/toggle`, {
        method: 'PUT',
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      if (res.ok) {
        toast.success('Status do anúncio alterado!');
        carregarDados();
      }
    } catch (error) {
      toast.error('Erro ao alterar status');
    }
  };

  const excluirAnuncio = async (id: number) => {
    if (!confirm('Deseja excluir este anúncio?')) return;
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'https://api.mestresporperto.online'}/api/anuncios/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      if (res.ok) {
        toast.success('Anúncio excluído!');
        carregarDados();
      }
    } catch (error) {
      toast.error('Erro ao excluir anúncio');
    }
  };

  const verMetricas = async (id: number) => {
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'https://api.mestresporperto.online'}/api/anuncios/${id}/metricas`, {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      if (res.ok) {
        const data = await res.json();
        setMetricas(data);
        setAnuncioSelecionado(id);
      }
    } catch (error) {
      toast.error('Erro ao carregar métricas');
    }
  };

  if (authLoading || loading) {
    return <Loading message="Carregando painel admin..." />;
  }

  const Tab = ({ type, icon: Icon, label }: { type: TabType; icon: any; label: string }) => (
    <button
      onClick={() => setActiveTab(type)}
      className={`flex items-center gap-2 px-6 py-3 font-medium transition-colors ${
        activeTab === type
          ? 'border-b-2 border-primary-500 text-primary-600'
          : 'text-gray-600 hover:text-gray-900'
      }`}
    >
      <Icon size={20} />
      {label}
    </button>
  );

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4 max-w-7xl">
        {/* Header */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <h1 className="text-3xl font-bold text-gray-900">Painel Administrativo</h1>
          <p className="text-gray-600 mt-1">Gerencie todo o sistema</p>
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-lg shadow-md mb-6">
          <div className="flex border-b overflow-x-auto">
            <Tab type="dashboard" icon={FiTrendingUp} label="Dashboard" />
            <Tab type="profissionais" icon={FiBriefcase} label="Profissionais" />
            <Tab type="clientes" icon={FiUsers} label="Clientes" />
            <Tab type="categorias" icon={FiSettings} label="Categorias" />
            <Tab type="customizacao" icon={FiSettings} label="Customização" />
            <Tab type="anuncios" icon={FiStar} label="Anúncios" />
          </div>

          <div className="p-6">
            {/* Dashboard */}
            {activeTab === 'dashboard' && (
              <div className="space-y-6">
                <h2 className="text-2xl font-bold text-gray-900">Visão Geral</h2>
                
                {/* Cards de Estatísticas */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="bg-blue-50 rounded-lg p-6 border border-blue-200">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="text-blue-900 text-sm font-medium">Total Usuários</h3>
                      <FiUsers className="text-blue-600 text-2xl" />
                    </div>
                    <p className="text-3xl font-bold text-blue-900">{stats.totalUsuarios}</p>
                  </div>

                  <div className="bg-green-50 rounded-lg p-6 border border-green-200">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="text-green-900 text-sm font-medium">Profissionais Ativos</h3>
                      <FiBriefcase className="text-green-600 text-2xl" />
                    </div>
                    <p className="text-3xl font-bold text-green-900">{stats.profissionaisAtivos}</p>
                  </div>

                  <div className="bg-yellow-50 rounded-lg p-6 border border-yellow-200">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="text-yellow-900 text-sm font-medium">Pendentes Aprovação</h3>
                      <FiEye className="text-yellow-600 text-2xl" />
                    </div>
                    <p className="text-3xl font-bold text-yellow-900">{stats.profissionaisPendentes}</p>
                  </div>

                  <div className="bg-purple-50 rounded-lg p-6 border border-purple-200">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="text-purple-900 text-sm font-medium">Total Clientes</h3>
                      <FiUsers className="text-purple-600 text-2xl" />
                    </div>
                    <p className="text-3xl font-bold text-purple-900">{stats.totalClientes}</p>
                  </div>
                </div>

                {/* Resumo Geral */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="bg-white border rounded-lg p-6">
                    <h3 className="text-lg font-bold text-gray-900 mb-4">Atividade Recente</h3>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between py-2 border-b">
                        <span className="text-gray-700">Total de Avaliações</span>
                        <span className="font-bold text-gray-900">{stats.totalAvaliacoes}</span>
                      </div>
                      <div className="flex items-center justify-between py-2 border-b">
                        <span className="text-gray-700">Categorias Ativas</span>
                        <span className="font-bold text-gray-900">{categorias.length}</span>
                      </div>
                      <div className="flex items-center justify-between py-2">
                        <span className="text-gray-700">Total de Profissionais</span>
                        <span className="font-bold text-gray-900">{stats.totalProfissionais}</span>
                      </div>
                    </div>
                  </div>

                  <div className="bg-white border rounded-lg p-6">
                    <h3 className="text-lg font-bold text-gray-900 mb-4">Ações Pendentes</h3>
                    <div className="space-y-2">
                      {stats.profissionaisPendentes > 0 ? (
                        <div className="bg-yellow-50 border border-yellow-200 rounded p-3">
                          <p className="text-yellow-900 font-medium">
                            {stats.profissionaisPendentes} profissional(is) aguardando aprovação
                          </p>
                        </div>
                      ) : (
                        <div className="bg-green-50 border border-green-200 rounded p-3">
                          <p className="text-green-900 font-medium">
                            ✅ Todas as aprovações em dia
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Profissionais */}
            {activeTab === 'profissionais' && (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <h2 className="text-2xl font-bold text-gray-900">Gestão de Profissionais</h2>
                  <span className="text-gray-600">{profissionais.length} profissionais</span>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Nome</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Cidade</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Avaliação</th>
                        <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">Ações</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {profissionais.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="px-4 py-8 text-center text-gray-500">
                            Nenhum profissional encontrado
                          </td>
                        </tr>
                      ) : (
                        profissionais.map((prof) => (
                          <tr key={prof.id} className="hover:bg-gray-50">
                            <td className="px-4 py-4">
                              <div className="flex items-center gap-2">
                                {prof.emDestaque && <FiAward className="text-yellow-500" title="Em Destaque" />}
                                <div>
                                  <div className="font-medium text-gray-900">{prof.nome}</div>
                                  <div className="text-sm text-gray-500">{prof.user?.email}</div>
                                </div>
                              </div>
                            </td>
                            <td className="px-4 py-4 text-gray-700">
                              {prof.cidade} - {prof.estado}
                            </td>
                            <td className="px-4 py-4">
                              <div className="flex flex-col gap-1">
                                <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full w-fit ${
                                  prof.statusAprovacao === 'APROVADO' 
                                    ? 'bg-green-100 text-green-800'
                                    : prof.statusAprovacao === 'PENDENTE'
                                    ? 'bg-yellow-100 text-yellow-800'
                                    : 'bg-red-100 text-red-800'
                                }`}>
                                  {prof.statusAprovacao}
                                </span>
                                {prof.bloqueado && (
                                  <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-red-100 text-red-800 w-fit">
                                    <FiLock className="inline mr-1" size={12} /> Bloqueado
                                  </span>
                                )}
                              </div>
                            </td>
                            <td className="px-4 py-4 text-gray-700">
                              ⭐ {prof.mediaAvaliacoes?.toFixed(1) || '0.0'} ({prof.totalAvaliacoes})
                            </td>
                            <td className="px-4 py-4 text-right">
                              <div className="flex items-center justify-end gap-2 flex-wrap">
                                {prof.statusAprovacao === 'PENDENTE' && (
                                  <>
                                    <button
                                      onClick={() => handleAprovarProfissional(prof.id)}
                                      className="text-green-600 hover:text-green-800 p-1"
                                      title="Aprovar"
                                    >
                                      <FiCheckCircle size={18} />
                                    </button>
                                    <button
                                      onClick={() => handleReprovarProfissional(prof.id)}
                                      className="text-red-600 hover:text-red-800 p-1"
                                      title="Reprovar"
                                    >
                                      <FiXCircle size={18} />
                                    </button>
                                  </>
                                )}
                                <button
                                  onClick={() => handleDestacarProfissional(prof.id, !prof.emDestaque)}
                                  className={`${prof.emDestaque ? 'text-yellow-600' : 'text-gray-400'} hover:text-yellow-700 p-1`}
                                  title={prof.emDestaque ? 'Remover destaque' : 'Colocar em destaque'}
                                >
                                  <FiAward size={18} />
                                </button>
                                <button
                                  onClick={() => handleBloquearProfissional(prof.id, !prof.bloqueado)}
                                  className={`${prof.bloqueado ? 'text-red-600' : 'text-gray-400'} hover:text-red-700 p-1`}
                                  title={prof.bloqueado ? 'Desbloquear' : 'Bloquear'}
                                >
                                  {prof.bloqueado ? <FiLock size={18} /> : <FiUnlock size={18} />}
                                </button>
                                <button
                                  onClick={() => window.open(`/profissional/${prof.id}`, '_blank')}
                                  className="text-blue-600 hover:text-blue-800 p-1"
                                  title="Ver Perfil"
                                >
                                  <FiEye size={18} />
                                </button>
                                <button
                                  onClick={() => handleExcluirProfissional(prof.id)}
                                  className="text-red-600 hover:text-red-800 p-1"
                                  title="Excluir"
                                >
                                  <FiTrash2 size={18} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Clientes */}
            {activeTab === 'clientes' && (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <h2 className="text-2xl font-bold text-gray-900">Gestão de Clientes</h2>
                  <span className="text-gray-600">{clientes.length} clientes</span>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Nome</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Email</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Cidade</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Cadastro</th>
                        <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">Ações</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {clientes.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="px-4 py-8 text-center text-gray-500">
                            Nenhum cliente encontrado
                          </td>
                        </tr>
                      ) : (
                        clientes.map((cliente) => (
                          <tr key={cliente.id} className="hover:bg-gray-50">
                            <td className="px-4 py-4">
                              <div className="font-medium text-gray-900">{cliente.nome}</div>
                              {cliente.bloqueado && (
                                <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-red-100 text-red-800 mt-1">
                                  <FiLock className="inline mr-1" size={12} /> Bloqueado
                                </span>
                              )}
                            </td>
                            <td className="px-4 py-4 text-gray-700">{cliente.user?.email}</td>
                            <td className="px-4 py-4 text-gray-700">
                              {cliente.cidade} - {cliente.estado}
                            </td>
                            <td className="px-4 py-4 text-gray-700">
                              {new Date(cliente.user?.createdAt).toLocaleDateString('pt-BR')}
                            </td>
                            <td className="px-4 py-4 text-right">
                              <div className="flex items-center justify-end gap-2">
                                <button
                                  onClick={() => handleBloquearCliente(cliente.id, !cliente.bloqueado)}
                                  className={`${cliente.bloqueado ? 'text-red-600' : 'text-gray-400'} hover:text-red-700 p-1`}
                                  title={cliente.bloqueado ? 'Desbloquear' : 'Bloquear'}
                                >
                                  {cliente.bloqueado ? <FiLock size={18} /> : <FiUnlock size={18} />}
                                </button>
                                <button
                                  onClick={() => handleExcluirCliente(cliente.id)}
                                  className="text-red-600 hover:text-red-800 p-1"
                                  title="Excluir"
                                >
                                  <FiTrash2 size={18} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Categorias */}
            {activeTab === 'categorias' && (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <h2 className="text-2xl font-bold text-gray-900">Categorias</h2>
                  <button
                    onClick={() => abrirModalCategoria()}
                    className="flex items-center gap-2 bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 transition"
                  >
                    <FiPlus />
                    Nova Categoria
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {categorias.map((cat) => (
                    <div key={cat.id} className="bg-white border rounded-lg p-4 hover:shadow-md transition">
                      <div className="flex items-start justify-between mb-3">
                        <h3 className="font-bold text-gray-900 text-lg">{cat.nome}</h3>
                        <span className={`px-2 py-1 rounded text-xs font-semibold ${
                          cat.ativo ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                        }`}>
                          {cat.ativo ? 'Ativa' : 'Inativa'}
                        </span>
                      </div>
                      <p className="text-sm text-gray-600 mb-4 min-h-[40px]">{cat.descricao}</p>
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-500">
                          {cat._count?.profissionais || 0} profissionais
                        </span>
                        <div className="flex gap-2">
                          <button
                            onClick={() => abrirModalCategoria(cat)}
                            className="text-blue-600 hover:text-blue-800 p-1"
                            title="Editar"
                          >
                            <FiEdit2 size={18} />
                          </button>
                          <button
                            onClick={() => handleExcluirCategoria(cat.id)}
                            className="text-red-600 hover:text-red-800 p-1"
                            title="Excluir"
                          >
                            <FiTrash2 size={18} />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}

                  {categorias.length === 0 && (
                    <div className="col-span-full text-center py-12 bg-white border rounded-lg">
                      <p className="text-gray-500">Nenhuma categoria cadastrada</p>
                      <button
                        onClick={() => abrirModalCategoria()}
                        className="mt-4 text-primary-600 hover:text-primary-700 font-medium"
                      >
                        Criar primeira categoria
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Customização */}
            {activeTab === 'customizacao' && (
              <div className="space-y-6">
                <h2 className="text-2xl font-bold text-gray-900">Customização do Sistema</h2>
                
                <div className="bg-white border rounded-lg p-6 space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Nome do Projeto
                      </label>
                      <input
                        type="text"
                        value={configuracao.nomeProjeto}
                        onChange={(e) => setConfiguracao({ ...configuracao, nomeProjeto: e.target.value })}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 text-gray-900"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Cor Primária
                      </label>
                      <div className="flex gap-2">
                        <input
                          type="color"
                          value={configuracao.corPrimaria}
                          onChange={(e) => setConfiguracao({ ...configuracao, corPrimaria: e.target.value })}
                          className="h-10 w-20 border border-gray-300 rounded cursor-pointer"
                        />
                        <input
                          type="text"
                          value={configuracao.corPrimaria}
                          onChange={(e) => setConfiguracao({ ...configuracao, corPrimaria: e.target.value })}
                          className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 text-gray-900"
                          placeholder="#F97316"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Cor Secundária
                      </label>
                      <div className="flex gap-2">
                        <input
                          type="color"
                          value={configuracao.corSecundaria}
                          onChange={(e) => setConfiguracao({ ...configuracao, corSecundaria: e.target.value })}
                          className="h-10 w-20 border border-gray-300 rounded cursor-pointer"
                        />
                        <input
                          type="text"
                          value={configuracao.corSecundaria}
                          onChange={(e) => setConfiguracao({ ...configuracao, corSecundaria: e.target.value })}
                          className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 text-gray-900"
                          placeholder="#FB923C"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Cor do Rodapé
                      </label>
                      <div className="flex gap-2">
                        <input
                          type="color"
                          value={configuracao.corRodape}
                          onChange={(e) => setConfiguracao({ ...configuracao, corRodape: e.target.value })}
                          className="h-10 w-20 border border-gray-300 rounded cursor-pointer"
                        />
                        <input
                          type="text"
                          value={configuracao.corRodape}
                          onChange={(e) => setConfiguracao({ ...configuracao, corRodape: e.target.value })}
                          className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 text-gray-900"
                          placeholder="#1F2937"
                        />
                      </div>
                    </div>

                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        URL do Logo
                      </label>
                      <input
                        type="text"
                        value={configuracao.logoUrl}
                        onChange={(e) => setConfiguracao({ ...configuracao, logoUrl: e.target.value })}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 text-gray-900"
                        placeholder="https://exemplo.com/logo.png"
                      />
                    </div>

                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        URL do Favicon
                      </label>
                      <input
                        type="text"
                        value={configuracao.faviconUrl}
                        onChange={(e) => setConfiguracao({ ...configuracao, faviconUrl: e.target.value })}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 text-gray-900"
                        placeholder="https://exemplo.com/favicon.ico"
                      />
                    </div>

                    <div className="md:col-span-2">
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={configuracao.anunciosAtivos}
                          onChange={(e) => setConfiguracao({ ...configuracao, anunciosAtivos: e.target.checked })}
                          className="w-5 h-5 text-primary-600 border-gray-300 rounded focus:ring-primary-500"
                        />
                        <span className="text-sm font-medium text-gray-700">
                          Ativar sistema de anúncios
                        </span>
                      </label>
                      <p className="text-xs text-gray-500 mt-1 ml-7">
                        Os anúncios aparecerão entre os profissionais na página de busca
                      </p>
                    </div>
                  </div>

                  {/* Preview das Cores */}
                  <div className="border-t pt-4">
                    <label className="block text-sm font-medium text-gray-700 mb-3">
                      Preview das Cores
                    </label>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <div 
                          className="h-20 rounded-lg flex items-center justify-center text-white font-semibold"
                          style={{ backgroundColor: configuracao.corPrimaria }}
                        >
                          Cor Primária
                        </div>
                      </div>
                      <div>
                        <div 
                          className="h-20 rounded-lg flex items-center justify-center text-white font-semibold"
                          style={{ backgroundColor: configuracao.corSecundaria }}
                        >
                          Cor Secundária
                        </div>
                      </div>
                      <div>
                        <div 
                          className="h-20 rounded-lg flex items-center justify-center text-white font-semibold"
                          style={{ backgroundColor: configuracao.corRodape }}
                        >
                          Cor do Rodapé
                        </div>
                      </div>
                    </div>
                    <p className="text-xs text-gray-500 mt-2">
                      ⚠️ Após salvar, a página será recarregada para aplicar as novas cores em todo o site
                    </p>
                  </div>

                  <div className="flex justify-end pt-4 border-t">
                    <button
                      onClick={salvarCustomizacao}
                      className="flex items-center gap-2 bg-primary-600 text-white px-6 py-3 rounded-lg hover:bg-primary-700 transition"
                    >
                      <FiCheckCircle />
                      Salvar Configurações
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Anúncios */}
            {activeTab === 'anuncios' && (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <h2 className="text-2xl font-bold text-gray-900">Gerenciar Anúncios</h2>
                  <button
                    onClick={() => {
                      setAnuncioEdit({
                        titulo: '',
                        imagemUrl: '',
                        linkDestino: '',
                        posicao: 3,
                        horaInicio: '',
                        horaFim: '',
                        dataInicio: '',
                        dataFim: '',
                      });
                      setShowModalAnuncio(true);
                    }}
                    className="flex items-center gap-2 bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 transition"
                  >
                    <FiPlus />
                    Novo Anúncio
                  </button>
                </div>

                <div className="bg-white border rounded-lg overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead className="bg-gray-50 border-b">
                        <tr>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Título</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Posição</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Visualizações</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Cliques</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">CTR</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Ações</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-200">
                        {anuncios.map((anuncio) => (
                          <tr key={anuncio.id} className="hover:bg-gray-50">
                            <td className="px-6 py-4">
                              <div className="flex items-center gap-3">
                                {anuncio.imagemUrl && (
                                  <img src={anuncio.imagemUrl} alt={anuncio.titulo} className="w-12 h-12 object-cover rounded" />
                                )}
                                <div>
                                  <p className="font-medium text-gray-900">{anuncio.titulo}</p>
                                  <p className="text-sm text-gray-500 truncate max-w-xs">{anuncio.linkDestino}</p>
                                </div>
                              </div>
                            </td>
                            <td className="px-6 py-4 text-gray-900">
                              A cada {anuncio.posicao} profissionais
                            </td>
                            <td className="px-6 py-4">
                              <span className={`px-2 py-1 rounded text-xs font-semibold ${
                                anuncio.ativo ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                              }`}>
                                {anuncio.ativo ? 'Ativo' : 'Inativo'}
                              </span>
                            </td>
                            <td className="px-6 py-4 text-gray-900">{anuncio.visualizacoes}</td>
                            <td className="px-6 py-4 text-gray-900">{anuncio.cliques}</td>
                            <td className="px-6 py-4 text-gray-900">{anuncio.ctr}%</td>
                            <td className="px-6 py-4">
                              <div className="flex gap-2">
                                <button
                                  onClick={() => verMetricas(anuncio.id)}
                                  className="text-blue-600 hover:text-blue-800 p-1"
                                  title="Ver métricas"
                                >
                                  <FiEye size={18} />
                                </button>
                                <button
                                  onClick={() => {
                                    setAnuncioEdit(anuncio);
                                    setShowModalAnuncio(true);
                                  }}
                                  className="text-green-600 hover:text-green-800 p-1"
                                  title="Editar"
                                >
                                  <FiEdit2 size={18} />
                                </button>
                                <button
                                  onClick={() => toggleAnuncio(anuncio.id)}
                                  className="text-orange-600 hover:text-orange-800 p-1"
                                  title={anuncio.ativo ? 'Desativar' : 'Ativar'}
                                >
                                  {anuncio.ativo ? <FiUnlock size={18} /> : <FiLock size={18} />}
                                </button>
                                <button
                                  onClick={() => excluirAnuncio(anuncio.id)}
                                  className="text-red-600 hover:text-red-800 p-1"
                                  title="Excluir"
                                >
                                  <FiTrash2 size={18} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  {anuncios.length === 0 && (
                    <div className="text-center py-12">
                      <p className="text-gray-500">Nenhum anúncio cadastrado</p>
                    </div>
                  )}
                </div>

                {/* Métricas detalhadas */}
                {metricas && anuncioSelecionado && (
                  <div className="bg-white border rounded-lg p-6">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-lg font-bold text-gray-900">Métricas Detalhadas</h3>
                      <button
                        onClick={() => {
                          setMetricas(null);
                          setAnuncioSelecionado(null);
                        }}
                        className="text-gray-500 hover:text-gray-700"
                      >
                        <FiX size={24} />
                      </button>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
                        <p className="text-sm text-blue-700 mb-1">Total de Visualizações</p>
                        <p className="text-2xl font-bold text-blue-900">{metricas.totalVisualizacoes}</p>
                      </div>
                      <div className="bg-green-50 rounded-lg p-4 border border-green-200">
                        <p className="text-sm text-green-700 mb-1">Total de Cliques</p>
                        <p className="text-2xl font-bold text-green-900">{metricas.totalCliques}</p>
                      </div>
                      <div className="bg-purple-50 rounded-lg p-4 border border-purple-200">
                        <p className="text-sm text-purple-700 mb-1">Taxa de Cliques (CTR)</p>
                        <p className="text-2xl font-bold text-purple-900">{metricas.ctr}%</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Modal Anúncio */}
      {showModalAnuncio && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 overflow-y-auto">
          <div className="bg-white rounded-lg max-w-2xl w-full p-6 my-8">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold text-gray-900">
                {anuncioEdit.id ? 'Editar Anúncio' : 'Novo Anúncio'}
              </h3>
              <button
                onClick={() => setShowModalAnuncio(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                <FiX size={24} />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Título
                </label>
                <input
                  type="text"
                  value={anuncioEdit.titulo}
                  onChange={(e) => setAnuncioEdit({ ...anuncioEdit, titulo: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 text-gray-900"
                  placeholder="Título do anúncio"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  URL da Imagem
                </label>
                <input
                  type="text"
                  value={anuncioEdit.imagemUrl}
                  onChange={(e) => setAnuncioEdit({ ...anuncioEdit, imagemUrl: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 text-gray-900"
                  placeholder="https://exemplo.com/imagem.jpg"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Link de Destino
                </label>
                <input
                  type="text"
                  value={anuncioEdit.linkDestino}
                  onChange={(e) => setAnuncioEdit({ ...anuncioEdit, linkDestino: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 text-gray-900"
                  placeholder="https://anunciante.com"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Posição (a cada quantos profissionais exibir)
                </label>
                <input
                  type="number"
                  value={anuncioEdit.posicao}
                  onChange={(e) => setAnuncioEdit({ ...anuncioEdit, posicao: parseInt(e.target.value) })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 text-gray-900"
                  placeholder="3"
                  min="1"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Hora Início (HH:MM)
                  </label>
                  <input
                    type="time"
                    value={anuncioEdit.horaInicio}
                    onChange={(e) => setAnuncioEdit({ ...anuncioEdit, horaInicio: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 text-gray-900"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Hora Fim (HH:MM)
                  </label>
                  <input
                    type="time"
                    value={anuncioEdit.horaFim}
                    onChange={(e) => setAnuncioEdit({ ...anuncioEdit, horaFim: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 text-gray-900"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Data Início
                  </label>
                  <input
                    type="date"
                    value={anuncioEdit.dataInicio}
                    onChange={(e) => setAnuncioEdit({ ...anuncioEdit, dataInicio: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 text-gray-900"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Data Fim
                  </label>
                  <input
                    type="date"
                    value={anuncioEdit.dataFim}
                    onChange={(e) => setAnuncioEdit({ ...anuncioEdit, dataFim: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 text-gray-900"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 mt-6">
                <button
                  onClick={() => setShowModalAnuncio(false)}
                  className="px-4 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 transition"
                >
                  Cancelar
                </button>
                <button
                  onClick={salvarAnuncio}
                  className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition"
                >
                  Salvar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal Categoria (existente) */}
      {showModalCategoria && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-md w-full p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold text-gray-900">
                {categoriaEdit.id ? 'Editar Categoria' : 'Nova Categoria'}
              </h3>
              <button
                onClick={() => setShowModalCategoria(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <FiX size={24} />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Nome da Categoria *
                </label>
                <input
                  type="text"
                  value={categoriaEdit.nome}
                  onChange={(e) => setCategoriaEdit({ ...categoriaEdit, nome: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 text-gray-900"
                  placeholder="Ex: Eletricista"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Descrição
                </label>
                <textarea
                  value={categoriaEdit.descricao}
                  onChange={(e) => setCategoriaEdit({ ...categoriaEdit, descricao: e.target.value })}
                  rows={3}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 text-gray-900"
                  placeholder="Descrição da categoria..."
                />
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="ativo"
                  checked={categoriaEdit.ativo}
                  onChange={(e) => setCategoriaEdit({ ...categoriaEdit, ativo: e.target.checked })}
                  className="w-4 h-4 text-primary-600 rounded focus:ring-2 focus:ring-primary-500"
                />
                <label htmlFor="ativo" className="text-sm font-medium text-gray-700">
                  Categoria ativa
                </label>
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setShowModalCategoria(false)}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition"
              >
                Cancelar
              </button>
              <button
                onClick={salvarCategoria}
                className="flex-1 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition"
              >
                Salvar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
