import React from 'react';
import type { User } from '../types';
import { FocusTimer } from './FocusTimer';
import { useTheme } from '../context/ThemeContext';
import {
  Brain,
  Search,
  Plus,
  Sparkles,
  Settings,
  BarChart3,
  LogOut,
  X,
  Camera,
  FileText,
  Command,
  Sun,
  Moon,
  Clock,
  Crown,
  Zap,
  Menu,
  Bell
} from 'lucide-react';

interface NavbarProps {
  user: User | null;
  onLogout: () => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onNewNote: () => void;
  onToggleCopilot: () => void;
  isCopilotOpen: boolean;
  onOpenSettings: () => void;
  onToggleStats: () => void;
  showStats: boolean;
  totalNotes: number;
  onOpenCommandPalette?: () => void;
  onOpenSubscription?: () => void;
  onToggleMobileMenu?: () => void;
  isMobileMenuOpen?: boolean;
  onOpenReminders?: () => void;
  pendingRemindersCount?: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  user,
  onLogout,
  searchQuery,
  onSearchChange,
  onNewNote,
  onToggleCopilot,
  isCopilotOpen,
  onOpenSettings,
  onToggleStats,
  showStats,
  onOpenCommandPalette,
  onOpenSubscription,
  onToggleMobileMenu,
  isMobileMenuOpen,
  onOpenReminders,
  pendingRemindersCount = 0,
}) => {
  const { theme, toggleTheme } = useTheme();

  return (
    <header className="sticky top-0 z-40 bg-white/75 dark:bg-slate-900/75 backdrop-blur-xl border-b border-white/60 dark:border-white/10 px-3 sm:px-4 lg:px-6 py-2.5 sm:py-3 transition-colors shadow-xs">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-2 sm:gap-4">
        
        {/* Brand Logo & Title + Mobile Menu Toggle */}
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          {onToggleMobileMenu && (
            <button
              type="button"
              onClick={onToggleMobileMenu}
              aria-label={isMobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="md:hidden p-2 rounded-xl bg-white/70 dark:bg-slate-950/50 border border-white/80 dark:border-white/10 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors shrink-0"
            >
              {isMobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          )}
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl sm:rounded-2xl bg-gradient-to-tr from-cyan-500 to-blue-600 flex items-center justify-center shadow-lg shadow-cyan-500/25 text-white font-bold border border-white/20 shrink-0">
            <Brain className="w-5 h-5 sm:w-6 sm:h-6 animate-pulse" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 sm:gap-2">
              <span className="font-extrabold text-lg sm:text-xl tracking-tight bg-gradient-to-r from-sky-600 via-blue-600 to-indigo-600 dark:from-cyan-400 dark:to-blue-400 bg-clip-text text-transparent truncate">
                DevBrain
              </span>
              <span className="hidden sm:inline-block px-1.5 py-0.5 text-[10px] font-bold bg-sky-500/10 dark:bg-cyan-950/80 text-sky-600 dark:text-cyan-400 border border-sky-400/30 dark:border-cyan-800/60 rounded-full shadow-2xs">
                VAULT
              </span>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium hidden sm:block truncate">
              {user ? `${user.name}'s Knowledge Vault` : 'Personal Study & Document Notebook'}
            </p>
          </div>
        </div>

        {/* Global Search Bar with Command Palette Trigger */}
        <div className="flex-1 max-w-md relative hidden md:block">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search notes, tags, PDFs, code..."
            className="w-full pl-9 pr-16 py-1.5 bg-white/70 dark:bg-slate-950/40 backdrop-blur-md text-slate-900 dark:text-slate-100 text-sm rounded-full border border-white/80 dark:border-white/10 focus:outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 transition-all placeholder:text-slate-400 shadow-inner"
          />
          <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
            {searchQuery && (
              <button
                onClick={() => onSearchChange('')}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-0.5"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
            {onOpenCommandPalette && (
              <button
                onClick={onOpenCommandPalette}
                className="flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm hover:bg-white dark:hover:bg-slate-700 border border-white/80 dark:border-white/10 text-[10px] text-slate-500 dark:text-slate-400 hover:text-sky-500 dark:hover:text-cyan-300 font-mono transition-colors shadow-2xs"
                title="Open Command Palette (Ctrl+K)"
              >
                <span>⌘K</span>
              </button>
            )}
          </div>
        </div>

        {/* Actions Group */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {/* Deep Focus Revision Sprint Timer (Desktop/Tablet) */}
          <div className="hidden md:block">
            <FocusTimer />
          </div>

          {/* Study Reminders Bell */}
          {onOpenReminders && (
            <button
              type="button"
              onClick={onOpenReminders}
              title="Study & Revision Reminders"
              className="relative p-1.5 sm:p-2 rounded-xl bg-white/70 dark:bg-slate-950/50 backdrop-blur-md border border-white/80 dark:border-white/10 text-slate-600 dark:text-slate-300 hover:text-amber-500 dark:hover:text-amber-400 transition-all shadow-xs"
            >
              <Bell className="w-4 h-4" />
              {pendingRemindersCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full bg-amber-500 text-slate-950 text-[9px] font-black flex items-center justify-center shadow-xs">
                  {pendingRemindersCount > 9 ? '9+' : pendingRemindersCount}
                </span>
              )}
            </button>
          )}

          {/* Stats Toggle (Desktop/Tablet; also in Mobile Drawer) */}
          <button
            onClick={onToggleStats}
            title="Knowledge Vault Analytics"
            className={`hidden sm:flex p-2 rounded-xl border transition-all ${
              showStats
                ? 'bg-sky-500/15 border-sky-500/40 text-sky-600 dark:text-cyan-300 shadow-xs'
                : 'bg-white/70 dark:bg-slate-950/50 backdrop-blur-md border border-white/80 dark:border-white/10 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 shadow-xs'
            }`}
          >
            <BarChart3 className="w-4 h-4" />
          </button>

          {/* AI Copilot Toggle */}
          <button
            onClick={onToggleCopilot}
            title="AI Study Copilot"
            className={`flex items-center gap-1.5 px-2.5 sm:px-3.5 py-1.5 rounded-xl border text-xs font-bold transition-all shadow-xs ${
              isCopilotOpen
                ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white border-purple-400 shadow-md shadow-purple-500/20'
                : 'bg-purple-50/70 dark:bg-purple-950/40 backdrop-blur-md text-purple-600 dark:text-purple-300 border-purple-200/60 dark:border-purple-900/60 hover:bg-purple-100/80 dark:hover:bg-purple-900/50'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-purple-500 dark:text-purple-400" />
            <span className="hidden sm:inline">AI Copilot</span>
          </button>

          {/* 3-Month Free Trial / Subscription Plan Status Pill */}
          {user && onOpenSubscription && (
            <button
              type="button"
              onClick={onOpenSubscription}
              title={
                user.subscription?.isSubscribed
                  ? 'DevBrain Pro Plan Active'
                  : user.subscription?.isTrialExpired
                  ? '3-Month Free Trial Expired — Click to Upgrade'
                  : `${user.subscription?.daysLeftInTrial ?? 90} days left in your 3-Month Free Trial`
              }
              className={`hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all shadow-xs cursor-pointer ${
                user.subscription?.isSubscribed
                  ? 'bg-emerald-500/15 border border-emerald-500/35 text-emerald-600 dark:text-emerald-300 hover:scale-[1.02]'
                  : user.subscription?.isTrialExpired
                  ? 'bg-gradient-to-r from-amber-500 to-rose-500 text-white border border-amber-400 shadow-md animate-pulse hover:scale-[1.02]'
                  : 'bg-sky-500/15 dark:bg-sky-950/60 border border-sky-500/30 text-sky-600 dark:text-sky-300 hover:bg-sky-500/25 hover:scale-[1.02]'
              }`}
            >
              {user.subscription?.isSubscribed ? (
                <>
                  <Crown className="w-3.5 h-3.5 text-emerald-500 dark:text-emerald-400" />
                  <span>PRO</span>
                </>
              ) : user.subscription?.isTrialExpired ? (
                <>
                  <Zap className="w-3.5 h-3.5 fill-current" />
                  <span>Upgrade Plan</span>
                </>
              ) : (
                <>
                  <Clock className="w-3.5 h-3.5 text-sky-500 dark:text-sky-400" />
                  <span>Trial: {user.subscription?.daysLeftInTrial ?? 90}d</span>
                </>
              )}
            </button>
          )}

          {/* New Note Button */}
          <button
            onClick={onNewNote}
            title="Create New Note"
            className="flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-sky-500 via-blue-600 to-indigo-600 hover:from-sky-400 hover:to-indigo-500 text-white text-xs font-bold shadow-md shadow-sky-500/25 transition-all hover:scale-[1.02] active:scale-[0.98] border border-white/20"
          >
            <Plus className="w-4 h-4" />
            <span className="hidden sm:inline">New Note</span>
          </button>

          {/* Theme Switch: Dark / Bright (Light) Mode */}
          <button
            onClick={toggleTheme}
            title={theme === 'dark' ? 'Switch to Bright Mode' : 'Switch to Dark Mode'}
            className="p-1.5 sm:p-2 rounded-xl bg-white/70 dark:bg-slate-950/50 backdrop-blur-md border border-white/80 dark:border-white/10 text-slate-500 dark:text-slate-400 hover:text-amber-500 transition-all flex items-center justify-center shadow-xs"
          >
            {theme === 'dark' ? (
              <Sun className="w-4 h-4 text-amber-400 hover:scale-110 transition-transform" />
            ) : (
              <Moon className="w-4 h-4 text-indigo-500 hover:scale-110 transition-transform" />
            )}
          </button>

          {/* Account & Data Preferences */}
          <button
            onClick={onOpenSettings}
            title="Account & Data Preferences"
            className="p-1.5 sm:p-2 rounded-xl bg-white/70 dark:bg-slate-950/50 backdrop-blur-md border border-white/80 dark:border-white/10 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 transition-all shadow-xs"
          >
            <Settings className="w-4 h-4" />
          </button>

          {/* User Profile & Logout (Desktop/Tablet; also in Mobile Drawer) */}
          {user && (
            <div className="hidden sm:flex items-center gap-2 pl-2 border-l border-slate-200 dark:border-slate-800">
              <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-sky-400 to-indigo-500 text-white flex items-center justify-center text-xs font-bold shadow-xs">
                {user.name.charAt(0).toUpperCase()}
              </div>
              <div className="hidden xl:flex flex-col text-left">
                <span className="text-xs font-bold text-slate-800 dark:text-white leading-tight truncate max-w-[110px]">
                  {user.name}
                </span>
                <span className="text-[10px] text-slate-500 dark:text-slate-400 truncate max-w-[110px]">
                  {user.role || 'Learner'}
                </span>
              </div>
              <button
                onClick={onLogout}
                title="Log out of Vault"
                className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-all"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>

      </div>

      {/* Mobile Search & Quick Sprint Bar */}
      <div className="mt-2.5 md:hidden flex items-center gap-2">
        <div className="relative flex-1 min-w-0">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search notes, PDFs, links..."
            className="w-full pl-9 pr-8 py-2 bg-slate-50/90 dark:bg-slate-950/80 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 text-xs rounded-xl border border-slate-200 dark:border-slate-800 focus:outline-none focus:border-cyan-500 font-medium"
          />
          {searchQuery && (
            <button
              onClick={() => onSearchChange('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-0.5"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
        <FocusTimer />
      </div>
    </header>
  );
};
