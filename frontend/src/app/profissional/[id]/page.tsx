'use client';

import React, { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Image from 'next/image';
import Loading from '@/components/Loading';
import StarRating from '@/components/StarRating';
import Button from '@/components/Button';
import { profissionalService } from '@/services/profissionalService';
import { avaliacaoService } from '@/services/avaliacaoService';
import { clienteService } from '@/services/clienteService';
import type { PerfilProfissional } from '@/types';
import { formatCurrency, getWhatsAppLink, getCallLink, formatDate } from '@/utils/helpers';
import { FiMapPin, FiPhone, FiStar, FiHeart, FiCalendar } from 'react-icons/fi';
import { FaWhatsapp } from 'react-icons/fa';
import { toast } from 'react-toastify';
import { useAuth } from '@/contexts/AuthContext';

export default function ProfissionalPage() {
  const params = useParams();
  const { isAuthenticated, hasRole } = useAuth();
  const [profissional, setProfissional] = useState<PerfilProfissional | null>(null);
  const [loading, setLoading] = useState(true);
  const [favoritado, setFavoritado] = useState(false);

  // Avaliação
  const [showAvaliacaoForm, setShowAvaliacaoForm] = useState(false);
  const [estrelas, setEstrelas] = useState(5);
  const [comentario, setComentario] = useState('');

  useEffect(() => {
    loadProfissional();
  }, [params.id]);

  const loadProfissional = async () => {
    try {
      const { profissional: data } = await profissionalService.getById(Number(params.id));
      setProfissional(data);
    } catch (error) {
      toast.error('Erro ao carregar profissional');
    } finally {
      setLoading(false);
    }
  };

  const handleContactClick = async (tipo: 'whatsapp' | 'ligacao') => {
    if (!isAuthenticated) {
      toast.warning('Faça login para registrar contato');
      return;
    }

    try {
      await profissionalService.registrarContato(Number(params.id), tipo);
    } catch (error) {
      console.error('Erro ao registrar contato:', error);
    }
  };

  const handleFavorito = async () => {
    if (!isAuthenticated || !hasRole('CLIENTE')) {
      toast.warning('Faça login como cliente para favoritar');
      return;
    }

    try {
      if (favoritado) {
        await clienteService.removeFavorito(Number(params.id));
        setFavoritado(false);
        toast.success('Removido dos favoritos');
      } else {
        await clienteService.addFavorito(Number(params.id));
        setFavoritado(true);
        toast.success('Adicionado aos favoritos');
      }
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Erro ao favoritar');
    }
  };

  const handleAvaliar = async () => {
    if (!isAuthenticated || !hasRole('CLIENTE')) {
      toast.warning('Faça login como cliente para avaliar');
      return;
    }

    try {
      await avaliacaoService.create(Number(params.id), estrelas, comentario);
      toast.success('Avaliação enviada com sucesso!');
      setShowAvaliacaoForm(false);
      setComentario('');
      loadProfissional();
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Erro ao avaliar');
    }
  };

  if (loading) {
    return <Loading message="Carregando profissional..." />;
  }

  if (!profissional) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <p className="text-gray-600">Profissional não encontrado</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Coluna Principal */}
          <div className="lg:col-span-2 space-y-6">
            {/* Card Principal */}
            <div className="bg-white rounded-lg shadow-md overflow-hidden">
              <div className="relative h-64 bg-gray-200">
                {profissional.fotoPerfil ? (
                  <Image
                    src={profissional.fotoPerfil}
                    alt={profissional.nome}
                    fill
                    className="object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-400 text-9xl">
                    👷
                  </div>
                )}

                {profissional.badges && profissional.badges.length > 0 && (
                  <div className="absolute top-4 right-4 space-y-2">
                    {profissional.badges.map((badge) => (
                      <div
                        key={badge.id}
                        className="bg-white px-3 py-2 rounded-lg shadow-md text-sm font-semibold"
                        style={{ color: badge.badge.cor }}
                      >
                        {badge.badge.icone} {badge.badge.nome}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="p-6">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h1 className="text-3xl font-bold text-gray-900 mb-2">
                      {profissional.nome}
                    </h1>
                    <p className="text-lg text-gray-600">
                      {profissional.profissoes?.find((p) => p.principal)?.categoria.nome}
                    </p>
                  </div>
                  <button
                    onClick={handleFavorito}
                    className="p-3 rounded-full hover:bg-gray-100"
                  >
                    <FiHeart
                      className={`text-2xl ${
                        favoritado ? 'fill-red-500 text-red-500' : 'text-gray-400'
                      }`}
                    />
                  </button>
                </div>

                <div className="flex items-center text-gray-600 mb-4">
                  <FiMapPin className="mr-2" />
                  {profissional.cidade} - {profissional.estado} • {profissional.regiao}
                </div>

                <div className="flex items-center mb-6">
                  <StarRating rating={profissional.mediaAvaliacoes} readonly size="lg" />
                  <span className="ml-3 text-lg text-gray-700">
                    {profissional.mediaAvaliacoes.toFixed(1)} ({profissional.totalAvaliacoes}{' '}
                    avaliações)
                  </span>
                </div>

                {profissional.descricao && (
                  <div className="mb-6">
                    <h3 className="font-bold text-lg mb-2 text-gray-900">Sobre</h3>
                    <p className="text-gray-700 whitespace-pre-line">{profissional.descricao}</p>
                  </div>
                )}

                {profissional.historiaProfissional && (
                  <div className="mb-6">
                    <h3 className="font-bold text-lg mb-2 text-gray-900">História Profissional</h3>
                    <p className="text-gray-700 whitespace-pre-line">
                      {profissional.historiaProfissional}
                    </p>
                  </div>
                )}

                {profissional.anosExperiencia && (
                  <div className="mb-4">
                    <p className="text-gray-700">
                      <FiCalendar className="inline mr-2" />
                      {profissional.anosExperiencia} anos de experiência
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Portfólio */}
            {profissional.portfolio && profissional.portfolio.length > 0 && (
              <div className="bg-white rounded-lg shadow-md p-6">
                <h3 className="font-bold text-xl mb-4 text-gray-900">Portfólio</h3>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {profissional.portfolio.map((img) => (
                    <div key={img.id} className="relative h-40 bg-gray-200 rounded-lg overflow-hidden">
                      <Image src={img.url} alt={img.descricao || ''} fill className="object-cover" />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Avaliações */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <div className="flex justify-between items-center mb-6">
                <h3 className="font-bold text-xl text-gray-900">Avaliações</h3>
                {isAuthenticated && hasRole('CLIENTE') && (
                  <Button onClick={() => setShowAvaliacaoForm(!showAvaliacaoForm)}>
                    Avaliar
                  </Button>
                )}
              </div>

              {showAvaliacaoForm && (
                <div className="mb-6 p-4 bg-gray-50 rounded-lg">
                  <div className="mb-4">
                    <label className="block font-medium mb-2 text-gray-900">Sua avaliação:</label>
                    <StarRating rating={estrelas} onRatingChange={setEstrelas} size="lg" />
                  </div>
                  <div className="mb-4">
                    <label className="block font-medium mb-2 text-gray-900">Comentário (opcional):</label>
                    <textarea
                      className="w-full border rounded-lg p-3 text-gray-900"
                      rows={4}
                      value={comentario}
                      onChange={(e) => setComentario(e.target.value)}
                      placeholder="Conte sua experiência..."
                    />
                  </div>
                  <div className="flex gap-2">
                    <Button onClick={handleAvaliar}>Enviar Avaliação</Button>
                    <Button variant="secondary" onClick={() => setShowAvaliacaoForm(false)}>
                      Cancelar
                    </Button>
                  </div>
                </div>
              )}

              <div className="space-y-4">
                {profissional.avaliacoes && profissional.avaliacoes.length > 0 ? (
                  profissional.avaliacoes.map((aval) => (
                    <div key={aval.id} className="border-b pb-4">
                      <div className="flex items-center justify-between mb-2">
                        <div>
                          <p className="font-semibold">{aval.cliente?.nome}</p>
                          <StarRating rating={aval.estrelas} readonly size="sm" />
                        </div>
                        <span className="text-sm text-gray-500">{formatDate(aval.createdAt)}</span>
                      </div>
                      {aval.comentario && <p className="text-gray-700 mb-2">{aval.comentario}</p>}
                      {aval.resposta && (
                        <div className="ml-4 mt-2 p-3 bg-gray-50 rounded-lg">
                          <p className="text-sm font-semibold mb-1">Resposta do profissional:</p>
                          <p className="text-sm text-gray-700">{aval.resposta}</p>
                        </div>
                      )}
                    </div>
                  ))
                ) : (
                  <p className="text-gray-600">Ainda não há avaliações</p>
                )}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-md p-6 sticky top-24">
              <div className="mb-6">
                <p className="text-3xl font-bold text-primary-600">
                  {formatCurrency(profissional.valorDiaria)}
                  <span className="text-lg text-gray-600">/dia</span>
                </p>
                {profissional.valorMetroQuadrado && (
                  <p className="text-gray-600 mt-2">
                    {formatCurrency(profissional.valorMetroQuadrado)}/m²
                  </p>
                )}
              </div>

              <div className="mb-6">
                <p className="text-sm text-gray-600 mb-1">Disponibilidade:</p>
                <p
                  className={`font-semibold ${
                    profissional.disponibilidade === 'DISPONIVEL'
                      ? 'text-green-600'
                      : 'text-red-600'
                  }`}
                >
                  {profissional.disponibilidade === 'DISPONIVEL' ? '✓ Disponível' : '✗ Ocupado'}
                </p>
              </div>

              <div className="space-y-3">
                <a
                  href={getWhatsAppLink(profissional.telefoneWhatsApp)}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => handleContactClick('whatsapp')}
                  className="flex items-center justify-center bg-green-500 text-white px-6 py-3 rounded-lg hover:bg-green-600 font-semibold w-full"
                >
                  <FaWhatsapp className="mr-2 text-xl" />
                  Chamar no WhatsApp
                </a>

                {profissional.aceitaLigacao && (
                  <a
                    href={getCallLink(profissional.telefoneWhatsApp)}
                    onClick={() => handleContactClick('ligacao')}
                    className="flex items-center justify-center bg-blue-500 text-white px-6 py-3 rounded-lg hover:bg-blue-600 font-semibold w-full"
                  >
                    <FiPhone className="mr-2 text-xl" />
                    Ligar Agora
                  </a>
                )}
              </div>

              <div className="mt-6 pt-6 border-t">
                <h4 className="font-bold mb-3">Especialidades</h4>
                <div className="flex flex-wrap gap-2">
                  {profissional.profissoes?.map((prof) => (
                    <span
                      key={prof.id}
                      className="bg-primary-100 text-primary-700 px-3 py-1 rounded-full text-sm"
                    >
                      {prof.categoria.nome}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-6 pt-6 border-t text-sm text-gray-600">
                <p>👁️ {profissional.totalVisualizacoes} visualizações</p>
                <p>📞 {profissional.totalContatos} contatos</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
