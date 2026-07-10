'use client';

import React, { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'next/navigation';
import Loading from '@/components/Loading';
import { clienteService } from '@/services/clienteService';
import ProfissionalCard from '@/components/ProfissionalCard';
import type { Favorito, Contato } from '@/types';
import { FiHeart, FiPhone, FiMessageSquare, FiUser, FiStar, FiSave, FiTrash2, FiLock } from 'react-icons/fi';
import { toast } from 'react-toastify';

type Tab = 'dashboard' | 'favoritos' | 'comentarios' | 'perfil';

interface ComentarioData {
  id: number;
  profissionalNome: string;
  profissionalId: number;
  nota: number;
  comentario: string;
  resposta?: string;
  curtidas: number;
  createdAt: string;
}

interface PerfilData {
  nome: string;
  email: string;
  telefone: string;
  cidade: string;
  estado: string;
}

export default function PainelClientePage() {
  const { user, loading: authLoading, hasRole } = useAuth();
  const router = useRouter();
  const [favoritos, setFavoritos] = useState<Favorito[]>([]);
  const [contatos, setContatos] = useState<Contato[]>([]);
  const [comentarios, setComentarios] = useState<ComentarioData[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<Tab>('dashboard');
  
  // Estados do perfil
  const [perfilData, setPerfilData] = useState<PerfilData>({
    nome: '',
    email: '',
    telefone: '',
    cidade: '',
    estado: ''
  });

  // Estados de alteração de senha
  const [senhaAtual, setSenhaAtual] = useState('');
  const [novaSenha, setNovaSenha] = useState('');
  const [confirmarSenha, setConfirmarSenha] = useState('');

  useEffect(() => {
    if (!authLoading && (!user || !hasRole('CLIENTE'))) {
      router.push('/login');
    }
  }, [user, authLoading, hasRole, router]);

  useEffect(() => {
    if (user && hasRole('CLIENTE')) {
      loadData();
    }
  }, [user, hasRole]);

  const loadData = async () => {
    try {
      const token = localStorage.getItem('token');
      
      const [favoritosData, contatosData, perfilResponse, comentariosResponse] = await Promise.all([
        clienteService.getFavoritos(),
        clienteService.getContatos(),
        fetch(`${process.env.NEXT_PUBLIC_API_URL || 'https://api.mestresporperto.online'}/api/cliente/perfil`, {
          headers: { 'Authorization': `Bearer ${token}` }
        }),
        fetch(`${process.env.NEXT_PUBLIC_API_URL || 'https://api.mestresporperto.online'}/api/cliente/comentarios`, {
          headers: { 'Authorization': `Bearer ${token}` }
        })
      ]);

      setFavoritos(favoritosData.favoritos);
      setContatos(contatosData.contatos);

      if (perfilResponse.ok) {
        const perfil = await perfilResponse.json();
        setPerfilData({
          nome: perfil.nome || '',
          email: perfil.email || '',
          telefone: perfil.telefone || '',
          cidade: perfil.cidade || '',
          estado: perfil.estado || ''
        });
      }

      if (comentariosResponse.ok) {
        const comentariosData = await comentariosResponse.json();
        setComentarios(comentariosData.comentarios || []);
      }
    } catch (error) {
      console.error('Erro ao carregar dados:', error);
    } finally {
      setLoading(false);
    }
  };

  const salvarPerfil = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'https://api.mestresporperto.online'}/api/cliente/perfil`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(perfilData)
      });

      if (response.ok) {
        toast.success('Perfil atualizado com sucesso!');
      } else {
        toast.error('Erro ao atualizar perfil');
      }
    } catch (error) {
      console.error('Erro ao salvar perfil:', error);
      toast.error('Erro ao salvar perfil');
    }
  };

  const alterarSenha = async () => {
    if (novaSenha !== confirmarSenha) {
      toast.error('As senhas não coincidem');
      return;
    }

    if (novaSenha.length < 6) {
      toast.error('A nova senha deve ter pelo menos 6 caracteres');
      return;
    }

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'https://api.mestresporperto.online'}/api/cliente/alterar-senha`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          senhaAtual,
          novaSenha
        })
      });

      if (response.ok) {
        toast.success('Senha alterada com sucesso!');
        setSenhaAtual('');
        setNovaSenha('');
        setConfirmarSenha('');
      } else {
        const data = await response.json();
        toast.error(data.message || 'Erro ao alterar senha');
      }
    } catch (error) {
      console.error('Erro ao alterar senha:', error);
      toast.error('Erro ao alterar senha');
    }
  };

  const removerComentario = async (id: number) => {
    if (!confirm('Deseja realmente excluir este comentário?')) return;

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'https://api.mestresporperto.online'}/api/cliente/comentarios/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        toast.success('Comentário removido!');
        loadData();
      } else {
        toast.error('Erro ao remover comentário');
      }
    } catch (error) {
      console.error('Erro ao remover comentário:', error);
      toast.error('Erro ao remover comentário');
    }
  };

  if (authLoading || loading) {
    return <Loading message="Carregando painel..." />;
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Meu Painel - Cliente</h1>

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
            <FiUser />
            Dashboard
          </button>
          <button
            className={`px-6 py-3 font-semibold whitespace-nowrap flex items-center gap-2 ${
              activeTab === 'favoritos'
                ? 'border-b-2 border-primary-600 text-primary-600'
                : 'text-gray-600 hover:text-gray-900'
            }`}
            onClick={() => setActiveTab('favoritos')}
          >
            <FiHeart />
            Favoritos ({favoritos.length})
          </button>
          <button
            className={`px-6 py-3 font-semibold whitespace-nowrap flex items-center gap-2 ${
              activeTab === 'comentarios'
                ? 'border-b-2 border-primary-600 text-primary-600'
                : 'text-gray-600 hover:text-gray-900'
            }`}
            onClick={() => setActiveTab('comentarios')}
          >
            <FiMessageSquare />
            Meus Comentários ({comentarios.length})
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
        </div>

        {/* Dashboard */}
        {activeTab === 'dashboard' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-gray-600 text-sm">Favoritos</h3>
                <FiHeart className="text-red-500 text-2xl" />
              </div>
              <p className="text-3xl font-bold text-gray-900">{favoritos.length}</p>
              <p className="text-sm text-gray-500 mt-2">Profissionais salvos</p>
            </div>

            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-gray-600 text-sm"> Contatos</h3>
                <FiPhone className="text-green-500 text-2xl" />
              </div>
              <p className="text-3xl font-bold text-gray-900">{contatos.length}</p>
              <p className="text-sm text-gray-500 mt-2">Profissionais contatados</p>
            </div>

            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-gray-600 text-sm">Avaliações</h3>
                <FiStar className="text-yellow-500 text-2xl" />
              </div>
              <p className="text-3xl font-bold text-gray-900">{comentarios.length}</p>
              <p className="text-sm text-gray-500 mt-2">Comentários feitos</p>
            </div>

            <div className="md:col-span-3 bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Últimos Contatos</h2>
              {contatos.length === 0 ? (
                <p className="text-gray-600 text-center py-8">Você ainda não contatou nenhum profissional</p>
              ) : (
                <div className="space-y-4">
                  {contatos.slice(0, 5).map((contato) => (
                    <div key={contato.id} className="flex items-center justify-between border-b pb-3">
                      <div>
                        <p className="font-semibold text-gray-900">{contato.profissional.nome}</p>
                        <p className="text-sm text-gray-600">{contato.profissional.cidade}</p>
                      </div>
                      <div className="text-right">
                        <span className={`px-2 py-1 rounded text-xs font-semibold ${
                          contato.tipoContato === 'whatsapp'
                            ? 'bg-green-100 text-green-800'
                            : 'bg-blue-100 text-blue-800'
                        }`}>
                          {contato.tipoContato === 'whatsapp' ? 'WhatsApp' : 'Ligação'}
                        </span>
                        <p className="text-sm text-gray-500 mt-1">
                          {new Date(contato.createdAt).toLocaleDateString('pt-BR')}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Favoritos */}
        {activeTab === 'favoritos' && (
          <div>
            {favoritos.length === 0 ? (
              <div className="text-center py-16 bg-white rounded-lg shadow">
                <FiHeart className="mx-auto text-6xl text-gray-300 mb-4" />
                <p className="text-gray-600 text-lg mb-2">Você ainda não tem favoritos</p>
                <p className="text-gray-500 text-sm">Busque profissionais e adicione aos favoritos clicando no ❤️</p>
                <button
                  onClick={() => router.push('/buscar')}
                  className="mt-4 bg-primary-600 text-white px-6 py-3 rounded-lg hover:bg-primary-700 transition"
                >
                  Buscar Profissionais
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {favoritos.map((fav) => (
                  <ProfissionalCard 
                    key={fav.id} 
                    profissional={fav.profissional} 
                    isAuthenticated={true}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {/* Comentários */}
        {activeTab === 'comentarios' && (
          <div>
            {comentarios.length === 0 ? (
              <div className="text-center py-16 bg-white rounded-lg shadow">
                <FiMessageSquare className="mx-auto text-6xl text-gray-300 mb-4" />
                <p className="text-gray-600 text-lg mb-2">Você ainda não fez comentários</p>
                <p className="text-gray-500 text-sm">Avalie os profissionais que você contratou</p>
              </div>
            ) : (
              <div className="space-y-4">
                {comentarios.map((comentario) => (
                  <div key={comentario.id} className="bg-white rounded-lg shadow p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <h3 className="font-bold text-gray-900 text-lg">{comentario.profissionalNome}</h3>
                        <div className="flex items-center gap-2 mt-1">
                          <div className="flex">
                            {[1, 2, 3, 4, 5].map((star) => (
                              <FiStar
                                key={star}
                                className={`${star <= comentario.nota ? 'text-yellow-500 fill-yellow-500' : 'text-gray-300'}`}
                              />
                            ))}
                          </div>
                          <span className="text-sm text-gray-500">
                            {new Date(comentario.createdAt).toLocaleDateString('pt-BR')}
                          </span>
                        </div>
                      </div>
                      <button
                        onClick={() => removerComentario(comentario.id)}
                        className="text-red-600 hover:text-red-700"
                        title="Remover comentário"
                      >
                        <FiTrash2 />
                      </button>
                    </div>

                    <p className="text-gray-700 mb-4">{comentario.comentario}</p>

                    {comentario.resposta && (
                      <div className="bg-gray-50 rounded-lg p-4 mt-4">
                        <p className="text-sm font-semibold text-gray-900 mb-2">Resposta do profissional:</p>
                        <p className="text-gray-700 text-sm">{comentario.resposta}</p>
                      </div>
                    )}

                    <div className="flex items-center gap-4 mt-4 text-sm text-gray-600">
                      <span className="flex items-center gap-1">
                        <FiHeart className={comentario.curtidas > 0 ? 'text-red-500' : ''} />
                        {comentario.curtidas} curtidas
                      </span>
                      {comentario.resposta && (
                        <span className="text-green-600">✓ Respondido</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Editar Perfil */}
        {activeTab === 'perfil' && (
          <div className="space-y-6">
            {/* Dados Pessoais */}
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-6">Dados Pessoais</h2>
              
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
                    E-mail
                  </label>
                  <input
                    type="email"
                    value={perfilData.email}
                    disabled
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-100 text-gray-600 cursor-not-allowed"
                  />
                  <p className="text-xs text-gray-500 mt-1">O e-mail não pode ser alterado</p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Telefone
                  </label>
                  <input
                    type="text"
                    value={perfilData.telefone}
                    onChange={(e) => setPerfilData({ ...perfilData, telefone: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 text-gray-900"
                    placeholder="(11) 98765-4321"
                  />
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

            {/* Alterar Senha */}
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                <FiLock />
                Alterar Senha
              </h2>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Senha Atual
                  </label>
                  <input
                    type="password"
                    value={senhaAtual}
                    onChange={(e) => setSenhaAtual(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 text-gray-900"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Nova Senha
                  </label>
                  <input
                    type="password"
                    value={novaSenha}
                    onChange={(e) => setNovaSenha(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 text-gray-900"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Confirmar Nova Senha
                  </label>
                  <input
                    type="password"
                    value={confirmarSenha}
                    onChange={(e) => setConfirmarSenha(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 text-gray-900"
                  />
                </div>
              </div>

              <div className="mt-6 flex justify-end">
                <button
                  onClick={alterarSenha}
                  className="flex items-center gap-2 bg-primary-600 text-white px-6 py-3 rounded-lg hover:bg-primary-700 transition"
                >
                  <FiLock />
                  Alterar Senha
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
