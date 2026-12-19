import { useEffect, useRef, useState } from 'react';
import { Card, Col, Divider, Empty, Row, Segmented, Typography } from 'antd';
import Chart from 'chart.js/auto';
import type { BudgetData, PieMode, SpendingItem, Theme } from '../types';
import { formatCurrency, formatMonthLabel } from '../utils/format';

const CATEGORY_COLORS = [
  '#4f46e5',
  '#10b981',
  '#f59e0b',
  '#f43f5e',
  '#06b6d4',
  '#8b5cf6',
  '#ec4899',
  '#84cc16',
];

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

  const [pieMode, setPieMode] = useState<PieMode>('necessity');
  const isDark = theme === 'dark';

  const necessaryTotal = items.reduce(
    (sum, item) => (item.necessity === 'unnecessary' ? sum : sum + item.amount),
    0
  );
  const unnecessaryTotal = items.reduce(
    (sum, item) => (item.necessity === 'unnecessary' ? sum + item.amount : sum),
    0
  );

  const categoryTotalsMap = items.reduce<Record<string, number>>((acc, item) => {
    const cat = item.category || 'Uncategorized';
    acc[cat] = (acc[cat] || 0) + item.amount;
    return acc;
  }, {});
  const categoryEntries = Object.entries(categoryTotalsMap).sort((a, b) => b[1] - a[1]);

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

    const pieLabels =
      pieMode === 'necessity'
        ? ['Necessary', 'Unnecessary']
        : categoryEntries.map(([cat]) => cat);
    const pieData =
      pieMode === 'necessity'
        ? [necessaryTotal, unnecessaryTotal]
        : categoryEntries.map(([, total]) => total);
    const pieColors =
      pieMode === 'necessity'
        ? ['#4f46e5', '#f59e0b']
        : categoryEntries.map((_, idx) => CATEGORY_COLORS[idx % CATEGORY_COLORS.length]);

    pieChartRef.current = new Chart(ctx, {
      type: 'pie',
      data: {
        labels: pieLabels,
        datasets: [
          {
            data: pieData,
            backgroundColor: pieColors,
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
  }, [pieMode, necessaryTotal, unnecessaryTotal, JSON.stringify(categoryEntries), items.length, isDark]);

  return (
    <Row gutter={[24, 24]} align="stretch">
      {/* Monthly Comparison Line Chart (~70%) */}
      <Col xs={24} lg={17}>
        <Card
          title="Monthly Comparison"
          extra={
            <Typography.Text type="secondary" style={{ fontSize: 12 }}>
              Income vs. Expense vs. Necessary &amp; Unnecessary
            </Typography.Text>
          }
          style={{ height: '100%' }}
        >
          <div style={{ height: 270, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            {months.length > 0 ? (
              <canvas ref={lineCanvasRef} />
            ) : (
              <Empty description="Add income or spending items to see monthly trends" />
            )}
          </div>
        </Card>
      </Col>

      {/* Pie Chart: Necessity vs Category (~30%) */}
      <Col xs={24} lg={7}>
        <Card
          title="Expense Breakdown"
          extra={
            <Segmented<PieMode>
              size="small"
              value={pieMode}
              onChange={(val) => setPieMode(val)}
              options={[
                { label: 'Necessity', value: 'necessity' },
                { label: 'Category', value: 'category' },
              ]}
            />
          }
          style={{ height: '100%' }}
        >
          <div style={{ height: 210, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            {items.length > 0 ? (
              <canvas ref={pieCanvasRef} />
            ) : (
              <Empty description="Add spending items to see the comparison" />
            )}
          </div>
          <Divider style={{ margin: '12px 0' }} />
          {pieMode === 'necessity' ? (
            <Row gutter={8}>
              <Col span={12}>
                <Typography.Text type="secondary" style={{ fontSize: 12 }}>
                  Necessary:
                </Typography.Text>
                <div>
                  <Typography.Text strong style={{ color: '#6366f1' }}>
                    {formatCurrency(necessaryTotal)}
                  </Typography.Text>
                </div>
              </Col>
              <Col span={12}>
                <Typography.Text type="secondary" style={{ fontSize: 12 }}>
                  Unnecessary:
                </Typography.Text>
                <div>
                  <Typography.Text strong style={{ color: '#f59e0b' }}>
                    {formatCurrency(unnecessaryTotal)}
                  </Typography.Text>
                </div>
              </Col>
            </Row>
          ) : (
            <Row gutter={[8, 6]}>
              {categoryEntries.length === 0 ? (
                <Col span={24}>
                  <Typography.Text type="secondary" style={{ fontSize: 12 }}>
                    No category data yet
                  </Typography.Text>
                </Col>
              ) : (
                categoryEntries.map(([cat, total], idx) => (
                  <Col span={12} key={cat}>
                    <Typography.Text type="secondary" style={{ fontSize: 12 }} ellipsis>
                      {cat}:
                    </Typography.Text>
                    <div>
                      <Typography.Text
                        strong
                        style={{ color: CATEGORY_COLORS[idx % CATEGORY_COLORS.length] }}
                      >
                        {formatCurrency(total)}
                      </Typography.Text>
                    </div>
                  </Col>
                ))
              )}
            </Row>
          )}
        </Card>
      </Col>
    </Row>
  );
}
