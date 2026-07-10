'use client';

import React, { useState } from 'react';
import { FiX } from 'react-icons/fi';
import { FaWhatsapp } from 'react-icons/fa';

interface ModalSolicitacaoOrcamentoProps {
  isOpen: boolean;
  onClose: () => void;
  profissional: {
    nome: string;
    telefoneWhatsApp: string;
  };
}

const ModalSolicitacaoOrcamento: React.FC<ModalSolicitacaoOrcamentoProps> = ({
  isOpen,
  onClose,
  profissional,
}) => {
  const [formData, setFormData] = useState({
    nome: '',
    tamanhoObra: 'PEQUENA',
    endereco: '',
    tipoSolicitacao: 'orcamento',
    descricao: '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Montar mensagem para WhatsApp
    const mensagem = `Olá ${profissional.nome}! Gostaria de solicitar um ${formData.tipoSolicitacao === 'orcamento' ? 'orçamento' : 'trabalho imediato'}.

📋 *Detalhes:*
👤 Nome: ${formData.nome}
📏 Tamanho da obra: ${formData.tamanhoObra}
📍 Endereço: ${formData.endereco}

💬 *Descrição:*
${formData.descricao}

Aguardo seu retorno! 🙏`;

    // Abrir WhatsApp com mensagem pré-formatada
    const whatsappUrl = `https://wa.me/55${profissional.telefoneWhatsApp.replace(/\D/g, '')}?text=${encodeURIComponent(mensagem)}`;
    window.open(whatsappUrl, '_blank');
    
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Solicitar Orçamento</h2>
            <p className="text-gray-600 mt-1">Enviar solicitação para {profissional.nome}</p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <FiX size={24} />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* Nome */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Seu Nome *
            </label>
            <input
              type="text"
              required
              value={formData.nome}
              onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent text-gray-900"
              placeholder="Digite seu nome completo"
            />
          </div>

          {/* Tipo de Solicitação */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Tipo de Solicitação *
            </label>
            <select
              value={formData.tipoSolicitacao}
              onChange={(e) => setFormData({ ...formData, tipoSolicitacao: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent text-gray-900"
            >
              <option value="orcamento">💰 Orçamento</option>
              <option value="imediato">⚡ Trabalho Imediato</option>
            </select>
          </div>

          {/* Tamanho da Obra */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Tamanho da Obra *
            </label>
            <select
              value={formData.tamanhoObra}
              onChange={(e) => setFormData({ ...formData, tamanhoObra: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent text-gray-900"
            >
              <option value="PEQUENA">🏠 Pequena (Até 50m²)</option>
              <option value="MEDIA">🏢 Média (50m² - 200m²)</option>
              <option value="GRANDE">🏗️ Grande (Acima de 200m²)</option>
              <option value="REPAROS">🔧 Reparos</option>
            </select>
          </div>

          {/* Endereço */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Endereço da Obra *
            </label>
            <input
              type="text"
              required
              value={formData.endereco}
              onChange={(e) => setFormData({ ...formData, endereco: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent text-gray-900"
              placeholder="Rua, número, bairro, cidade"
            />
          </div>

          {/* Descrição */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Descrição do Trabalho *
            </label>
            <textarea
              required
              value={formData.descricao}
              onChange={(e) => setFormData({ ...formData, descricao: e.target.value })}
              rows={4}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent text-gray-900 resize-none"
              placeholder="Descreva detalhadamente o trabalho que precisa ser realizado..."
            />
          </div>

          {/* Info */}
          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
            <p className="text-sm text-green-800">
              <FaWhatsapp className="inline mr-2" size={16} />
              Ao clicar em "Enviar pelo WhatsApp", você será redirecionado para o WhatsApp com a mensagem já formatada.
            </p>
          </div>

          {/* Buttons */}
          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 transition font-semibold"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="flex-1 px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition font-semibold flex items-center justify-center"
            >
              <FaWhatsapp className="mr-2" size={18} />
              Enviar pelo WhatsApp
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ModalSolicitacaoOrcamento;
