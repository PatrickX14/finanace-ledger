import { Settings, Wallet } from 'lucide-react';

interface HeaderProps {
  currentMonth: string;
  onMonthChange: (month: string) => void;
  onOpenPreferences: () => void;
}

export default function Header({
  currentMonth,
  onMonthChange,
  onOpenPreferences,
}: HeaderProps) {
  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
      <div className="w-full max-w-screen-2xl mx-auto px-6 lg:px-8 h-16 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-sm">
            <Wallet className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight text-slate-900 leading-none">
              Monthly Budget
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Input income &amp; list what you&apos;ll spend on
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <label htmlFor="monthPicker" className="text-xs font-medium text-slate-500 hidden sm:inline">
            Month:
          </label>
          <input
            id="monthPicker"
            type="month"
            value={currentMonth}
            onChange={(e) => e.target.value && onMonthChange(e.target.value)}
            className="px-3 py-1.5 text-sm border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
          />
          <button
            type="button"
            onClick={onOpenPreferences}
            title="Preferences"
            aria-label="Preferences"
            className="p-2 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors"
          >
            <Settings className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
}
