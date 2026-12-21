import { useEffect, useState } from 'react';
import {
  Activity,
  BarChart3,
  HeartPulse,
  Lock,
  ShieldCheck,
  Type,
  UserCheck,
} from 'lucide-react';
import { CitizenView } from './components/CitizenView';
import { ManagerView } from './components/ManagerView';
import {
  type BlockReasonCode,
  type BottleneckAlert,
  type FunnelStageData,
  INITIAL_BOTTLENECKS,
  INITIAL_FUNNEL_STAGES,
  INITIAL_PROTOCOLS,
  type PatientProtocol,
  type ScheduleEventLog,
  type SpecialtyId,
  type UnitId,
} from './data/mockData';
import {
  applyBlockSimulation,
  applyTaskforceSimulation,
  formatCurrentTimestamp,
  getSpecialtyName,
  getUnitName,
} from './utils/queueEngine';

type ActiveTab = 'cidadao' | 'gestor';

export function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('cidadao');
  const [largeText, setLargeText] = useState<boolean>(false);
  const [protocols, setProtocols] = useState<PatientProtocol[]>(INITIAL_PROTOCOLS);
  const [selectedProtocolId, setSelectedProtocolId] = useState<string>('SUS-2026-0142');
  const [funnelStages, setFunnelStages] = useState<FunnelStageData[]>(INITIAL_FUNNEL_STAGES);
  const [bottlenecks, setBottlenecks] = useState<BottleneckAlert[]>(INITIAL_BOTTLENECKS);
  const [avgWaitDays, setAvgWaitDays] = useState<number>(41);
  const [extraWaitDaysDelta, setExtraWaitDaysDelta] = useState<number>(0);
  const [queueVersion, setQueueVersion] = useState<number>(1);
  const [eventLogs, setEventLogs] = useState<ScheduleEventLog[]>([]);

  useEffect(() => {
    document.documentElement.classList.toggle('text-scale-large', largeText);
    return () => {
      document.documentElement.classList.remove('text-scale-large');
    };
  }, [largeText]);

  const handleRegisterBlock = (
    unitId: UnitId,
    specialtyId: SpecialtyId,
    reasonCode: BlockReasonCode
  ) => {
    const result = applyBlockSimulation({
      unitId,
      specialtyId,
      reasonCode,
      funnelStages,
      bottlenecks,
      protocols,
    });

    setFunnelStages(result.funnelStages);
    setBottlenecks(result.bottlenecks);
    setProtocols(result.protocols);
    setAvgWaitDays((prev) => Math.max(10, prev + result.avgWaitDelta));
    setExtraWaitDaysDelta((prev) => prev + Math.round(result.avgWaitDelta * 0.5));
    setQueueVersion((v) => v + 1);

    setEventLogs((prev) => [
      {
        id: `log-${Date.now()}`,
        timestamp: formatCurrentTimestamp(),
        type: 'bloqueio',
        unitId,
        specialtyId,
        reasonCode,
        summary: `Bloqueio ${reasonCode} em ${getUnitName(unitId, true)} (${getSpecialtyName(specialtyId)})`,
      },
      ...prev,
    ]);
  };

  const handleRunTaskforce = (unitId: UnitId, specialtyId: SpecialtyId) => {
    const result = applyTaskforceSimulation({
      unitId,
      specialtyId,
      funnelStages,
      bottlenecks,
      protocols,
    });

    setFunnelStages(result.funnelStages);
    setBottlenecks(result.bottlenecks);
    setProtocols(result.protocols);
    setAvgWaitDays((prev) => Math.max(12, prev + result.avgWaitDelta));
    setExtraWaitDaysDelta((prev) => Math.max(-12, prev - 3));
    setQueueVersion((v) => v + 1);

    setEventLogs((prev) => [
      {
        id: `log-${Date.now()}`,
        timestamp: formatCurrentTimestamp(),
        type: 'mutirao',
        unitId,
        specialtyId,
        summary: `Mutirão (+10 vagas) em ${getUnitName(unitId, true)} (${getSpecialtyName(specialtyId)})`,
      },
      ...prev,
    ]);
  };

  const handleResetSimulation = () => {
    setProtocols(INITIAL_PROTOCOLS);
    setFunnelStages(INITIAL_FUNNEL_STAGES);
    setBottlenecks(INITIAL_BOTTLENECKS);
    setAvgWaitDays(41);
    setExtraWaitDaysDelta(0);
    setQueueVersion(1);
    setEventLogs([]);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#f4f7f6] text-slate-900">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 py-3.5">
            {/* Brand */}
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-md bg-teal-700 text-white shrink-0">
                <HeartPulse className="h-5 w-5" />
              </div>
              <div>
                <h1 className="text-xl font-extrabold tracking-tight text-slate-900">
                  SUS Transparente
                </h1>
                <p className="text-sm text-slate-600">
                  Protótipo de transparência explicável para filas da saúde pública
                </p>
              </div>
            </div>

            {/* Navigation Tabs + Accessibility Text Size Toggle */}
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => setLargeText((prev) => !prev)}
                aria-pressed={largeText}
                title="Aumentar ou diminuir o tamanho das letras para facilitar a leitura"
                className={`inline-flex items-center gap-2 rounded-md border px-3.5 py-2 text-sm font-semibold transition-colors cursor-pointer min-h-[42px] ${largeText
                    ? 'border-teal-700 bg-teal-50 text-teal-900'
                    : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
              >
                <Type className="h-4 w-4 text-teal-700" />
                {largeText ? 'Letra Ampliada (Ativa)' : 'Aumentar Letra (A+)'}
              </button>

              <nav
                className="flex items-center rounded-md bg-slate-100 p-1 border border-slate-200"
                aria-label="Navegação principal"
              >
                <button
                  onClick={() => setActiveTab('cidadao')}
                  className={`inline-flex items-center gap-2 rounded-md px-4 py-2 text-sm font-bold transition-colors cursor-pointer min-h-[38px] ${activeTab === 'cidadao'
                      ? 'bg-teal-700 text-white'
                      : 'text-slate-700 hover:text-slate-900'
                    }`}
                >
                  <UserCheck className="h-4 w-4" />
                  Para o Cidadão
                </button>

                <button
                  onClick={() => setActiveTab('gestor')}
                  className={`inline-flex items-center gap-2 rounded-md px-4 py-2 text-sm font-bold transition-colors cursor-pointer min-h-[38px] ${activeTab === 'gestor'
                      ? 'bg-teal-700 text-white'
                      : 'text-slate-700 hover:text-slate-900'
                    }`}
                >
                  <BarChart3 className="h-4 w-4" />
                  Para o Gestor
                  {bottlenecks.length > 0 && (
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs font-bold leading-none ${activeTab === 'gestor'
                          ? 'bg-white text-teal-800'
                          : 'bg-red-600 text-white'
                        }`}
                    >
                      {bottlenecks.length}
                    </span>
                  )}
                </button>
              </nav>
            </div>
          </div>
        </div>
      </header>

      {/* Single-line discreet notice strip */}
      <div className="bg-teal-800 text-teal-50">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-2 flex items-center gap-2 text-xs sm:text-sm">
          <ShieldCheck className="h-4 w-4 text-teal-200 shrink-0" />
          <span>
            <strong>Apoio à transparência:</strong> explica critérios da fila e gargalos da rede ·{' '}
            <span className="underline decoration-teal-300/70">Não substitui avaliação médica presencial</span>.
          </span>
        </div>
      </div>

      {/* Main Content */}
      <main className="flex-1 mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'cidadao' ? (
          <CitizenView
            protocols={protocols}
            selectedProtocolId={selectedProtocolId}
            onSelectProtocol={setSelectedProtocolId}
            bottlenecks={bottlenecks}
            queueVersion={queueVersion}
            extraWaitDaysDelta={extraWaitDaysDelta}
          />
        ) : (
          <ManagerView
            funnelStages={funnelStages}
            bottlenecks={bottlenecks}
            avgWaitDays={avgWaitDays}
            eventLogs={eventLogs}
            onRegisterBlock={handleRegisterBlock}
            onRunTaskforce={handleRunTaskforce}
            onResetSimulation={handleResetSimulation}
            onGoToCitizenView={() => setActiveTab('cidadao')}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white py-5 mt-8">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs sm:text-sm text-slate-600">
          <span>
            SUS Transparente
          </span>
          <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500">
            <span className="inline-flex items-center gap-1.5">
              <Lock className="h-3.5 w-3.5 text-teal-700" />
              Privacidade LGPD (dados fictícios)
            </span>
            <span className="inline-flex items-center gap-1.5 font-mono">
              <Activity className="h-3.5 w-3.5 text-teal-700" />
              Leitura v{queueVersion}.0
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
