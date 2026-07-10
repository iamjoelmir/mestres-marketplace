/**
 * Calcula o score de popularidade do profissional
 * Baseado em múltiplos fatores com pesos diferentes
 */
export const calculatePopularityScore = (data: {
  totalWhatsappCliques: number;
  totalLigacoes: number;
  totalContatos: number;
  mediaAvaliacoes: number;
  totalAvaliacoes: number;
}): number => {
  const {
    totalWhatsappCliques,
    totalLigacoes,
    totalContatos,
    mediaAvaliacoes,
    totalAvaliacoes,
  } = data;

  // Pesos para cada métrica
  const PESO_WHATSAPP = 3.0;
  const PESO_LIGACAO = 2.0;
  const PESO_CONTATO = 1.5;
  const PESO_AVALIACAO = 2.5;
  const PESO_MEDIA_ESTRELAS = 1.0;

  // Cálculo do score
  const scoreWhatsapp = totalWhatsappCliques * PESO_WHATSAPP;
  const scoreLigacao = totalLigacoes * PESO_LIGACAO;
  const scoreContato = totalContatos * PESO_CONTATO;
  const scoreAvaliacoes = totalAvaliacoes * PESO_AVALIACAO;
  const scoreMediaEstrelas = mediaAvaliacoes * PESO_MEDIA_ESTRELAS * 10;

  const scoreTotal =
    scoreWhatsapp +
    scoreLigacao +
    scoreContato +
    scoreAvaliacoes +
    scoreMediaEstrelas;

  return Math.round(scoreTotal * 100) / 100;
};
