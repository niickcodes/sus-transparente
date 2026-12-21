import React, { useMemo, useState } from 'react';
import {
  ArrowDownCircle,
  ArrowDownRight,
  ArrowUpCircle,
  ArrowUpRight,
  Building2,
  CalendarCheck2,
  CalendarClock,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  FileCheck2,
  FileText,
  HeartPulse,
  HelpCircle,
  Hourglass,
  Info,
  Lock,
  type LucideIcon,
  Search,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  Users,
} from 'lucide-react';
import { HEALTH_UNITS, type BottleneckAlert, type PatientProtocol } from '../data/mockData';
import {
  calculateEstimatedWaitRange,
  calculatePriorityScore,
  getSpecialtyName,
  getUnitName,
  RISK_BADGE_CONFIG,
} from '../utils/queueEngine';
import { ReceiptModal } from './ReceiptModal';
import { RegionalCampaignBanner } from './RegionalCampaignBanner';
import { IconBadge } from './IconBadge';

interface CitizenViewProps {
  protocols: PatientProtocol[];
  selectedProtocolId: string;
  onSelectProtocol: (protocolId: string) => void;
  bottlenecks: BottleneckAlert[];
  queueVersion: number;
  extraWaitDaysDelta: number;
}

function getCohortIcon(label: string): LucideIcon {
  const normalized = label.toLowerCase();
  if (normalized.includes('espera') || normalized.includes('recente')) {
    return Hourglass;
  }
  if (normalized.includes('janela')) {
    return CalendarCheck2;
  }
  if (normalized.includes('exame') || normalized.includes('pré-requisito')) {
    return ClipboardCheck;
  }
  if (normalized.includes('mutirão')) {
    return Sparkles;
  }
  if (normalized.includes('menor') || normalized.includes('inferior') || normalized.includes('verde')) {
    return ShieldCheck;
  }
  if (normalized.includes('risco') || normalized.includes('vermelho') || normalized.includes('superior')) {
    return HeartPulse;
  }
  return Users;
}

export const CitizenView: React.FC<CitizenViewProps> = ({
  protocols,
  selectedProtocolId,
  onSelectProtocol,
  bottlenecks,
  queueVersion,
  extraWaitDaysDelta,
}) => {
  const [searchInput, setSearchInput] = useState('');
  const [showReceipt, setShowReceipt] = useState(false);
  const [cohortTab, setCohortTab] = useState<'ahead' | 'behind'>('ahead');
  const [overrideRegion, setOverrideRegion] = useState<string | null>(null);

  const selectedProtocol = useMemo(
    () => protocols.find((p) => p.protocol === selectedProtocolId) ?? protocols[0],
    [protocols, selectedProtocolId]
  );

  const protocolRegion = useMemo(
    () =>
      HEALTH_UNITS.find((u) => u.id === selectedProtocol.unitId)?.region ??
      'Macrorregião Sul',
    [selectedProtocol.unitId]
  );
  const activeRegion = overrideRegion ?? protocolRegion;

  const scoreResult = useMemo(
    () => calculatePriorityScore(selectedProtocol),
    [selectedProtocol]
  );

  const waitRange = useMemo(
    () => calculateEstimatedWaitRange(selectedProtocol, bottlenecks, extraWaitDaysDelta),
    [selectedProtocol, bottlenecks, extraWaitDaysDelta]
  );

  const currentPosition = Math.max(1, selectedProtocol.basePositionOffset + 1);
  const riskConfig = RISK_BADGE_CONFIG[selectedProtocol.riskLevel];

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = searchInput.trim().toUpperCase();
    if (!cleaned) return;
    const match = protocols.find((p) => p.protocol.toUpperCase().includes(cleaned));
    if (match) {
      onSelectProtocol(match.protocol);
      setOverrideRegion(null);
    }
  };

  const totalAheadFromCohorts = selectedProtocol.aheadCohorts.reduce((acc, c) => acc + c.count, 0);
  const totalBehindFromCohorts = selectedProtocol.behindCohorts.reduce((acc, c) => acc + c.count, 0);
  const dynamicAdjustment = currentPosition - 1 - totalAheadFromCohorts;
  const activeCohorts =
    cohortTab === 'ahead' ? selectedProtocol.aheadCohorts : selectedProtocol.behindCohorts;

  return (
    <div className="space-y-6">
      {/* 1. Primary Task: Protocol Search */}
      <section className="rounded-lg bg-white p-6 sm:p-7 border border-slate-200">
        <div className="max-w-3xl space-y-4">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
              Acompanhe seu pedido na fila do SUS
            </h2>
            <p className="text-sm sm:text-base text-slate-600 mt-1">
              Digite o número do protocolo do seu encaminhamento para consultar sua posição e os critérios aplicados.
            </p>
          </div>

          <form onSubmit={handleSearchSubmit} className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="relative flex-1">
              <Search className="h-5 w-5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Digite o protocolo (ex: SUS-2026-0142)"
                aria-label="Buscar por número de protocolo"
                className="w-full min-h-[48px] rounded-md border border-slate-300 bg-white pl-11 pr-4 py-2.5 text-base text-slate-900 placeholder:text-slate-400 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/20"
              />
            </div>
            <button
              type="submit"
              className="min-h-[48px] rounded-md bg-teal-700 px-6 py-2.5 text-sm sm:text-base font-bold text-white hover:bg-teal-800 transition-colors cursor-pointer shrink-0"
            >
              Consultar Fila
            </button>
          </form>

          {/* Discreet underlined text links for demo examples */}
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 pt-1 text-sm text-slate-600">
            <span className="font-medium text-slate-700">
              Exemplos prontos para testar:
            </span>
            {protocols.map((item) => {
              const isActive = item.protocol === selectedProtocol.protocol;
              return (
                <button
                  key={item.protocol}
                  type="button"
                  onClick={() => {
                    onSelectProtocol(item.protocol);
                    setSearchInput('');
                    setOverrideRegion(null);
                  }}
                  className={`cursor-pointer transition-colors underline underline-offset-4 ${
                    isActive
                      ? 'font-bold text-teal-800'
                      : 'font-medium text-teal-700 hover:text-teal-900'
                  }`}
                >
                  {item.protocol} ({getSpecialtyName(item.specialtyId)})
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* 2. Current Position Summary */}
      <section className="rounded-lg bg-white p-6 sm:p-7 border border-slate-200 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-4 flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="font-mono text-sm font-bold px-3 py-1 rounded-lg bg-slate-100 text-slate-800 border border-slate-200">
                {selectedProtocol.protocol}
              </span>
              <span
                className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1 text-sm font-semibold border ${riskConfig.bgClass} ${riskConfig.textClass} ${riskConfig.borderClass}`}
              >
                <span className={`h-2.5 w-2.5 rounded-full ${riskConfig.dotClass}`} />
                {riskConfig.label}
              </span>
              {selectedProtocol.taskforceEligible && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-sm font-semibold text-emerald-800 border border-emerald-200">
                  <Sparkles className="h-4 w-4" />
                  Pode entrar em Mutirão
                </span>
              )}
            </div>

            <h3 className="text-2xl font-extrabold text-slate-900 leading-snug">
              {selectedProtocol.procedure}
            </h3>
          </div>

          {/* Right KPIs + Receipt Button */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 shrink-0">
            <div className="rounded-lg bg-teal-700 px-6 py-4 text-white text-center min-w-[160px]">
              <span className="text-xs font-semibold text-teal-100 block">
                Sua Posição Atual
              </span>
              <div className="text-3xl sm:text-4xl font-extrabold font-display mt-1">
                {currentPosition}º lugar
              </div>
              <span className="text-xs text-teal-100 block mt-1">
                {currentPosition - 1} {currentPosition - 1 === 1 ? 'pessoa à frente' : 'pessoas à frente'}
              </span>
            </div>

            <div className="rounded-lg bg-slate-50 border border-slate-200 px-5 py-4 text-center min-w-[175px]">
              <span className="text-xs font-semibold text-slate-600 block">
                Previsão Estimada
              </span>
              <div className="text-2xl font-extrabold text-slate-900 mt-1.5 flex items-center justify-center gap-2">
                <CalendarClock className="h-5 w-5 text-teal-700" />
                {waitRange.minDays} a {waitRange.maxDays} dias
              </div>
              <span className="text-xs text-slate-500 block mt-1">
                Atualizada automaticamente
              </span>
            </div>

            <button
              onClick={() => setShowReceipt(true)}
              className="min-h-[48px] inline-flex items-center justify-center gap-2 rounded-md border-2 border-teal-700 bg-white px-5 py-3 text-sm font-bold text-teal-800 hover:bg-teal-50 transition-colors cursor-pointer"
            >
              <FileCheck2 className="h-5 w-5 text-teal-700" />
              Emitir Comprovante
            </button>
          </div>
        </div>

        {/* Full-width 3-column info cards with generous spacing */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 border-t border-slate-100">
          <div className="flex items-center gap-3.5 rounded-md bg-slate-50 px-4 py-3.5 border border-slate-200 min-w-0">
            <IconBadge icon={Building2} size="md" />
            <div className="min-w-0">
              <strong className="text-slate-500 block text-xs font-semibold uppercase tracking-wider">
                Local
              </strong>
              <span className="text-sm font-bold text-slate-900 block truncate">
                {getUnitName(selectedProtocol.unitId)}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3.5 rounded-md bg-slate-50 px-4 py-3.5 border border-slate-200 min-w-0">
            <IconBadge icon={Stethoscope} size="md" />
            <div className="min-w-0">
              <strong className="text-slate-500 block text-xs font-semibold uppercase tracking-wider">
                Especialidade
              </strong>
              <span className="text-sm font-bold text-slate-900 block truncate">
                {getSpecialtyName(selectedProtocol.specialtyId)}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3.5 rounded-md bg-slate-50 px-4 py-3.5 border border-slate-200 min-w-0">
            <IconBadge icon={Clock} size="md" />
            <div className="min-w-0">
              <strong className="text-slate-500 block text-xs font-semibold uppercase tracking-wider">
                Aguardando há
              </strong>
              <span className="text-sm font-bold text-slate-900 block">
                {selectedProtocol.waitDays} dias
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Two balanced cards for Score Breakdown & Anonymized Cohort Comparison */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Decomposição da Pontuação */}
        <section className="rounded-lg bg-white p-6 sm:p-7 border border-slate-200 flex flex-col justify-between">
          <div>
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="text-lg font-bold text-slate-900 flex items-center gap-3">
                  <IconBadge icon={HelpCircle} size="md" />
                  Sua Pontuação Individual
                </h3>
                <p className="text-sm text-slate-600 mt-1.5">
                  Veja como a sua nota é somada (0 a 100 pts). Quem tem mais pontos é chamado antes.
                </p>
              </div>
              <div className="rounded-2xl bg-teal-50 border border-teal-200 px-4 py-2 text-right shrink-0">
                <span className="text-xs font-semibold text-teal-800 block">
                  Sua Nota
                </span>
                <span className="text-2xl font-extrabold text-teal-900">
                  {scoreResult.totalScore}
                  <span className="text-sm font-semibold text-teal-700">/100</span>
                </span>
              </div>
            </div>

            <div className="mt-6 space-y-5">
              {scoreResult.items.map((item) => {
                const pct = Math.round((item.points / item.maxPoints) * 100);
                const CriterionIcon =
                  item.key === 'risco'
                    ? HeartPulse
                    : item.key === 'espera'
                      ? Hourglass
                      : item.key === 'janela'
                        ? CalendarCheck2
                        : Sparkles;

                return (
                  <div key={item.key} className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2 text-sm">
                      <span className="inline-flex items-center gap-2.5 font-bold text-slate-800">
                        <IconBadge icon={CriterionIcon} size="sm" />
                        {item.label}
                      </span>
                      <span className="font-mono font-bold text-slate-900 shrink-0">
                        {item.points} de {item.maxPoints} pts
                      </span>
                    </div>
                    <div className="h-3.5 w-full rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${item.colorClass}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <p className="text-xs text-slate-600">{item.description}</p>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-6 rounded-2xl bg-slate-50 p-4 border border-slate-200/80 flex items-start gap-3 text-sm text-slate-700">
            <Info className="h-5 w-5 text-teal-700 shrink-0 mt-0.5" />
            <span>
              Em caso de empate na pontuação, quem está esperando há mais dias tem prioridade.
            </span>
          </div>
        </section>

        {/* Comparativo Anonimizado (Frente vs. Atrás) */}
        <section className="rounded-lg bg-white p-6 sm:p-7 border border-slate-200 flex flex-col justify-between">
          <div>
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-lg font-bold text-slate-900 flex items-center gap-3">
                  <IconBadge icon={Users} size="md" />
                  Comparação com a Fila
                </h3>
                <p className="text-sm text-slate-600 mt-1.5">
                  Quantas pessoas estão na sua frente ({Math.max(0, currentPosition - 1)}) ou atrás de você ({totalBehindFromCohorts}), sem mostrar nomes.
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 px-3 py-1 text-xs font-bold text-teal-800 border border-teal-200 shrink-0">
                <Lock className="h-3.5 w-3.5" />
                LGPD
              </span>
            </div>

            {/* Ahead vs Behind Toggle */}
            <div className="mt-5 grid grid-cols-2 gap-1.5 rounded-md bg-slate-100 p-1 border border-slate-200">
              <button
                type="button"
                onClick={() => setCohortTab('ahead')}
                className={`min-h-[40px] inline-flex items-center justify-center gap-2 rounded-md px-3 py-2 text-sm font-bold transition-colors cursor-pointer ${
                  cohortTab === 'ahead'
                    ? 'bg-teal-700 text-white'
                    : 'text-slate-700 hover:text-slate-900'
                }`}
              >
                <ArrowUpCircle className="h-4 w-4 shrink-0" />
                Na sua frente ({Math.max(0, currentPosition - 1)})
              </button>
              <button
                type="button"
                onClick={() => setCohortTab('behind')}
                className={`min-h-[40px] inline-flex items-center justify-center gap-2 rounded-md px-3 py-2 text-sm font-bold transition-colors cursor-pointer ${
                  cohortTab === 'behind'
                    ? 'bg-teal-700 text-white'
                    : 'text-slate-700 hover:text-slate-900'
                }`}
              >
                <ArrowDownCircle className="h-4 w-4 shrink-0" />
                Atrás de você ({totalBehindFromCohorts})
              </button>
            </div>

            <div className="mt-4 space-y-3.5">
              {activeCohorts.map((cohort, idx) => {
                const badgeStyles =
                  cohort.badgeColor === 'red'
                    ? 'bg-red-50 text-red-800 border-red-200'
                    : cohort.badgeColor === 'orange'
                      ? 'bg-orange-50 text-orange-800 border-orange-200'
                      : cohort.badgeColor === 'amber'
                        ? 'bg-amber-50 text-amber-800 border-amber-200'
                        : 'bg-teal-50 text-teal-800 border-teal-200';

                const CohortIcon = getCohortIcon(cohort.label);

                return (
                  <div
                    key={idx}
                    className="rounded-md border border-slate-200 bg-slate-50 p-4 flex items-start justify-between gap-4"
                  >
                    <div className="flex items-start gap-3">
                      <IconBadge icon={CohortIcon} size="md" />
                      <div className="space-y-1">
                        <span className="text-sm font-bold text-slate-900 block">
                          {cohort.label}
                        </span>
                        <p className="text-sm text-slate-600 leading-relaxed">
                          {cohort.reason}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`shrink-0 rounded-xl border px-3 py-1.5 text-sm font-bold ${badgeStyles}`}
                    >
                      {cohort.count} {cohort.count === 1 ? 'pessoa' : 'pessoas'}
                    </span>
                  </div>
                );
              })}

              {cohortTab === 'ahead' && dynamicAdjustment !== 0 && (
                <div className="rounded-2xl border border-sky-200 bg-sky-50/70 p-4 flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <IconBadge icon={CalendarClock} size="md" />
                    <div className="space-y-1">
                      <span className="text-sm font-bold text-sky-950 block">
                        Mudança recente na agenda da unidade
                      </span>
                      <p className="text-sm text-sky-900 leading-relaxed">
                        {dynamicAdjustment > 0
                          ? 'Um bloqueio recente de agenda segurou temporariamente algumas vagas.'
                          : 'Um mutirão recente abriu vagas extras e adiantou a sua fila.'}
                      </p>
                    </div>
                  </div>
                  <span className="shrink-0 rounded-xl border border-sky-300 bg-white px-3 py-1.5 text-sm font-bold text-sky-900">
                    {dynamicAdjustment > 0 ? `+${dynamicAdjustment}` : dynamicAdjustment} vagas
                  </span>
                </div>
              )}
            </div>
          </div>

          <div className="mt-6 rounded-2xl bg-emerald-50/80 p-4 border border-emerald-200 flex items-start gap-3 text-sm text-emerald-950">
            <CheckCircle2 className="h-5 w-5 text-emerald-700 shrink-0 mt-0.5" />
            <span>
              <strong>Seus dados estão protegidos:</strong> nenhum nome, CPF ou prontuário de outro paciente é exibido.
            </span>
          </div>
        </section>
      </div>

      {/* Step 4: Audit Timeline with plain-language movement badges */}
      <section className="rounded-lg bg-white p-6 sm:p-7 border border-slate-200">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6">
          <div>
            <h3 className="text-lg font-bold text-slate-900 flex items-center gap-3">
              <IconBadge icon={FileText} size="md" />
              Histórico de mudanças na sua fila
            </h3>
            <p className="text-sm text-slate-600 mt-0.5">
              Veja tudo o que fez sua posição avançar ou recuar ao longo do tempo.
            </p>
          </div>
          <span className="text-sm font-medium text-slate-500">
            {selectedProtocol.timeline.length} registros
          </span>
        </div>

        <div className="relative pl-7 space-y-4 before:absolute before:left-[13px] before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200">
          {selectedProtocol.timeline.map((event, index) => {
            const isPositiveAdvance = event.deltaPosition < 0;
            const isDelay = event.deltaPosition > 0;
            const absDelta = Math.abs(event.deltaPosition);

            return (
              <div key={event.id} className="relative">
                <span
                  className={`absolute -left-7 top-2 h-6 w-6 rounded-full border-2 border-white flex items-center justify-center shadow-xs ${isPositiveAdvance
                    ? 'bg-emerald-600'
                    : isDelay
                      ? 'bg-amber-500'
                      : 'bg-teal-600'
                    }`}
                >
                  {isPositiveAdvance ? (
                    <ArrowDownRight className="h-3.5 w-3.5 text-white" />
                  ) : isDelay ? (
                    <ArrowUpRight className="h-3.5 w-3.5 text-white" />
                  ) : (
                    <ShieldAlert className="h-3 w-3 text-white" />
                  )}
                </span>

                <div
                  className={`rounded-2xl border p-4 transition-colors ${index === 0 && (event.category === 'bloqueio' || event.category === 'mutirao')
                    ? 'border-teal-300 bg-teal-50/40'
                    : 'border-slate-200 bg-[#f9fbfa]'
                    }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-sm font-bold text-slate-900">
                      {event.title}
                    </span>
                    <div className="flex flex-wrap items-center gap-2.5">
                      {event.deltaPosition !== 0 && (
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-bold ${isPositiveAdvance
                            ? 'bg-emerald-100 text-emerald-900'
                            : 'bg-amber-100 text-amber-900'
                            }`}
                        >
                          {isPositiveAdvance
                            ? `Avançou ${absDelta} ${absDelta === 1 ? 'posição' : 'posições'}`
                            : `Recuou ${absDelta} ${absDelta === 1 ? 'posição' : 'posições'}`}
                        </span>
                      )}
                      <span className="font-mono text-xs text-slate-500">
                        {event.timestamp}
                      </span>
                    </div>
                  </div>
                  <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
                    {event.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 5. Regional Campaign Banner at bottom (independent institutional notice) */}
      <div className="pt-4 border-t border-slate-200">
        <RegionalCampaignBanner
          activeRegion={activeRegion}
          onChangeRegion={setOverrideRegion}
        />
      </div>

      {showReceipt && (
        <ReceiptModal
          protocol={selectedProtocol}
          position={currentPosition}
          totalScore={scoreResult.totalScore}
          waitRange={waitRange}
          queueVersion={queueVersion}
          onClose={() => setShowReceipt(false)}
        />
      )}
    </div>
  );
};
