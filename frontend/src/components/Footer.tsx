'use client';

import React from 'react';
import Link from 'next/link';
import { useConfig } from '@/contexts/ConfigContext';
import { FiHeart } from 'react-icons/fi';

const Footer: React.FC = () => {
  const currentYear = new Date().getFullYear();
  const { configuracao } = useConfig();

  return (
    <footer 
      className="text-white mt-16"
      style={{ backgroundColor: configuracao.corRodape }}
    >
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Logo e Descrição */}
          <div className="col-span-1 md:col-span-2">
            <h3 className="text-2xl font-bold mb-4 flex items-center gap-2">
              {configuracao.logoUrl ? (
                <img src={configuracao.logoUrl} alt={configuracao.nomeProjeto} className="h-8" />
              ) : (
                <span>🏭️ {configuracao.nomeProjeto}</span>
              )}
            </h3>
            <p className="text-white opacity-90 mb-4">
              Conectando profissionais da construção civil com clientes em todo
              o Brasil. Encontre os melhores profissionais da construção civil.
            </p>
          </div>

          {/* Links Rápidos */}
          <div>
            <h4 className="font-semibold mb-4">Links Rápidos</h4>
            <ul className="space-y-2">
              <li>
                <Link href="/" className="text-white opacity-80 hover:opacity-100 transition-opacity">
                  Buscar Profissionais
                </Link>
              </li>
              <li>
                <Link href="/cadastro" className="text-white opacity-80 hover:opacity-100 transition-opacity">
                  Cadastre-se
                </Link>
              </li>
              <li>
                <Link href="/login" className="text-white opacity-80 hover:opacity-100 transition-opacity">
                  Entrar
                </Link>
              </li>
            </ul>
          </div>

          {/* Suporte */}
          <div>
            <h4 className="font-semibold mb-4">Suporte</h4>
            <ul className="space-y-2">
              <li>
                <a href="#" className="text-white opacity-80 hover:opacity-100 transition-opacity">
                  Como Funciona
                </a>
              </li>
              <li>
                <a href="#" className="text-white opacity-80 hover:opacity-100 transition-opacity">
                  Termos de Uso
                </a>
              </li>
              <li>
                <a href="#" className="text-white opacity-80 hover:opacity-100 transition-opacity">
                  Privacidade
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-white border-opacity-20 mt-8 pt-8 flex flex-col md:flex-row justify-between items-center">
          <p className="text-white opacity-80 text-sm">
            © {currentYear} {configuracao.nomeProjeto}. Todos os direitos reservados.
          </p>
          <p className="text-white opacity-80 text-sm flex items-center mt-4 md:mt-0">
            Feito com <FiHeart className="mx-1 text-red-400" /> para conectar
            profissionais
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
