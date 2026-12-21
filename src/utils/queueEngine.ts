import {
  BLOCK_REASONS,
  type BlockReasonCode,
  type BottleneckAlert,
  type FunnelStageData,
  type FunnelStageId,
  HEALTH_UNITS,
  type PatientProtocol,
  type RiskLevel,
  SPECIALTIES,
  type SpecialtyId,
  type UnitId,
} from '../data/mockData';

export interface ScoreBreakdownItem {
  key: 'risco' | 'espera' | 'janela' | 'mutirao';
  label: string;
  description: string;
  points: number;
  maxPoints: number;
  colorClass: string;
}

export interface PriorityScoreResult {
  totalScore: number;
  maxScore: 100;
  items: ScoreBreakdownItem[];
}

export const RISK_BADGE_CONFIG: Record<
  RiskLevel,
  { label: string; bgClass: string; textClass: string; borderClass: string; dotClass: string; points: number }
> = {
  VERMELHO: {
    label: 'Vermelho — Emergência / Prioridade Máxima',
    bgClass: 'bg-red-50',
    textClass: 'text-red-800',
    borderClass: 'border-red-200',
    dotClass: 'bg-red-600',
    points: 50,
  },
  LARANJA: {
    label: 'Laranja — Muito Urgente',
    bgClass: 'bg-orange-50',
    textClass: 'text-orange-800',
    borderClass: 'border-orange-200',
    dotClass: 'bg-orange-500',
    points: 40,
  },
  AMARELO: {
    label: 'Amarelo — Urgência Moderada',
    bgClass: 'bg-amber-50',
    textClass: 'text-amber-800',
    borderClass: 'border-amber-200',
    dotClass: 'bg-amber-500',
    points: 25,
  },
  VERDE: {
    label: 'Verde — Eletivo / Pouco Urgente',
    bgClass: 'bg-emerald-50',
    textClass: 'text-emerald-800',
    borderClass: 'border-emerald-200',
    dotClass: 'bg-emerald-600',
    points: 10,
  },
};

export function calculatePriorityScore(protocol: PatientProtocol): PriorityScoreResult {
  const riskPoints = RISK_BADGE_CONFIG[protocol.riskLevel].points;
  const waitPoints = Math.min(25, Math.round(protocol.waitDays * 0.25));
  const windowPoints =
    protocol.therapeuticWindow === 'CRITICA'
      ? 15
      : protocol.therapeuticWindow === 'PRIORITARIA'
        ? 8
        : 0;
  const taskforcePoints =
    protocol.taskforceEligible && protocol.prerequisitesCompleted
      ? 10
      : protocol.taskforceEligible
        ? 4
        : 0;

  const items: ScoreBreakdownItem[] = [
    {
      key: 'risco',
      label: 'Classificação de Risco Clínica',
      description: `Protocolo ${protocol.riskLevel} (peso máximo 50 pts)`,
      points: riskPoints,
      maxPoints: 50,
      colorClass: 'bg-teal-600',
    },
    {
      key: 'espera',
      label: 'Tempo de Espera Acumulado',
      description: `${protocol.waitDays} dias em fila (0,25 pt/dia, teto 25 pts)`,
      points: waitPoints,
      maxPoints: 25,
      colorClass: 'bg-sky-600',
    },
    {
      key: 'janela',
      label: 'Janela Terapêutica',
      description: protocol.therapeuticWindowLabel,
      points: windowPoints,
      maxPoints: 15,
      colorClass: 'bg-indigo-600',
    },
    {
      key: 'mutirao',
      label: 'Elegibilidade a Mutirão',
      description: protocol.prerequisitesCompleted
        ? 'Pré-requisitos concluídos e apto para encaixe rápido'
        : 'Aguardando conclusão de exame pré-requisito',
      points: taskforcePoints,
      maxPoints: 10,
      colorClass: 'bg-emerald-600',
    },
  ];

  const totalScore = items.reduce((acc, item) => acc + item.points, 0);

  return {
    totalScore,
    maxScore: 100,
    items,
  };
}

export function getUnitName(unitId: UnitId, short = false): string {
  const found = HEALTH_UNITS.find((u) => u.id === unitId);
  if (!found) return unitId;
  return short ? found.shortName : found.name;
}

export function getSpecialtyName(specialtyId: SpecialtyId): string {
  return SPECIALTIES.find((s) => s.id === specialtyId)?.name ?? specialtyId;
}

export function calculateEstimatedWaitRange(
  protocol: PatientProtocol,
  bottlenecks: BottleneckAlert[],
  extraDaysDelta: number
): { minDays: number; maxDays: number } {
  const position = Math.max(1, protocol.basePositionOffset + 1);
  const matchingBottleneckDays = bottlenecks
    .filter((b) => b.unitId === protocol.unitId && b.specialtyId === protocol.specialtyId)
    .reduce((sum, b) => sum + b.impactDays, 0);

  const baseDaysPerSlot = protocol.riskLevel === 'VERMELHO' ? 2.5 : protocol.riskLevel === 'LARANJA' ? 3.2 : 4;
  const rawEstimate = Math.max(3, Math.round(position * baseDaysPerSlot + matchingBottleneckDays + extraDaysDelta));

  const minDays = Math.max(2, Math.round(rawEstimate * 0.8));
  const maxDays = Math.max(minDays + 5, Math.round(rawEstimate * 1.2));

  return { minDays, maxDays };
}

export function generateReceiptHash(
  protocol: string,
  position: number,
  score: number,
  version: number
): string {
  const seed = `${protocol}|pos:${position}|score:${score}|v:${version}`;
  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;
  for (let i = 0; i < seed.length; i++) {
    const ch = seed.charCodeAt(i);
    h1 ^= ch;
    h1 = Math.imul(h1, 0x01000193);
    h2 ^= ch + i;
    h2 = Math.imul(h2, 0x85ebca6b);
  }
  const part1 = (h1 >>> 0).toString(16).padStart(8, '0');
  const part2 = (h2 >>> 0).toString(16).padStart(8, '0');
  const part3 = ((h1 ^ h2) >>> 0).toString(16).padStart(8, '0');
  return `sust-${part1}${part2}${part3}`.slice(0, 24);
}

export function formatCurrentTimestamp(): string {
  const now = new Date();
  const dd = String(now.getDate()).padStart(2, '0');
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const yyyy = now.getFullYear();
  const hh = String(now.getHours()).padStart(2, '0');
  const min = String(now.getMinutes()).padStart(2, '0');
  return `${dd}/${mm}/${yyyy} ${hh}:${min}`;
}

export function recalculateFunnelBottlenecks(stages: FunnelStageData[]): FunnelStageData[] {
  const maxRetention = Math.max(...stages.map((s) => s.retentionRate));
  return stages.map((stage) => ({
    ...stage,
    isBottleneck: stage.retentionRate >= 30 && stage.retentionRate === maxRetention,
  }));
}

export function applyBlockSimulation(params: {
  unitId: UnitId;
  specialtyId: SpecialtyId;
  reasonCode: BlockReasonCode;
  funnelStages: FunnelStageData[];
  bottlenecks: BottleneckAlert[];
  protocols: PatientProtocol[];
}): {
  funnelStages: FunnelStageData[];
  bottlenecks: BottleneckAlert[];
  protocols: PatientProtocol[];
  avgWaitDelta: number;
} {
  const { unitId, specialtyId, reasonCode, funnelStages, bottlenecks, protocols } = params;
  const reasonMeta = BLOCK_REASONS[reasonCode];
  const targetStageId: FunnelStageId = reasonMeta.targetStage;
  const unitName = getUnitName(unitId, true);
  const specName = getSpecialtyName(specialtyId);
  const nowTs = formatCurrentTimestamp();

  const updatedStages = recalculateFunnelBottlenecks(
    funnelStages.map((stage) => {
      if (stage.id === targetStageId) {
        const newRetention = Math.min(78, stage.retentionRate + 11);
        return {
          ...stage,
          retentionRate: newRetention,
          volume: stage.volume + 14,
        };
      }
      if (stage.id === 'execucao' && targetStageId !== 'execucao') {
        return {
          ...stage,
          volume: Math.max(40, stage.volume - 12),
        };
      }
      return stage;
    })
  );

  const stageObj = updatedStages.find((s) => s.id === targetStageId);
  const newAlert: BottleneckAlert = {
    id: `bn-${Date.now()}`,
    unitId,
    specialtyId,
    stageId: targetStageId,
    stageName: stageObj?.name ?? targetStageId,
    reasonCode,
    reasonLabel: reasonMeta.label,
    impactDays: reasonMeta.impactDays,
    affectedPatients: reasonMeta.affectedPatients,
    severity: reasonMeta.impactDays >= 12 ? 'critico' : reasonMeta.impactDays >= 8 ? 'alto' : 'moderado',
    suggestedAction: reasonMeta.suggestedAction,
  };

  // Replace existing alert for same unit+specialty+reason or prepend
  const filteredBottlenecks = bottlenecks.filter(
    (b) => !(b.unitId === unitId && b.specialtyId === specialtyId && b.reasonCode === reasonCode)
  );
  const updatedBottlenecks = [newAlert, ...filteredBottlenecks];

  const updatedProtocols = protocols.map((p) => {
    const isExactMatch = p.unitId === unitId && p.specialtyId === specialtyId;
    const isSameUnit = p.unitId === unitId;

    if (!isExactMatch && !isSameUnit) {
      return p;
    }

    const posShift = isExactMatch ? 3 : 1;
    const newEvent = {
      id: `ev-${Date.now()}-${p.protocol}`,
      timestamp: nowTs,
      deltaPosition: posShift,
      title: `+${posShift} ${posShift === 1 ? 'posição' : 'posições'} por bloqueio de agenda (${reasonCode})`,
      description: `Bloqueio registrado em ${unitName} (${specName}): ${reasonMeta.label}.`,
      category: 'bloqueio' as const,
    };

    return {
      ...p,
      basePositionOffset: p.basePositionOffset + posShift,
      timeline: [newEvent, ...p.timeline],
    };
  });

  return {
    funnelStages: updatedStages,
    bottlenecks: updatedBottlenecks,
    protocols: updatedProtocols,
    avgWaitDelta: Math.round(reasonMeta.impactDays * 0.45),
  };
}

export function applyTaskforceSimulation(params: {
  unitId: UnitId;
  specialtyId: SpecialtyId;
  funnelStages: FunnelStageData[];
  bottlenecks: BottleneckAlert[];
  protocols: PatientProtocol[];
}): {
  funnelStages: FunnelStageData[];
  bottlenecks: BottleneckAlert[];
  protocols: PatientProtocol[];
  avgWaitDelta: number;
} {
  const { unitId, specialtyId, funnelStages, bottlenecks, protocols } = params;
  const unitName = getUnitName(unitId, true);
  const specName = getSpecialtyName(specialtyId);
  const nowTs = formatCurrentTimestamp();

  const updatedStages = recalculateFunnelBottlenecks(
    funnelStages.map((stage) => {
      if (stage.id === 'prerequisito' || stage.id === 'agenda') {
        return {
          ...stage,
          retentionRate: Math.max(8, stage.retentionRate - 7),
        };
      }
      if (stage.id === 'execucao') {
        return {
          ...stage,
          volume: stage.volume + 10,
          retentionRate: Math.max(6, stage.retentionRate - 4),
        };
      }
      return stage;
    })
  );

  // Reduce impact on matching bottlenecks or resolve if small
  const updatedBottlenecks = bottlenecks
    .map((b) => {
      if (b.unitId === unitId && b.specialtyId === specialtyId) {
        const reducedDays = b.impactDays - 6;
        if (reducedDays <= 2) return null;
        return {
          ...b,
          impactDays: reducedDays,
          affectedPatients: Math.max(4, b.affectedPatients - 10),
          severity: reducedDays >= 12 ? ('critico' as const) : reducedDays >= 8 ? ('alto' as const) : ('moderado' as const),
        };
      }
      return b;
    })
    .filter((b): b is BottleneckAlert => b !== null);

  const updatedProtocols = protocols.map((p) => {
    const isEligibleMatch = p.unitId === unitId && p.specialtyId === specialtyId && p.taskforceEligible;
    const isSameSpecialty = p.specialtyId === specialtyId;

    if (!isEligibleMatch && !isSameSpecialty) {
      return p;
    }

    const advance = isEligibleMatch ? 4 : 2;
    const actualAdvance = Math.min(advance, p.basePositionOffset);
    const delta = -actualAdvance;

    const newEvent = {
      id: `ev-${Date.now()}-${p.protocol}`,
      timestamp: nowTs,
      deltaPosition: delta,
      title: `${delta} ${Math.abs(delta) === 1 ? 'posição' : 'posições'} após Mutirão (+10 vagas)`,
      description: `Mutirão extraordinário aberto em ${unitName} para ${specName}, acelerando casos elegíveis.`,
      category: 'mutirao' as const,
    };

    return {
      ...p,
      basePositionOffset: Math.max(0, p.basePositionOffset - actualAdvance),
      timeline: [newEvent, ...p.timeline],
    };
  });

  return {
    funnelStages: updatedStages,
    bottlenecks: updatedBottlenecks,
    protocols: updatedProtocols,
    avgWaitDelta: -5,
  };
}
