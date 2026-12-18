/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import type {
  CareCategory,
  CareFrequency,
  CareTask,
  Language,
  NotificationToast,
  PageRoute,
  PlantAnalysisResult,
  PlantScanRecord,
  UserProfile,
} from './types';
import {
  addCareTask,
  compressImageForStorage,
  deleteCareTask,
  deleteScanRecord,
  generateId,
  getActiveScopeId,
  getCareTasksForUser,
  getCurrentUser,
  getSavedLanguage,
  getSavedTheme,
  getScansForUser,
  logoutUser,
  saveLanguage,
  saveScanRecord,
  saveTheme,
  toLocalDateKey,
  toggleCareTask,
} from './services/storageService';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { HomePage } from './components/HomePage';
import { PlantScannerPage } from './components/PlantScannerPage';
import { DashboardPage } from './components/DashboardPage';
import { PlantCarePage } from './components/PlantCarePage';
import { AssistantPage } from './components/AssistantPage';
import { HistoryPage } from './components/HistoryPage';
import { AboutPage } from './components/AboutPage';
import { AuthPage } from './components/AuthPage';

export default function App() {
  const [route, setRoute] = useState<PageRoute>('home');
  const [careTab, setCareTab] = useState<'calendar' | 'library'>('calendar');
  const [language, setLanguage] = useState<Language>(() => getSavedLanguage());
  const [theme, setTheme] = useState<'light' | 'dark'>(() => getSavedTheme());
  const [user, setUser] = useState<UserProfile | null>(() => getCurrentUser());

  const scopeId = getActiveScopeId(user);
  const [scans, setScans] = useState<PlantScanRecord[]>(() => getScansForUser(scopeId));
  const [tasks, setTasks] = useState<CareTask[]>(() => getCareTasksForUser(scopeId));
  const [selectedHistoryScan, setSelectedHistoryScan] = useState<PlantScanRecord | null>(null);
  const [assistantContext, setAssistantContext] = useState<PlantAnalysisResult | null>(null);
  const [toasts, setToasts] = useState<NotificationToast[]>([]);

  // Apply Tailwind dark mode class to <html>
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    saveTheme(theme);
  }, [theme]);

  // Persist language choice
  const handleChangeLanguage = (lang: Language) => {
    setLanguage(lang);
    saveLanguage(lang);
  };

  // Refresh scans & tasks whenever active user changes
  useEffect(() => {
    const id = getActiveScopeId(user);
    setScans(getScansForUser(id));
    setTasks(getCareTasksForUser(id));
  }, [user]);

  const notify = (type: NotificationToast['type'], message: string) => {
    const id = generateId('toast');
    setToasts((prev) => [...prev, { id, type, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 4500);
  };

  const handleNavigate = (nextRoute: PageRoute, options?: { openLibrary?: boolean }) => {
    if (nextRoute === 'care') {
      setCareTab(options?.openLibrary ? 'library' : 'calendar');
    }
    if (nextRoute !== 'history') {
      setSelectedHistoryScan(null);
    }
    setRoute(nextRoute);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleScanComplete = async (analysis: PlantAnalysisResult, imageDataUrl: string) => {
    const compressed = await compressImageForStorage(imageDataUrl, 640, 0.72);
    const record: PlantScanRecord = {
      id: generateId('scan'),
      userId: scopeId,
      createdAt: new Date().toISOString(),
      imageDataUrl: compressed,
      analysis,
    };
    const updated = saveScanRecord(record);
    setScans(updated);
  };

  const handleAddCareTask = (input: {
    plantName: string;
    category: CareCategory;
    title: string;
    dueDate: string;
    frequency: CareFrequency;
    notes?: string;
  }) => {
    const newTask: CareTask = {
      id: generateId('task'),
      userId: scopeId,
      plantName: input.plantName,
      category: input.category,
      title: input.title,
      dueDate: input.dueDate,
      frequency: input.frequency,
      notes: input.notes,
      completed: false,
      createdAt: new Date().toISOString(),
    };
    setTasks(addCareTask(newTask));
  };

  const handleAddCareRemindersFromAnalysis = (analysis: PlantAnalysisResult) => {
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(today.getDate() + 1);
    const inThreeDays = new Date(today);
    inThreeDays.setDate(today.getDate() + 3);

    handleAddCareTask({
      plantName: analysis.plantName,
      category: 'Watering',
      title: `Water & inspect ${analysis.plantName}`,
      dueDate: toLocalDateKey(tomorrow),
      frequency: 'Weekly',
      notes: analysis.treatmentRecommendations.watering,
    });

    if (analysis.status !== 'Healthy') {
      handleAddCareTask({
        plantName: analysis.plantName,
        category: 'Pruning',
        title: `Follow-up check: ${analysis.detectedDisease}`,
        dueDate: toLocalDateKey(inThreeDays),
        frequency: 'Once',
        notes: analysis.nextSteps[0] || analysis.treatmentRecommendations.careMethods[0],
      });
    }

    notify('success', `Care reminders added to Plant Care Calendar for ${analysis.plantName}.`);
  };

  const handleToggleTask = (taskId: string) => {
    setTasks(toggleCareTask(taskId, scopeId));
  };

  const handleDeleteTask = (taskId: string) => {
    setTasks(deleteCareTask(taskId, scopeId));
    notify('info', 'Care task removed.');
  };

  const handleDeleteScan = (scanId: string) => {
    setScans(deleteScanRecord(scanId, scopeId));
    if (selectedHistoryScan?.id === scanId) {
      setSelectedHistoryScan(null);
    }
    notify('info', 'Scan record deleted.');
  };

  const handleAuthChange = (nextUser: UserProfile | null) => {
    if (!nextUser) {
      logoutUser();
    }
    setUser(nextUser);
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#F8FAF5] text-[#142216] dark:bg-[#0B120D] dark:text-[#EFF5F0]">
      <Navbar
        currentRoute={route}
        onNavigate={handleNavigate}
        language={language}
        onChangeLanguage={handleChangeLanguage}
        theme={theme}
        onToggleTheme={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
        user={user}
      />

      <main className="flex-1">
        {route === 'home' && <HomePage language={language} onNavigate={handleNavigate} />}

        {route === 'scanner' && (
          <PlantScannerPage
            language={language}
            onScanComplete={(analysis, img) => void handleScanComplete(analysis, img)}
            onAddCareRemindersFromAnalysis={handleAddCareRemindersFromAnalysis}
            onAskAssistantWithAnalysis={(analysis) => {
              setAssistantContext(analysis);
              handleNavigate('assistant');
            }}
            onNotify={notify}
          />
        )}

        {route === 'dashboard' && (
          <DashboardPage
            language={language}
            scans={scans}
            tasks={tasks}
            onNavigate={handleNavigate}
            onSelectScan={(scan) => {
              setSelectedHistoryScan(scan);
              handleNavigate('history');
            }}
            onToggleTask={handleToggleTask}
          />
        )}

        {route === 'care' && (
          <PlantCarePage
            language={language}
            tasks={tasks}
            initialTab={careTab}
            onTabChange={setCareTab}
            onAddTask={handleAddCareTask}
            onToggleTask={handleToggleTask}
            onDeleteTask={handleDeleteTask}
            onNotify={notify}
          />
        )}

        {route === 'assistant' && (
          <AssistantPage
            language={language}
            userId={scopeId}
            activeContextAnalysis={assistantContext}
            onClearContext={() => setAssistantContext(null)}
          />
        )}

        {route === 'history' && (
          <HistoryPage
            language={language}
            scans={scans}
            selectedScan={selectedHistoryScan}
            onSelectScan={setSelectedHistoryScan}
            onDeleteScan={handleDeleteScan}
            onNavigate={handleNavigate}
            onAddCareReminders={handleAddCareRemindersFromAnalysis}
            onAskAssistant={(analysis) => {
              setAssistantContext(analysis);
              handleNavigate('assistant');
            }}
          />
        )}

        {route === 'about' && <AboutPage language={language} onNavigate={handleNavigate} />}

        {route === 'auth' && (
          <AuthPage
            language={language}
            user={user}
            scanCount={scans.length}
            taskCount={tasks.length}
            onAuthChange={handleAuthChange}
            onNotify={notify}
          />
        )}
      </main>

      <Footer
        onNavigate={handleNavigate}
        language={language}
        onChangeLanguage={handleChangeLanguage}
        theme={theme}
        onToggleTheme={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
      />

      {/* Toast Notifications */}
      {toasts.length > 0 && (
        <div
          aria-live="polite"
          className="fixed bottom-4 right-4 z-50 flex max-w-sm flex-col gap-2"
        >
          {toasts.map((toast) => (
            <div
              key={toast.id}
              className={`flex items-start gap-2.5 rounded-xl border px-4 py-3 text-xs font-medium shadow-md ${
                toast.type === 'success'
                  ? 'border-[#A5D6A7] bg-[#FFFFFF] text-[#1B5E20] dark:border-[#2E7D32] dark:bg-[#121C15] dark:text-[#81C784]'
                  : toast.type === 'error'
                  ? 'border-[#FCA5A5] bg-[#FFFFFF] text-[#991B1B] dark:border-[#991B1B] dark:bg-[#121C15] dark:text-[#FCA5A5]'
                  : 'border-[#DCE7DC] bg-[#FFFFFF] text-[#142216] dark:border-[#1F2E23] dark:bg-[#121C15] dark:text-[#EFF5F0]'
              }`}
            >
              {toast.type === 'success' ? (
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              ) : toast.type === 'error' ? (
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              ) : (
                <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              )}
              <span className="flex-1">{toast.message}</span>
              <button
                type="button"
                onClick={() => setToasts((prev) => prev.filter((item) => item.id !== toast.id))}
                aria-label="Dismiss notification"
                className="rounded p-0.5 opacity-70 hover:opacity-100"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
