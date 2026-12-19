import { useEffect, useState } from 'react';
import Header from './components/Header';
import SummaryCards from './components/SummaryCards';
import ChartsRow from './components/ChartsRow';
import SpendingList from './components/SpendingList';
import PreferencesModal from './components/PreferencesModal';
import type { BudgetData, MonthData, Necessity, Preferences, SpendingItem } from './types';
import { getCurrentMonth } from './utils/format';

const STORAGE_KEY = 'monthly_budget_planner_v1';
const PREFS_STORAGE_KEY = 'monthly_budget_preferences_v1';

function loadData(): BudgetData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as BudgetData) : {};
  } catch {
    return {};
  }
}

function loadPreferences(): Preferences {
  try {
    const raw = localStorage.getItem(PREFS_STORAGE_KEY);
    const parsed = raw ? (JSON.parse(raw) as Partial<Preferences>) : {};
    return { theme: parsed.theme === 'dark' ? 'dark' : 'light' };
  } catch {
    return { theme: 'light' };
  }
}

export default function App() {
  const [data, setData] = useState<BudgetData>(loadData);
  const [preferences, setPreferences] = useState<Preferences>(loadPreferences);
  const [currentMonth, setCurrentMonth] = useState<string>(getCurrentMonth);
  const [isPrefsOpen, setIsPrefsOpen] = useState<boolean>(false);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }, [data]);

  useEffect(() => {
    localStorage.setItem(PREFS_STORAGE_KEY, JSON.stringify(preferences));
    document.documentElement.classList.toggle('dark', preferences.theme === 'dark');
  }, [preferences]);

  const monthData: MonthData = data[currentMonth] || { income: 0, items: [] };
  const income = Number(monthData.income) || 0;
  const items = monthData.items || [];
  const totalSpent = items.reduce((sum, item) => sum + item.amount, 0);

  const updateCurrentMonth = (updater: (current: MonthData) => MonthData) => {
    setData((prev) => {
      const current = prev[currentMonth] || { income: 0, items: [] };
      return {
        ...prev,
        [currentMonth]: updater(current),
      };
    });
  };

  const handleIncomeChange = (newIncome: number) => {
    updateCurrentMonth((m) => ({ ...m, income: newIncome }));
  };

  const handleAddItem = ({
    name,
    amount,
    necessity,
  }: {
    name: string;
    amount: number;
    necessity: Necessity;
  }) => {
    const newItem: SpendingItem = {
      id: `item_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      name,
      amount,
      necessity,
      paid: false,
    };
    updateCurrentMonth((m) => ({ ...m, items: [...(m.items || []), newItem] }));
  };

  const handleTogglePaid = (id: string) => {
    updateCurrentMonth((m) => ({
      ...m,
      items: (m.items || []).map((item) =>
        item.id === id ? { ...item, paid: !item.paid } : item
      ),
    }));
  };

  const handleDeleteItem = (id: string) => {
    updateCurrentMonth((m) => ({
      ...m,
      items: (m.items || []).filter((item) => item.id !== id),
    }));
  };

  const handleClearList = () => {
    updateCurrentMonth((m) => ({ ...m, items: [] }));
  };

  return (
    <>
      <Header
        currentMonth={currentMonth}
        onMonthChange={setCurrentMonth}
        onOpenPreferences={() => setIsPrefsOpen(true)}
      />

      <main className="w-full max-w-screen-2xl mx-auto px-6 lg:px-8 py-6 space-y-6">
        <SummaryCards
          income={income}
          totalSpent={totalSpent}
          itemCount={items.length}
          onIncomeChange={handleIncomeChange}
        />

        <ChartsRow data={data} items={items} theme={preferences.theme} />

        <SpendingList
          income={income}
          totalSpent={totalSpent}
          items={items}
          onAddItem={handleAddItem}
          onTogglePaid={handleTogglePaid}
          onDeleteItem={handleDeleteItem}
          onClearList={handleClearList}
        />
      </main>

      <PreferencesModal
        isOpen={isPrefsOpen}
        theme={preferences.theme}
        onThemeChange={(theme) => setPreferences((p) => ({ ...p, theme }))}
        onClose={() => setIsPrefsOpen(false)}
      />
    </>
  );
}
