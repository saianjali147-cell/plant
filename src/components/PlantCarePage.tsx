import { useEffect, useState, type FormEvent } from 'react';
import {
  BookOpen,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Droplets,
  Plus,
  Scissors,
  Search,
  Sprout,
  Sun,
  Trash2,
} from 'lucide-react';
import { PLANT_LIBRARY } from '../data/plantLibrary';
import type { CareCategory, CareFrequency, CareTask, Language } from '../types';
import { t } from '../i18n/translations';
import { toLocalDateKey } from '../services/storageService';

interface PlantCarePageProps {
  language: Language;
  tasks: CareTask[];
  initialTab?: 'calendar' | 'library';
  onTabChange?: (tab: 'calendar' | 'library') => void;
  onAddTask: (task: {
    plantName: string;
    category: CareCategory;
    title: string;
    dueDate: string;
    frequency: CareFrequency;
    notes?: string;
  }) => void;
  onToggleTask: (taskId: string) => void;
  onDeleteTask: (taskId: string) => void;
  onNotify: (type: 'success' | 'error' | 'info', message: string) => void;
}

export function PlantCarePage({
  language,
  tasks,
  initialTab = 'calendar',
  onTabChange,
  onAddTask,
  onToggleTask,
  onDeleteTask,
  onNotify,
}: PlantCarePageProps) {
  const [activeTab, setActiveTab] = useState<'calendar' | 'library'>(initialTab);
  const [weekOffset, setWeekOffset] = useState(0);
  const [categoryFilter, setCategoryFilter] = useState<'All' | CareCategory>('All');

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  const handleSetTab = (tab: 'calendar' | 'library') => {
    setActiveTab(tab);
    onTabChange?.(tab);
  };

  // Task form state
  const todayStr = toLocalDateKey();
  const [plantName, setPlantName] = useState('');
  const [category, setCategory] = useState<CareCategory>('Watering');
  const [title, setTitle] = useState('');
  const [dueDate, setDueDate] = useState(todayStr);
  const [frequency, setFrequency] = useState<CareFrequency>('Weekly');
  const [notes, setNotes] = useState('');
  const [formError, setFormError] = useState('');

  // Library search state
  const [libraryQuery, setLibraryQuery] = useState('');
  const [libraryCategory, setLibraryCategory] = useState<string>('All');
  const [libraryImgFailed, setLibraryImgFailed] = useState(false);

  const handleCreateTask = (e: FormEvent) => {
    e.preventDefault();
    setFormError('');
    if (!plantName.trim()) {
      setFormError('Please enter a plant name.');
      return;
    }
    if (!title.trim()) {
      setFormError('Please describe the care activity.');
      return;
    }
    if (!dueDate) {
      setFormError('Please choose a due date.');
      return;
    }
    onAddTask({
      plantName: plantName.trim(),
      category,
      title: title.trim(),
      dueDate,
      frequency,
      notes: notes.trim() || undefined,
    });
    setPlantName('');
    setTitle('');
    setNotes('');
    onNotify('success', 'Care activity added to your calendar.');
  };

  // Compute 7 days for weekly view
  const startOfWeek = new Date();
  startOfWeek.setDate(startOfWeek.getDate() - startOfWeek.getDay() + weekOffset * 7);
  const weekDays = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(startOfWeek);
    d.setDate(startOfWeek.getDate() + i);
    const iso = toLocalDateKey(d);
    return {
      iso,
      dayName: d.toLocaleDateString(undefined, { weekday: 'short' }),
      dayNum: d.getDate(),
      month: d.toLocaleDateString(undefined, { month: 'short' }),
      isToday: iso === todayStr,
    };
  });

  const filteredTasks = tasks.filter(
    (tk) => categoryFilter === 'All' || tk.category === categoryFilter
  );

  const filteredPlants = PLANT_LIBRARY.filter((plant) => {
    const matchesCat = libraryCategory === 'All' || plant.category === libraryCategory;
    const q = libraryQuery.trim().toLowerCase();
    if (!q) return matchesCat;
    return (
      matchesCat &&
      (plant.commonName.toLowerCase().includes(q) ||
        plant.commonNameTe.includes(q) ||
        plant.scientificName.toLowerCase().includes(q) ||
        plant.commonDiseases.some((d) => d.toLowerCase().includes(q)))
    );
  });

  const categoryIcon = (cat: CareCategory) => {
    switch (cat) {
      case 'Watering':
        return <Droplets className="h-3.5 w-3.5 text-[#1B5E20] dark:text-[#81C784]" />;
      case 'Fertilizer':
        return <Sprout className="h-3.5 w-3.5 text-[#1B5E20] dark:text-[#81C784]" />;
      case 'Sunlight':
        return <Sun className="h-3.5 w-3.5 text-[#B45309] dark:text-[#FBBF24]" />;
      case 'Pruning':
        return <Scissors className="h-3.5 w-3.5 text-[#1B5E20] dark:text-[#81C784]" />;
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-[#142216] dark:text-[#EFF5F0]">
            {t(language, 'careTitle')}
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-[#4B5E4D] dark:text-[#9CB0A0]">
            {t(language, 'careSubtitle')}
          </p>
        </div>

        {/* Segmented Control */}
        <div className="inline-flex shrink-0 rounded-xl border border-[#DCE7DC] bg-[#FFFFFF] p-1 dark:border-[#1F2E23] dark:bg-[#121C15]">
          <button
            type="button"
            onClick={() => handleSetTab('calendar')}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold whitespace-nowrap transition-colors ${
              activeTab === 'calendar'
                ? 'bg-[#1B5E20] text-white dark:bg-[#2E7D32]'
                : 'text-[#4B5E4D] hover:text-[#142216] dark:text-[#9CB0A0] dark:hover:text-[#EFF5F0]'
            }`}
          >
            <CalendarDays className="h-4 w-4" aria-hidden="true" />
            <span>{t(language, 'tabCalendar')}</span>
          </button>
          <button
            type="button"
            onClick={() => handleSetTab('library')}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold whitespace-nowrap transition-colors ${
              activeTab === 'library'
                ? 'bg-[#1B5E20] text-white dark:bg-[#2E7D32]'
                : 'text-[#4B5E4D] hover:text-[#142216] dark:text-[#9CB0A0] dark:hover:text-[#EFF5F0]'
            }`}
          >
            <BookOpen className="h-4 w-4" aria-hidden="true" />
            <span>{t(language, 'tabLibrary')}</span>
          </button>
        </div>
      </div>

      {activeTab === 'calendar' ? (
        <div className="mt-8 space-y-8">
          {/* Weekly Calendar Strip */}
          <div className="rounded-2xl border border-[#DCE7DC] bg-[#FFFFFF] p-6 dark:border-[#1F2E23] dark:bg-[#121C15]">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <h2 className="font-display text-lg font-semibold text-[#142216] dark:text-[#EFF5F0]">
                Weekly Care Schedule
              </h2>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setWeekOffset((w) => w - 1)}
                  aria-label="Previous week"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#DCE7DC] text-[#142216] hover:bg-[#F8FAF5] dark:border-[#1F2E23] dark:text-[#EFF5F0] dark:hover:bg-[#17241A]"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setWeekOffset(0)}
                  className="rounded-lg border border-[#DCE7DC] px-3 py-1.5 text-xs font-medium text-[#142216] hover:bg-[#F8FAF5] dark:border-[#1F2E23] dark:text-[#EFF5F0] dark:hover:bg-[#17241A]"
                >
                  This Week
                </button>
                <button
                  type="button"
                  onClick={() => setWeekOffset((w) => w + 1)}
                  aria-label="Next week"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#DCE7DC] text-[#142216] hover:bg-[#F8FAF5] dark:border-[#1F2E23] dark:text-[#EFF5F0] dark:hover:bg-[#17241A]"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-7">
              {weekDays.map((day) => {
                const dayTasks = filteredTasks.filter((tk) => tk.dueDate === day.iso);
                return (
                  <div
                    key={day.iso}
                    className={`min-h-[150px] rounded-xl border p-3 ${
                      day.isToday
                        ? 'border-[#1B5E20] bg-[#DFF3E3]/40 dark:border-[#66BB6A] dark:bg-[#172A1C]'
                        : 'border-[#E6EFE6] bg-[#F8FAF5] dark:border-[#1F2E23] dark:bg-[#0E1710]'
                    }`}
                  >
                    <div className="flex items-baseline justify-between border-b border-[#DCE7DC] pb-2 dark:border-[#1F2E23]">
                      <span className="text-xs font-semibold text-[#142216] dark:text-[#EFF5F0]">
                        {day.dayName}
                      </span>
                      <span className="font-mono text-xs tabular-nums text-[#4B5E4D] dark:text-[#9CB0A0]">
                        {day.month} {day.dayNum}
                      </span>
                    </div>

                    <div className="mt-2.5 space-y-2">
                      {dayTasks.length === 0 ? (
                        <p className="text-[11px] text-[#6B7E6D] dark:text-[#758A79]">
                          No tasks
                        </p>
                      ) : (
                        dayTasks.map((tk) => (
                          <div
                            key={tk.id}
                            className={`rounded-lg border p-2 text-xs ${
                              tk.completed
                                ? 'border-[#DCE7DC] bg-[#FFFFFF]/60 opacity-60 dark:border-[#1F2E23] dark:bg-[#121C15]/60'
                                : 'border-[#DCE7DC] bg-[#FFFFFF] dark:border-[#243628] dark:bg-[#121C15]'
                            }`}
                          >
                            <div className="flex items-start justify-between gap-1.5">
                              <button
                                type="button"
                                onClick={() => onToggleTask(tk.id)}
                                className={`text-left font-medium ${
                                  tk.completed
                                    ? 'line-through text-[#4B5E4D]'
                                    : 'text-[#142216] dark:text-[#EFF5F0]'
                                }`}
                              >
                                {tk.title}
                              </button>
                            </div>
                            <div className="mt-1 flex items-center gap-1 text-[11px] text-[#4B5E4D] dark:text-[#9CB0A0]">
                              {categoryIcon(tk.category)}
                              <span className="truncate">{tk.plantName}</span>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Add Task Form + All Tasks List */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <form
              onSubmit={handleCreateTask}
              className="rounded-2xl border border-[#DCE7DC] bg-[#FFFFFF] p-6 dark:border-[#1F2E23] dark:bg-[#121C15] lg:col-span-5"
            >
              <h2 className="font-display text-lg font-semibold text-[#142216] dark:text-[#EFF5F0]">
                {t(language, 'addTaskTitle')}
              </h2>

              <div className="mt-4 space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-[#394A3B] dark:text-[#B4C5B7]">
                    Plant Name
                  </label>
                  <input
                    type="text"
                    value={plantName}
                    onChange={(e) => setPlantName(e.target.value)}
                    placeholder="e.g., Balcony Tomato, Monstera"
                    className="mt-1.5 w-full rounded-xl border border-[#DCE7DC] bg-[#F8FAF5] px-3.5 py-2.5 text-sm text-[#142216] focus:border-[#1B5E20] focus:outline-none dark:border-[#243628] dark:bg-[#0E1710] dark:text-[#EFF5F0]"
                  />
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-[#394A3B] dark:text-[#B4C5B7]">
                      Category
                    </label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value as CareCategory)}
                      className="mt-1.5 w-full rounded-xl border border-[#DCE7DC] bg-[#F8FAF5] px-3 py-2.5 text-sm text-[#142216] focus:border-[#1B5E20] focus:outline-none dark:border-[#243628] dark:bg-[#0E1710] dark:text-[#EFF5F0]"
                    >
                      <option value="Watering">Watering</option>
                      <option value="Fertilizer">Fertilizer</option>
                      <option value="Sunlight">Sunlight</option>
                      <option value="Pruning">Pruning</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#394A3B] dark:text-[#B4C5B7]">
                      Frequency
                    </label>
                    <select
                      value={frequency}
                      onChange={(e) => setFrequency(e.target.value as CareFrequency)}
                      className="mt-1.5 w-full rounded-xl border border-[#DCE7DC] bg-[#F8FAF5] px-3 py-2.5 text-sm text-[#142216] focus:border-[#1B5E20] focus:outline-none dark:border-[#243628] dark:bg-[#0E1710] dark:text-[#EFF5F0]"
                    >
                      <option value="Once">Once</option>
                      <option value="Daily">Daily</option>
                      <option value="Weekly">Weekly</option>
                      <option value="Biweekly">Biweekly</option>
                      <option value="Monthly">Monthly</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#394A3B] dark:text-[#B4C5B7]">
                    Activity Title
                  </label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g., Deep soil watering & check lower leaves"
                    className="mt-1.5 w-full rounded-xl border border-[#DCE7DC] bg-[#F8FAF5] px-3.5 py-2.5 text-sm text-[#142216] focus:border-[#1B5E20] focus:outline-none dark:border-[#243628] dark:bg-[#0E1710] dark:text-[#EFF5F0]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#394A3B] dark:text-[#B4C5B7]">
                    Due Date
                  </label>
                  <input
                    type="date"
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-[#DCE7DC] bg-[#F8FAF5] px-3.5 py-2.5 text-sm text-[#142216] focus:border-[#1B5E20] focus:outline-none dark:border-[#243628] dark:bg-[#0E1710] dark:text-[#EFF5F0]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#394A3B] dark:text-[#B4C5B7]">
                    Notes (Optional)
                  </label>
                  <textarea
                    rows={2}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Add organic compost dosage or sunlight exposure reminder"
                    className="mt-1.5 w-full rounded-xl border border-[#DCE7DC] bg-[#F8FAF5] px-3.5 py-2 text-sm text-[#142216] focus:border-[#1B5E20] focus:outline-none dark:border-[#243628] dark:bg-[#0E1710] dark:text-[#EFF5F0]"
                  />
                </div>

                {formError && (
                  <p className="text-xs font-medium text-[#991B1B] dark:text-[#FCA5A5]">
                    {formError}
                  </p>
                )}

                <button
                  type="submit"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#1B5E20] px-4 py-3 text-sm font-semibold text-white hover:bg-[#144718] dark:bg-[#2E7D32] dark:hover:bg-[#388E3C]"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  <span>{t(language, 'saveTask')}</span>
                </button>
              </div>
            </form>

            {/* Task Management List */}
            <div className="rounded-2xl border border-[#DCE7DC] bg-[#FFFFFF] p-6 dark:border-[#1F2E23] dark:bg-[#121C15] lg:col-span-7">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-display text-lg font-semibold text-[#142216] dark:text-[#EFF5F0]">
                  All Care Tasks ({filteredTasks.length})
                </h2>

                <div className="flex flex-wrap items-center gap-1 rounded-lg bg-[#F1F6F1] p-1 dark:bg-[#18261B]">
                  {(['All', 'Watering', 'Fertilizer', 'Sunlight', 'Pruning'] as const).map(
                    (cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setCategoryFilter(cat)}
                        className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                          categoryFilter === cat
                            ? 'bg-[#FFFFFF] text-[#1B5E20] shadow-xs dark:bg-[#223526] dark:text-[#81C784]'
                            : 'text-[#4B5E4D] hover:text-[#142216] dark:text-[#9CB0A0]'
                        }`}
                      >
                        {cat}
                      </button>
                    )
                  )}
                </div>
              </div>

              {filteredTasks.length === 0 ? (
                <div className="mt-8 rounded-xl border border-dashed border-[#DCE7DC] p-8 text-center text-sm text-[#4B5E4D] dark:border-[#1F2E23] dark:text-[#9CB0A0]">
                  No care tasks scheduled in this filter. Use the form on the left to add watering, fertilizer, sunlight, or pruning reminders.
                </div>
              ) : (
                <ul className="mt-5 divide-y divide-[#E6EFE6] dark:divide-[#1F2E23]">
                  {filteredTasks.map((tk) => (
                    <li key={tk.id} className="flex items-start justify-between gap-4 py-3.5">
                      <label className="flex cursor-pointer items-start gap-3">
                        <input
                          type="checkbox"
                          checked={tk.completed}
                          onChange={() => onToggleTask(tk.id)}
                          className="mt-1 h-4 w-4 rounded border-[#C5D8C6] accent-[#1B5E20]"
                        />
                        <div>
                          <div
                            className={`text-sm font-semibold ${
                              tk.completed
                                ? 'line-through text-[#6B7E6D]'
                                : 'text-[#142216] dark:text-[#EFF5F0]'
                            }`}
                          >
                            {tk.title}
                          </div>
                          <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-[#4B5E4D] dark:text-[#9CB0A0]">
                            <span>{tk.plantName}</span>
                            <span aria-hidden="true">·</span>
                            <span className="inline-flex items-center gap-1">
                              {categoryIcon(tk.category)}
                              {tk.category}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono tabular-nums">{tk.dueDate}</span>
                            <span aria-hidden="true">·</span>
                            <span>{tk.frequency}</span>
                          </div>
                          {tk.notes && (
                            <p className="mt-1 text-xs text-[#596D5C] dark:text-[#8DA391]">
                              {tk.notes}
                            </p>
                          )}
                        </div>
                      </label>

                      <button
                        type="button"
                        onClick={() => onDeleteTask(tk.id)}
                        aria-label={`Delete task ${tk.title}`}
                        className="rounded-lg p-1.5 text-[#6B7E6D] hover:bg-[#FEE2E2]/60 hover:text-[#991B1B] dark:hover:bg-[#2B1215] dark:hover:text-[#FCA5A5]"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      ) : (
        /* Searchable Plant Library */
        <div className="mt-8 space-y-6">
          <div className="grid grid-cols-1 items-center gap-6 overflow-hidden rounded-2xl border border-[#DCE7DC] bg-[#FFFFFF] dark:border-[#1F2E23] dark:bg-[#121C15] md:grid-cols-12">
            <div className="p-6 md:col-span-7">
              <h2 className="font-display text-xl font-bold text-[#142216] dark:text-[#EFF5F0]">
                Searchable Botanical Care Library
              </h2>
              <p className="mt-1.5 text-sm text-[#4B5E4D] dark:text-[#9CB0A0]">
                Explore watering schedules, sunlight ranges, soil pH targets, and organic disease prevention for vegetables, field crops, fruit trees, herbs, and indoor plants.
              </p>

              <div className="mt-5 flex flex-col gap-3 sm:flex-row">
                <div className="relative flex-1">
                  <Search
                    className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#4B5E4D]"
                    aria-hidden="true"
                  />
                  <input
                    type="text"
                    value={libraryQuery}
                    onChange={(e) => setLibraryQuery(e.target.value)}
                    placeholder={t(language, 'searchLibraryPlaceholder')}
                    className="w-full rounded-xl border border-[#DCE7DC] bg-[#F8FAF5] py-2.5 pl-10 pr-4 text-sm text-[#142216] focus:border-[#1B5E20] focus:outline-none dark:border-[#243628] dark:bg-[#0E1710] dark:text-[#EFF5F0]"
                  />
                </div>
                <select
                  value={libraryCategory}
                  onChange={(e) => setLibraryCategory(e.target.value)}
                  className="rounded-xl border border-[#DCE7DC] bg-[#F8FAF5] px-3.5 py-2.5 text-sm text-[#142216] focus:border-[#1B5E20] focus:outline-none dark:border-[#243628] dark:bg-[#0E1710] dark:text-[#EFF5F0]"
                >
                  <option value="All">All Categories</option>
                  <option value="Vegetable">Vegetables</option>
                  <option value="Crop">Field Crops</option>
                  <option value="Fruit">Fruits</option>
                  <option value="Houseplant">Houseplants</option>
                  <option value="Herb">Herbs</option>
                </select>
              </div>
            </div>

            <div className="h-48 w-full overflow-hidden bg-[#DFF3E3] md:col-span-5 md:h-full">
              {!libraryImgFailed ? (
                <img
                  src="/src/assets/images/botanical_care_guide_1797603924232.jpg"
                  alt="Gardening tools, terracotta pot, copper watering can, and lush botanical leaves"
                  referrerPolicy="no-referrer"
                  onError={() => setLibraryImgFailed(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full items-center justify-center text-[#1B5E20]">
                  <BookOpen className="h-10 w-10" />
                </div>
              )}
            </div>
          </div>

          {filteredPlants.length === 0 ? (
            <div className="rounded-2xl border border-[#DCE7DC] bg-[#FFFFFF] p-8 text-center text-sm text-[#4B5E4D] dark:border-[#1F2E23] dark:bg-[#121C15] dark:text-[#9CB0A0]">
              No plants matched "{libraryQuery}". Try searching for Tomato, Rice, Chili, Mango, or Monstera.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              {filteredPlants.map((plant) => (
                <article
                  key={plant.id}
                  className="flex flex-col justify-between rounded-2xl border border-[#DCE7DC] bg-[#FFFFFF] p-6 dark:border-[#1F2E23] dark:bg-[#121C15]"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-xs font-medium text-[#1B5E20] dark:text-[#81C784]">
                          {plant.category} · {plant.scientificName}
                        </p>
                        <h3 className="mt-1 font-display text-xl font-bold text-[#142216] dark:text-[#EFF5F0]">
                          {language === 'te' ? `${plant.commonNameTe} (${plant.commonName})` : plant.commonName}
                        </h3>
                      </div>
                      <span className="font-mono text-xs tabular-nums text-[#4B5E4D] dark:text-[#9CB0A0]">
                        pH {plant.soilPh}
                      </span>
                    </div>

                    <dl className="mt-4 grid grid-cols-1 gap-3 border-y border-[#E6EFE6] py-3 text-xs dark:border-[#1F2E23] sm:grid-cols-2">
                      <div>
                        <dt className="font-semibold text-[#142216] dark:text-[#EFF5F0]">Sunlight</dt>
                        <dd className="mt-0.5 text-[#4B5E4D] dark:text-[#9CB0A0]">{plant.sunlight}</dd>
                      </div>
                      <div>
                        <dt className="font-semibold text-[#142216] dark:text-[#EFF5F0]">Watering</dt>
                        <dd className="mt-0.5 text-[#4B5E4D] dark:text-[#9CB0A0]">{plant.watering}</dd>
                      </div>
                    </dl>

                    <div className="mt-4">
                      <p className="text-xs font-semibold text-[#142216] dark:text-[#EFF5F0]">
                        Common Conditions to Watch:
                      </p>
                      <p className="mt-1 text-xs text-[#4B5E4D] dark:text-[#9CB0A0]">
                        {plant.commonDiseases.join(' · ')}
                      </p>
                    </div>

                    <div className="mt-4">
                      <p className="text-xs font-semibold text-[#142216] dark:text-[#EFF5F0]">
                        Organic Prevention Tips:
                      </p>
                      <ul className="mt-1.5 space-y-1 text-xs text-[#4B5E4D] dark:text-[#9CB0A0]">
                        {plant.organicPrevention.map((tip, i) => (
                          <li key={i}>• {tip}</li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="mt-5 pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        onAddTask({
                          plantName: plant.commonName,
                          category: 'Watering',
                          title: `Water ${plant.commonName}`,
                          dueDate: todayStr,
                          frequency: 'Weekly',
                          notes: plant.watering,
                        });
                        onNotify('success', `Watering reminder added for ${plant.commonName}.`);
                      }}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#DCE7DC] px-3 py-1.5 text-xs font-semibold text-[#1B5E20] hover:bg-[#DFF3E3]/50 dark:border-[#243628] dark:text-[#81C784] dark:hover:bg-[#1A291E]"
                    >
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Schedule Watering Reminder</span>
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
