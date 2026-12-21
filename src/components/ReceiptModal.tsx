import React, { useState } from 'react';
import { Check, Copy, FileCheck2, ShieldCheck, X } from 'lucide-react';
import type { PatientProtocol } from '../data/mockData';
import {
  formatCurrentTimestamp,
  generateReceiptHash,
  getSpecialtyName,
  getUnitName,
  RISK_BADGE_CONFIG,
} from '../utils/queueEngine';

interface ReceiptModalProps {
  protocol: PatientProtocol;
  position: number;
  totalScore: number;
  waitRange: { minDays: number; maxDays: number };
  queueVersion: number;
  onClose: () => void;
}

export const ReceiptModal: React.FC<ReceiptModalProps> = ({
  protocol,
  position,
  totalScore,
  waitRange,
  queueVersion,
  onClose,
}) => {
  const [copied, setCopied] = useState(false);
  const timestamp = formatCurrentTimestamp();
  const hash = generateReceiptHash(protocol.protocol, position, totalScore, queueVersion);
  const riskMeta = RISK_BADGE_CONFIG[protocol.riskLevel];

  const handleCopy = () => {
    const summary = `SUS Transparente | Protocolo: ${protocol.protocol} | Posição: ${position}º | Score: ${totalScore}/100 | Versão: v${queueVersion}.0 | Hash: ${hash} | Emitido em: ${timestamp}`;
    navigator.clipboard?.writeText(summary);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="receipt-title"
    >
      <div className="w-full max-w-lg rounded-2xl bg-white shadow-2xl border border-slate-200 overflow-hidden">
        <div className="flex items-center justify-between bg-teal-700 px-6 py-4 text-white">
          <div className="flex items-center gap-2.5">
            <FileCheck2 className="h-5 w-5 text-teal-100" />
            <div>
              <h3 id="receipt-title" className="text-base font-bold">
                Comprovante Versionado de Posição
              </h3>
              <p className="text-xs text-teal-100">
                Registro auditável da consulta pública — SUS Transparente (Protótipo)
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-teal-100 hover:bg-teal-600 hover:text-white transition-colors cursor-pointer"
            aria-label="Fechar comprovante"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          <div className="grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-4 border border-slate-200">
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                Protocolo Sintético
              </span>
              <p className="font-mono text-sm font-bold text-slate-900 mt-0.5">
                {protocol.protocol}
              </p>
            </div>
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                Posição na Leitura
              </span>
              <p className="text-sm font-bold text-teal-700 mt-0.5">
                {position}º lugar ({totalScore}/100 pts)
              </p>
            </div>
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                Unidade Vinculada
              </span>
              <p className="text-xs font-semibold text-slate-800 mt-0.5">
                {getUnitName(protocol.unitId)}
              </p>
            </div>
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                Especialidade
              </span>
              <p className="text-xs font-semibold text-slate-800 mt-0.5">
                {getSpecialtyName(protocol.specialtyId)}
              </p>
            </div>
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                Classificação de Risco
              </span>
              <p className="text-xs font-semibold text-slate-800 mt-0.5">
                {riskMeta.label.split(' — ')[0]}
              </p>
            </div>
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                Espera Estimada
              </span>
              <p className="text-xs font-semibold text-slate-800 mt-0.5">
                {waitRange.minDays} a {waitRange.maxDays} dias
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-teal-200 bg-teal-50/70 p-4 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-teal-900">Versão da Fila</span>
              <span className="font-mono font-bold text-teal-800">v{queueVersion}.0-REG</span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-teal-900">Data e Hora da Leitura</span>
              <span className="font-mono text-teal-800">{timestamp}</span>
            </div>
            <div className="pt-1 border-t border-teal-200/70">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-teal-800 block">
                Hash de Integridade (Simulado)
              </span>
              <code className="mt-1 block rounded-lg bg-white px-3 py-2 font-mono text-xs font-semibold text-slate-800 border border-teal-200 break-all">
                {hash}
              </code>
            </div>
          </div>

          <div className="flex items-start gap-2.5 text-xs text-slate-600 bg-slate-50 p-3 rounded-lg border border-slate-200">
            <ShieldCheck className="h-4 w-4 text-teal-600 shrink-0 mt-0.5" />
            <p>
              Este comprovante atesta a posição e os critérios aplicados no momento da consulta, sem armazenar ou expor dados pessoais de terceiros (conformidade LGPD).
            </p>
          </div>

          <div className="flex items-center justify-end gap-3 pt-1">
            <button
              onClick={handleCopy}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="h-4 w-4 text-emerald-600" />
                  Copiado!
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" />
                  Copiar Resumo
                </>
              )}
            </button>
            <button
              onClick={onClose}
              className="rounded-xl bg-teal-700 px-5 py-2.5 text-xs font-semibold text-white hover:bg-teal-800 transition-colors cursor-pointer"
            >
              Fechar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
