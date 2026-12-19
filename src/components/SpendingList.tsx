import { useRef, useState } from 'react';
import { ListPlus, Plus, Trash2 } from 'lucide-react';
import type { Necessity, SpendingItem } from '../types';
import { formatCurrency } from '../utils/format';

interface SpendingListProps {
  income: number;
  totalSpent: number;
  items: SpendingItem[];
  onAddItem: (item: { name: string; amount: number; necessity: Necessity }) => void;
  onTogglePaid: (id: string) => void;
  onDeleteItem: (id: string) => void;
  onClearList: () => void;
}

export default function SpendingList({
  income,
  totalSpent,
  items,
  onAddItem,
  onTogglePaid,
  onDeleteItem,
  onClearList,
}: SpendingListProps) {
  const [name, setName] = useState('');
  const [amount, setAmount] = useState('');
  const [necessity, setNecessity] = useState<Necessity>('necessary');
  const nameInputRef = useRef<HTMLInputElement | null>(null);

  const remaining = income - totalSpent;
  const pct =
    income > 0
      ? Math.min(100, Math.round((totalSpent / income) * 100))
      : totalSpent > 0
      ? 100
      : 0;

  const barColor =
    remaining < 0 ? 'bg-rose-500' : pct > 80 ? 'bg-amber-500' : 'bg-indigo-600';

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmed = name.trim();
    const parsedAmount = parseFloat(amount);
    if (!trimmed || Number.isNaN(parsedAmount) || parsedAmount <= 0) return;

    onAddItem({ name: trimmed, amount: parsedAmount, necessity });
    setName('');
    setAmount('');
    nameInputRef.current?.focus();
  };

  return (
    <>
      {/* Progress Bar */}
      <section className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs">
        <div className="flex items-center justify-between text-xs font-medium text-slate-600 mb-2">
          <span>Budget Usage</span>
          <span className="tabular-nums">{pct}%</span>
        </div>
        <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-300 ${barColor}`}
            style={{ width: `${pct}%` }}
          />
        </div>
      </section>

      {/* Quick Add Spending Item Form */}
      <section className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs">
        <h2 className="text-sm font-semibold text-slate-900 mb-3">Add Spending Item</h2>
        <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3">
          <input
            ref={nameInputRef}
            type="text"
            required
            maxLength={80}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="What will you spend on? (e.g., Rent, Groceries, Internet)"
            className="flex-1 px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
          />
          <div className="relative sm:w-40">
            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-sm font-medium">
              ฿
            </span>
            <input
              type="number"
              step="0.01"
              min="0.01"
              required
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0.00"
              className="w-full pl-7 pr-3 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 tabular-nums"
            />
          </div>
          <select
            value={necessity}
            onChange={(e) => setNecessity(e.target.value as Necessity)}
            className="sm:w-40 px-3 py-2.5 text-sm border border-slate-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
          >
            <option value="necessary">Necessary</option>
            <option value="unnecessary">Unnecessary</option>
          </select>
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 text-sm font-semibold text-white bg-indigo-600 rounded-xl hover:bg-indigo-700 shadow-xs transition-colors whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>Add</span>
          </button>
        </form>
      </section>

      {/* Spending List */}
      <section className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Spending List</h2>
            <p className="text-xs text-slate-500">Planned expenses for this month</p>
          </div>
          {items.length > 0 && (
            <button
              type="button"
              onClick={onClearList}
              className="text-xs font-medium text-rose-600 hover:text-rose-700"
            >
              Clear List
            </button>
          )}
        </div>

        {items.length === 0 ? (
          <div className="py-12 px-4 text-center">
            <div className="w-12 h-12 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto mb-3">
              <ListPlus className="w-6 h-6" />
            </div>
            <h3 className="text-sm font-semibold text-slate-900">No spending items yet</h3>
            <p className="text-xs text-slate-500 mt-1">
              Enter your income above and add what you plan to spend on.
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-slate-100">
            {items.map((item) => {
              const isUnnecessary = item.necessity === 'unnecessary';
              const badgeClass = isUnnecessary
                ? 'bg-amber-50 text-amber-700 border-amber-200/60'
                : 'bg-indigo-50 text-indigo-700 border-indigo-200/60';

              return (
                <li
                  key={item.id}
                  className="px-5 py-3.5 flex items-center justify-between gap-4 hover:bg-slate-50/80 transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <input
                      type="checkbox"
                      checked={Boolean(item.paid)}
                      onChange={() => onTogglePaid(item.id)}
                      className="w-4 h-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                    />
                    <span
                      className={`text-sm font-medium truncate ${
                        item.paid ? 'line-through text-slate-400' : 'text-slate-900'
                      }`}
                    >
                      {item.name}
                    </span>
                    <span
                      className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium border ${badgeClass}`}
                    >
                      {isUnnecessary ? 'Unnecessary' : 'Necessary'}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className="text-sm font-semibold text-slate-900 tabular-nums">
                      {formatCurrency(item.amount)}
                    </span>
                    <button
                      type="button"
                      onClick={() => onDeleteItem(item.id)}
                      aria-label="Delete item"
                      className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </>
  );
}
