'use client';

import React, { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'next/navigation';
import Loading from '@/components/Loading';
import { FiTrendingUp, FiStar, FiEye, FiPhone, FiUser, FiImage, FiBriefcase, FiBarChart2, FiCamera, FiSave, FiTrash2 } from 'react-icons/fi';
import { toast } from 'react-toastify';

type Tab = 'dashboard' | 'perfil' | 'portfolio' | 'experiencia';

interface PerfilData {
  nome: string;
  telefone: string;
  fotoPerfil: string;
  cidade: string;
  estado: string;
  bairro: string;
  valorDiaria: string;
  descricao: string;
  especialidades: string;
  instagram: string;
  facebook: string;
  linkedin: string;
}

interface Categoria {
  id: number;
  nome: string;
  descricao?: string;
}

interface PortfolioItem {
  id: number;
  titulo: string;
  descricao: string;
  imagemUrl: string;
}

export default function PainelProfissionalPage() {
  const { user, loading: authLoading, hasRole } = useAuth();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<Tab>('dashboard');
  const [loading, setLoading] = useState(false);

  // Estados do dashboard
  const [stats, setStats] = useState({
    visualizacoes: 0,
    contatos: 0,
    avaliacoes: 0,
    mediaAvaliacoes: 0,
    ranking: '-'
  });

  // Estados do perfil
  const [perfilData, setPerfilData] = useState<PerfilData>({
    nome: '',
    telefone: '',
    fotoPerfil: '',
    cidade: '',
    estado: '',
    bairro: '',
    valorDiaria: '',
    descricao: '',
    especialidades: '',
    instagram: '',
    facebook: '',
    linkedin: ''
  });

  // Estados do portfólio
  const [portfolio, setPortfolio] = useState<PortfolioItem[]>([]);
  const [novoPortfolio, setNovoPortfolio] = useState({
    titulo: '',
    descricao: '',
    imagemUrl: ''
  });

  // Estados da experiência
  const [experiencia, setExperiencia] = useState({
    descricaoProfissional: '',
    anosExperiencia: '',
    certificacoes: '',
    areasAtuacao: '',
    diferenciais: ''
  });

  // Estados de categorias e foto
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [categoriasSelecionadas, setCategoriasSelecionadas] = useState<number[]>([]);
  const [fotoFile, setFotoFile] = useState<File | null>(null);
  const [previewFoto, setPreviewFoto] = useState<string>('');

  useEffect(() => {
    if (!authLoading && (!user || !hasRole('PROFISSIONAL'))) {
      router.push('/login');
    } else if (user && hasRole('PROFISSIONAL')) {
      carregarDados();
    }
  }, [user, authLoading, hasRole, router]);

  const carregarDados = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      
      // Carregar perfil
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'https://api.mestresporperto.online'}/api/profissional/perfil`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        
        // Carregar stats
        setStats({
          visualizacoes: data.visualizacoes || 0,
          contatos: data.contatos || 0,
          avaliacoes: data.totalAvaliacoes || 0,
          mediaAvaliacoes: data.mediaAvaliacoes || 0,
          ranking: data.ranking || '-'
        });

        // Carregar dados do perfil
        setPerfilData({
          nome: data.nome || '',
          telefone: data.telefoneWhatsApp || data.telefone || '',
          fotoPerfil: data.fotoPerfil || '',
          cidade: data.cidade || '',
          estado: data.estado || '',
          bairro: data.regiao || data.bairro || '',
          valorDiaria: data.valorDiaria || '',
          descricao: data.descricao || '',
          especialidades: data.profissoes?.map((p: any) => p.categoria?.nome).filter(Boolean).join(', ') || '',
          instagram: data.instagram || '',
          facebook: data.facebook || '',
          linkedin: data.linkedin || ''
        });

        // Carregar categorias selecionadas
        if (data.profissoes) {
          const categoriasIds = data.profissoes.map((p: any) => p.categoriaId);
          setCategoriasSelecionadas(categoriasIds);
        }

        // Preview da foto
        if (data.fotoPerfil) {
          setPreviewFoto(data.fotoPerfil.startsWith('http') ? data.fotoPerfil : `${process.env.NEXT_PUBLIC_API_URL || 'https://api.mestresporperto.online'}${data.fotoPerfil}`);
        }

        // Carregar portfólio
        if (data.portfolio) {
          setPortfolio(data.portfolio);
        }

        // Carregar experiência
        setExperiencia({
          descricaoProfissional: data.descricaoProfissional || '',
          anosExperiencia: data.anosExperiencia || '',
          certificacoes: data.certificacoes || '',
          areasAtuacao: data.areasAtuacao || '',
          diferenciais: data.diferenciais || ''
        });
      }

      // Carregar categorias disponíveis
      const categoriasResponse = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'https://api.mestresporperto.online'}/api/categorias`);
      if (categoriasResponse.ok) {
        const categoriasData = await categoriasResponse.json();
        setCategorias(categoriasData);
      }
    } catch (error) {
      console.error('Erro ao carregar dados:', error);
      toast.error('Erro ao carregar dados do perfil');
    } finally {
      setLoading(false);
    }
  };

  const salvarPerfil = async () => {
    try {
      const token = localStorage.getItem('token');

      // Upload da foto primeiro, se houver
      let fotoUrl = perfilData.fotoPerfil;
      if (fotoFile) {
        const formData = new FormData();
        formData.append('foto', fotoFile);

        const uploadResponse = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'https://api.mestresporperto.online'}/api/profissional/upload-foto`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`
          },
          body: formData
        });

        if (uploadResponse.ok) {
          const uploadData = await uploadResponse.json();
          fotoUrl = uploadData.fotoPerfil;
        } else {
          toast.error('Erro ao fazer upload da foto');
          return;
        }
      }

      // Validar categorias (máximo 3)
      if (categoriasSelecionadas.length > 3) {
        toast.error('Você pode selecionar no máximo 3 categorias');
        return;
      }

      // Atualizar perfil
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'https://api.mestresporperto.online'}/api/profissional/perfil`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          nome: perfilData.nome,
          fotoPerfil: fotoUrl,
          telefoneWhatsApp: perfilData.telefone,
          cidade: perfilData.cidade,
          estado: perfilData.estado,
          regiao: perfilData.bairro,
          valorDiaria: parseFloat(perfilData.valorDiaria) || 0,
          descricao: perfilData.descricao,
          instagram: perfilData.instagram,
          facebook: perfilData.facebook,
          categorias: categoriasSelecionadas,
        })
      });

      if (response.ok) {
        toast.success('Perfil atualizado com sucesso!');
        setFotoFile(null);
        carregarDados();
      } else {
        const errorData = await response.json();
        toast.error(errorData.error || 'Erro ao atualizar perfil');
      }
    } catch (error) {
      console.error('Erro ao salvar perfil:', error);
      toast.error('Erro ao salvar perfil');
    }
  };

  const handleFotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Validar tamanho (5MB)
      if (file.size > 5 * 1024 * 1024) {
        toast.error('Imagem muito grande. Máximo 5MB');
        return;
      }

      // Validar tipo
      if (!['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'].includes(file.type)) {
        toast.error('Tipo de arquivo não permitido. Use apenas JPG, PNG, GIF ou WEBP');
        return;
      }

      setFotoFile(file);
      
      // Criar preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviewFoto(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const toggleCategoria = (categoriaId: number) => {
    setCategoriasSelecionadas(prev => {
      if (prev.includes(categoriaId)) {
        // Remover categoria
        return prev.filter(id => id !== categoriaId);
      } else {
        // Adicionar categoria (máximo 3)
        if (prev.length >= 3) {
          toast.warning('Você pode selecionar no máximo 3 categorias');
          return prev;
        }
        return [...prev, categoriaId];
      }
    });
  };

  const adicionarPortfolio = async () => {
    if (!novoPortfolio.titulo || !novoPortfolio.descricao) {
      toast.error('Preencha título e descrição');
      return;
    }

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'https://api.mestresporperto.online'}/api/profissional/portfolio`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(novoPortfolio)
      });

      if (response.ok) {
        toast.success('Item adicionado ao portfólio!');
        setNovoPortfolio({ titulo: '', descricao: '', imagemUrl: '' });
        carregarDados();
      } else {
        toast.error('Erro ao adicionar item');
      }
    } catch (error) {
      console.error('Erro ao adicionar portfolio:', error);
      toast.error('Erro ao adicionar item ao portfólio');
    }
  };

  const removerPortfolio = async (id: number) => {
    if (!confirm('Deseja remover este item do portfólio?')) return;

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'https://api.mestresporperto.online'}/api/profissional/portfolio/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        toast.success('Item removido!');
        carregarDados();
      } else {
        toast.error('Erro ao remover item');
      }
    } catch (error) {
      console.error('Erro ao remover portfolio:', error);
      toast.error('Erro ao remover item');
    }
  };

  const salvarExperiencia = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'https://api.mestresporperto.online'}/api/profissional/experiencia`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(experiencia)
      });

      if (response.ok) {
        toast.success('Experiência atualizada com sucesso!');
        carregarDados();
      } else {
        toast.error('Erro ao atualizar experiência');
      }
    } catch (error) {
      console.error('Erro ao salvar experiência:', error);
      toast.error('Erro ao salvar experiência');
    }
  };

  if (authLoading || loading) {
    return <Loading message="Carregando painel..." />;
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">
          Painel do Profissional
        </h1>

        {/* Tabs */}
        <div className="flex border-b border-gray-200 mb-6 overflow-x-auto">
          <button
            className={`px-6 py-3 font-semibold whitespace-nowrap flex items-center gap-2 ${
              activeTab === 'dashboard'
                ? 'border-b-2 border-primary-600 text-primary-600'
                : 'text-gray-600 hover:text-gray-900'
            }`}
            onClick={() => setActiveTab('dashboard')}
          >
            <FiBarChart2 />
            Dashboard
          </button>
          <button
            className={`px-6 py-3 font-semibold whitespace-nowrap flex items-center gap-2 ${
              activeTab === 'perfil'
                ? 'border-b-2 border-primary-600 text-primary-600'
                : 'text-gray-600 hover:text-gray-900'
            }`}
            onClick={() => setActiveTab('perfil')}
          >
            <FiUser />
            Editar Perfil
          </button>
          <button
            className={`px-6 py-3 font-semibold whitespace-nowrap flex items-center gap-2 ${
              activeTab === 'portfolio'
                ? 'border-b-2 border-primary-600 text-primary-600'
                : 'text-gray-600 hover:text-gray-900'
            }`}
            onClick={() => setActiveTab('portfolio')}
          >
            <FiImage />
            Portfólio
          </button>
          <button
            className={`px-6 py-3 font-semibold whitespace-nowrap flex items-center gap-2 ${
              activeTab === 'experiencia'
                ? 'border-b-2 border-primary-600 text-primary-600'
                : 'text-gray-600 hover:text-gray-900'
            }`}
            onClick={() => setActiveTab('experiencia')}
          >
            <FiBriefcase />
            Experiência
          </button>
        </div>

        {/* Dashboard */}
        {activeTab === 'dashboard' && (
          <div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="bg-white rounded-lg shadow p-6">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-gray-600 text-sm">Visualizações</h3>
                  <FiEye className="text-blue-500 text-2xl" />
                </div>
                <p className="text-3xl font-bold text-gray-900">{stats.visualizacoes}</p>
              </div>

              <div className="bg-white rounded-lg shadow p-6">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-gray-600 text-sm">Contatos</h3>
                  <FiPhone className="text-green-500 text-2xl" />
                </div>
                <p className="text-3xl font-bold text-gray-900">{stats.contatos}</p>
              </div>

              <div className="bg-white rounded-lg shadow p-6">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-gray-600 text-sm">Avaliações</h3>
                  <FiStar className="text-yellow-500 text-2xl" />
                </div>
                <p className="text-3xl font-bold text-gray-900">{stats.mediaAvaliacoes.toFixed(1)}</p>
                <p className="text-sm text-gray-500">({stats.avaliacoes} avaliações)</p>
              </div>

              <div className="bg-white rounded-lg shadow p-6">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-gray-600 text-sm">Ranking</h3>
                  <FiTrendingUp className="text-primary-500 text-2xl" />
                </div>
                <p className="text-3xl font-bold text-gray-900">{stats.ranking}</p>
              </div>
            </div>

            <div className="mt-6 bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Dicas para aumentar seus contatos</h2>
              <ul className="space-y-3">
                <li className="flex items-start gap-3">
                  <span className="text-green-500 font-bold">✓</span>
                  <span className="text-gray-700">Complete seu perfil com foto e descrição detalhada</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="text-green-500 font-bold">✓</span>
                  <span className="text-gray-700">Adicione fotos de trabalhos realizados no portfólio</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="text-green-500 font-bold">✓</span>
                  <span className="text-gray-700">Mantenha seu perfil sempre atualizado</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="text-green-500 font-bold">✓</span>
                  <span className="text-gray-700">Responda rapidamente aos contatos dos clientes</span>
                </li>
              </ul>
            </div>
          </div>
        )}

        {/* Editar Perfil */}
        {activeTab === 'perfil' && (
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-6">Editar Perfil</h2>
            
            {/* Preview da Foto */}
            {previewFoto && (
              <div className="mb-6 flex justify-center">
                <div className="relative">
                  <img 
                    src={previewFoto} 
                    alt="Foto do perfil" 
                    className="w-32 h-32 rounded-full object-cover border-4 border-primary-500"
                  />
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Nome Completo
                </label>
                <input
                  type="text"
                  value={perfilData.nome}
                  onChange={(e) => setPerfilData({ ...perfilData, nome: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 text-gray-900"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Telefone/WhatsApp
                </label>
                <input
                  type="text"
                  value={perfilData.telefone}
                  onChange={(e) => setPerfilData({ ...perfilData, telefone: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 text-gray-900"
                  placeholder="(11) 98765-4321"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                  <FiCamera />
                  Foto de Perfil
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFotoChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 text-gray-900 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-primary-50 file:text-primary-700 hover:file:bg-primary-100"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Selecione uma foto do seu dispositivo. Recomendado: foto quadrada, mínimo 400x400px, máximo 5MB
                </p>
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Categorias (até 3)
                </label>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {categorias.map((categoria) => (
                    <button
                      key={categoria.id}
                      type="button"
                      onClick={() => toggleCategoria(categoria.id)}
                      className={`p-3 rounded-lg border-2 transition-all text-sm font-medium ${
                        categoriasSelecionadas.includes(categoria.id)
                          ? 'border-primary-500 bg-primary-50 text-primary-700'
                          : 'border-gray-200 bg-white text-gray-700 hover:border-primary-300'
                      }`}
                    >
                      {categoria.nome}
                    </button>
                  ))}
                </div>
                <p className="text-xs text-gray-500 mt-2">
                  {categoriasSelecionadas.length}/3 categorias selecionadas
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Cidade
                </label>
                <input
                  type="text"
                  value={perfilData.cidade}
                  onChange={(e) => setPerfilData({ ...perfilData, cidade: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 text-gray-900"
                  placeholder="São Paulo"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Estado
                </label>
                <input
                  type="text"
                  value={perfilData.estado}
                  onChange={(e) => setPerfilData({ ...perfilData, estado: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 text-gray-900"
                  placeholder="SP"
                  maxLength={2}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Bairro/Região
                </label>
                <input
                  type="text"
                  value={perfilData.bairro}
                  onChange={(e) => setPerfilData({ ...perfilData, bairro: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 text-gray-900"
                  placeholder="Vila Mariana"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Valor da Diária (R$)
                </label>
                <input
                  type="number"
                  value={perfilData.valorDiaria}
                  onChange={(e) => setPerfilData({ ...perfilData, valorDiaria: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 text-gray-900"
                  placeholder="250.00"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Descrição Profissional
                </label>
                <textarea
                  value={perfilData.descricao}
                  onChange={(e) => setPerfilData({ ...perfilData, descricao: e.target.value })}
                  rows={4}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 text-gray-900"
                  placeholder="Conte um pouco sobre sua experiência e diferenciais..."
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Instagram
                </label>
                <input
                  type="text"
                  value={perfilData.instagram}
                  onChange={(e) => setPerfilData({ ...perfilData, instagram: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 text-gray-900"
                  placeholder="@seuperfil"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Facebook
                </label>
                <input
                  type="text"
                  value={perfilData.facebook}
                  onChange={(e) => setPerfilData({ ...perfilData, facebook: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 text-gray-900"
                  placeholder="facebook.com/seuperfil"
                />
              </div>
            </div>

            <div className="mt-6 flex justify-end">
              <button
                onClick={salvarPerfil}
                className="flex items-center gap-2 bg-primary-600 text-white px-6 py-3 rounded-lg hover:bg-primary-700 transition"
              >
                <FiSave />
                Salvar Alterações
              </button>
            </div>
          </div>
        )}

        {/* Portfólio */}
        {activeTab === 'portfolio' && (
          <div>
            <div className="bg-white rounded-lg shadow p-6 mb-6">
              <h2 className="text-xl font-bold text-gray-900 mb-6">Adicionar ao Portfólio</h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Título do Trabalho
                  </label>
                  <input
                    type="text"
                    value={novoPortfolio.titulo}
                    onChange={(e) => setNovoPortfolio({ ...novoPortfolio, titulo: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 text-gray-900"
                    placeholder="Ex: Reforma de Cozinha"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    URL da Imagem
                  </label>
                  <input
                    type="text"
                    value={novoPortfolio.imagemUrl}
                    onChange={(e) => setNovoPortfolio({ ...novoPortfolio, imagemUrl: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 text-gray-900"
                    placeholder="https://exemplo.com/foto.jpg"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Descrição
                  </label>
                  <textarea
                    value={novoPortfolio.descricao}
                    onChange={(e) => setNovoPortfolio({ ...novoPortfolio, descricao: e.target.value })}
                    rows={3}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 text-gray-900"
                    placeholder="Descreva o trabalho realizado..."
                  />
                </div>
              </div>

              <div className="mt-4 flex justify-end">
                <button
                  onClick={adicionarPortfolio}
                  className="flex items-center gap-2 bg-primary-600 text-white px-6 py-3 rounded-lg hover:bg-primary-700 transition"
                >
                  <FiCamera />
                  Adicionar Item
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {portfolio.length === 0 ? (
                <div className="col-span-full text-center py-12 bg-white rounded-lg shadow">
                  <FiImage className="mx-auto text-6xl text-gray-300 mb-4" />
                  <p className="text-gray-600">Nenhum item no portfólio ainda</p>
                  <p className="text-sm text-gray-500 mt-2">Adicione fotos dos seus trabalhos acima</p>
                </div>
              ) : (
                portfolio.map((item) => (
                  <div key={item.id} className="bg-white rounded-lg shadow overflow-hidden">
                    <div className="aspect-video bg-gray-200 flex items-center justify-center">
                      {item.imagemUrl ? (
                        <img src={item.imagemUrl} alt={item.titulo} className="w-full h-full object-cover" />
                      ) : (
                        <FiImage className="text-6xl text-gray-400" />
                      )}
                    </div>
                    <div className="p-4">
                      <h3 className="font-bold text-gray-900 mb-2">{item.titulo}</h3>
                      <p className="text-sm text-gray-600 mb-4">{item.descricao}</p>
                      <button
                        onClick={() => removerPortfolio(item.id)}
                        className="flex items-center gap-2 text-red-600 hover:text-red-700 text-sm"
                      >
                        <FiTrash2 />
                        Remover
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* Experiência */}
        {activeTab === 'experiencia' && (
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-6">Minha Experiência</h2>
            
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Descrição Profissional
                </label>
                <textarea
                  value={experiencia.descricaoProfissional}
                  onChange={(e) => setExperiencia({ ...experiencia, descricaoProfissional: e.target.value })}
                  rows={5}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 text-gray-900"
                  placeholder="Conte sua história profissional, como começou, principais trabalhos realizados..."
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Anos de Experiência
                  </label>
                  <input
                    type="text"
                    value={experiencia.anosExperiencia}
                    onChange={(e) => setExperiencia({ ...experiencia, anosExperiencia: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 text-gray-900"
                    placeholder="Ex: 10 anos"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Certificações e Cursos
                  </label>
                  <input
                    type="text"
                    value={experiencia.certificacoes}
                    onChange={(e) => setExperiencia({ ...experiencia, certificacoes: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 text-gray-900"
                    placeholder="Ex: SENAI, NR35, etc"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Áreas de Atuação
                </label>
                <textarea
                  value={experiencia.areasAtuacao}
                  onChange={(e) => setExperiencia({ ...experiencia, areasAtuacao: e.target.value })}
                  rows={3}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 text-gray-900"
                  placeholder="Lista as principais áreas em que você trabalha..."
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Diferenciais e Especialidades
                </label>
                <textarea
                  value={experiencia.diferenciais}
                  onChange={(e) => setExperiencia({ ...experiencia, diferenciais: e.target.value })}
                  rows={3}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 text-gray-900"
                  placeholder="O que te diferencia dos outros profissionais? Quais são seus pontos fortes?"
                />
              </div>
            </div>

            <div className="mt-6 flex justify-end">
              <button
                onClick={salvarExperiencia}
                className="flex items-center gap-2 bg-primary-600 text-white px-6 py-3 rounded-lg hover:bg-primary-700 transition"
              >
                <FiSave />
                Salvar Experiência
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
