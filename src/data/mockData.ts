export type UnitId = 'hosp-regional' | 'amb-especialidades' | 'policlinica-central' | 'ubs-referencia';
export type SpecialtyId = 'ortopedia' | 'cardiologia' | 'oftalmologia' | 'cirurgia-geral';
export type RiskLevel = 'VERMELHO' | 'LARANJA' | 'AMARELO' | 'VERDE';
export type FunnelStageId = 'triagem' | 'agenda' | 'prerequisito' | 'execucao';

export type BlockReasonCode =
  | 'FALTA_ANESTESISTA'
  | 'EQUIPAMENTO_MANUTENCAO'
  | 'FALTA_INSUMO'
  | 'AUSENCIA_PACIENTE'
  | 'REMANEJAMENTO_URGENCIA';

export interface HealthUnit {
  id: UnitId;
  name: string;
  shortName: string;
  type: string;
  region: string;
  capacityStatus: 'normal' | 'atencao' | 'sobrecarregada';
}

export interface Specialty {
  id: SpecialtyId;
  name: string;
  avgBaseWaitDays: number;
}

export interface AuditEvent {
  id: string;
  timestamp: string;
  deltaPosition: number; // positive = moved back (+2), negative = moved forward (-5)
  title: string;
  description: string;
  category: 'urgencia' | 'mutirao' | 'bloqueio' | 'cadastro' | 'prerequisito';
}

export interface PatientCohortSummary {
  label: string;
  count: number;
  reason: string;
  badgeColor: 'red' | 'orange' | 'amber' | 'teal';
}

export interface PatientProtocol {
  protocol: string;
  procedure: string;
  unitId: UnitId;
  specialtyId: SpecialtyId;
  riskLevel: RiskLevel;
  waitDays: number;
  therapeuticWindow: 'CRITICA' | 'PRIORITARIA' | 'ELETIVA';
  therapeuticWindowLabel: string;
  taskforceEligible: boolean;
  prerequisitesCompleted: boolean;
  currentStage: FunnelStageId;
  basePositionOffset: number; // base number of people ahead before dynamic adjustments
  aheadCohorts: PatientCohortSummary[];
  behindCohorts: PatientCohortSummary[];
  timeline: AuditEvent[];
}

export interface FunnelStageData {
  id: FunnelStageId;
  order: number;
  name: string;
  subtitle: string;
  volume: number;
  retentionRate: number; // % retained/stuck at this stage
  isBottleneck: boolean;
}

export interface BottleneckAlert {
  id: string;
  unitId: UnitId;
  specialtyId: SpecialtyId;
  stageId: FunnelStageId;
  stageName: string;
  reasonCode: BlockReasonCode;
  reasonLabel: string;
  impactDays: number;
  affectedPatients: number;
  severity: 'critico' | 'alto' | 'moderado';
  suggestedAction: string;
}

export interface ScheduleEventLog {
  id: string;
  timestamp: string;
  type: 'bloqueio' | 'mutirao';
  unitId: UnitId;
  specialtyId: SpecialtyId;
  reasonCode?: BlockReasonCode;
  summary: string;
}

export type CampaignCategory = 'dengue' | 'vacinacao' | 'preventivo' | 'cuidado';

export interface RegionalCampaign {
  id: string;
  region: string;
  category: CampaignCategory;
  badgeLabel: string;
  title: string;
  dateLabel: string;
  location: string;
  audience: string;
  description: string;
  imageUrl: string;
  imageAlt: string;
}

export const REGIONAL_CAMPAIGNS: RegionalCampaign[] = [
  {
    id: 'camp-sul-dengue',
    region: 'Macrorregião Sul',
    category: 'dengue',
    badgeLabel: 'Mutirão da Dengue',
    title: 'Ação Intensiva contra a Dengue e Atendimento Rápido',
    dateLabel: 'Hoje e Sábado · 08h às 16h',
    location: 'Tendas anexas ao Hospital Regional São Lucas e praças do bairro',
    audience: 'Moradores da Macrorregião Sul (todas as idades)',
    description:
      'Agentes de endemias, eliminação de focos, teste rápido e hidratação para casos com febre ou dor no corpo.',
    imageUrl: './campaigns/dengue.jpg',
    imageAlt: 'Agente comunitária de saúde orientando moradora sobre prevenção à dengue',
  },
  {
    id: 'camp-norte-vacina',
    region: 'Distrito Norte',
    category: 'vacinacao',
    badgeLabel: 'Dia D de Vacinação',
    title: 'Mutirão de Vacinação (Gripe, COVID-19 e Atualização de Caderneta)',
    dateLabel: 'Sábado · 08h às 17h',
    location: 'Ambulatório de Especialidades Norte (Entrada Lateral)',
    audience: 'Crianças, idosos 60+, gestantes e público geral',
    description:
      'Atendimento sem necessidade de agendamento prévio. Leve um documento com foto e a caderneta de vacinação.',
    imageUrl: './campaigns/vacinacao.jpg',
    imageAlt: 'Profissional de enfermagem acolhendo cidadã em posto de vacinação do SUS',
  },
  {
    id: 'camp-centro-preventivo',
    region: 'Centro',
    category: 'preventivo',
    badgeLabel: 'Mutirão Preventivo',
    title: 'Aferição de Pressão, Glicemia e Saúde Ocular',
    dateLabel: 'Amanhã · 07h30 às 14h',
    location: 'Policlínica Central Metropolitana (Térreo)',
    audience: 'Adultos e idosos da região Central',
    description:
      'Triagem gratuita de hipertensão, diabetes e avaliação inicial de vista cansada/catarata sem fila prévia.',
    imageUrl: './campaigns/preventivo.jpg',
    imageAlt: 'Profissional de saúde aferindo pressão arterial de paciente idoso em clínica',
  },
  {
    id: 'camp-leste-dengue-vacina',
    region: 'Zona Leste',
    category: 'dengue',
    badgeLabel: 'Mutirão Dengue + Vacinas',
    title: 'Mutirão Comunitário: Combate à Dengue e Vacinação Infantil',
    dateLabel: 'Hoje · 08h às 16h',
    location: 'UBS Referência Vila Nova e Escola Municipal da Vila',
    audience: 'Famílias e moradores da Zona Leste',
    description:
      'Aplicação de vacinas de rotina, orientação domiciliar contra o Aedes aegypti e distribuição de capas para caixas d’água.',
    imageUrl: './campaigns/vacinacao.jpg',
    imageAlt: 'Equipe de saúde acolhendo famílias em mutirão comunitário de vacinação e prevenção',
  },
];

export const HEALTH_UNITS: HealthUnit[] = [
  {
    id: 'hosp-regional',
    name: 'Hospital Regional São Lucas',
    shortName: 'Hospital Regional',
    type: 'Alta e Média Complexidade',
    region: 'Macrorregião Sul',
    capacityStatus: 'sobrecarregada',
  },
  {
    id: 'amb-especialidades',
    name: 'Ambulatório de Especialidades Norte',
    shortName: 'Ambulatório de Especialidades',
    type: 'Consultas e Exames Especializados',
    region: 'Distrito Norte',
    capacityStatus: 'normal',
  },
  {
    id: 'policlinica-central',
    name: 'Policlínica Central Metropolitana',
    shortName: 'Policlínica Central',
    type: 'Diagnóstico e Pequenos Procedimentos',
    region: 'Centro',
    capacityStatus: 'atencao',
  },
  {
    id: 'ubs-referencia',
    name: 'UBS Referência Vila Nova',
    shortName: 'UBS Referência',
    type: 'Atenção Primária e Triagem',
    region: 'Zona Leste',
    capacityStatus: 'normal',
  },
];

export const SPECIALTIES: Specialty[] = [
  { id: 'ortopedia', name: 'Ortopedia', avgBaseWaitDays: 42 },
  { id: 'cardiologia', name: 'Cardiologia', avgBaseWaitDays: 28 },
  { id: 'oftalmologia', name: 'Oftalmologia', avgBaseWaitDays: 35 },
  { id: 'cirurgia-geral', name: 'Cirurgia Geral', avgBaseWaitDays: 54 },
];

export const BLOCK_REASONS: Record<
  BlockReasonCode,
  {
    label: string;
    targetStage: FunnelStageId;
    impactDays: number;
    affectedPatients: number;
    suggestedAction: string;
  }
> = {
  FALTA_ANESTESISTA: {
    label: 'Falta de Anestesista em Escala',
    targetStage: 'prerequisito',
    impactDays: 14,
    affectedPatients: 26,
    suggestedAction:
      'Redirecionar cirurgias eletivas de baixo risco para a Policlínica Central ou ativar escala de plantão extra.',
  },
  EQUIPAMENTO_MANUTENCAO: {
    label: 'Equipamento em Manutenção Corretiva',
    targetStage: 'prerequisito',
    impactDays: 11,
    affectedPatients: 19,
    suggestedAction:
      'Transferir exames e procedimentos elegíveis para o Ambulatório de Especialidades Norte (capacidade ociosa de 22%).',
  },
  FALTA_INSUMO: {
    label: 'Desabastecimento Temporário de Insumo/OPME',
    targetStage: 'prerequisito',
    impactDays: 16,
    affectedPatients: 22,
    suggestedAction:
      'Priorizar remanejamento de estoque regional e suspender novas convocações desta linha até reposição.',
  },
  AUSENCIA_PACIENTE: {
    label: 'Absenteísmo / Não Comparecimento',
    targetStage: 'execucao',
    impactDays: 6,
    affectedPatients: 15,
    suggestedAction:
      'Ativar fila de sobreaviso (encaixe em 24h) para pacientes com pré-requisitos concluídos e confirmação ativa via SMS.',
  },
  REMANEJAMENTO_URGENCIA: {
    label: 'Remanejamento de Sala por Urgência Clínica',
    targetStage: 'agenda',
    impactDays: 9,
    affectedPatients: 18,
    suggestedAction:
      'Abrir janela de mutirão no sábado para absorver as agendas eletivas deslocadas sem perda de prazo clínico.',
  },
};

export const INITIAL_PROTOCOLS: PatientProtocol[] = [
  {
    protocol: 'SUS-2026-0142',
    procedure: 'Artroscopia de Joelho (Ligamento Cruzado)',
    unitId: 'hosp-regional',
    specialtyId: 'ortopedia',
    riskLevel: 'LARANJA',
    waitDays: 64,
    therapeuticWindow: 'PRIORITARIA',
    therapeuticWindowLabel: 'Janela funcional prioritária (limitação motora)',
    taskforceEligible: true,
    prerequisitesCompleted: true,
    currentStage: 'prerequisito',
    basePositionOffset: 11,
    aheadCohorts: [
      {
        label: 'Risco Clínico Superior (Vermelho)',
        count: 4,
        reason: 'Casos de trauma agudo e urgência ortopédica com prioridade máxima no protocolo clínico.',
        badgeColor: 'red',
      },
      {
        label: 'Mesma Prioridade + Maior Tempo de Espera',
        count: 5,
        reason: 'Pacientes com classificação Laranja aguardando há mais de 80 dias na mesma unidade.',
        badgeColor: 'orange',
      },
      {
        label: 'Janela Pós-Operatória / Reintervenção',
        count: 2,
        reason: 'Casos com janela terapêutica crítica definida pela junta médica reguladora.',
        badgeColor: 'amber',
      },
    ],
    behindCohorts: [
      {
        label: 'Risco Clínico Menor (Amarelo / Verde)',
        count: 19,
        reason: 'Pacientes com quadros ortopédicos eletivos estáveis, com menor pontuação de risco clínico.',
        badgeColor: 'teal',
      },
      {
        label: 'Menor Tempo de Espera Acumulado',
        count: 11,
        reason: 'Casos com a mesma prioridade Laranja, mas que entraram na fila há menos de 40 dias.',
        badgeColor: 'amber',
      },
      {
        label: 'Exames Pré-Operatórios Pendentes',
        count: 8,
        reason: 'Pacientes que ainda aguardam conclusão de risco cirúrgico ou laudo para liberação.',
        badgeColor: 'orange',
      },
    ],
    timeline: [
      {
        id: 'ev-0142-1',
        timestamp: '18/10/2026 09:15',
        deltaPosition: 0,
        title: 'Solicitação regulada e inserida na fila',
        description: 'Encaminhamento validado pela UBS Referência com classificação Laranja.',
        category: 'cadastro',
      },
      {
        id: 'ev-0142-2',
        timestamp: '02/11/2026 14:40',
        deltaPosition: -4,
        title: '-4 posições após mutirão regional',
        description: 'Abertura de 12 vagas extras de Ortopedia no Ambulatório de Especialidades.',
        category: 'mutirao',
      },
      {
        id: 'ev-0142-3',
        timestamp: '29/11/2026 11:10',
        deltaPosition: 2,
        title: '+2 posições por entrada de urgências',
        description: 'Inclusão de 2 casos de trauma ortopédico (Risco Vermelho) na fila cirúrgica.',
        category: 'urgencia',
      },
      {
        id: 'ev-0142-4',
        timestamp: '12/12/2026 16:25',
        deltaPosition: -1,
        title: '-1 posição após validação de pré-requisitos',
        description: 'Exames pré-operatórios e risco cirúrgico aprovados; elegível a mutirão.',
        category: 'prerequisito',
      },
    ],
  },
  {
    protocol: 'SUS-2026-0891',
    procedure: 'Cateterismo Cardíaco Diagnóstico',
    unitId: 'hosp-regional',
    specialtyId: 'cardiologia',
    riskLevel: 'VERMELHO',
    waitDays: 22,
    therapeuticWindow: 'CRITICA',
    therapeuticWindowLabel: 'Janela isquêmica crítica (≤ 30 dias)',
    taskforceEligible: false,
    prerequisitesCompleted: true,
    currentStage: 'agenda',
    basePositionOffset: 3,
    aheadCohorts: [
      {
        label: 'Risco Vermelho + Internação / Pronto-Socorro',
        count: 2,
        reason: 'Pacientes em leito de observação com instabilidade hemodinâmica imediata.',
        badgeColor: 'red',
      },
      {
        label: 'Mesma Prioridade + Maior Tempo de Espera',
        count: 1,
        reason: 'Paciente com risco Vermelho e janela crítica aguardando há 29 dias.',
        badgeColor: 'orange',
      },
    ],
    behindCohorts: [
      {
        label: 'Risco Inferior (Laranja / Amarelo / Verde)',
        count: 24,
        reason: 'Pacientes sem instabilidade isquêmica aguda, com menor urgência clínica no protocolo.',
        badgeColor: 'teal',
      },
      {
        label: 'Janela Não Crítica ou Exame Pendente',
        count: 9,
        reason: 'Casos ainda em fase de preparo ambulatorial (ecocardiograma/risco cirúrgico).',
        badgeColor: 'amber',
      },
    ],
    timeline: [
      {
        id: 'ev-0891-1',
        timestamp: '28/11/2026 08:30',
        deltaPosition: 0,
        title: 'Protocolo classificado como Prioridade Máxima',
        description: 'Triagem cardiológica identificou risco Vermelho e janela crítica.',
        category: 'cadastro',
      },
      {
        id: 'ev-0891-2',
        timestamp: '09/12/2026 17:05',
        deltaPosition: -2,
        title: '-2 posições por conclusão de exames prévios',
        description: 'Ecocardiograma anexado ao prontuário regulatório liberou avanço na agenda.',
        category: 'prerequisito',
      },
    ],
  },
  {
    protocol: 'SUS-2026-0334',
    procedure: 'Cirurgia de Catarata (Facoemulsificação)',
    unitId: 'policlinica-central',
    specialtyId: 'oftalmologia',
    riskLevel: 'AMARELO',
    waitDays: 78,
    therapeuticWindow: 'ELETIVA',
    therapeuticWindowLabel: 'Eletiva padrão (acompanhamento ambulatorial)',
    taskforceEligible: true,
    prerequisitesCompleted: true,
    currentStage: 'execucao',
    basePositionOffset: 18,
    aheadCohorts: [
      {
        label: 'Risco Superior (Vermelho / Laranja)',
        count: 6,
        reason: 'Pacientes com descolamento de retina ou glaucoma agudo com risco de perda visual rápida.',
        badgeColor: 'red',
      },
      {
        label: 'Janela Oncológica / Diabética Severa',
        count: 4,
        reason: 'Casos com retinopatia proliferativa em janela terapêutica prioritária.',
        badgeColor: 'amber',
      },
      {
        label: 'Mesma Prioridade + Maior Espera Acumulada',
        count: 8,
        reason: 'Pacientes com risco Amarelo aguardando há mais de 90 dias na Policlínica Central.',
        badgeColor: 'teal',
      },
    ],
    behindCohorts: [
      {
        label: 'Risco Menor (Verde — Eletivo Padrão)',
        count: 22,
        reason: 'Casos sem comprometimento visual moderado, com pontuação clínica inferior.',
        badgeColor: 'teal',
      },
      {
        label: 'Mesma Prioridade + Entrada Mais Recente',
        count: 14,
        reason: 'Pacientes com risco Amarelo que ingressaram na fila há menos de 60 dias.',
        badgeColor: 'amber',
      },
    ],
    timeline: [
      {
        id: 'ev-0334-1',
        timestamp: '03/10/2026 10:20',
        deltaPosition: 0,
        title: 'Entrada na fila regional de Oftalmologia',
        description: 'Encaminhamento da UBS Referência após consulta de triagem visual.',
        category: 'cadastro',
      },
      {
        id: 'ev-0334-2',
        timestamp: '20/10/2026 15:00',
        deltaPosition: -6,
        title: '-6 posições após Mutirão Oftalmológico',
        description: 'Atendimento em bloco na Policlínica Central absorveu parte da demanda.',
        category: 'mutirao',
      },
      {
        id: 'ev-0334-3',
        timestamp: '04/12/2026 09:45',
        deltaPosition: 3,
        title: '+3 posições por remanejamento de urgências',
        description: 'Casos agudos de retina ocuparam janelas cirúrgicas da semana.',
        category: 'urgencia',
      },
    ],
  },
  {
    protocol: 'SUS-2026-0518',
    procedure: 'Colecistectomia Videolaparoscópica',
    unitId: 'amb-especialidades',
    specialtyId: 'cirurgia-geral',
    riskLevel: 'VERDE',
    waitDays: 92,
    therapeuticWindow: 'ELETIVA',
    therapeuticWindowLabel: 'Eletiva padrão (sem sinais de alarme)',
    taskforceEligible: true,
    prerequisitesCompleted: false,
    currentStage: 'prerequisito',
    basePositionOffset: 27,
    aheadCohorts: [
      {
        label: 'Risco Clínico Superior (Vermelho / Laranja / Amarelo)',
        count: 14,
        reason: 'Pacientes com quadros sintomáticos agudos ou risco cirúrgico mais elevado.',
        badgeColor: 'orange',
      },
      {
        label: 'Janela Oncológica / Prioritária',
        count: 7,
        reason: 'Cirurgias gerais com indicação oncológica ou risco de complicação biliar.',
        badgeColor: 'red',
      },
      {
        label: 'Pré-requisitos já concluídos e elegíveis a mutirão',
        count: 6,
        reason: 'Pacientes com exames pré-operatórios completos prontos para convocação imediata.',
        badgeColor: 'teal',
      },
    ],
    behindCohorts: [
      {
        label: 'Risco Verde + Menor Tempo de Espera',
        count: 16,
        reason: 'Pacientes com a mesma classificação eletiva que estão na fila há menos de 92 dias.',
        badgeColor: 'teal',
      },
      {
        label: 'Sem Elegibilidade a Mutirão no Momento',
        count: 5,
        reason: 'Casos que aguardam avaliação inicial ou apresentam restrições para mutirão ambulatorial.',
        badgeColor: 'amber',
      },
    ],
    timeline: [
      {
        id: 'ev-0518-1',
        timestamp: '19/09/2026 11:00',
        deltaPosition: 0,
        title: 'Solicitação de cirurgia eletiva registrada',
        description: 'Classificação inicial Verde; aguardando ultrassonografia de controle.',
        category: 'cadastro',
      },
      {
        id: 'ev-0518-2',
        timestamp: '15/11/2026 13:30',
        deltaPosition: 4,
        title: '+4 posições por pendência de exame pré-requisito',
        description: 'Pacientes com risco cirúrgico já validado avançaram na convocação.',
        category: 'prerequisito',
      },
    ],
  },
];

export const INITIAL_FUNNEL_STAGES: FunnelStageData[] = [
  {
    id: 'triagem',
    order: 1,
    name: 'Solicitação / Triagem',
    subtitle: 'Encaminhamentos validados na atenção primária',
    volume: 420,
    retentionRate: 12,
    isBottleneck: false,
  },
  {
    id: 'agenda',
    order: 2,
    name: 'Oferta de Agenda',
    subtitle: 'Disponibilidade de especialista e sala',
    volume: 318,
    retentionRate: 24,
    isBottleneck: false,
  },
  {
    id: 'prerequisito',
    order: 3,
    name: 'Pré-requisito Clínico',
    subtitle: 'Exames, leito, equipamento ou anestesista',
    volume: 242,
    retentionRate: 44,
    isBottleneck: true,
  },
  {
    id: 'execucao',
    order: 4,
    name: 'Execução / Atendimento',
    subtitle: 'Procedimentos realizados vs. absenteísmo',
    volume: 136,
    retentionRate: 19,
    isBottleneck: false,
  },
];

export const INITIAL_BOTTLENECKS: BottleneckAlert[] = [
  {
    id: 'bn-init-1',
    unitId: 'hosp-regional',
    specialtyId: 'ortopedia',
    stageId: 'prerequisito',
    stageName: 'Pré-requisito Clínico',
    reasonCode: 'FALTA_ANESTESISTA',
    reasonLabel: BLOCK_REASONS.FALTA_ANESTESISTA.label,
    impactDays: 14,
    affectedPatients: 26,
    severity: 'critico',
    suggestedAction: BLOCK_REASONS.FALTA_ANESTESISTA.suggestedAction,
  },
  {
    id: 'bn-init-2',
    unitId: 'policlinica-central',
    specialtyId: 'oftalmologia',
    stageId: 'execucao',
    stageName: 'Execução / Atendimento',
    reasonCode: 'AUSENCIA_PACIENTE',
    reasonLabel: BLOCK_REASONS.AUSENCIA_PACIENTE.label,
    impactDays: 6,
    affectedPatients: 15,
    severity: 'moderado',
    suggestedAction: BLOCK_REASONS.AUSENCIA_PACIENTE.suggestedAction,
  },
];
