import {
  Activity,
  AlertTriangle,
  ArrowRight,
  CalendarClock,
  Camera,
  CheckCircle2,
  Leaf,
} from 'lucide-react';
import type { CareTask, Language, PageRoute, PlantScanRecord } from '../types';
import { t } from '../i18n/translations';
import { toLocalDateKey } from '../services/storageService';

interface DashboardPageProps {
  language: Language;
  scans: PlantScanRecord[];
  tasks: CareTask[];
  onNavigate: (route: PageRoute) => void;
  onSelectScan: (scan: PlantScanRecord) => void;
  onToggleTask: (taskId: string) => void;
}

export function DashboardPage({
  language,
  scans,
  tasks,
  onNavigate,
  onSelectScan,
  onToggleTask,
}: DashboardPageProps) {
  const totalScanned = scans.length;
  const healthyCount = scans.filter((s) => s.analysis.status === 'Healthy').length;
  const attentionCount = scans.filter(
    (s) => s.analysis.status === 'Needs Attention' || s.analysis.status === 'High Concern'
  ).length;
  const highConcernCount = scans.filter((s) => s.analysis.status === 'High Concern').length;
  const pendingTasks = tasks.filter((tk) => !tk.completed);

  const avgHealthScore =
    totalScanned > 0
      ? Math.round(scans.reduce((acc, s) => acc + s.analysis.healthScore, 0) / totalScanned)
      : 0;

  // Build real 7-day activity counts from actual scan timestamps in local timezone
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    const dateKey = toLocalDateKey(d);
    const label = d.toLocaleDateString(undefined, { weekday: 'short' });
    const dayScans = scans.filter((s) => toLocalDateKey(new Date(s.createdAt)) === dateKey);
    const healthy = dayScans.filter((s) => s.analysis.status === 'Healthy').length;
    const flagged = dayScans.length - healthy;
    return { dateKey, label, total: dayScans.length, healthy, flagged };
  });

  const maxDayTotal = Math.max(1, ...days.map((d) => d.total));

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-[#142216] dark:text-[#EFF5F0]">
            {t(language, 'dashboardTitle')}
          </h1>
          <p className="mt-1.5 text-sm text-[#4B5E4D] dark:text-[#9CB0A0]">
            {t(language, 'dashboardSubtitle')}
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('scanner')}
          className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-[#1B5E20] px-4 py-2.5 text-sm font-semibold whitespace-nowrap text-white hover:bg-[#144718] dark:bg-[#2E7D32] dark:hover:bg-[#388E3C]"
        >
          <Camera className="h-4 w-4" aria-hidden="true" />
          <span>{t(language, 'startScan')}</span>
        </button>
      </div>

      {/* KPI Strip */}
      <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-[#DCE7DC] bg-[#FFFFFF] p-5 dark:border-[#1F2E23] dark:bg-[#121C15]">
          <div className="flex items-center justify-between text-xs font-medium text-[#4B5E4D] dark:text-[#9CB0A0]">
            <span>{t(language, 'totalScanned')}</span>
            <Leaf className="h-4 w-4 text-[#1B5E20] dark:text-[#81C784]" aria-hidden="true" />
          </div>
          <div className="mt-3 font-mono text-3xl font-semibold tabular-nums text-[#142216] dark:text-[#EFF5F0]">
            {totalScanned}
          </div>
          <div className="mt-1 text-xs text-[#4B5E4D] dark:text-[#9CB0A0]">
            Avg score: <span className="font-mono tabular-nums">{avgHealthScore}/100</span>
          </div>
        </div>

        <div className="rounded-2xl border border-[#DCE7DC] bg-[#FFFFFF] p-5 dark:border-[#1F2E23] dark:bg-[#121C15]">
          <div className="flex items-center justify-between text-xs font-medium text-[#4B5E4D] dark:text-[#9CB0A0]">
            <span>{t(language, 'healthyPlants')}</span>
            <CheckCircle2 className="h-4 w-4 text-[#2E7D32] dark:text-[#66BB6A]" aria-hidden="true" />
          </div>
          <div className="mt-3 font-mono text-3xl font-semibold tabular-nums text-[#1B5E20] dark:text-[#81C784]">
            {healthyCount}
          </div>
          <div className="mt-1 text-xs text-[#4B5E4D] dark:text-[#9CB0A0]">
            {totalScanned > 0
              ? `${Math.round((healthyCount / totalScanned) * 100)}% of total scans`
              : 'No scans yet'}
          </div>
        </div>

        <div className="rounded-2xl border border-[#DCE7DC] bg-[#FFFFFF] p-5 dark:border-[#1F2E23] dark:bg-[#121C15]">
          <div className="flex items-center justify-between text-xs font-medium text-[#4B5E4D] dark:text-[#9CB0A0]">
            <span>{t(language, 'needingAttention')}</span>
            <AlertTriangle className="h-4 w-4 text-[#D97706] dark:text-[#FBBF24]" aria-hidden="true" />
          </div>
          <div className="mt-3 font-mono text-3xl font-semibold tabular-nums text-[#B45309] dark:text-[#FCD34D]">
            {attentionCount}
          </div>
          <div className="mt-1 text-xs text-[#4B5E4D] dark:text-[#9CB0A0]">
            <span className="font-mono tabular-nums">{highConcernCount}</span> high concern
          </div>
        </div>

        <div className="rounded-2xl border border-[#DCE7DC] bg-[#FFFFFF] p-5 dark:border-[#1F2E23] dark:bg-[#121C15]">
          <div className="flex items-center justify-between text-xs font-medium text-[#4B5E4D] dark:text-[#9CB0A0]">
            <span>{t(language, 'pendingReminders')}</span>
            <CalendarClock className="h-4 w-4 text-[#1B5E20] dark:text-[#81C784]" aria-hidden="true" />
          </div>
          <div className="mt-3 font-mono text-3xl font-semibold tabular-nums text-[#142216] dark:text-[#EFF5F0]">
            {pendingTasks.length}
          </div>
          <div className="mt-1 text-xs text-[#4B5E4D] dark:text-[#9CB0A0]">
            <span className="font-mono tabular-nums">
              {tasks.filter((tk) => tk.completed).length}
            </span>{' '}
            completed
          </div>
        </div>
      </div>

      {/* Empty State Banner when no scans exist */}
      {totalScanned === 0 ? (
        <div className="mt-8 rounded-2xl border border-[#DCE7DC] bg-[#FFFFFF] p-10 text-center dark:border-[#1F2E23] dark:bg-[#121C15]">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#DFF3E3] text-[#1B5E20] dark:bg-[#1B3320] dark:text-[#81C784]">
            <Activity className="h-7 w-7" aria-hidden="true" />
          </div>
          <h2 className="mt-4 font-display text-xl font-bold text-[#142216] dark:text-[#EFF5F0]">
            {t(language, 'emptyDashboardTitle')}
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-[#4B5E4D] dark:text-[#9CB0A0]">
            {t(language, 'emptyDashboardDesc')}
          </p>
          <button
            type="button"
            onClick={() => onNavigate('scanner')}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#1B5E20] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#144718] dark:bg-[#2E7D32]"
          >
            <Camera className="h-4 w-4" aria-hidden="true" />
            <span>{t(language, 'startScan')}</span>
          </button>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Weekly Activity Bar Chart */}
          <div className="rounded-2xl border border-[#DCE7DC] bg-[#FFFFFF] p-6 dark:border-[#1F2E23] dark:bg-[#121C15] lg:col-span-7">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-semibold text-[#142216] dark:text-[#EFF5F0]">
                {t(language, 'weeklyActivity')}
              </h2>
              <div className="flex items-center gap-4 text-xs text-[#4B5E4D] dark:text-[#9CB0A0]">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-xs bg-[#2E7D32] dark:bg-[#66BB6A]" />
                  Healthy
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-xs bg-[#D97706] dark:bg-[#FBBF24]" />
                  Flagged
                </span>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-7 items-end gap-3 pt-4">
              {days.map((day) => {
                const healthyH = Math.round((day.healthy / maxDayTotal) * 140);
                const flaggedH = Math.round((day.flagged / maxDayTotal) * 140);
                return (
                  <div key={day.dateKey} className="flex flex-col items-center gap-2">
                    <div className="font-mono text-xs tabular-nums text-[#4B5E4D] dark:text-[#9CB0A0]">
                      {day.total}
                    </div>
                    <div className="flex h-[144px] w-full max-w-[36px] flex-col justify-end overflow-hidden rounded-lg bg-[#F1F6F1] dark:bg-[#18261B]">
                      {day.flagged > 0 && (
                        <div
                          style={{ height: `${Math.max(8, flaggedH)}px` }}
                          className="w-full bg-[#D97706] dark:bg-[#FBBF24]"
                          title={`${day.flagged} needing attention`}
                        />
                      )}
                      {day.healthy > 0 && (
                        <div
                          style={{ height: `${Math.max(8, healthyH)}px` }}
                          className="w-full bg-[#2E7D32] dark:bg-[#66BB6A]"
                          title={`${day.healthy} healthy`}
                        />
                      )}
                    </div>
                    <span className="text-xs font-medium text-[#4B5E4D] dark:text-[#9CB0A0]">
                      {day.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Health Breakdown Progress Bars */}
          <div className="rounded-2xl border border-[#DCE7DC] bg-[#FFFFFF] p-6 dark:border-[#1F2E23] dark:bg-[#121C15] lg:col-span-5">
            <h2 className="font-display text-lg font-semibold text-[#142216] dark:text-[#EFF5F0]">
              {t(language, 'healthBreakdown')}
            </h2>

            <div className="mt-6 space-y-5">
              {[
                {
                  label: t(language, 'statusHealthy'),
                  count: healthyCount,
                  color: 'bg-[#2E7D32] dark:bg-[#66BB6A]',
                },
                {
                  label: t(language, 'statusAttention'),
                  count: scans.filter((s) => s.analysis.status === 'Needs Attention').length,
                  color: 'bg-[#D97706] dark:bg-[#FBBF24]',
                },
                {
                  label: t(language, 'statusConcern'),
                  count: highConcernCount,
                  color: 'bg-[#DC2626] dark:bg-[#F87171]',
                },
              ].map((row) => {
                const pct = totalScanned > 0 ? Math.round((row.count / totalScanned) * 100) : 0;
                return (
                  <div key={row.label}>
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-medium text-[#142216] dark:text-[#EFF5F0]">
                        {row.label}
                      </span>
                      <span className="font-mono text-xs tabular-nums text-[#4B5E4D] dark:text-[#9CB0A0]">
                        {row.count} ({pct}%)
                      </span>
                    </div>
                    <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-[#F1F6F1] dark:bg-[#18261B]">
                      <div
                        className={`h-full rounded-full ${row.color}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-8 rounded-xl border border-[#E6EFE6] bg-[#F8FAF5] p-4 dark:border-[#1F2E23] dark:bg-[#0E1710]">
              <div className="flex items-center justify-between text-xs text-[#4B5E4D] dark:text-[#9CB0A0]">
                <span>Average Foliage Health Score</span>
                <span className="font-mono text-sm font-semibold tabular-nums text-[#1B5E20] dark:text-[#81C784]">
                  {avgHealthScore} / 100
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Bottom Grid: Recent Scans & Care Reminders */}
      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Recent Scans */}
        <div className="rounded-2xl border border-[#DCE7DC] bg-[#FFFFFF] p-6 dark:border-[#1F2E23] dark:bg-[#121C15] lg:col-span-7">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold text-[#142216] dark:text-[#EFF5F0]">
              {t(language, 'recentScans')}
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('history')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#1B5E20] hover:underline dark:text-[#81C784]"
            >
              <span>View all</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>

          {scans.length === 0 ? (
            <p className="mt-4 text-sm text-[#4B5E4D] dark:text-[#9CB0A0]">
              No scans saved yet. Run your first scan in Plant Scanner.
            </p>
          ) : (
            <div className="mt-4 divide-y divide-[#E6EFE6] dark:divide-[#1F2E23]">
              {scans.slice(0, 5).map((scan) => (
                <button
                  key={scan.id}
                  type="button"
                  onClick={() => onSelectScan(scan)}
                  className="flex w-full items-center justify-between gap-4 py-3 text-left transition-colors hover:bg-[#F8FAF5] dark:hover:bg-[#17241A]"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <img
                      src={scan.imageDataUrl}
                      alt={scan.analysis.plantName}
                      className="h-11 w-11 shrink-0 rounded-lg border border-[#DCE7DC] object-cover dark:border-[#1F2E23]"
                    />
                    <div className="min-w-0">
                      <div className="truncate text-sm font-semibold text-[#142216] dark:text-[#EFF5F0]">
                        {scan.analysis.plantName}
                      </div>
                      <div className="truncate text-xs text-[#4B5E4D] dark:text-[#9CB0A0]">
                        {scan.analysis.detectedDisease} ·{' '}
                        {new Date(scan.createdAt).toLocaleDateString()}
                      </div>
                    </div>
                  </div>
                  <div className="shrink-0 text-right">
                    <div className="font-mono text-sm font-semibold tabular-nums text-[#142216] dark:text-[#EFF5F0]">
                      {scan.analysis.healthScore}/100
                    </div>
                    <div
                      className={`text-xs font-medium ${
                        scan.analysis.status === 'Healthy'
                          ? 'text-[#1B5E20] dark:text-[#81C784]'
                          : scan.analysis.status === 'Needs Attention'
                          ? 'text-[#B45309] dark:text-[#FCD34D]'
                          : 'text-[#991B1B] dark:text-[#FCA5A5]'
                      }`}
                    >
                      {scan.analysis.status}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Upcoming Care Reminders */}
        <div className="rounded-2xl border border-[#DCE7DC] bg-[#FFFFFF] p-6 dark:border-[#1F2E23] dark:bg-[#121C15] lg:col-span-5">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold text-[#142216] dark:text-[#EFF5F0]">
              {t(language, 'careReminders')}
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('care')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#1B5E20] hover:underline dark:text-[#81C784]"
            >
              <span>Manage calendar</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>

          {pendingTasks.length === 0 ? (
            <div className="mt-4 text-sm text-[#4B5E4D] dark:text-[#9CB0A0]">
              No pending care tasks. Add watering or fertilizing tasks in Plant Care.
            </div>
          ) : (
            <ul className="mt-4 space-y-2.5">
              {pendingTasks.slice(0, 5).map((task) => (
                <li
                  key={task.id}
                  className="flex items-start justify-between gap-3 rounded-xl border border-[#E6EFE6] bg-[#F8FAF5] p-3 dark:border-[#1F2E23] dark:bg-[#0E1710]"
                >
                  <label className="flex cursor-pointer items-start gap-2.5">
                    <input
                      type="checkbox"
                      checked={task.completed}
                      onChange={() => onToggleTask(task.id)}
                      className="mt-1 h-4 w-4 rounded border-[#C5D8C6] accent-[#1B5E20]"
                    />
                    <div>
                      <div className="text-sm font-medium text-[#142216] dark:text-[#EFF5F0]">
                        {task.title}
                      </div>
                      <div className="text-xs text-[#4B5E4D] dark:text-[#9CB0A0]">
                        {task.plantName} · {task.category} ·{' '}
                        <span className="font-mono tabular-nums">{task.dueDate}</span>
                      </div>
                    </div>
                  </label>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
