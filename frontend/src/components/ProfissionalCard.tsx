'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { FiStar, FiMapPin, FiPhone } from 'react-icons/fi';
import { FaWhatsapp } from 'react-icons/fa';
import { toast } from 'react-toastify';
import type { PerfilProfissional } from '@/types';
import { formatCurrency, getCallLink } from '@/utils/helpers';
import ModalSolicitacaoOrcamento from './ModalSolicitacaoOrcamento';

interface ProfissionalCardProps {
  profissional: PerfilProfissional;
  onContactClick?: (tipo: 'whatsapp' | 'ligacao') => void;
  isAuthenticated?: boolean;
}

const ProfissionalCard: React.FC<ProfissionalCardProps> = ({
  profissional,
  onContactClick,
  isAuthenticated = false,
}) => {
  const profissaoPrincipal = profissional.profissoes?.find((p) => p.principal);
  const router = useRouter();
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleLoginRequired = () => {
    toast.warning('⚠️ Faça login para ver o contato do profissional');
    setTimeout(() => {
      router.push('/login');
    }, 4000);
  };

  const handleWhatsAppClick = () => {
    onContactClick?.('whatsapp');
    setIsModalOpen(true);
  };

  return (
    <>
      <ModalSolicitacaoOrcamento
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        profissional={{
          nome: profissional.nome,
          telefoneWhatsApp: profissional.telefoneWhatsApp,
        }}
      />
      
      <div className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow overflow-hidden">
      {/* Imagem */}
      <div className="relative h-48 bg-gray-200">
        {profissional.fotoPerfil ? (
          <Image
            src={profissional.fotoPerfil}
            alt={profissional.nome}
            fill
            className="object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-400 text-6xl">
            👷
          </div>
        )}

        {/* Badges */}
        {profissional.badges && profissional.badges.length > 0 && (
          <div className="absolute top-2 right-2 space-y-1">
            {profissional.badges.slice(0, 2).map((badge) => (
              <div
                key={badge.id}
                className="bg-white px-2 py-1 rounded text-xs font-semibold"
                style={{ color: badge.badge.cor }}
              >
                {badge.badge.icone} {badge.badge.nome}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Conteúdo */}
      <div className="p-4">
        {/* Nome e Profissão */}
        <Link href={`/profissional/${profissional.id}`}>
          <h3 className="text-lg font-bold text-gray-900 hover:text-primary-600 mb-1">
            {profissional.nome}
          </h3>
        </Link>
        <p className="text-sm text-gray-600 mb-2">
          {profissaoPrincipal?.categoria.nome || 'Profissional'}
        </p>

        {/* Localização */}
        <div className="flex items-center text-sm text-gray-500 mb-2">
          <FiMapPin className="mr-1" />
          {profissional.cidade} - {profissional.estado}
        </div>

        {/* Avaliação */}
        <div className="flex items-center mb-3">
          <div className="flex items-center text-yellow-500">
            {[...Array(5)].map((_, i) => (
              <FiStar
                key={i}
                className={
                  i < Math.round(profissional.mediaAvaliacoes)
                    ? 'fill-current'
                    : ''
                }
              />
            ))}
          </div>
          <span className="ml-2 text-sm text-gray-600">
            {profissional.mediaAvaliacoes.toFixed(1)} ({profissional.totalAvaliacoes})
          </span>
        </div>

        {/* Preço */}
        <div className="mb-4">
          <p className="text-lg font-bold text-primary-600">
            {formatCurrency(profissional.valorDiaria)}/dia
          </p>
        </div>

        {/* Botões de Contato */}
        <div className="grid grid-cols-2 gap-2">
          {isAuthenticated ? (
            <>
              <button
                onClick={handleWhatsAppClick}
                className="flex items-center justify-center bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600 text-sm"
              >
                <FaWhatsapp className="mr-1" />
                WhatsApp
              </button>
              {profissional.aceitaLigacao && (
                <a
                  href={getCallLink(profissional.telefoneWhatsApp)}
                  onClick={() => onContactClick?.('ligacao')}
                  className="flex items-center justify-center bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 text-sm"
                >
                  <FiPhone className="mr-1" />
                  Ligar
                </a>
              )}
            </>
          ) : (
            <>
              <button
                onClick={handleLoginRequired}
                className="flex items-center justify-center bg-gray-300 text-gray-600 px-4 py-2 rounded-lg hover:bg-gray-400 cursor-pointer text-sm col-span-2"
                title="Faça login para ver contato"
              >
                <FaWhatsapp className="mr-1" />
                Faça login para ver contato
              </button>
            </>
          )}
        </div>
      </div>
    </div>
    </>
  );
};

export default ProfissionalCard;
