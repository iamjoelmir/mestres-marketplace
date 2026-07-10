'use client';

import React, { useEffect } from 'react';

interface AnuncioCardProps {
  anuncio: {
    id: number;
    titulo: string;
    imagemUrl: string;
    linkDestino: string;
  };
}

export default function AnuncioCard({ anuncio }: AnuncioCardProps) {
  // Registrar visualização ao montar o componente
  useEffect(() => {
    const registrarVisualizacao = async () => {
      try {
        await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'https://api.mestresporperto.online'}/anuncios/${anuncio.id}/visualizacao`, {
          method: 'POST',
        });
      } catch (error) {
        console.error('Erro ao registrar visualização:', error);
      }
    };

    registrarVisualizacao();
  }, [anuncio.id]);

  const handleClick = async () => {
    // Registrar clique
    try {
      await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'https://api.mestresporperto.online'}/anuncios/${anuncio.id}/clique`, {
        method: 'POST',
      });
    } catch (error) {
      console.error('Erro ao registrar clique:', error);
    }

    // Redirecionar para o link do anunciante
    window.open(anuncio.linkDestino, '_blank');
  };

  return (
    <div
      onClick={handleClick}
      className="bg-white rounded-lg shadow-md overflow-hidden cursor-pointer hover:shadow-xl transition-shadow duration-300 relative group h-full"
      title={anuncio.titulo}
    >
      {/* Tag de anúncio */}
      <div className="absolute top-2 right-2 bg-primary-600 text-white text-xs px-2 py-1 rounded-full z-10 font-semibold">
        Anúncio
      </div>

      {/* Imagem do anúncio */}
      <div className="aspect-[4/3] relative overflow-hidden">
        <img
          src={anuncio.imagemUrl}
          alt={anuncio.titulo}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
        
        {/* Overlay ao hover */}
        <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-10 transition-all duration-300 flex items-center justify-center">
          <span className="text-white opacity-0 group-hover:opacity-100 transition-opacity duration-300 text-lg font-semibold bg-primary-600 px-4 py-2 rounded-lg">
            Ver anúncio
          </span>
        </div>
      </div>
    </div>
  );
}
