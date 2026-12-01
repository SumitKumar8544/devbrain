import React, { useState, useEffect } from 'react';
import type { Note, Reminder } from '../types';
import { api } from '../services/api';
import { useToast } from '../context/ToastContext';
import {
  Bell,
  Plus,
  Trash2,
  CheckCircle2,
  Circle,
  Clock,
  X,
  Calendar,
  FileText,
  BellRing,
} from 'lucide-react';

interface ReminderModalProps {
  isOpen: boolean;
  onClose: () => void;
  reminders: Reminder[];
  onRemindersChanged: () => void;
  notes: Note[];
  initialNote?: Note | null;
  onOpenNote?: (noteId: string) => void;
}

function toLocalInputValue(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export const ReminderModal: React.FC<ReminderModalProps> = ({
  isOpen,
  onClose,
  reminders,
  onRemindersChanged,
  notes,
  initialNote,
  onOpenNote,
}) => {
  const { success, error: toastError, info } = useToast();
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [noteId, setNoteId] = useState<string>('');
  const [remindAt, setRemindAt] = useState<string>(() => toLocalInputValue(new Date(Date.now() + 60 * 60 * 1000)));
  const [saving, setSaving] = useState(false);
  const [notifPermission, setNotifPermission] = useState<NotificationPermission>(
    typeof Notification !== 'undefined' ? Notification.permission : 'default'
  );

  useEffect(() => {
    if (isOpen) {
      if (initialNote) {
        setTitle(`Revise: ${initialNote.title}`);
        setNoteId(initialNote.id);
      } else {
        setTitle('');
        setNoteId('');
      }
      setMessage('');
      setRemindAt(toLocalInputValue(new Date(Date.now() + 60 * 60 * 1000)));
    }
  }, [isOpen, initialNote]);

  if (!isOpen) return null;

  const setPreset = (minutesFromNow: number, tomorrowMorning = false) => {
    const d = new Date();
    if (tomorrowMorning) {
      d.setDate(d.getDate() + 1);
      d.setHours(9, 0, 0, 0);
    } else {
      d.setMinutes(d.getMinutes() + minutesFromNow);
    }
    setRemindAt(toLocalInputValue(d));
  };

  const handleRequestNotifications = async () => {
    if (typeof Notification === 'undefined') {
      info('Desktop notifications are not supported in this browser.');
      return;
    }
    const perm = await Notification.requestPermission();
    setNotifPermission(perm);
    if (perm === 'granted') {
      success('Browser notifications enabled for your study reminders!');
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !remindAt) {
      toastError('Please enter a reminder title and date/time.');
      return;
    }
    setSaving(true);
    try {
      await api.createReminder({
        title: title.trim(),
        message: message.trim(),
        remind_at: new Date(remindAt).toISOString(),
        note_id: noteId || null,
      });
      setTitle('');
      setMessage('');
      setNoteId('');
      onRemindersChanged();
      success('Study reminder scheduled!');
    } catch (err: any) {
      toastError(err.message || 'Failed to create reminder');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleComplete = async (rem: Reminder) => {
    try {
      await api.updateReminder(rem.id, {
        is_completed: rem.is_completed ? 0 : 1,
      });
      onRemindersChanged();
    } catch (err: any) {
      toastError(err.message || 'Failed to update reminder');
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await api.deleteReminder(id);
      onRemindersChanged();
      success('Reminder deleted.');
    } catch (err: any) {
      toastError(err.message || 'Failed to delete reminder');
    }
  };

  const pendingReminders = reminders.filter((r) => !r.is_completed);
  const completedReminders = reminders.filter((r) => r.is_completed);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/70 backdrop-blur-md animate-in fade-in"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-2xl max-h-[90dvh] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3 bg-slate-50/80 dark:bg-slate-950/60">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-amber-500 to-orange-600 flex items-center justify-center text-white shadow-md shadow-amber-500/20">
              <Bell className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white">
                Study & Revision Reminders
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Schedule exam revision alerts synced across your devices
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {typeof Notification !== 'undefined' && notifPermission !== 'granted' && (
              <button
                type="button"
                onClick={handleRequestNotifications}
                className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/30 text-amber-600 dark:text-amber-300 text-[11px] font-bold transition-all"
              >
                <BellRing className="w-3.5 h-3.5" />
                <span>Enable Alerts</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-5">
          {/* Create Reminder Form */}
          <form
            onSubmit={handleCreate}
            className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 space-y-3"
          >
            <div className="flex items-center justify-between flex-wrap gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                New Reminder
              </span>
              <div className="flex items-center gap-1.5 flex-wrap">
                <button
                  type="button"
                  onClick={() => setPreset(15)}
                  className="px-2 py-0.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-[10px] font-semibold text-slate-600 dark:text-slate-300 hover:border-sky-400"
                >
                  +15m
                </button>
                <button
                  type="button"
                  onClick={() => setPreset(60)}
                  className="px-2 py-0.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-[10px] font-semibold text-slate-600 dark:text-slate-300 hover:border-sky-400"
                >
                  +1 hr
                </button>
                <button
                  type="button"
                  onClick={() => setPreset(0, true)}
                  className="px-2 py-0.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-[10px] font-semibold text-slate-600 dark:text-slate-300 hover:border-sky-400"
                >
                  Tomorrow 9 AM
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Revise AWS & Linux Viva Questions"
                className="w-full px-3.5 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-900 dark:text-white focus:outline-none focus:border-sky-500"
              />

              <div className="relative">
                <Calendar className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="datetime-local"
                  value={remindAt}
                  onChange={(e) => setRemindAt(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-800 dark:text-slate-100 focus:outline-none focus:border-sky-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <select
                value={noteId}
                onChange={(e) => setNoteId(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-700 dark:text-slate-200 focus:outline-none focus:border-sky-500"
              >
                <option value="">(Optional) Link to a Note...</option>
                {notes.map((n) => (
                  <option key={n.id} value={n.id}>
                    {n.title}
                  </option>
                ))}
              </select>

              <input
                type="text"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Optional note (e.g. Practice flashcards)"
                className="w-full px-3.5 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs text-slate-700 dark:text-slate-300 focus:outline-none focus:border-sky-500"
              />
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={saving}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-400 hover:to-orange-500 text-white text-xs font-bold shadow-md shadow-amber-500/20 disabled:opacity-60 transition-all cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{saving ? 'Scheduling...' : 'Add Reminder'}</span>
              </button>
            </div>
          </form>

          {/* Pending Reminders */}
          <div className="space-y-2.5">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center justify-between">
              <span>Upcoming & Due ({pendingReminders.length})</span>
            </h4>

            {pendingReminders.length === 0 ? (
              <div className="p-6 rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 text-center text-xs text-slate-400">
                No pending study reminders. Schedule one above!
              </div>
            ) : (
              pendingReminders.map((rem) => {
                const dueMs = new Date(rem.remind_at).getTime();
                const isOverdue = dueMs <= Date.now();
                return (
                  <div
                    key={rem.id}
                    className={`p-3.5 rounded-2xl border flex items-start justify-between gap-3 transition-all ${
                      isOverdue
                        ? 'bg-amber-50/80 dark:bg-amber-950/25 border-amber-300 dark:border-amber-700/50'
                        : 'bg-white dark:bg-slate-950/50 border-slate-200 dark:border-slate-800'
                    }`}
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      <button
                        type="button"
                        onClick={() => handleToggleComplete(rem)}
                        className="mt-0.5 text-slate-400 hover:text-emerald-500 transition-colors shrink-0"
                        title="Mark as done"
                      >
                        <Circle className="w-4 h-4" />
                      </button>
                      <div className="min-w-0">
                        <p className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white break-words">
                          {rem.title}
                        </p>
                        {rem.message && (
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 break-words">
                            {rem.message}
                          </p>
                        )}
                        <div className="flex items-center gap-2 flex-wrap mt-1.5">
                          <span
                            className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full ${
                              isOverdue
                                ? 'bg-amber-500 text-slate-950'
                                : 'bg-sky-500/10 text-sky-600 dark:text-sky-300 border border-sky-500/25'
                            }`}
                          >
                            <Clock className="w-2.5 h-2.5" />
                            <span>{new Date(rem.remind_at).toLocaleString()}</span>
                          </span>
                          {rem.note_id && rem.note_title && onOpenNote && (
                            <button
                              type="button"
                              onClick={() => {
                                onOpenNote(rem.note_id!);
                                onClose();
                              }}
                              className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:text-sky-500"
                            >
                              <FileText className="w-2.5 h-2.5" />
                              <span className="truncate max-w-[140px]">{rem.note_title}</span>
                            </button>
                          )}
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleDelete(rem.id)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors shrink-0"
                      title="Delete reminder"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                );
              })
            )}
          </div>

          {/* Completed Reminders */}
          {completedReminders.length > 0 && (
            <div className="space-y-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Completed ({completedReminders.length})
              </h4>
              {completedReminders.map((rem) => (
                <div
                  key={rem.id}
                  className="p-3 rounded-xl bg-slate-50/70 dark:bg-slate-950/30 border border-slate-200/70 dark:border-slate-800/60 flex items-center justify-between gap-3 opacity-75"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <button
                      type="button"
                      onClick={() => handleToggleComplete(rem)}
                      className="text-emerald-500 shrink-0"
                      title="Mark as pending"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                    </button>
                    <span className="text-xs line-through text-slate-500 dark:text-slate-400 truncate">
                      {rem.title}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDelete(rem.id)}
                    className="p-1 rounded-lg text-slate-400 hover:text-rose-500 shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
