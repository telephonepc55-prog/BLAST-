import React, { useEffect, useState } from 'react';
import {
  BookmarkCheck,
  BookmarkPlus,
  CalendarClock,
  Check,
  ListChecks,
  Loader2,
  Plus,
  Trash2,
} from 'lucide-react';
import { useWorkspace } from '../contexts/WorkspaceContext';
import { sortWorkspaceTasks } from '../lib/decisionLogic';
import { callDailyApi } from '../services/aiClient';
import { DailyAssistantResult } from '../types/blast';
import { TransparencyPanel } from './TransparencyPanel';

export function DailyView() {
  const {
    language,
    t,
    tasks,
    addTask,
    toggleTask,
    deleteTask,
    saveDecision,
    openedDecision,
    setOpenedDecision,
  } = useWorkspace();

  const [goal, setGoal] = useState('');
  const [planResult, setPlanResult] = useState<DailyAssistantResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState(false);
  const [addedSuggested, setAddedSuggested] = useState(false);

  const [taskTitle, setTaskTitle] = useState('');
  const [taskPriority, setTaskPriority] = useState<'low' | 'medium' | 'high'>('medium');
  const [taskCategory, setTaskCategory] = useState('Daily');
  const [taskDueDate, setTaskDueDate] = useState('');

  useEffect(() => {
    if (openedDecision && openedDecision.kind === 'daily') {
      const savedPlan = openedDecision.data?.result as DailyAssistantResult | undefined;
      if (savedPlan) {
        setPlanResult(savedPlan);
      }
      setOpenedDecision(null);
    }
  }, [openedDecision, setOpenedDecision]);

  const sortedTasks = sortWorkspaceTasks(tasks);

  async function handleGeneratePlan(e: React.FormEvent) {
    e.preventDefault();
    if (!goal.trim()) {
      setError('Please describe your goal or everyday problem.');
      return;
    }
    setError(null);
    setSavedNotice(false);
    setAddedSuggested(false);
    setLoading(true);
    try {
      const res = await callDailyApi({
        goal: goal.trim(),
        existingTasks: tasks.slice(0, 12).map((item) => item.title),
        language,
      });
      setPlanResult(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to generate plan.');
    } finally {
      setLoading(false);
    }
  }

  async function handleAddTask(e: React.FormEvent) {
    e.preventDefault();
    if (!taskTitle.trim()) return;
    await addTask({
      title: taskTitle.trim(),
      notes: '',
      priority: taskPriority,
      category: taskCategory.trim() || 'Daily',
      dueDate: taskDueDate,
    });
    setTaskTitle('');
    setTaskDueDate('');
  }

  async function handleImportSuggestedTasks() {
    if (!planResult || planResult.suggestedTasks.length === 0) return;
    for (const st of planResult.suggestedTasks) {
      await addTask(st);
    }
    setAddedSuggested(true);
  }

  async function handleSavePlan() {
    if (!planResult) return;
    await saveDecision({
      kind: 'daily',
      title: planResult.title,
      summary: planResult.summary,
      data: { result: planResult },
    });
    setSavedNotice(true);
  }

  const priorityLabel = (p: 'low' | 'medium' | 'high') =>
    p === 'high'
      ? t.common.priorityHigh
      : p === 'medium'
      ? t.common.priorityMedium
      : t.common.priorityLow;

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-5">
        <div className="space-y-1 max-w-2xl">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">{t.daily.title}</h1>
          <p className="text-sm text-slate-600 leading-relaxed">{t.daily.subtitle}</p>
        </div>
        {planResult && (
          <button
            type="button"
            onClick={() => void handleSavePlan()}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium border border-slate-200 bg-white text-slate-800 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
          >
            {savedNotice ? (
              <>
                <BookmarkCheck className="w-4 h-4 text-emerald-700" aria-hidden="true" />
                <span>{t.header.saved}</span>
              </>
            ) : (
              <>
                <BookmarkPlus className="w-4 h-4 text-slate-600" aria-hidden="true" />
                <span>{t.header.saveToWorkspace}</span>
              </>
            )}
          </button>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-12 items-start">
        <div className="lg:col-span-7 space-y-6">
          <form
            onSubmit={(e) => void handleGeneratePlan(e)}
            className="bg-white border border-slate-200 rounded-xl p-5 space-y-4"
          >
            <div className="space-y-1.5">
              <label
                htmlFor="daily-goal-input"
                className="block text-xs font-semibold text-slate-700"
              >
                {t.daily.goalLabel}
              </label>
              <textarea
                id="daily-goal-input"
                rows={3}
                value={goal}
                onChange={(e) => setGoal(e.target.value)}
                placeholder={t.daily.goalPlaceholder}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
              />
            </div>

            {error && (
              <p role="alert" className="text-xs text-rose-700">
                {t.common.errorPrefix} {error}
              </p>
            )}

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={loading}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors whitespace-nowrap shrink-0"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                    <span>{t.daily.generating}</span>
                  </>
                ) : (
                  <>
                    <CalendarClock className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{t.daily.generatePlan}</span>
                  </>
                )}
              </button>
            </div>
          </form>

          {planResult && (
            <div className="space-y-5" data-testid="daily-plan-results">
              <section className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
                <div className="space-y-1">
                  <h2 className="text-lg font-semibold text-slate-900">{planResult.title}</h2>
                  <p className="text-sm text-slate-600 leading-relaxed">{planResult.summary}</p>
                </div>

                {planResult.planSteps.length > 0 && (
                  <div className="space-y-3 pt-2 border-t border-slate-100">
                    <h3 className="text-xs font-semibold text-slate-700">
                      {t.daily.planStepsTitle}
                    </h3>
                    <ol className="space-y-3">
                      {planResult.planSteps.map((step) => (
                        <li
                          key={step.stepNumber}
                          className="border border-slate-200 rounded-lg p-3.5 space-y-1"
                        >
                          <div className="flex items-baseline justify-between gap-3">
                            <span className="text-sm font-semibold text-slate-900">
                              {String(step.stepNumber).padStart(2, '0')}. {step.title}
                            </span>
                            <span className="text-xs font-mono text-slate-500 tabular-nums shrink-0">
                              {step.timeframe}
                            </span>
                          </div>
                          <p className="text-xs text-slate-600 leading-relaxed">{step.detail}</p>
                        </li>
                      ))}
                    </ol>
                  </div>
                )}

                {planResult.practicalSuggestions.length > 0 && (
                  <div className="space-y-2 pt-3 border-t border-slate-100">
                    <h3 className="text-xs font-semibold text-slate-700">
                      {t.daily.suggestionsTitle}
                    </h3>
                    <ul className="space-y-1.5 text-xs text-slate-700">
                      {planResult.practicalSuggestions.map((s, idx) => (
                        <li key={idx}>• {s}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {planResult.suggestedTasks.length > 0 && (
                  <div className="pt-3 border-t border-slate-100 flex justify-end">
                    <button
                      type="button"
                      disabled={addedSuggested}
                      onClick={() => void handleImportSuggestedTasks()}
                      className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium bg-slate-900 text-white rounded-lg hover:bg-slate-800 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0"
                    >
                      <ListChecks className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>
                        {addedSuggested ? t.header.saved : t.daily.addSuggestedTasks}
                      </span>
                    </button>
                  </div>
                )}
              </section>

              <TransparencyPanel transparency={planResult.transparency} compact />
            </div>
          )}
        </div>

        <section className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-3">
            <h2 className="text-base font-semibold text-slate-900">{t.daily.tasksHeading}</h2>
            <span className="text-xs font-mono text-slate-500 tabular-nums">
              {sortedTasks.filter((item) => !item.completed).length} / {sortedTasks.length}
            </span>
          </div>

          <form onSubmit={(e) => void handleAddTask(e)} className="space-y-2.5">
            <label htmlFor="daily-add-task" className="sr-only">
              {t.daily.addTaskPlaceholder}
            </label>
            <input
              id="daily-add-task"
              type="text"
              value={taskTitle}
              onChange={(e) => setTaskTitle(e.target.value)}
              placeholder={t.daily.addTaskPlaceholder}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
            />
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              <select
                aria-label={t.daily.priorityLabel}
                value={taskPriority}
                onChange={(e) =>
                  setTaskPriority(e.target.value as 'low' | 'medium' | 'high')
                }
                className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-800"
              >
                <option value="high">{t.common.priorityHigh}</option>
                <option value="medium">{t.common.priorityMedium}</option>
                <option value="low">{t.common.priorityLow}</option>
              </select>
              <input
                aria-label={t.daily.categoryLabel}
                type="text"
                value={taskCategory}
                onChange={(e) => setTaskCategory(e.target.value)}
                className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs text-slate-800"
              />
              <input
                aria-label={t.daily.dueDateLabel}
                type="date"
                value={taskDueDate}
                onChange={(e) => setTaskDueDate(e.target.value)}
                className="col-span-2 sm:col-span-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-mono text-slate-800"
              />
            </div>
            <button
              type="submit"
              disabled={!taskTitle.trim()}
              className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold bg-slate-900 text-white rounded-lg hover:bg-slate-800 disabled:opacity-40 transition-colors"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t.daily.addTaskBtn}</span>
            </button>
          </form>

          {sortedTasks.length === 0 ? (
            <p className="text-xs text-slate-500 py-4 text-center">{t.daily.emptyTasks}</p>
          ) : (
            <ul className="divide-y divide-slate-100" data-testid="daily-task-list">
              {sortedTasks.map((task) => (
                <li key={task.id} className="py-3 flex items-start gap-3">
                  <button
                    type="button"
                    aria-label={`Toggle "${task.title}"`}
                    onClick={() => void toggleTask(task.id, !task.completed)}
                    className={`mt-0.5 w-5 h-5 rounded border flex items-center justify-center shrink-0 transition-colors ${
                      task.completed
                        ? 'bg-blue-600 border-blue-600 text-white'
                        : 'border-slate-300 bg-white hover:border-blue-500'
                    }`}
                  >
                    {task.completed && <Check className="w-3 h-3" aria-hidden="true" />}
                  </button>
                  <div className="flex-1 min-w-0 space-y-0.5">
                    <p
                      dir="auto"
                      className={`text-sm ${
                        task.completed ? 'line-through text-slate-400' : 'text-slate-900 font-medium'
                      }`}
                    >
                      {task.title}
                    </p>
                    {task.notes && (
                      <p dir="auto" className="text-xs text-slate-600 leading-relaxed">
                        {task.notes}
                      </p>
                    )}
                    <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-500">
                      <span>{priorityLabel(task.priority)}</span>
                      <span aria-hidden="true">·</span>
                      <span>{task.category}</span>
                      {task.dueDate && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono tabular-nums">{task.dueDate}</span>
                        </>
                      )}
                    </div>
                  </div>
                  <button
                    type="button"
                    aria-label={`Delete "${task.title}"`}
                    onClick={() => void deleteTask(task.id)}
                    className="p-1.5 text-slate-400 hover:text-rose-700 rounded-md transition-colors shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
