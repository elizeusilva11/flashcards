export type Resposta = 'errei' | 'dificil' | 'bom' | 'facil';

// Data local no formato AAAA-MM-DD
export function dataISO(data: Date = new Date()) {
  const ano = data.getFullYear();
  const mes = String(data.getMonth() + 1).padStart(2, '0');
  const dia = String(data.getDate()).padStart(2, '0');
  return `${ano}-${mes}-${dia}`;
}

export function calcularProximaRevisao(
  intervaloAtual: number,
  resposta: Resposta,
  hoje: Date = new Date()
) {
  let intervalo: number;

  switch (resposta) {
    case 'errei':
      intervalo = 1; // volta amanhã
      break;
    case 'dificil':
      intervalo = Math.max(1, Math.round(intervaloAtual * 1.2));
      break;
    case 'bom':
      intervalo = intervaloAtual <= 0 ? 1 : Math.round(intervaloAtual * 2);
      break;
    case 'facil':
      intervalo = intervaloAtual <= 0 ? 3 : Math.round(intervaloAtual * 3);
      break;
  }

  const proxima = new Date(hoje);
  proxima.setDate(proxima.getDate() + intervalo);

  return { intervalo_dias: intervalo, proxima_revisao: dataISO(proxima) };
}