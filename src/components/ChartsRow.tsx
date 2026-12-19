import { useEffect, useRef } from 'react';
import Chart from 'chart.js/auto';
import type { BudgetData, SpendingItem, Theme } from '../types';
import { formatCurrency, formatMonthLabel } from '../utils/format';

interface ChartsRowProps {
  data: BudgetData;
  items: SpendingItem[];
  theme: Theme;
}

export default function ChartsRow({ data, items, theme }: ChartsRowProps) {
  const lineCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const pieCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const lineChartRef = useRef<Chart | null>(null);
  const pieChartRef = useRef<Chart | null>(null);

  const isDark = theme === 'dark';

  const necessaryTotal = items.reduce(
    (sum, item) => (item.necessity === 'unnecessary' ? sum : sum + item.amount),
    0
  );
  const unnecessaryTotal = items.reduce(
    (sum, item) => (item.necessity === 'unnecessary' ? sum + item.amount : sum),
    0
  );

  const months = Object.keys(data)
    .filter((ym) => {
      const m = data[ym];
      return m && ((Number(m.income) || 0) > 0 || (m.items && m.items.length > 0));
    })
    .sort();

  useEffect(() => {
    if (lineChartRef.current) {
      lineChartRef.current.destroy();
      lineChartRef.current = null;
    }

    if (months.length === 0 || !lineCanvasRef.current) return;
    const ctx = lineCanvasRef.current.getContext('2d');
    if (!ctx) return;

    const labels = months.map(formatMonthLabel);
    const incomeSeries: number[] = [];
    const expenseSeries: number[] = [];
    const necessarySeries: number[] = [];
    const unnecessarySeries: number[] = [];

    months.forEach((ym) => {
      const m = data[ym] || { income: 0, items: [] };
      const mItems = m.items || [];
      let totalExpense = 0;
      let necessary = 0;
      let unnecessary = 0;

      mItems.forEach((item) => {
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

    lineChartRef.current = new Chart(ctx, {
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
        interaction: { mode: 'index', intersect: false },
        plugins: {
          legend: {
            position: 'bottom',
            labels: {
              boxWidth: 12,
              usePointStyle: true,
              padding: 16,
              color: isDark ? '#e2e8f0' : '#475569',
            },
          },
          tooltip: {
            callbacks: {
              label: (tooltipCtx) =>
                `${tooltipCtx.dataset.label}: ${formatCurrency(tooltipCtx.parsed.y ?? 0)}`,
            },
          },
        },
        scales: {
          y: {
            beginAtZero: true,
            ticks: {
              color: isDark ? '#cbd5e1' : '#64748b',
              callback: (val) => formatCurrency(Number(val)),
            },
            grid: { color: 'rgba(148, 163, 184, 0.15)' },
          },
          x: {
            ticks: { color: isDark ? '#cbd5e1' : '#64748b' },
            grid: { display: false },
          },
        },
      },
    });

    return () => {
      if (lineChartRef.current) {
        lineChartRef.current.destroy();
        lineChartRef.current = null;
      }
    };
  }, [data, months.join(','), isDark]);

  useEffect(() => {
    if (pieChartRef.current) {
      pieChartRef.current.destroy();
      pieChartRef.current = null;
    }

    if (items.length === 0 || !pieCanvasRef.current) return;
    const ctx = pieCanvasRef.current.getContext('2d');
    if (!ctx) return;

    pieChartRef.current = new Chart(ctx, {
      type: 'pie',
      data: {
        labels: ['Necessary', 'Unnecessary'],
        datasets: [
          {
            data: [necessaryTotal, unnecessaryTotal],
            backgroundColor: ['#4f46e5', '#f59e0b'],
            borderWidth: 2,
            borderColor: isDark ? '#1e293b' : '#ffffff',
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
              color: isDark ? '#e2e8f0' : '#475569',
            },
          },
        },
      },
    });

    return () => {
      if (pieChartRef.current) {
        pieChartRef.current.destroy();
        pieChartRef.current = null;
      }
    };
  }, [necessaryTotal, unnecessaryTotal, items.length, isDark]);

  return (
    <section className="grid grid-cols-1 lg:grid-cols-10 gap-6 items-stretch">
      {/* Monthly Comparison Line Chart (70%) */}
      <div className="lg:col-span-7 bg-white rounded-2xl p-5 border border-slate-200 shadow-xs flex flex-col">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Monthly Comparison</h2>
            <p className="text-xs text-slate-500">
              Income vs. Expense vs. Necessary &amp; Unnecessary spending across months
            </p>
          </div>
        </div>
        <div className="relative flex-1 min-h-64 flex items-center justify-center">
          {months.length > 0 ? (
            <canvas ref={lineCanvasRef} />
          ) : (
            <p className="text-xs text-slate-400 text-center">
              Add income or spending items to see monthly trends
            </p>
          )}
        </div>
      </div>

      {/* Necessary vs Unnecessary Pie Chart (30%) */}
      <div className="lg:col-span-3 bg-white rounded-2xl p-5 border border-slate-200 shadow-xs flex flex-col justify-between">
        <div className="mb-4">
          <h2 className="text-base font-semibold text-slate-900">Expense Breakdown</h2>
          <p className="text-xs text-slate-500">Necessary vs. Unnecessary</p>
        </div>
        <div className="relative h-56 flex items-center justify-center">
          {items.length > 0 ? (
            <canvas ref={pieCanvasRef} />
          ) : (
            <p className="text-xs text-slate-400 text-center">
              Add spending items to see the comparison
            </p>
          )}
        </div>
        <div className="mt-4 pt-3 border-t border-slate-100 grid grid-cols-2 gap-2 text-xs">
          <div>
            <span className="text-slate-500">Necessary:</span>
            <p className="font-semibold text-indigo-600 tabular-nums mt-0.5">
              {formatCurrency(necessaryTotal)}
            </p>
          </div>
          <div>
            <span className="text-slate-500">Unnecessary:</span>
            <p className="font-semibold text-amber-600 tabular-nums mt-0.5">
              {formatCurrency(unnecessaryTotal)}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
