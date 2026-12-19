import { Banknote, PiggyBank, ShoppingBag } from 'lucide-react';
import { formatCurrency } from '../utils/format';

interface SummaryCardsProps {
  income: number;
  totalSpent: number;
  itemCount: number;
  onIncomeChange: (income: number) => void;
}

export default function SummaryCards({
  income,
  totalSpent,
  itemCount,
  onIncomeChange,
}: SummaryCardsProps) {
  const remaining = income - totalSpent;

  return (
    <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      {/* Monthly Income Input Card */}
      <div className="bg-white rounded-2xl p-5 border border-indigo-200 shadow-xs">
        <div className="flex items-center justify-between mb-2">
          <label htmlFor="monthlyIncomeInput" className="text-sm font-medium text-slate-600">
            This Month&apos;s Income
          </label>
          <span className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <Banknote className="w-4 h-4" />
          </span>
        </div>
        <div className="relative">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-semibold">
            ฿
          </span>
          <input
            id="monthlyIncomeInput"
            type="number"
            step="0.01"
            min="0"
            placeholder="0.00"
            value={income > 0 ? income : ''}
            onChange={(e) => {
              const val = parseFloat(e.target.value);
              onIncomeChange(Number.isNaN(val) || val < 0 ? 0 : val);
            }}
            className="w-full pl-7 pr-3 py-2 text-xl font-bold text-slate-900 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 tabular-nums"
          />
        </div>
      </div>

      {/* Total Planned / Spent */}
      <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs flex flex-col justify-between">
        <div className="flex items-center justify-between">
          <p className="text-sm font-medium text-slate-500">Total Spending</p>
          <span className="w-8 h-8 rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center">
            <ShoppingBag className="w-4 h-4" />
          </span>
        </div>
        <div className="mt-2">
          <p className="text-2xl font-bold text-rose-600 tabular-nums">
            {formatCurrency(totalSpent)}
          </p>
          <p className="text-xs text-slate-500 mt-1">
            {itemCount} item{itemCount === 1 ? '' : 's'} listed
          </p>
        </div>
      </div>

      {/* Remaining Balance */}
      <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs flex flex-col justify-between">
        <div className="flex items-center justify-between">
          <p className="text-sm font-medium text-slate-500">Remaining</p>
          <span className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
            <PiggyBank className="w-4 h-4" />
          </span>
        </div>
        <div className="mt-2">
          <p
            className={`text-2xl font-bold tabular-nums ${
              remaining >= 0 ? 'text-emerald-600' : 'text-rose-600'
            }`}
          >
            {formatCurrency(remaining)}
          </p>
          <p className="text-xs text-slate-500 mt-1">
            {remaining >= 0 ? 'Left after spending' : 'Over budget'}
          </p>
        </div>
      </div>
    </section>
  );
}
