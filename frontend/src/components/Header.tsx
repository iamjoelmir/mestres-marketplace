'use client';

import React from 'react';
import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';
import { useConfig } from '@/contexts/ConfigContext';
import { FiUser, FiLogOut, FiMenu, FiSearch, FiLogIn, FiUserPlus } from 'react-icons/fi';

const Header: React.FC = () => {
  const { user, logout, isAuthenticated } = useAuth();
  const { configuracao } = useConfig();
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);

  return (
    <header className="bg-white shadow-md sticky top-0 z-50">
      <nav className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <Link href="/" className="text-2xl font-bold text-primary-600 flex items-center gap-2">
            {configuracao.logoUrl ? (
              <img src={configuracao.logoUrl} alt={configuracao.nomeProjeto} className="h-8" />
            ) : (
              <span>🏭️ {configuracao.nomeProjeto}</span>
            )}
          </Link>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center space-x-6">
            <Link href="/" className="text-gray-700 hover:text-primary-600">
              Buscar Profissionais
            </Link>

            {isAuthenticated ? (
              <>
                {user?.role === 'PROFISSIONAL' && (
                  <Link
                    href="/painel/profissional"
                    className="text-gray-700 hover:text-primary-600"
                  >
                    Meu Painel
                  </Link>
                )}
                {user?.role === 'CLIENTE' && (
                  <Link
                    href="/painel/cliente"
                    className="text-gray-700 hover:text-primary-600"
                  >
                    Meu Painel
                  </Link>
                )}
                {user?.role === 'ADMIN' && (
                  <Link
                    href="/painel/admin"
                    className="text-gray-700 hover:text-primary-600"
                  >
                    Admin
                  </Link>
                )}
                <button
                  onClick={logout}
                  className="flex items-center text-gray-700 hover:text-primary-600"
                >
                  <FiLogOut className="mr-1" />
                  Sair
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  className="text-gray-700 hover:text-primary-600"
                >
                  Entrar
                </Link>
                <Link
                  href="/cadastro"
                  className="bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700"
                >
                  Cadastre-se
                </Link>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden flex items-center space-x-3">
            {!isAuthenticated ? (
              <>
                <Link
                  href="/"
                  className="text-gray-700 hover:text-primary-600 p-2"
                  title="Buscar Profissionais"
                >
                  <FiSearch size={22} />
                </Link>
                <Link
                  href="/login"
                  className="text-gray-700 hover:text-primary-600 p-2"
                  title="Entrar"
                >
                  <FiLogIn size={22} />
                </Link>
                <Link
                  href="/cadastro"
                  className="text-primary-600 hover:text-primary-700 p-2"
                  title="Cadastrar"
                >
                  <FiUserPlus size={22} />
                </Link>
              </>
            ) : (
              <Link
                href={`/painel/${user?.role.toLowerCase()}`}
                className="text-gray-700 hover:text-primary-600 p-2"
                title="Meu Painel"
              >
                <FiUser size={22} />
              </Link>
            )}
            <button
              className="text-gray-700 hover:text-primary-600 p-2"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              <FiMenu size={24} />
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden mt-4 space-y-3 pb-3">
            <Link
              href="/"
              className="block text-gray-700 hover:text-primary-600"
            >
              Buscar Profissionais
            </Link>
            {isAuthenticated ? (
              <>
                <Link
                  href={`/painel/${user?.role.toLowerCase()}`}
                  className="block text-gray-700 hover:text-primary-600"
                >
                  Meu Painel
                </Link>
                <button
                  onClick={logout}
                  className="block text-gray-700 hover:text-primary-600"
                >
                  Sair
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  className="block text-gray-700 hover:text-primary-600"
                >
                  Entrar
                </Link>
                <Link
                  href="/cadastro"
                  className="block text-gray-700 hover:text-primary-600"
                >
                  Cadastre-se
                </Link>
              </>
            )}
          </div>
        )}
      </nav>
    </header>
  );
};

export default Header;
