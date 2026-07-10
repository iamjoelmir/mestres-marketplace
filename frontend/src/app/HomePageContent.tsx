'use client';

import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import ProfissionalCard from '@/components/ProfissionalCard';
import AnuncioCard from '@/components/AnuncioCard';
import Loading from '@/components/Loading';
import Button from '@/components/Button';
import { profissionalService } from '@/services/profissionalService';
import categoriaService from '@/services/categoriaService';
import type { PerfilProfissional, Categoria, SearchFilters } from '@/types';
import { FiSearch, FiFilter } from 'react-icons/fi';
import { toast } from 'react-toastify';
import { useAuth } from '@/contexts/AuthContext';
import { useConfig } from '@/contexts/ConfigContext';

interface Anuncio {
  id: number;
  titulo: string;
  imagemUrl: string;
  linkDestino: string;
  posicao: number;
}

export default function HomePageContent() {
  const searchParams = useSearchParams();
  const { isAuthenticated } = useAuth();
  const { configuracao } = useConfig();

  const [profissionais, setProfissionais] = useState<PerfilProfissional[]>([]);
  const [anuncios, setAnuncios] = useState<Anuncio[]>([]);
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [showFilters, setShowFilters] = useState(false);

  const [filters, setFilters] = useState<SearchFilters>({
    cidade: '',
    regiao: '',
    categoriaId: undefined,
    tipoObra: undefined,
    valorMaximo: undefined,
    avaliacaoMinima: undefined,
    apenasDisponiveis: false,
    orderBy: 'popularidade',
    busca: '',
  });

  useEffect(() => {
    loadCategorias();
    loadAnuncios();
  }, []);

  useEffect(() => {
    loadProfissionais();
  }, [filters, page]);

  const loadCategorias = async () => {
    try {
      const { categorias } = await categoriaService.getAll();
      setCategorias(categorias);
    } catch (error) {
      console.error('Erro ao carregar categorias:', error);
    }
  };

  const loadAnuncios = async () => {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'https://api.mestresporperto.online'}/anuncios/ativos`);
      if (response.ok) {
        const data = await response.json();
        console.log('Anúncios carregados:', data);
        setAnuncios(Array.isArray(data) ? data : []);
      } else {
        setAnuncios([]);
      }
    } catch (error) {
      console.error('Erro ao carregar anúncios:', error);
      setAnuncios([]);
    }
  };

  const loadProfissionais = async () => {
    setLoading(true);
    try {
      const data = await profissionalService.search({ ...filters, page });
      setProfissionais(data.profissionais);
      setTotalPages(data.pagination.totalPages);
    } catch (error) {
      console.error('Erro ao buscar profissionais:', error);
      toast.error('Erro ao buscar profissionais');
    } finally {
      setLoading(false);
    }
  };

  const handleContactClick = async (
    profissionalId: number,
    tipo: 'whatsapp' | 'ligacao'
  ) => {
    if (!isAuthenticated) {
      toast.warning('Faça login para registrar contato');
      return;
    }

    try {
      await profissionalService.registrarContato(profissionalId, tipo);
    } catch (error) {
      console.error('Erro ao registrar contato:', error);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <section className="bg-primary-600 text-white py-16">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto text-center">
            <h1 className="text-4xl md:text-5xl font-bold mb-4">
              Encontre os Melhores Profissionais da Construção
            </h1>
            <p className="text-xl mb-8">
              Conectamos você com profissionais qualificados da construção civil
            </p>

            {/* Barra de Busca */}
            <div className="bg-white rounded-lg shadow-lg p-2 flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                placeholder="Buscar por nome..."
                className="flex-1 px-4 py-3 text-gray-900 rounded-lg focus:outline-none"
                value={filters.busca}
                onChange={(e) =>
                  setFilters({ ...filters, busca: e.target.value })
                }
              />
              <Button
                onClick={() => setPage(1)}
                className="whitespace-nowrap"
              >
                <FiSearch className="inline mr-2" />
                Buscar
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Filtros e Resultados */}
      <section className="container mx-auto px-4 py-8">
        {/* Botão Filtros Mobile */}
        <div className="md:hidden mb-4">
          <Button
            variant="secondary"
            onClick={() => setShowFilters(!showFilters)}
          >
            <FiFilter className="inline mr-2" />
            Filtros
          </Button>
        </div>

        <div className="flex flex-col md:flex-row gap-6">
          {/* Sidebar de Filtros */}
          <aside
            className={`${
              showFilters ? 'block' : 'hidden'
            } md:block md:w-64 space-y-6`}
          >
            <div className="bg-white rounded-lg shadow p-4">
              <h3 className="font-bold text-lg mb-4 text-gray-900">Filtros</h3>

              {/* Categoria */}
              <div className="mb-4">
                <label className="block text-sm font-medium mb-2 text-gray-900">
                  Profissão
                </label>
                <select
                  className="w-full border rounded-lg px-3 py-2 text-gray-900"
                  value={filters.categoriaId || ''}
                  onChange={(e) =>
                    setFilters({
                      ...filters,
                      categoriaId: e.target.value
                        ? Number(e.target.value)
                        : undefined,
                    })
                  }
                >
                  <option value="">Todas</option>
                  {categorias.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.nome}
                    </option>
                  ))}
                </select>
              </div>

              {/* Cidade */}
              <div className="mb-4">
                <label className="block text-sm font-medium mb-2 text-gray-900">
                  Cidade
                </label>
                <input
                  type="text"
                  className="w-full border rounded-lg px-3 py-2 text-gray-900"
                  value={filters.cidade || ''}
                  onChange={(e) =>
                    setFilters({ ...filters, cidade: e.target.value })
                  }
                  placeholder="Ex: São Paulo"
                />
              </div>

              {/* Valor Máximo */}
              <div className="mb-4">
                <label className="block text-sm font-medium mb-2 text-gray-900">
                  Valor Máximo/dia
                </label>
                <input
                  type="number"
                  className="w-full border rounded-lg px-3 py-2 text-gray-900"
                  value={filters.valorMaximo || ''}
                  onChange={(e) =>
                    setFilters({
                      ...filters,
                      valorMaximo: e.target.value
                        ? Number(e.target.value)
                        : undefined,
                    })
                  }
                  placeholder="R$ 0,00"
                />
              </div>

              {/* Avaliação Mínima */}
              <div className="mb-4">
                <label className="block text-sm font-medium mb-2 text-gray-900">
                  Avaliação Mínima
                </label>
                <select
                  className="w-full border rounded-lg px-3 py-2 text-gray-900"
                  value={filters.avaliacaoMinima || ''}
                  onChange={(e) =>
                    setFilters({
                      ...filters,
                      avaliacaoMinima: e.target.value
                        ? Number(e.target.value)
                        : undefined,
                    })
                  }
                >
                  <option value="">Todas</option>
                  <option value="4">4+ estrelas</option>
                  <option value="4.5">4.5+ estrelas</option>
                </select>
              </div>

              {/* Apenas Disponíveis */}
              <div className="mb-4">
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    className="mr-2"
                    checked={filters.apenasDisponiveis}
                    onChange={(e) =>
                      setFilters({
                        ...filters,
                        apenasDisponiveis: e.target.checked,
                      })
                    }
                  />
                  <span className="text-sm text-gray-900">Apenas disponíveis</span>
                </label>
              </div>

              {/* Ordenar por */}
              <div className="mb-4">
                <label className="block text-sm font-medium mb-2 text-gray-900">
                  Ordenar por
                </label>
                <select
                  className="w-full border rounded-lg px-3 py-2 text-gray-900"
                  value={filters.orderBy}
                  onChange={(e) =>
                    setFilters({
                      ...filters,
                      orderBy: e.target.value as any,
                    })
                  }
                >
                  <option value="popularidade">Mais Procurados</option>
                  <option value="avaliacao">Melhor Avaliados</option>
                  <option value="preco">Menor Preço</option>
                  <option value="recentes">Mais Recentes</option>
                </select>
              </div>

              <Button
                variant="secondary"
                className="w-full"
                onClick={() => {
                  setFilters({
                    cidade: '',
                    regiao: '',
                    categoriaId: undefined,
                    tipoObra: undefined,
                    valorMaximo: undefined,
                    avaliacaoMinima: undefined,
                    apenasDisponiveis: false,
                    orderBy: 'popularidade',
                    busca: '',
                  });
                  setPage(1);
                }}
              >
                Limpar Filtros
              </Button>
            </div>
          </aside>

          {/* Grid de Profissionais */}
          <div className="flex-1">
            {loading ? (
              <Loading message="Buscando profissionais..." />
            ) : profissionais.length === 0 ? (
              <div className="text-center py-16">
                <p className="text-gray-600 text-lg">
                  Nenhum profissional encontrado
                </p>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {profissionais.map((prof, index) => {
                    const items = [(
                      <ProfissionalCard
                        key={prof.id}
                        profissional={prof}
                        isAuthenticated={isAuthenticated}
                        onContactClick={(tipo) =>
                          handleContactClick(prof.id, tipo)
                        }
                      />
                    )];

                    // Inserir anúncios conforme a posição configurada
                    // Se posicao=3, insere após cada 3 profissionais (posições 3, 6, 9...)
                    if (Array.isArray(anuncios) && anuncios.length > 0) {
                      anuncios.forEach((anuncio, anuncioIndex) => {
                        if ((index + 1) % anuncio.posicao === 0) {
                          console.log(`Inserindo anúncio ${anuncio.id} após profissional ${index + 1}`);
                          items.push(
                            <AnuncioCard
                              key={`anuncio-${anuncio.id}-${index}-${anuncioIndex}`}
                              anuncio={anuncio}
                            />
                          );
                        }
                      });
                    }

                    return items;
                  }).flat()}
                </div>

                {/* Paginação */}
                {totalPages > 1 && (
                  <div className="flex justify-center mt-8 space-x-2">
                    <Button
                      variant="secondary"
                      disabled={page === 1}
                      onClick={() => setPage(page - 1)}
                    >
                      Anterior
                    </Button>
                    <span className="px-4 py-2 text-gray-700">
                      Página {page} de {totalPages}
                    </span>
                    <Button
                      variant="secondary"
                      disabled={page === totalPages}
                      onClick={() => setPage(page + 1)}
                    >
                      Próxima
                    </Button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
