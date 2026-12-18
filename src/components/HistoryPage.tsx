import { useState } from 'react';
import {
  ArrowLeftRight,
  Camera,
  Eye,
  Search,
  Trash2,
  TrendingDown,
  TrendingUp,
  X,
} from 'lucide-react';
import type { Language, PageRoute, PlantAnalysisResult, PlantScanRecord } from '../types';
import { t } from '../i18n/translations';
import { PlantHealthReport } from './PlantHealthReport';

interface HistoryPageProps {
  language: Language;
  scans: PlantScanRecord[];
  selectedScan: PlantScanRecord | null;
  onSelectScan: (scan: PlantScanRecord | null) => void;
  onDeleteScan: (scanId: string) => void;
  onNavigate: (route: PageRoute) => void;
  onAddCareReminders: (analysis: PlantAnalysisResult) => void;
  onAskAssistant: (analysis: PlantAnalysisResult) => void;
}

export function HistoryPage({
  language,
  scans,
  selectedScan,
  onSelectScan,
  onDeleteScan,
  onNavigate,
  onAddCareReminders,
  onAskAssistant,
}: HistoryPageProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [compareMode, setCompareMode] = useState(false);
  const [compareIds, setCompareIds] = useState<string[]>([]);

  const filteredScans = scans.filter((s) => {
    const matchesStatus = statusFilter === 'All' || s.analysis.status === statusFilter;
    const q = searchQuery.trim().toLowerCase();
    if (!q) return matchesStatus;
    return (
      matchesStatus &&
      (s.analysis.plantName.toLowerCase().includes(q) ||
        s.analysis.detectedDisease.toLowerCase().includes(q))
    );
  });

  const toggleCompareSelection = (scanId: string) => {
    setCompareIds((prev) => {
      if (prev.includes(scanId)) return prev.filter((id) => id !== scanId);
      if (prev.length >= 2) return [prev[1], scanId];
      return [...prev, scanId];
    });
  };

  const scanA = compareIds[0] ? scans.find((s) => s.id === compareIds[0]) : undefined;
  const scanB = compareIds[1] ? scans.find((s) => s.id === compareIds[1]) : undefined;

  // Sort chronologically if both selected so Older -> Newer comparison is clear
  const [olderScan, newerScan] =
    scanA && scanB
      ? new Date(scanA.createdAt).getTime() <= new Date(scanB.createdAt).getTime()
        ? [scanA, scanB]
        : [scanB, scanA]
      : [undefined, undefined];

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-[#142216] dark:text-[#EFF5F0]">
            {t(language, 'historyTitle')}
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-[#4B5E4D] dark:text-[#9CB0A0]">
            {t(language, 'historySubtitle')}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {scans.length >= 2 && (
            <button
              type="button"
              onClick={() => {
                setCompareMode((c) => !c);
                setCompareIds([]);
              }}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold whitespace-nowrap transition-colors ${
                compareMode
                  ? 'bg-[#1B5E20] text-white dark:bg-[#2E7D32]'
                  : 'border border-[#DCE7DC] bg-[#FFFFFF] text-[#142216] hover:bg-[#DFF3E3]/50 dark:border-[#1F2E23] dark:bg-[#121C15] dark:text-[#EFF5F0]'
              }`}
            >
              <ArrowLeftRight className="h-4 w-4" aria-hidden="true" />
              <span>{compareMode ? t(language, 'exitCompare') : t(language, 'compareScans')}</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => onNavigate('scanner')}
            className="inline-flex items-center gap-2 rounded-xl bg-[#1B5E20] px-4 py-2.5 text-sm font-semibold whitespace-nowrap text-white hover:bg-[#144718] dark:bg-[#2E7D32]"
          >
            <Camera className="h-4 w-4" aria-hidden="true" />
            <span>{t(language, 'startScan')}</span>
          </button>
        </div>
      </div>

      {/* Selected Report View */}
      {selectedScan && (
        <div className="mt-8 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold text-[#142216] dark:text-[#EFF5F0]">
              Saved Scan Details
            </h2>
            <button
              type="button"
              onClick={() => onSelectScan(null)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#DCE7DC] bg-[#FFFFFF] px-3 py-1.5 text-xs font-medium text-[#142216] dark:border-[#1F2E23] dark:bg-[#121C15] dark:text-[#EFF5F0]"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Back to History List</span>
            </button>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <div className="overflow-hidden rounded-2xl border border-[#DCE7DC] bg-[#FFFFFF] p-4 dark:border-[#1F2E23] dark:bg-[#121C15]">
                <img
                  src={selectedScan.imageDataUrl}
                  alt={selectedScan.analysis.plantName}
                  className="w-full rounded-xl object-cover"
                />
                <p className="mt-3 text-xs text-[#4B5E4D] dark:text-[#9CB0A0]">
                  Scanned on {new Date(selectedScan.createdAt).toLocaleString()}
                </p>
              </div>
            </div>
            <div className="lg:col-span-8">
              <PlantHealthReport
                analysis={selectedScan.analysis}
                imageDataUrl={selectedScan.imageDataUrl}
                createdAt={selectedScan.createdAt}
                language={language}
                isSaved
                onAddCareReminders={() => onAddCareReminders(selectedScan.analysis)}
                onAskAssistant={() => onAskAssistant(selectedScan.analysis)}
              />
            </div>
          </div>
        </div>
      )}

      {/* Side-by-Side Comparison View */}
      {compareMode && !selectedScan && (
        <div className="mt-6 rounded-2xl border border-[#DCE7DC] bg-[#FFFFFF] p-6 dark:border-[#1F2E23] dark:bg-[#121C15]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-lg font-semibold text-[#142216] dark:text-[#EFF5F0]">
              Side-by-Side Scan Comparison
            </h2>
            <span className="text-xs text-[#4B5E4D] dark:text-[#9CB0A0]">
              Select any 2 scans below ({compareIds.length}/2 selected)
            </span>
          </div>

          {olderScan && newerScan ? (
            <div className="mt-6 space-y-6">
              {/* Score Delta Summary */}
              {(() => {
                const delta = newerScan.analysis.healthScore - olderScan.analysis.healthScore;
                return (
                  <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#E6EFE6] bg-[#F8FAF5] p-4 dark:border-[#1F2E23] dark:bg-[#0E1710]">
                    <div className="text-sm font-medium text-[#142216] dark:text-[#EFF5F0]">
                      Health Score Change ({new Date(olderScan.createdAt).toLocaleDateString()} →{' '}
                      {new Date(newerScan.createdAt).toLocaleDateString()})
                    </div>
                    <div
                      className={`inline-flex items-center gap-1.5 font-mono text-base font-bold tabular-nums ${
                        delta > 0
                          ? 'text-[#1B5E20] dark:text-[#81C784]'
                          : delta < 0
                          ? 'text-[#991B1B] dark:text-[#FCA5A5]'
                          : 'text-[#4B5E4D] dark:text-[#9CB0A0]'
                      }`}
                    >
                      {delta > 0 ? (
                        <TrendingUp className="h-4 w-4" />
                      ) : delta < 0 ? (
                        <TrendingDown className="h-4 w-4" />
                      ) : null}
                      <span>
                        {delta > 0 ? `+${delta}` : delta} points ({olderScan.analysis.healthScore} →{' '}
                        {newerScan.analysis.healthScore})
                      </span>
                    </div>
                  </div>
                );
              })()}

              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                {[
                  { label: 'Earlier Scan', item: olderScan },
                  { label: 'More Recent Scan', item: newerScan },
                ].map(({ label, item }) => (
                  <div
                    key={item.id}
                    className="rounded-xl border border-[#E6EFE6] bg-[#F8FAF5] p-4 dark:border-[#1F2E23] dark:bg-[#0E1710]"
                  >
                    <div className="text-xs font-medium text-[#4B5E4D] dark:text-[#9CB0A0]">
                      {label} · {new Date(item.createdAt).toLocaleDateString()}
                    </div>
                    <img
                      src={item.imageDataUrl}
                      alt={item.analysis.plantName}
                      className="mt-3 h-44 w-full rounded-lg object-cover"
                    />
                    <h3 className="mt-3 font-display text-lg font-bold text-[#142216] dark:text-[#EFF5F0]">
                      {item.analysis.plantName}
                    </h3>
                    <p className="text-sm font-medium text-[#1B5E20] dark:text-[#81C784]">
                      {item.analysis.detectedDisease}
                    </p>
                    <div className="mt-3 grid grid-cols-3 gap-2 border-t border-[#DCE7DC] pt-3 text-xs dark:border-[#1F2E23]">
                      <div>
                        <span className="text-[#4B5E4D] dark:text-[#9CB0A0]">Status:</span>{' '}
                        <strong>{item.analysis.status}</strong>
                      </div>
                      <div>
                        <span className="text-[#4B5E4D] dark:text-[#9CB0A0]">Score:</span>{' '}
                        <strong className="font-mono tabular-nums">
                          {item.analysis.healthScore}/100
                        </strong>
                      </div>
                      <div>
                        <span className="text-[#4B5E4D] dark:text-[#9CB0A0]">Confidence:</span>{' '}
                        <strong className="font-mono tabular-nums">
                          {item.analysis.confidence}%
                        </strong>
                      </div>
                    </div>
                    <div className="mt-3 text-xs text-[#4B5E4D] dark:text-[#9CB0A0]">
                      <strong>Symptoms:</strong> {item.analysis.symptoms.join(', ')}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <p className="mt-3 text-sm text-[#4B5E4D] dark:text-[#9CB0A0]">
              Click any two scan cards below to compare their health scores, conditions, and symptoms side by side.
            </p>
          )}
        </div>
      )}

      {/* Search & Filter Toolbar */}
      {!selectedScan && (
        <>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative flex-1 sm:max-w-sm">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#4B5E4D]"
                aria-hidden="true"
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search plant or condition..."
                className="w-full rounded-xl border border-[#DCE7DC] bg-[#FFFFFF] py-2.5 pl-10 pr-4 text-sm text-[#142216] focus:border-[#1B5E20] focus:outline-none dark:border-[#1F2E23] dark:bg-[#121C15] dark:text-[#EFF5F0]"
              />
            </div>

            <div className="flex flex-wrap items-center gap-1 rounded-xl border border-[#DCE7DC] bg-[#FFFFFF] p-1 dark:border-[#1F2E23] dark:bg-[#121C15]">
              {['All', 'Healthy', 'Needs Attention', 'High Concern'].map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                    statusFilter === st
                      ? 'bg-[#DFF3E3] text-[#1B5E20] dark:bg-[#1B3320] dark:text-[#81C784]'
                      : 'text-[#4B5E4D] hover:text-[#142216] dark:text-[#9CB0A0]'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>

          {filteredScans.length === 0 ? (
            <div className="mt-8 rounded-2xl border border-[#DCE7DC] bg-[#FFFFFF] p-12 text-center dark:border-[#1F2E23] dark:bg-[#121C15]">
              <p className="text-base font-medium text-[#142216] dark:text-[#EFF5F0]">
                {scans.length === 0
                  ? 'No saved plant scans yet.'
                  : 'No saved scans matched your search or filter.'}
              </p>
              <p className="mt-1 text-sm text-[#4B5E4D] dark:text-[#9CB0A0]">
                Scan a plant leaf in Plant Scanner to build your diagnostic history.
              </p>
              {scans.length === 0 && (
                <button
                  type="button"
                  onClick={() => onNavigate('scanner')}
                  className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#1B5E20] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#144718] dark:bg-[#2E7D32]"
                >
                  <Camera className="h-4 w-4" aria-hidden="true" />
                  <span>{t(language, 'startScan')}</span>
                </button>
              )}
            </div>
          ) : (
            <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {filteredScans.map((scan) => {
                const isSelectedForCompare = compareIds.includes(scan.id);
                return (
                  <article
                    key={scan.id}
                    className={`flex flex-col justify-between overflow-hidden rounded-2xl border bg-[#FFFFFF] transition-colors dark:bg-[#121C15] ${
                      isSelectedForCompare
                        ? 'border-2 border-[#1B5E20] dark:border-[#66BB6A]'
                        : 'border-[#DCE7DC] dark:border-[#1F2E23]'
                    }`}
                  >
                    <div>
                      <div className="h-44 w-full overflow-hidden border-b border-[#E6EFE6] bg-[#F8FAF5] dark:border-[#1F2E23] dark:bg-[#0E1710]">
                        <img
                          src={scan.imageDataUrl}
                          alt={scan.analysis.plantName}
                          className="h-full w-full object-cover"
                        />
                      </div>

                      <div className="p-5">
                        <div className="flex items-center justify-between gap-2 text-xs text-[#4B5E4D] dark:text-[#9CB0A0]">
                          <span>{new Date(scan.createdAt).toLocaleDateString()}</span>
                          <span
                            className={`font-semibold ${
                              scan.analysis.status === 'Healthy'
                                ? 'text-[#1B5E20] dark:text-[#81C784]'
                                : scan.analysis.status === 'Needs Attention'
                                ? 'text-[#B45309] dark:text-[#FCD34D]'
                                : 'text-[#991B1B] dark:text-[#FCA5A5]'
                            }`}
                          >
                            {scan.analysis.status}
                          </span>
                        </div>

                        <h3 className="mt-1.5 font-display text-lg font-bold text-[#142216] dark:text-[#EFF5F0]">
                          {scan.analysis.plantName}
                        </h3>
                        <p className="mt-0.5 text-sm font-medium text-[#1B5E20] dark:text-[#81C784]">
                          {scan.analysis.detectedDisease}
                        </p>

                        <div className="mt-3 flex items-center gap-4 text-xs text-[#4B5E4D] dark:text-[#9CB0A0]">
                          <span>
                            Score:{' '}
                            <strong className="font-mono tabular-nums text-[#142216] dark:text-[#EFF5F0]">
                              {scan.analysis.healthScore}/100
                            </strong>
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>
                            Confidence:{' '}
                            <strong className="font-mono tabular-nums text-[#142216] dark:text-[#EFF5F0]">
                              {scan.analysis.confidence}%
                            </strong>
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-2 border-t border-[#E6EFE6] px-5 py-3 dark:border-[#1F2E23]">
                      {compareMode ? (
                        <button
                          type="button"
                          onClick={() => toggleCompareSelection(scan.id)}
                          className={`flex-1 rounded-lg px-3 py-1.5 text-xs font-semibold ${
                            isSelectedForCompare
                              ? 'bg-[#1B5E20] text-white dark:bg-[#2E7D32]'
                              : 'border border-[#DCE7DC] text-[#142216] dark:border-[#243628] dark:text-[#EFF5F0]'
                          }`}
                        >
                          {isSelectedForCompare ? 'Selected for Compare' : 'Select to Compare'}
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onSelectScan(scan)}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1B5E20] hover:underline dark:text-[#81C784]"
                        >
                          <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{t(language, 'viewReport')}</span>
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => onDeleteScan(scan.id)}
                        aria-label={`Delete scan for ${scan.analysis.plantName}`}
                        className="inline-flex items-center gap-1 rounded-lg p-1.5 text-xs text-[#6B7E6D] hover:bg-[#FEE2E2]/60 hover:text-[#991B1B] dark:hover:bg-[#2B1215] dark:hover:text-[#FCA5A5]"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </>
      )}
    </div>
  );
}
