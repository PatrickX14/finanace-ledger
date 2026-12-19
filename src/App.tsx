import { useEffect, useState } from 'react';
import { ConfigProvider, Layout, Space, theme as antdTheme } from 'antd';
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
    return {
      theme: parsed.theme === 'dark' ? 'dark' : 'light',
      categories: Array.isArray(parsed.categories) ? parsed.categories : [],
    };
  } catch {
    return { theme: 'light', categories: [] };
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
    category,
  }: {
    name: string;
    amount: number;
    necessity: Necessity;
    category: string;
  }) => {
    const newItem: SpendingItem = {
      id: `item_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      name,
      amount,
      necessity,
      category,
      paid: false,
    };
    updateCurrentMonth((m) => ({ ...m, items: [...(m.items || []), newItem] }));
  };

  const handleAddCategory = (cat: string) => {
    const trimmed = cat.trim();
    if (!trimmed) return;
    setPreferences((p) => {
      if (p.categories.some((c) => c.toLowerCase() === trimmed.toLowerCase())) {
        return p;
      }
      return { ...p, categories: [...p.categories, trimmed] };
    });
  };

  const handleDeleteCategory = (cat: string) => {
    setPreferences((p) => ({
      ...p,
      categories: p.categories.filter((c) => c !== cat),
    }));
  };

  const handleEditCategory = (oldCat: string, newCat: string) => {
    const trimmed = newCat.trim();
    if (!trimmed || trimmed === oldCat) return;
    setPreferences((p) => {
      if (p.categories.some((c) => c.toLowerCase() === trimmed.toLowerCase() && c !== oldCat)) {
        return p;
      }
      return {
        ...p,
        categories: p.categories.map((c) => (c === oldCat ? trimmed : c)),
      };
    });
    setData((prev) => {
      const next: BudgetData = {};
      Object.entries(prev).forEach(([ym, month]) => {
        next[ym] = {
          ...month,
          items: (month.items || []).map((item) =>
            item.category === oldCat ? { ...item, category: trimmed } : item
          ),
        };
      });
      return next;
    });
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

  const handleEditItem = (updated: SpendingItem) => {
    updateCurrentMonth((m) => ({
      ...m,
      items: (m.items || []).map((item) => (item.id === updated.id ? updated : item)),
    }));
  };

  const handleClearList = () => {
    updateCurrentMonth((m) => ({ ...m, items: [] }));
  };

  const isDark = preferences.theme === 'dark';

  return (
    <ConfigProvider
      theme={{
        algorithm: isDark ? antdTheme.darkAlgorithm : antdTheme.defaultAlgorithm,
        token: {
          colorPrimary: '#6366f1',
          borderRadius: 10,
          ...(isDark
            ? {
                colorBgLayout: '#0f172a',
                colorBgContainer: '#1e293b',
                colorBgElevated: '#1e293b',
                colorBorder: '#334155',
                colorBorderSecondary: '#334155',
              }
            : {
                colorBgLayout: '#f8fafc',
                colorBgContainer: '#ffffff',
              }),
        },
      }}
    >
      <Layout style={{ minHeight: '100vh' }}>
        <Header
          currentMonth={currentMonth}
          onMonthChange={setCurrentMonth}
          onOpenPreferences={() => setIsPrefsOpen(true)}
          isDark={isDark}
        />

        <Layout.Content
          style={{
            width: '100%',
            maxWidth: 1536,
            margin: '0 auto',
            padding: '24px 32px',
          }}
        >
          <Space direction="vertical" size={24} style={{ width: '100%' }}>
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
              categories={preferences.categories}
              onAddItem={handleAddItem}
              onTogglePaid={handleTogglePaid}
              onEditItem={handleEditItem}
              onDeleteItem={handleDeleteItem}
              onClearList={handleClearList}
            />
          </Space>
        </Layout.Content>

        <PreferencesModal
          isOpen={isPrefsOpen}
          theme={preferences.theme}
          categories={preferences.categories}
          onThemeChange={(theme) => setPreferences((p) => ({ ...p, theme }))}
          onAddCategory={handleAddCategory}
          onEditCategory={handleEditCategory}
          onDeleteCategory={handleDeleteCategory}
          onClose={() => setIsPrefsOpen(false)}
        />
      </Layout>
    </ConfigProvider>
  );
}
