'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { configuracaoService, type Configuracao } from '@/services/configuracaoService';

interface ConfigContextType {
  configuracao: Configuracao;
  loading: boolean;
  reloadConfig: () => Promise<void>;
}

const defaultConfig: Configuracao = {
  id: 1,
  nomeProjeto: 'Mestres da Obra',
  titulo: 'Encontre os melhores profissionais',
  descricao: 'Plataforma de conexão entre clientes e profissionais',
  corPrimaria: '#F97316',
  corSecundaria: '#FB923C',
  corRodape: '#1F2937',
  logoUrl: null,
  faviconUrl: null,
  anunciosAtivos: true,
  maxAnunciosPorProfissional: 5,
};

const ConfigContext = createContext<ConfigContextType>({
  configuracao: defaultConfig,
  loading: true,
  reloadConfig: async () => {},
});

export const useConfig = () => useContext(ConfigContext);

interface ConfigProviderProps {
  children: ReactNode;
}

export function ConfigProvider({ children }: ConfigProviderProps) {
  const [configuracao, setConfiguracao] = useState<Configuracao>(defaultConfig);
  const [loading, setLoading] = useState(true);

  const loadConfig = async () => {
    try {
      const config = await configuracaoService.getConfiguracao();
      setConfiguracao(config);
      
      // Aplicar cores CSS customizadas
      if (typeof document !== 'undefined') {
        const root = document.documentElement;
        root.style.setProperty('--color-primary', config.corPrimaria);
        root.style.setProperty('--color-secondary', config.corSecundaria);
        
        // Criar estilos CSS dinâmicos para sobrescrever classes Tailwind
        let styleTag = document.getElementById('custom-theme-colors');
        if (!styleTag) {
          styleTag = document.createElement('style');
          styleTag.id = 'custom-theme-colors';
          document.head.appendChild(styleTag);
        }
        
        // Função para ajustar brilho da cor (darkening/lightening)
        const adjustColor = (hex: string, percent: number) => {
          const num = parseInt(hex.replace('#', ''), 16);
          const amt = Math.round(2.55 * percent);
          const R = Math.max(0, Math.min(255, (num >> 16) + amt));
          const G = Math.max(0, Math.min(255, ((num >> 8) & 0x00FF) + amt));
          const B = Math.max(0, Math.min(255, (num & 0x0000FF) + amt));
          return '#' + (0x1000000 + R * 0x10000 + G * 0x100 + B).toString(16).slice(1);
        };
        
        // Gerar CSS com as cores customizadas
        styleTag.textContent = `
          /* Primary Colors */
          .bg-primary-50 { background-color: ${adjustColor(config.corPrimaria, 40)} !important; }
          .bg-primary-100 { background-color: ${adjustColor(config.corPrimaria, 30)} !important; }
          .bg-primary-500 { background-color: ${config.corPrimaria} !important; }
          .bg-primary-600 { background-color: ${config.corPrimaria} !important; }
          .bg-primary-700 { background-color: ${adjustColor(config.corPrimaria, -20)} !important; }
          
          .text-primary-50 { color: ${adjustColor(config.corPrimaria, 40)} !important; }
          .text-primary-500 { color: ${config.corPrimaria} !important; }
          .text-primary-600 { color: ${config.corPrimaria} !important; }
          .text-primary-700 { color: ${adjustColor(config.corPrimaria, -20)} !important; }
          
          .border-primary-500 { border-color: ${config.corPrimaria} !important; }
          .border-primary-600 { border-color: ${config.corPrimaria} !important; }
          
          .hover\\:bg-primary-700:hover { background-color: ${adjustColor(config.corPrimaria, -20)} !important; }
          .hover\\:text-primary-600:hover { color: ${config.corPrimaria} !important; }
          .hover\\:text-primary-700:hover { color: ${adjustColor(config.corPrimaria, -20)} !important; }
          
          .focus\\:ring-primary-500:focus { --tw-ring-color: ${config.corPrimaria} !important; }
          
          /* Secondary Colors */
          .bg-secondary-500 { background-color: ${config.corSecundaria} !important; }
          .bg-secondary-600 { background-color: ${config.corSecundaria} !important; }
          .text-secondary-500 { color: ${config.corSecundaria} !important; }
          .text-secondary-600 { color: ${config.corSecundaria} !important; }
        `;
        
        // Atualizar favicon se configurado
        if (config.faviconUrl) {
          const link = document.querySelector("link[rel*='icon']") as HTMLLinkElement || document.createElement('link');
          link.type = 'image/x-icon';
          link.rel = 'shortcut icon';
          link.href = config.faviconUrl;
          document.getElementsByTagName('head')[0].appendChild(link);
        }
        
        // Atualizar título da página
        document.title = `${config.nomeProjeto} - Marketplace de Profissionais da Construção`;
      }
    } catch (error) {
      console.error('Erro ao carregar configuração:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadConfig();
  }, []);

  const reloadConfig = async () => {
    setLoading(true);
    await loadConfig();
  };

  return (
    <ConfigContext.Provider value={{ configuracao, loading, reloadConfig }}>
      {children}
    </ConfigContext.Provider>
  );
}
