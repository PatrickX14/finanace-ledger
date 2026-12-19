(() => {
  const STORAGE_KEY = 'monthly_budget_planner_v1';
  const PREFS_STORAGE_KEY = 'monthly_budget_preferences_v1';

  // State: { [YYYY-MM]: { income: number, items: Array<{ id, name, amount, necessity, paid }> } }
  let data = loadData();
  let preferences = loadPreferences();
  let currentMonth = getCurrentMonth();
  let necessityChartInstance = null;
  let monthlyComparisonChartInstance = null;

  // DOM Elements
  const monthPicker = document.getElementById('monthPicker');
  const monthlyIncomeInput = document.getElementById('monthlyIncomeInput');
  const totalSpentValue = document.getElementById('totalSpentValue');
  const itemCountText = document.getElementById('itemCountText');
  const remainingValue = document.getElementById('remainingValue');
  const remainingSubtext = document.getElementById('remainingSubtext');
  const usagePercentText = document.getElementById('usagePercentText');
  const usageBar = document.getElementById('usageBar');

  const addItemForm = document.getElementById('addItemForm');
  const itemNameInput = document.getElementById('itemNameInput');
  const itemAmountInput = document.getElementById('itemAmountInput');
  const itemNecessityInput = document.getElementById('itemNecessityInput');
  const spendingList = document.getElementById('spendingList');
  const emptyState = document.getElementById('emptyState');
  const clearMonthBtn = document.getElementById('clearMonthBtn');
  const emptyChartMsg = document.getElementById('emptyChartMsg');
  const emptyMonthlyChartMsg = document.getElementById('emptyMonthlyChartMsg');
  const openPreferencesBtn = document.getElementById('openPreferencesBtn');
  const closePreferencesBtn = document.getElementById('closePreferencesBtn');
  const preferencesModal = document.getElementById('preferencesModal');
  const themeChoiceBtns = document.querySelectorAll('[data-theme-choice]');
  const necessaryTotalText = document.getElementById('necessaryTotalText');
  const unnecessaryTotalText = document.getElementById('unnecessaryTotalText');

  function getCurrentMonth() {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  }

  function loadData() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  }

  function saveData() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }

  function loadPreferences() {
    try {
      const raw = localStorage.getItem(PREFS_STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : {};
      return {
        theme: parsed.theme === 'dark' ? 'dark' : 'light',
      };
    } catch {
      return { theme: 'light' };
    }
  }

  function savePreferences() {
    localStorage.setItem(PREFS_STORAGE_KEY, JSON.stringify(preferences));
  }

  function applyTheme(theme) {
    const isDark = theme === 'dark';
    document.documentElement.classList.toggle('dark', isDark);

    themeChoiceBtns.forEach((btn) => {
      const active = btn.dataset.themeChoice === theme;
      btn.className = `inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg transition-colors ${
        active
          ? 'bg-indigo-600 text-white shadow-xs'
          : 'text-slate-600 hover:text-slate-900'
      }`;
    });
  }

  function getMonthData() {
    if (!data[currentMonth]) {
      data[currentMonth] = { income: 0, items: [] };
    }
    return data[currentMonth];
  }

  function formatCurrency(amount) {
    return new Intl.NumberFormat('th-TH', {
      style: 'currency',
      currency: 'THB',
    }).format(amount);
  }

  function escapeHtml(str) {
    return str
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;')
      .replaceAll("'", '&#39;');
  }

  function render() {
    const monthData = getMonthData();
    const income = Number(monthData.income) || 0;
    const items = monthData.items || [];

    // Update income input without disrupting typing if focused
    if (document.activeElement !== monthlyIncomeInput) {
      monthlyIncomeInput.value = income > 0 ? income : '';
    }

    const totalSpent = items.reduce((sum, item) => sum + item.amount, 0);
    const remaining = income - totalSpent;

    totalSpentValue.textContent = formatCurrency(totalSpent);
    itemCountText.textContent = `${items.length} item${items.length === 1 ? '' : 's'} listed`;

    remainingValue.textContent = formatCurrency(remaining);
    remainingValue.className = `text-2xl font-bold tabular-nums ${
      remaining >= 0 ? 'text-emerald-600' : 'text-rose-600'
    }`;
    remainingSubtext.textContent =
      remaining >= 0 ? 'Left after spending' : 'Over budget';

    // Usage bar
    const pct = income > 0 ? Math.min(100, Math.round((totalSpent / income) * 100)) : totalSpent > 0 ? 100 : 0;
    usagePercentText.textContent = `${pct}%`;
    usageBar.style.width = `${pct}%`;
    usageBar.className = `h-full rounded-full transition-all duration-300 ${
      remaining < 0 ? 'bg-rose-500' : pct > 80 ? 'bg-amber-500' : 'bg-indigo-600'
    }`;

    // List
    spendingList.innerHTML = '';
    clearMonthBtn.classList.toggle('hidden', items.length === 0);

    if (items.length === 0) {
      emptyState.classList.remove('hidden');
    } else {
      emptyState.classList.add('hidden');
      items.forEach((item) => {
        const li = document.createElement('li');
        li.className = 'px-5 py-3.5 flex items-center justify-between gap-4 hover:bg-slate-50/80 transition-colors';
        const isUnnecessary = item.necessity === 'unnecessary';
        const badgeClass = isUnnecessary
          ? 'bg-amber-50 text-amber-700 border-amber-200/60'
          : 'bg-indigo-50 text-indigo-700 border-indigo-200/60';

        li.innerHTML = `
          <div class="flex items-center gap-3 min-w-0">
            <input
              type="checkbox"
              data-action="toggle"
              data-id="${item.id}"
              ${item.paid ? 'checked' : ''}
              class="w-4 h-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer"
              title="Mark as paid"
            />
            <span class="text-sm font-medium truncate ${
              item.paid ? 'line-through text-slate-400' : 'text-slate-900'
            }">${escapeHtml(item.name)}</span>
            <span class="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium border shrink-0 ${badgeClass}">
              ${isUnnecessary ? 'Unnecessary' : 'Necessary'}
            </span>
          </div>
          <div class="flex items-center gap-3 shrink-0">
            <span class="text-sm font-semibold tabular-nums ${
              item.paid ? 'text-slate-400' : 'text-slate-900'
            }">${formatCurrency(item.amount)}</span>
            <button
              type="button"
              data-action="delete"
              data-id="${item.id}"
              class="text-slate-400 hover:text-rose-600 p-1 rounded transition-colors"
              title="Remove item"
            >
              <i data-lucide="trash-2" class="w-4 h-4"></i>
            </button>
          </div>
        `;
        spendingList.appendChild(li);
      });
    }

    renderPieChart(items);

    if (window.lucide) {
      lucide.createIcons();
    }

    renderMonthlyComparisonChart();
  }

  function renderPieChart(items) {
    let necessaryTotal = 0;
    let unnecessaryTotal = 0;

    items.forEach((item) => {
      if (item.necessity === 'unnecessary') {
        unnecessaryTotal += item.amount;
      } else {
        necessaryTotal += item.amount;
      }
    });

    necessaryTotalText.textContent = formatCurrency(necessaryTotal);
    unnecessaryTotalText.textContent = formatCurrency(unnecessaryTotal);

    const canvas = document.getElementById('necessityChart');
    if (necessityChartInstance) {
      necessityChartInstance.destroy();
      necessityChartInstance = null;
    }

    if (items.length === 0) {
      canvas.classList.add('hidden');
      emptyChartMsg.classList.remove('hidden');
      return;
    }

    canvas.classList.remove('hidden');
    emptyChartMsg.classList.add('hidden');

    necessityChartInstance = new Chart(canvas.getContext('2d'), {
      type: 'pie',
      data: {
        labels: ['Necessary', 'Unnecessary'],
        datasets: [
          {
            data: [necessaryTotal, unnecessaryTotal],
            backgroundColor: ['#4f46e5', '#f59e0b'],
            borderWidth: 2,
            borderColor: '#ffffff',
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'bottom',
            labels: {
              boxWidth: 12,
              usePointStyle: true,
              padding: 14,
              color: preferences.theme === 'dark' ? '#e2e8f0' : '#475569',
            },
          },
        },
      },
    });
  }

  function formatMonthLabel(ym) {
    const [year, month] = ym.split('-').map(Number);
    if (!year || !month) return ym;
    return new Date(year, month - 1, 1).toLocaleDateString('en-US', {
      month: 'short',
      year: 'numeric',
    });
  }

  function renderMonthlyComparisonChart() {
    const canvas = document.getElementById('monthlyComparisonChart');
    if (monthlyComparisonChartInstance) {
      monthlyComparisonChartInstance.destroy();
      monthlyComparisonChartInstance = null;
    }

    const months = Object.keys(data)
      .filter((ym) => {
        const m = data[ym];
        return m && ((Number(m.income) || 0) > 0 || (m.items && m.items.length > 0));
      })
      .sort();

    if (months.length === 0) {
      canvas.classList.add('hidden');
      emptyMonthlyChartMsg.classList.remove('hidden');
      return;
    }

    canvas.classList.remove('hidden');
    emptyMonthlyChartMsg.classList.add('hidden');

    const labels = months.map(formatMonthLabel);
    const incomeSeries = [];
    const expenseSeries = [];
    const necessarySeries = [];
    const unnecessarySeries = [];

    months.forEach((ym) => {
      const m = data[ym] || { income: 0, items: [] };
      const items = m.items || [];
      let totalExpense = 0;
      let necessary = 0;
      let unnecessary = 0;

      items.forEach((item) => {
        const amt = Number(item.amount) || 0;
        totalExpense += amt;
        if (item.necessity === 'unnecessary') {
          unnecessary += amt;
        } else {
          necessary += amt;
        }
      });

      incomeSeries.push(Number(m.income) || 0);
      expenseSeries.push(totalExpense);
      necessarySeries.push(necessary);
      unnecessarySeries.push(unnecessary);
    });

    monthlyComparisonChartInstance = new Chart(canvas.getContext('2d'), {
      type: 'line',
      data: {
        labels,
        datasets: [
          {
            label: 'Income',
            data: incomeSeries,
            borderColor: '#10b981',
            backgroundColor: 'rgba(16, 185, 129, 0.12)',
            borderWidth: 2.5,
            tension: 0.3,
            pointRadius: 4,
            pointHoverRadius: 6,
          },
          {
            label: 'Expense',
            data: expenseSeries,
            borderColor: '#f43f5e',
            backgroundColor: 'rgba(244, 63, 94, 0.12)',
            borderWidth: 2.5,
            tension: 0.3,
            pointRadius: 4,
            pointHoverRadius: 6,
          },
          {
            label: 'Necessary',
            data: necessarySeries,
            borderColor: '#4f46e5',
            backgroundColor: 'rgba(79, 70, 229, 0.1)',
            borderWidth: 2,
            borderDash: [5, 4],
            tension: 0.3,
            pointRadius: 3.5,
            pointHoverRadius: 5.5,
          },
          {
            label: 'Unnecessary',
            data: unnecessarySeries,
            borderColor: '#f59e0b',
            backgroundColor: 'rgba(245, 158, 11, 0.1)',
            borderWidth: 2,
            borderDash: [5, 4],
            tension: 0.3,
            pointRadius: 3.5,
            pointHoverRadius: 5.5,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: {
          mode: 'index',
          intersect: false,
        },
        plugins: {
          legend: {
            position: 'bottom',
            labels: {
              boxWidth: 12,
              usePointStyle: true,
              padding: 16,
              color: preferences.theme === 'dark' ? '#e2e8f0' : '#475569',
            },
          },
          tooltip: {
            callbacks: {
              label: (ctx) => `${ctx.dataset.label}: ${formatCurrency(ctx.parsed.y)}`,
            },
          },
        },
        scales: {
          y: {
            beginAtZero: true,
            ticks: {
              color: preferences.theme === 'dark' ? '#cbd5e1' : '#64748b',
              callback: (val) => formatCurrency(val),
            },
            grid: {
              color: 'rgba(148, 163, 184, 0.15)',
            },
          },
          x: {
            ticks: {
              color: preferences.theme === 'dark' ? '#cbd5e1' : '#64748b',
            },
            grid: {
              display: false,
            },
          },
        },
      },
    });
  }

  // Event Listeners
  applyTheme(preferences.theme);

  openPreferencesBtn.addEventListener('click', () => {
    preferencesModal.classList.remove('hidden');
  });

  closePreferencesBtn.addEventListener('click', () => {
    preferencesModal.classList.add('hidden');
  });

  preferencesModal.addEventListener('click', (e) => {
    if (e.target === preferencesModal) {
      preferencesModal.classList.add('hidden');
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !preferencesModal.classList.contains('hidden')) {
      preferencesModal.classList.add('hidden');
    }
  });

  themeChoiceBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      preferences.theme = btn.dataset.themeChoice === 'dark' ? 'dark' : 'light';
      savePreferences();
      applyTheme(preferences.theme);
      render();
    });
  });

  monthPicker.value = currentMonth;
  monthPicker.addEventListener('change', (e) => {
    if (e.target.value) {
      currentMonth = e.target.value;
      render();
    }
  });

  monthlyIncomeInput.addEventListener('input', (e) => {
    const val = parseFloat(e.target.value);
    const monthData = getMonthData();
    monthData.income = isNaN(val) || val < 0 ? 0 : val;
    saveData();
    render();
  });

  addItemForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = itemNameInput.value.trim();
    const amount = parseFloat(itemAmountInput.value);

    if (!name || isNaN(amount) || amount <= 0) return;

    const monthData = getMonthData();
    monthData.items.push({
      id: `item_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      name,
      amount,
      necessity: itemNecessityInput.value,
      paid: false,
    });

    saveData();
    itemNameInput.value = '';
    itemAmountInput.value = '';
    itemNameInput.focus();
    render();
  });

  spendingList.addEventListener('click', (e) => {
    const target = e.target.closest('[data-action]');
    if (!target) return;
    const { action, id } = target.dataset;
    const monthData = getMonthData();

    if (action === 'delete') {
      monthData.items = monthData.items.filter((item) => item.id !== id);
      saveData();
      render();
    } else if (action === 'toggle') {
      const item = monthData.items.find((i) => i.id === id);
      if (item) {
        item.paid = !item.paid;
        saveData();
        render();
      }
    }
  });

  clearMonthBtn.addEventListener('click', () => {
    const monthData = getMonthData();
    monthData.items = [];
    saveData();
    render();
  });

  // Init
  render();
})();
