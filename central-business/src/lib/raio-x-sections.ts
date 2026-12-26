export type RaioXField = {
  key: string;
  label: string;
  type: "text" | "textarea" | "number";
};

export type RaioXSection = {
  slug: string;
  dbField:
    | "perfilEmpresa"
    | "estruturaEscolar"
    | "matriculas"
    | "gestaoFinanceira"
    | "gestaoPessoas"
    | "processosInternos"
    | "gestaoPedagogica"
    | "marketing"
    | "rotinaDiretora"
    | "desafiosObjetivos";
  title: string;
  fields: RaioXField[];
};

export const RAIO_X_SECTIONS: RaioXSection[] = [
  {
    slug: "perfil-empresa",
    dbField: "perfilEmpresa",
    title: "Perfil da empresa",
    fields: [
      { key: "nomeEscola", label: "Nome da escola", type: "text" },
      { key: "tempoMercado", label: "Há quanto tempo a escola existe?", type: "text" },
      { key: "modeloNegocio", label: "Modelo (própria, franquia, sociedade...)", type: "text" },
      { key: "visaoNegocio", label: "Qual é a visão de futuro para a empresa?", type: "textarea" },
    ],
  },
  {
    slug: "estrutura-escolar",
    dbField: "estruturaEscolar",
    title: "Estrutura escolar",
    fields: [
      { key: "segmentos", label: "Segmentos atendidos", type: "text" },
      { key: "espacoFisico", label: "Estrutura física (salas, área externa, etc.)", type: "textarea" },
      { key: "equipePedagogica", label: "Tamanho da equipe pedagógica", type: "text" },
      { key: "principaisGargalos", label: "Principais gargalos de estrutura hoje", type: "textarea" },
    ],
  },
  {
    slug: "matriculas-capacidade",
    dbField: "matriculas",
    title: "Matrículas e capacidade de atendimento",
    fields: [
      { key: "capacidadeTotal", label: "Capacidade total de alunos", type: "number" },
      { key: "matriculasAtuais", label: "Matrículas atuais", type: "number" },
      { key: "taxaOcupacao", label: "Taxa de ocupação estimada (%)", type: "text" },
      { key: "sazonalidade", label: "Como funciona a sazonalidade de matrículas?", type: "textarea" },
    ],
  },
  {
    slug: "gestao-financeira",
    dbField: "gestaoFinanceira",
    title: "Gestão financeira",
    fields: [
      { key: "controleFinanceiro", label: "Como é feito o controle financeiro hoje?", type: "textarea" },
      { key: "inadimplencia", label: "Taxa de inadimplência aproximada (%)", type: "text" },
      { key: "ticketMedio", label: "Ticket médio da mensalidade", type: "text" },
      { key: "principalDesafioFinanceiro", label: "Principal desafio financeiro", type: "textarea" },
    ],
  },
  {
    slug: "gestao-pessoas",
    dbField: "gestaoPessoas",
    title: "Gestão de pessoas",
    fields: [
      { key: "tamanhoEquipe", label: "Tamanho total da equipe", type: "number" },
      { key: "rotatividade", label: "Como está a rotatividade da equipe?", type: "textarea" },
      { key: "liderancaIntermediaria", label: "Existe liderança intermediária (coordenação)?", type: "text" },
      { key: "principalDesafioPessoas", label: "Principal desafio com a equipe hoje", type: "textarea" },
    ],
  },
  {
    slug: "processos-internos",
    dbField: "processosInternos",
    title: "Processos internos",
    fields: [
      { key: "processosDocumentados", label: "Quais processos já estão documentados?", type: "textarea" },
      { key: "ferramentasGestao", label: "Ferramentas/sistemas usados na gestão", type: "text" },
      { key: "principalGargaloProcesso", label: "Maior gargalo de processo hoje", type: "textarea" },
    ],
  },
  {
    slug: "gestao-pedagogica",
    dbField: "gestaoPedagogica",
    title: "Gestão pedagógica",
    fields: [
      { key: "propostaPedagogica", label: "Resumo da proposta pedagógica", type: "textarea" },
      { key: "acompanhamentoPedagogico", label: "Como é o acompanhamento pedagógico da equipe?", type: "textarea" },
      { key: "diferencialPedagogico", label: "Principal diferencial pedagógico", type: "text" },
    ],
  },
  {
    slug: "marketing-posicionamento",
    dbField: "marketing",
    title: "Marketing e posicionamento",
    fields: [
      { key: "canaisCaptacao", label: "Principais canais de captação de alunos", type: "textarea" },
      { key: "posicionamentoAtual", label: "Como a escola é percebida pelo público hoje?", type: "textarea" },
      { key: "concorrenciaLocal", label: "Como está o cenário de concorrência local?", type: "textarea" },
    ],
  },
  {
    slug: "rotina-diretora",
    dbField: "rotinaDiretora",
    title: "Rotina da diretora",
    fields: [
      { key: "horasSemanaGestao", label: "Horas por semana dedicadas à gestão", type: "text" },
      { key: "principaisAtividades", label: "Quais são suas principais atividades no dia a dia?", type: "textarea" },
      { key: "delegacao", label: "O que já é delegado e o que ainda está só com você?", type: "textarea" },
    ],
  },
  {
    slug: "desafios-objetivos",
    dbField: "desafiosObjetivos",
    title: "Principais desafios e objetivos",
    fields: [
      { key: "maiorDesafioAtual", label: "Qual é o maior desafio da sua empresa hoje?", type: "textarea" },
      { key: "objetivoMentoria", label: "O que você espera alcançar com a mentoria Business?", type: "textarea" },
      { key: "metaPrincipal2027", label: "Qual é a principal meta para 2027?", type: "textarea" },
    ],
  },
];
