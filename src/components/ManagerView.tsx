import React, { useState } from 'react';
import {
  Activity,
  AlertCircle,
  AlertOctagon,
  AlertTriangle,
  ArrowRight,
  Building2,
  CalendarCheck,
  CheckCircle2,
  ClipboardList,
  Clock,
  Filter,
  Flame,
  Lightbulb,
  Play,
  RotateCcw,
  Sparkles,
  Stethoscope,
  TrendingDown,
  TrendingUp,
  Wrench,
  Zap,
} from 'lucide-react';
import {
  BLOCK_REASONS,
  type BlockReasonCode,
  type BottleneckAlert,
  type FunnelStageData,
  HEALTH_UNITS,
  type ScheduleEventLog,
  SPECIALTIES,
  type SpecialtyId,
  type UnitId,
} from '../data/mockData';
import { getSpecialtyName, getUnitName } from '../utils/queueEngine';
import { IconBadge } from './IconBadge';

interface ManagerViewProps {
  funnelStages: FunnelStageData[];
  bottlenecks: BottleneckAlert[];
  avgWaitDays: number;
  eventLogs: ScheduleEventLog[];
  onRegisterBlock: (unitId: UnitId, specialtyId: SpecialtyId, reasonCode: BlockReasonCode) => void;
  onRunTaskforce: (unitId: UnitId, specialtyId: SpecialtyId) => void;
  onResetSimulation: () => void;
  onGoToCitizenView: () => void;
}

export const ManagerView: React.FC<ManagerViewProps> = ({
  funnelStages,
  bottlenecks,
  avgWaitDays,
  eventLogs,
  onRegisterBlock,
  onRunTaskforce,
  onResetSimulation,
  onGoToCitizenView,
}) => {
  const [selectedUnit, setSelectedUnit] = useState<UnitId>('hosp-regional');
  const [selectedSpecialty, setSelectedSpecialty] = useState<SpecialtyId>('ortopedia');
  const [selectedReason, setSelectedReason] = useState<BlockReasonCode>('FALTA_ANESTESISTA');
  const [selectedStageId, setSelectedStageId] = useState<string | null>(null);
  const [lastFeedback, setLastFeedback] = useState<string | null>(null);

  const maxVolume = Math.max(...funnelStages.map((s) => s.volume), 1);
  const criticalCount = bottlenecks.filter((b) => b.severity === 'critico').length;
  const executionStage = funnelStages.find((s) => s.id === 'execucao');
  const triagemStage = funnelStages.find((s) => s.id === 'triagem');
  const conversionRate =
    triagemStage && executionStage && triagemStage.volume > 0
      ? Math.round((executionStage.volume / triagemStage.volume) * 100)
      : 0;

  const handleBlockClick = () => {
    onRegisterBlock(selectedUnit, selectedSpecialty, selectedReason);
    setLastFeedback(
      `Bloqueio ${selectedReason} registrado em ${getUnitName(selectedUnit, true)} (${getSpecialtyName(selectedSpecialty)}). Funil, gargalos e linha do tempo do cidadão atualizados.`
    );
  };

  const handleTaskforceClick = () => {
    onRunTaskforce(selectedUnit, selectedSpecialty);
    setLastFeedback(
      `Mutirão (+10 vagas) simulado em ${getUnitName(selectedUnit, true)} (${getSpecialtyName(selectedSpecialty)}). Fila aliviada e protocolos elegíveis avançaram.`
    );
  };

  return (
    <div className="space-y-8">
      {/* Top KPI Summary */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-lg bg-white p-5 border border-slate-200">
          <div className="flex items-center justify-between text-sm font-semibold text-slate-600">
            <span>Volume em Triagem</span>
            <IconBadge icon={Activity} size="sm" />
          </div>
          <div className="mt-2.5 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-slate-900">
              {triagemStage?.volume ?? 0}
            </span>
            <span className="text-xs text-slate-500">pedidos ativos</span>
          </div>
        </div>

        <div className="rounded-lg bg-white p-5 border border-slate-200">
          <div className="flex items-center justify-between text-sm font-semibold text-slate-600">
            <span>Espera Média Regional</span>
            <IconBadge icon={Clock} size="sm" />
          </div>
          <div className="mt-2.5 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-slate-900">{avgWaitDays} dias</span>
            <span className="text-xs text-slate-500">4 unidades</span>
          </div>
        </div>

        <div className="rounded-lg bg-white p-5 border border-slate-200">
          <div className="flex items-center justify-between text-sm font-semibold text-slate-600">
            <span>Gargalos Detectados</span>
            <IconBadge icon={AlertTriangle} size="sm" variant={bottlenecks.length > 0 ? 'warning' : 'teal'} />
          </div>
          <div className="mt-2.5 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-slate-900">{bottlenecks.length}</span>
            <span className="text-xs font-bold text-red-700">
              {criticalCount} {criticalCount === 1 ? 'crítico' : 'críticos'}
            </span>
          </div>
        </div>

        <div className="rounded-lg bg-white p-5 border border-slate-200">
          <div className="flex items-center justify-between text-sm font-semibold text-slate-600">
            <span>Taxa de Execução</span>
            <IconBadge icon={TrendingUp} size="sm" />
          </div>
          <div className="mt-2.5 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-emerald-700">{conversionRate}%</span>
            <span className="text-xs text-slate-500">triagem → atendimento</span>
          </div>
        </div>
      </section>

      {/* Live Feedback Banner */}
      {lastFeedback && (
        <div className="rounded-2xl border border-teal-300 bg-teal-50 px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start sm:items-center gap-2.5 text-sm font-medium text-teal-950">
            <Zap className="h-4 w-4 text-teal-700 shrink-0 mt-0.5 sm:mt-0" />
            <span>{lastFeedback}</span>
          </div>
          <button
            onClick={onGoToCitizenView}
            className="min-h-[40px] inline-flex items-center gap-1.5 rounded-xl bg-teal-700 px-4 py-2 text-xs font-bold text-white hover:bg-teal-800 transition-colors cursor-pointer shrink-0 self-start sm:self-auto"
          >
            Ver na Visão do Cidadão
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Main Layout: Funnel + Live Simulator */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* 4-Stage Funnel Visualization (7 cols) */}
        <section className="xl:col-span-7 rounded-lg bg-white p-6 sm:p-7 border border-slate-200">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
            <div>
              <h2 className="text-lg font-bold text-slate-900 flex items-center gap-3">
                <IconBadge icon={Filter} size="md" />
                Detector de Gargalo Regional (Efeito Funil)
              </h2>
              <p className="text-sm text-slate-600 mt-1.5">
                Acompanhe o volume e a retenção em cada uma das 4 etapas da regulação.
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3.5 py-1.5 text-xs font-semibold text-slate-700 shrink-0 self-start sm:self-auto">
              <Building2 className="h-3.5 w-3.5 text-teal-700" />
              4 Unidades Regionais
            </span>
          </div>

          <div className="space-y-4">
            {funnelStages.map((stage) => {
              const widthPct = Math.max(24, Math.round((stage.volume / maxVolume) * 100));
              const isSelected = selectedStageId === stage.id;
              const StageIcon =
                stage.id === 'triagem'
                  ? ClipboardList
                  : stage.id === 'agenda'
                    ? CalendarCheck
                    : stage.id === 'prerequisito'
                      ? Wrench
                      : CheckCircle2;

              return (
                <button
                  key={stage.id}
                  type="button"
                  onClick={() => setSelectedStageId(isSelected ? null : stage.id)}
                  className={`w-full text-left rounded-md border p-4 sm:p-5 transition-colors cursor-pointer ${
                    stage.isBottleneck
                      ? 'border-red-300 bg-red-50/45'
                      : isSelected
                        ? 'border-teal-600 bg-teal-50/40'
                        : 'border-slate-200 bg-slate-50/60 hover:border-slate-300'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
                    <div className="flex items-center gap-3.5">
                      <IconBadge
                        icon={StageIcon}
                        size="md"
                        variant={stage.isBottleneck ? 'danger' : 'teal'}
                      />
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-base font-bold text-slate-900">
                            {stage.order}. {stage.name}
                          </span>
                          {stage.isBottleneck && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-red-600 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-white animate-pulse-subtle">
                              <Flame className="h-3 w-3" />
                              Gargalo Crítico
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-600 mt-0.5">{stage.subtitle}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-5 text-right">
                      <div>
                        <span className="text-xs font-semibold text-slate-500 block">
                          Volume
                        </span>
                        <span className="text-base font-extrabold text-slate-900">
                          {stage.volume} casos
                        </span>
                      </div>
                      <div className="min-w-[78px]">
                        <span className="text-xs font-semibold text-slate-500 block">
                          Retenção
                        </span>
                        <span
                          className={`text-base font-extrabold ${
                            stage.retentionRate >= 30
                              ? 'text-red-700'
                              : stage.retentionRate >= 20
                                ? 'text-amber-700'
                                : 'text-emerald-700'
                          }`}
                        >
                          {stage.retentionRate}%
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Funnel Bar */}
                  <div className="h-4 w-full rounded-full bg-white border border-slate-200/80 overflow-hidden p-0.5">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        stage.isBottleneck
                          ? 'bg-gradient-to-r from-red-500 to-orange-500'
                          : stage.order === 4
                            ? 'bg-gradient-to-r from-emerald-500 to-teal-600'
                            : 'bg-gradient-to-r from-teal-600 to-sky-600'
                      }`}
                      style={{ width: `${widthPct}%` }}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Interactive Simulator Panel (5 cols) */}
        <section className="xl:col-span-5 rounded-lg bg-white p-6 sm:p-7 border border-teal-700/30 flex flex-col justify-between">
          <div>
            <div className="flex items-start justify-between gap-2 mb-5">
              <div>
                <span className="inline-flex items-center gap-1 rounded-full bg-teal-50 px-3 py-1 text-xs font-bold text-teal-800 border border-teal-200 mb-2">
                  Simulador ao Vivo
                </span>
                <h2 className="text-lg font-bold text-slate-900">
                  Simular Evento de Agenda
                </h2>
              </div>
              <button
                onClick={onResetSimulation}
                title="Restaurar cenário inicial"
                className="min-h-[38px] inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Resetar
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="flex items-center gap-1.5 text-sm font-bold text-slate-800 mb-1.5">
                  <Building2 className="h-4 w-4 text-teal-700" />
                  1. Unidade Regional
                </label>
                <select
                  value={selectedUnit}
                  onChange={(e) => setSelectedUnit(e.target.value as UnitId)}
                  className="w-full min-h-[46px] rounded-md border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-900 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/20"
                >
                  {HEALTH_UNITS.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="flex items-center gap-1.5 text-sm font-bold text-slate-800 mb-1.5">
                  <Stethoscope className="h-4 w-4 text-teal-700" />
                  2. Especialidade
                </label>
                <select
                  value={selectedSpecialty}
                  onChange={(e) => setSelectedSpecialty(e.target.value as SpecialtyId)}
                  className="w-full min-h-[46px] rounded-md border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-900 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/20"
                >
                  {SPECIALTIES.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="flex items-center gap-1.5 text-sm font-bold text-slate-800 mb-1.5">
                  <AlertOctagon className="h-4 w-4 text-amber-600" />
                  3. Motivo Padronizado de Bloqueio
                </label>
                <select
                  value={selectedReason}
                  onChange={(e) => setSelectedReason(e.target.value as BlockReasonCode)}
                  className="w-full min-h-[46px] rounded-md border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-900 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/20"
                >
                  {(Object.keys(BLOCK_REASONS) as BlockReasonCode[]).map((code) => (
                    <option key={code} value={code}>
                      {code} — {BLOCK_REASONS[code].label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                onClick={handleBlockClick}
                className="min-h-[46px] inline-flex items-center justify-center gap-2 rounded-md bg-amber-600 px-4 py-3 text-sm font-bold text-white hover:bg-amber-700 transition-colors cursor-pointer"
              >
                <Play className="h-4 w-4" />
                Registrar Bloqueio
              </button>

              <button
                onClick={handleTaskforceClick}
                className="min-h-[46px] inline-flex items-center justify-center gap-2 rounded-md bg-teal-700 px-4 py-3 text-sm font-bold text-white hover:bg-teal-800 transition-colors cursor-pointer"
              >
                <Sparkles className="h-4 w-4" />
                Simular Mutirão (+10)
              </button>
            </div>
          </div>

          {/* Recent Simulation Log */}
          <div className="mt-6 pt-4 border-t border-slate-100">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500 block mb-2.5">
              Eventos Recentes da Simulação
            </span>
            {eventLogs.length === 0 ? (
              <p className="text-xs text-slate-500 leading-relaxed">
                Nenhum evento simulado ainda. Use os botões acima para testar bloqueios ou mutirões em tempo real.
              </p>
            ) : (
              <div className="space-y-2 max-h-32 overflow-y-auto pr-1">
                {eventLogs.slice(0, 3).map((log) => (
                  <div
                    key={log.id}
                    className="flex items-center justify-between gap-2 rounded-xl bg-slate-50 px-3.5 py-2.5 text-xs border border-slate-200"
                  >
                    <span className="font-medium text-slate-800 truncate">
                      {log.type === 'bloqueio' ? (
                        <TrendingDown className="inline h-3.5 w-3.5 text-amber-600 mr-1.5" />
                      ) : (
                        <CheckCircle2 className="inline h-3.5 w-3.5 text-emerald-600 mr-1.5" />
                      )}
                      {log.summary}
                    </span>
                    <span className="font-mono text-xs text-slate-500 shrink-0">
                      {log.timestamp.split(' ')[1]}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      </div>

      {/* Bottleneck Alert Cards */}
      <section className="space-y-4">
        <div>
          <h3 className="text-lg font-bold text-slate-900">
            Alertas de Gargalo (Detecção Automática)
          </h3>
          <p className="text-sm text-slate-600">
            Mostra onde a fila travou, o impacto no tempo de espera e a ação recomendada para a regulação.
          </p>
        </div>

        {bottlenecks.length === 0 ? (
          <div className="rounded-3xl border border-emerald-200 bg-emerald-50 p-7 text-center">
            <CheckCircle2 className="h-9 w-9 text-emerald-600 mx-auto mb-2" />
            <p className="text-base font-bold text-emerald-950">
              Nenhum gargalo crítico ativo no momento!
            </p>
            <p className="text-sm text-emerald-800 mt-1">
              Os mutirões simulados aliviaram os pontos de retenção da rede regional.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {bottlenecks.map((alert) => {
              const severityStyles =
                alert.severity === 'critico'
                  ? 'border-red-300 bg-white ring-1 ring-red-100'
                  : alert.severity === 'alto'
                    ? 'border-amber-300 bg-white'
                    : 'border-slate-200 bg-white';

              const badgeStyles =
                alert.severity === 'critico'
                  ? 'bg-red-100 text-red-800 border-red-200'
                  : alert.severity === 'alto'
                    ? 'bg-amber-100 text-amber-800 border-amber-200'
                    : 'bg-sky-100 text-sky-800 border-sky-200';

              return (
                <div
                  key={alert.id}
                  className={`rounded-3xl border p-6 shadow-xs space-y-4 ${severityStyles}`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`rounded-full border px-3 py-0.5 text-xs font-bold uppercase tracking-wider ${badgeStyles}`}
                        >
                          {alert.severity === 'critico'
                            ? 'Crítico'
                            : alert.severity === 'alto'
                              ? 'Alto'
                              : 'Moderado'}
                        </span>
                        <span className="font-mono text-xs font-bold text-slate-700 bg-slate-100 px-2.5 py-0.5 rounded-md">
                          {alert.reasonCode}
                        </span>
                      </div>
                      <h4 className="text-base font-bold text-slate-900 mt-2.5">
                        {getUnitName(alert.unitId)} — {getSpecialtyName(alert.specialtyId)}
                      </h4>
                      <p className="text-sm text-slate-600 mt-0.5">
                        Travou na etapa: <strong className="text-slate-900">{alert.stageName}</strong>
                      </p>
                    </div>

                    <div className="rounded-2xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-center shrink-0">
                      <span className="text-xs font-semibold text-red-800 block">
                        Impacto
                      </span>
                      <span className="text-lg font-extrabold text-red-900">
                        +{alert.impactDays}d
                      </span>
                      <span className="text-xs text-red-700 block">
                        {alert.affectedPatients} casos
                      </span>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5 text-sm text-slate-700 bg-slate-50 rounded-2xl p-3.5 border border-slate-200/80">
                    <AlertCircle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold text-slate-900">Motivo principal: </span>
                      {alert.reasonLabel}
                    </div>
                  </div>

                  <div className="flex items-start gap-3 rounded-2xl bg-teal-50/75 p-4 border border-teal-200 text-sm text-teal-950">
                    <IconBadge icon={Lightbulb} size="sm" />
                    <div>
                      <span className="font-bold text-teal-900">Ação sugerida: </span>
                      {alert.suggestedAction}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
