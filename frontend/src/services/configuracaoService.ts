export interface Configuracao {
  id: number;
  nomeProjeto: string;
  titulo: string;
  descricao: string;
  logoUrl: string | null;
  faviconUrl: string | null;
  corPrimaria: string;
  corSecundaria: string;
  corRodape: string;
  anunciosAtivos: boolean;
  maxAnunciosPorProfissional: number;
}

class ConfiguracaoService {
  private baseURL = process.env.NEXT_PUBLIC_API_URL || 'https://api.mestresporperto.online';

  async getConfiguracao(): Promise<Configuracao> {
    const response = await fetch(`${this.baseURL}/configuracao`);
    if (!response.ok) {
      throw new Error('Erro ao buscar configuração');
    }
    return response.json();
  }
}

const configuracaoService = new ConfiguracaoService();
export { configuracaoService };
export default configuracaoService;
