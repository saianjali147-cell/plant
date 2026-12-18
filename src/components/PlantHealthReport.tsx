import {
  AlertTriangle,
  BookmarkCheck,
  CalendarPlus,
  CheckCircle2,
  Download,
  Droplets,
  Info,
  MessageSquareText,
  ShieldAlert,
  Shovel,
  Sun,
} from 'lucide-react';
import type { Language, PlantAnalysisResult } from '../types';
import { t } from '../i18n/translations';
import { downloadHealthReportFile } from '../services/storageService';

interface PlantHealthReportProps {
  analysis: PlantAnalysisResult;
  imageDataUrl?: string;
  createdAt?: string;
  language: Language;
  isSaved?: boolean;
  onSaveToHistory?: () => void;
  onAddCareReminders?: () => void;
  onAskAssistant?: () => void;
}

export function PlantHealthReport({
  analysis,
  imageDataUrl,
  createdAt,
  language,
  isSaved = false,
  onSaveToHistory,
  onAddCareReminders,
  onAskAssistant,
}: PlantHealthReportProps) {
  const statusStyles = (() => {
    if (analysis.status === 'Healthy') {
      return {
        box: 'border-[#A5D6A7] bg-[#DFF3E3]/70 text-[#1B5E20] dark:border-[#2E7D32] dark:bg-[#162C1B] dark:text-[#81C784]',
        bar: 'bg-[#2E7D32] dark:bg-[#66BB6A]',
        icon: CheckCircle2,
        label: t(language, 'statusHealthy'),
      };
    }
    if (analysis.status === 'Needs Attention') {
      return {
        box: 'border-[#FDE68A] bg-[#FEF3C7]/70 text-[#92400E] dark:border-[#92400E]/60 dark:bg-[#2A200C] dark:text-[#FCD34D]',
        bar: 'bg-[#D97706] dark:bg-[#FBBF24]',
        icon: AlertTriangle,
        label: t(language, 'statusAttention'),
      };
    }
    return {
      box: 'border-[#FCA5A5] bg-[#FEE2E2]/70 text-[#991B1B] dark:border-[#991B1B]/60 dark:bg-[#2B1215] dark:text-[#FCA5A5]',
      bar: 'bg-[#DC2626] dark:bg-[#F87171]',
      icon: ShieldAlert,
      label: t(language, 'statusConcern'),
    };
  })();

  const StatusIcon = statusStyles.icon;
  const healthScore = Math.max(0, Math.min(100, Number(analysis.healthScore) || 0));
  const confidence = Math.max(0, Math.min(100, Number(analysis.confidence) || 0));
  const symptoms = analysis.symptoms ?? [];
  const possibleCauses = analysis.possibleCauses ?? [];
  const nextSteps = analysis.nextSteps ?? [];
  const rec = analysis.treatmentRecommendations ?? {
    careMethods: [],
    safeTreatments: [],
    organicAlternatives: [],
    watering: 'Water consistently at soil level based on topsoil moisture.',
    sunlight: 'Provide species-appropriate sunlight exposure.',
    soilCare: 'Ensure well-draining organic soil.',
    preventionTips: [],
  };

  return (
    <div className="rounded-2xl border border-[#DCE7DC] bg-[#FFFFFF] p-6 sm:p-8 dark:border-[#1F2E23] dark:bg-[#121C15]">
      {/* Report Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-[#E6EFE6] pb-6 sm:flex-row sm:items-start dark:border-[#1F2E23]">
        <div>
          <p className="text-xs font-medium text-[#4B5E4D] dark:text-[#9CB0A0]">
            {t(language, 'reportTitle')}
            {createdAt ? ` · ${new Date(createdAt).toLocaleString()}` : ''}
          </p>
          <h2 className="mt-1 font-display text-2xl font-bold text-[#142216] dark:text-[#EFF5F0]">
            {analysis.plantName}
          </h2>
          <p className="mt-1 text-base font-medium text-[#1B5E20] dark:text-[#81C784]">
            {analysis.detectedDisease}
          </p>
        </div>

        <div
          className={`inline-flex shrink-0 items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold ${statusStyles.box}`}
        >
          <StatusIcon className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{statusStyles.label}</span>
          <span aria-hidden="true">·</span>
          <span>{analysis.classification}</span>
        </div>
      </div>

      {/* Quantitative Metrics Strip */}
      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-[#E6EFE6] bg-[#F8FAF5] p-4 dark:border-[#1F2E23] dark:bg-[#0E1710]">
          <div className="text-xs font-medium text-[#4B5E4D] dark:text-[#9CB0A0]">
            {t(language, 'healthScoreLabel')}
          </div>
          <div className="mt-1.5 flex items-baseline gap-1 font-mono text-2xl font-semibold tabular-nums text-[#142216] dark:text-[#EFF5F0]">
            <span>{healthScore}</span>
            <span className="text-sm font-normal text-[#4B5E4D] dark:text-[#9CB0A0]">/ 100</span>
          </div>
          <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-[#DCE7DC] dark:bg-[#1F2E23]">
            <div
              className={`h-full rounded-full ${statusStyles.bar}`}
              style={{ width: `${healthScore}%` }}
            />
          </div>
        </div>

        <div className="rounded-xl border border-[#E6EFE6] bg-[#F8FAF5] p-4 dark:border-[#1F2E23] dark:bg-[#0E1710]">
          <div className="text-xs font-medium text-[#4B5E4D] dark:text-[#9CB0A0]">
            {t(language, 'confidenceLabel')}
          </div>
          <div className="mt-1.5 font-mono text-2xl font-semibold tabular-nums text-[#142216] dark:text-[#EFF5F0]">
            {confidence}%
          </div>
          <div className="mt-2 text-xs text-[#4B5E4D] dark:text-[#9CB0A0]">
            Visual model certainty
          </div>
        </div>

        <div className="rounded-xl border border-[#E6EFE6] bg-[#F8FAF5] p-4 dark:border-[#1F2E23] dark:bg-[#0E1710]">
          <div className="text-xs font-medium text-[#4B5E4D] dark:text-[#9CB0A0]">
            {t(language, 'severityLabel')}
          </div>
          <div className="mt-1.5 font-display text-2xl font-semibold text-[#142216] dark:text-[#EFF5F0]">
            {analysis.severity}
          </div>
          <div className="mt-2 text-xs text-[#4B5E4D] dark:text-[#9CB0A0]">
            Observed foliage impact
          </div>
        </div>
      </div>

      {/* Overview, Symptoms, Causes, Next Steps */}
      <div className="mt-8 space-y-6">
        <div>
          <h3 className="font-display text-base font-semibold text-[#142216] dark:text-[#EFF5F0]">
            {t(language, 'descriptionTitle')}
          </h3>
          <p className="mt-1.5 text-sm leading-relaxed text-[#394A3B] dark:text-[#B4C5B7]">
            {analysis.diseaseDescription}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          <div>
            <h3 className="font-display text-sm font-semibold text-[#142216] dark:text-[#EFF5F0]">
              {t(language, 'symptomsTitle')}
            </h3>
            <ul className="mt-2 space-y-1.5 text-sm text-[#394A3B] dark:text-[#B4C5B7]">
              {symptoms.map((sym, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#4CAF50]" aria-hidden="true" />
                  <span>{sym}</span>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-display text-sm font-semibold text-[#142216] dark:text-[#EFF5F0]">
              {t(language, 'causesTitle')}
            </h3>
            <ul className="mt-2 space-y-1.5 text-sm text-[#394A3B] dark:text-[#B4C5B7]">
              {possibleCauses.map((cause, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#4CAF50]" aria-hidden="true" />
                  <span>{cause}</span>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-display text-sm font-semibold text-[#142216] dark:text-[#EFF5F0]">
              {t(language, 'nextStepsTitle')}
            </h3>
            <ul className="mt-2 space-y-1.5 text-sm text-[#394A3B] dark:text-[#B4C5B7]">
              {nextSteps.map((step, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="font-mono text-xs font-semibold text-[#1B5E20] dark:text-[#81C784]">
                    {i + 1}.
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Personalized Treatment & Care Plan */}
      <div className="mt-8 border-t border-[#E6EFE6] pt-6 dark:border-[#1F2E23]">
        <h3 className="font-display text-lg font-bold text-[#142216] dark:text-[#EFF5F0]">
          {t(language, 'treatmentTitle')}
        </h3>

        {/* Watering / Sunlight / Soil */}
        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="rounded-xl border border-[#E6EFE6] bg-[#F8FAF5] p-4 dark:border-[#1F2E23] dark:bg-[#0E1710]">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#1B5E20] dark:text-[#81C784]">
              <Droplets className="h-4 w-4" aria-hidden="true" />
              <span>{t(language, 'wateringLabel')}</span>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-[#394A3B] dark:text-[#B4C5B7]">
              {rec.watering}
            </p>
          </div>

          <div className="rounded-xl border border-[#E6EFE6] bg-[#F8FAF5] p-4 dark:border-[#1F2E23] dark:bg-[#0E1710]">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#1B5E20] dark:text-[#81C784]">
              <Sun className="h-4 w-4" aria-hidden="true" />
              <span>{t(language, 'sunlightLabel')}</span>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-[#394A3B] dark:text-[#B4C5B7]">
              {rec.sunlight}
            </p>
          </div>

          <div className="rounded-xl border border-[#E6EFE6] bg-[#F8FAF5] p-4 dark:border-[#1F2E23] dark:bg-[#0E1710]">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#1B5E20] dark:text-[#81C784]">
              <Shovel className="h-4 w-4" aria-hidden="true" />
              <span>{t(language, 'soilCareLabel')}</span>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-[#394A3B] dark:text-[#B4C5B7]">
              {rec.soilCare}
            </p>
          </div>
        </div>

        {/* Methods, Safe Treatments, Organic Alternatives, Prevention */}
        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
          <div>
            <h4 className="text-sm font-semibold text-[#142216] dark:text-[#EFF5F0]">
              {t(language, 'careMethodsLabel')}
            </h4>
            <ul className="mt-2 space-y-1.5 text-sm text-[#394A3B] dark:text-[#B4C5B7]">
              {(rec.careMethods ?? []).map((item, idx) => (
                <li key={idx}>• {item}</li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-[#142216] dark:text-[#EFF5F0]">
              {t(language, 'safeTreatmentsLabel')}
            </h4>
            <ul className="mt-2 space-y-1.5 text-sm text-[#394A3B] dark:text-[#B4C5B7]">
              {(rec.safeTreatments ?? []).map((item, idx) => (
                <li key={idx}>• {item}</li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-[#142216] dark:text-[#EFF5F0]">
              {t(language, 'organicAlternativesLabel')}
            </h4>
            <ul className="mt-2 space-y-1.5 text-sm text-[#394A3B] dark:text-[#B4C5B7]">
              {(rec.organicAlternatives ?? []).map((item, idx) => (
                <li key={idx}>• {item}</li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-[#142216] dark:text-[#EFF5F0]">
              {t(language, 'preventionLabel')}
            </h4>
            <ul className="mt-2 space-y-1.5 text-sm text-[#394A3B] dark:text-[#B4C5B7]">
              {(rec.preventionTips ?? []).map((item, idx) => (
                <li key={idx}>• {item}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Disclaimer */}
      <div className="mt-6 flex items-start gap-2.5 rounded-xl border border-[#DCE7DC] bg-[#F8FAF5] p-3.5 text-xs leading-relaxed text-[#4B5E4D] dark:border-[#1F2E23] dark:bg-[#0E1710] dark:text-[#9CB0A0]">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#1B5E20] dark:text-[#81C784]" aria-hidden="true" />
        <span>{t(language, 'predictionDisclaimer')}</span>
      </div>

      {/* Action Buttons */}
      <div className="mt-6 flex flex-wrap items-center gap-3">
        {onSaveToHistory && (
          <button
            type="button"
            onClick={onSaveToHistory}
            disabled={isSaved}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold whitespace-nowrap transition-colors ${
              isSaved
                ? 'border border-[#A5D6A7] bg-[#DFF3E3] text-[#1B5E20] dark:border-[#2E7D32] dark:bg-[#1B3320] dark:text-[#81C784]'
                : 'bg-[#1B5E20] text-white hover:bg-[#144718] dark:bg-[#2E7D32] dark:hover:bg-[#388E3C]'
            }`}
          >
            <BookmarkCheck className="h-4 w-4" aria-hidden="true" />
            <span>{isSaved ? t(language, 'savedToHistory') : t(language, 'saveToHistory')}</span>
          </button>
        )}

        {onAddCareReminders && (
          <button
            type="button"
            onClick={onAddCareReminders}
            className="inline-flex items-center gap-2 rounded-xl border border-[#DCE7DC] bg-[#FFFFFF] px-4 py-2.5 text-sm font-semibold whitespace-nowrap text-[#142216] transition-colors hover:bg-[#DFF3E3]/50 dark:border-[#1F2E23] dark:bg-[#0E1710] dark:text-[#EFF5F0] dark:hover:bg-[#1B2A1E]"
          >
            <CalendarPlus className="h-4 w-4 text-[#1B5E20] dark:text-[#81C784]" aria-hidden="true" />
            <span>{t(language, 'addCareReminders')}</span>
          </button>
        )}

        <button
          type="button"
          onClick={() => downloadHealthReportFile(analysis, imageDataUrl, createdAt)}
          className="inline-flex items-center gap-2 rounded-xl border border-[#DCE7DC] bg-[#FFFFFF] px-4 py-2.5 text-sm font-semibold whitespace-nowrap text-[#142216] transition-colors hover:bg-[#DFF3E3]/50 dark:border-[#1F2E23] dark:bg-[#0E1710] dark:text-[#EFF5F0] dark:hover:bg-[#1B2A1E]"
        >
          <Download className="h-4 w-4 text-[#1B5E20] dark:text-[#81C784]" aria-hidden="true" />
          <span>{t(language, 'downloadReport')}</span>
        </button>

        {onAskAssistant && (
          <button
            type="button"
            onClick={onAskAssistant}
            className="inline-flex items-center gap-2 rounded-xl border border-[#DCE7DC] bg-[#FFFFFF] px-4 py-2.5 text-sm font-semibold whitespace-nowrap text-[#142216] transition-colors hover:bg-[#DFF3E3]/50 dark:border-[#1F2E23] dark:bg-[#0E1710] dark:text-[#EFF5F0] dark:hover:bg-[#1B2A1E]"
          >
            <MessageSquareText className="h-4 w-4 text-[#1B5E20] dark:text-[#81C784]" aria-hidden="true" />
            <span>{t(language, 'askAssistantContext')}</span>
          </button>
        )}
      </div>
    </div>
  );
}
