const FRASES = [
  "O sucesso é a soma de pequenos esforços repetidos dia após dia.",
  "Não é sobre ter tempo, é sobre fazer o tempo valer.",
  "A disciplina é a ponte entre metas e conquistas.",
  "Cada ligação é uma porta que pode se abrir.",
  "Grandes resultados exigem grandes ambições.",
  "Quem quer, encontra um meio. Quem não quer, encontra uma desculpa.",
  "A persistência realiza o impossível.",
  "Feito é melhor que perfeito.",
  "O único lugar onde o sucesso vem antes do trabalho é no dicionário.",
  "Você não precisa ser grande para começar, mas precisa começar para ser grande.",
  "A sorte favorece a mente preparada.",
  "Vencer é um hábito. Infelizmente, perder também.",
  "Não conte os dias, faça os dias contarem.",
  "O medo de perder tem que ser menor que a vontade de ganhar.",
  "Foco no processo, que o resultado aparece.",
  "A melhor maneira de prever o futuro é criá-lo.",
  "Enquanto uns dormem, outros estão ligando.",
  "Todo profissional de elite já foi um iniciante que não desistiu.",
  "Meta não é sonho: meta tem prazo e tem plano.",
  "A diferença entre o bom e o excelente está nos detalhes.",
  "Um dia ruim de prospecção ainda é melhor que um dia sem prospecção.",
  "Seja tão bom que eles não possam te ignorar.",
  "O não você já tem. Vá atrás do sim.",
  "Consistência vence talento quando o talento não é consistente.",
  "Amanhã é a desculpa favorita de quem não chega lá.",
  "Sua meta não liga sozinha.",
  "Comece onde você está. Use o que você tem. Faça o que você pode.",
  "A pressão faz diamantes.",
  "Quem planta reunião, colhe captação.",
  "Não abaixe a meta. Aumente o esforço.",
  "O melhor momento para plantar uma árvore foi há 20 anos. O segundo melhor é agora.",
] as const;

export function fraseDoDia(ref: Date = new Date()): string {
  const inicio = new Date(ref.getFullYear(), 0, 0);
  const diaDoAno = Math.floor((ref.getTime() - inicio.getTime()) / 86400000);
  return FRASES[diaDoAno % FRASES.length];
}
