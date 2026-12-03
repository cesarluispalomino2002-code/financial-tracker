import React, { useState, useMemo } from 'react';

const PALETTE = [
  '#10b981', // esmeralda
  '#f59e0b', // ámbar
  '#38bdf8', // celeste
  '#ec4899', // rosa
  '#8b5cf6', // violeta
  '#ef4444', // rojo
  '#14b8a6', // teal
  '#f97316', // naranja
];

function toYearMonth(dateValue) {
  if (!dateValue) return '';
  if (/^\d{4}-\d{2}/.test(dateValue)) {
    return dateValue.slice(0, 7);
  }
  const parsed = new Date(dateValue);
  if (Number.isNaN(parsed.getTime())) return '';
  const y = parsed.getFullYear();
  const m = String(parsed.getMonth() + 1).padStart(2, '0');
  return `${y}-${m}`;
}

function polarToCartesian(cx, cy, r, angleDeg) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

function describeDonutSlice(cx, cy, outerR, innerR, startAngle, endAngle) {
  const sweep = endAngle - startAngle;
  if (sweep >= 359.99) {
    const mid = startAngle + 180;
    const p1 = polarToCartesian(cx, cy, outerR, startAngle);
    const p2 = polarToCartesian(cx, cy, outerR, mid);
    const p3 = polarToCartesian(cx, cy, innerR, mid);
    const p4 = polarToCartesian(cx, cy, innerR, startAngle);
    return [
      `M ${p1.x} ${p1.y}`,
      `A ${outerR} ${outerR} 0 1 0 ${p2.x} ${p2.y}`,
      `A ${outerR} ${outerR} 0 1 0 ${p1.x} ${p1.y}`,
      'Z',
      `M ${p4.x} ${p4.y}`,
      `A ${innerR} ${innerR} 0 1 1 ${p3.x} ${p3.y}`,
      `A ${innerR} ${innerR} 0 1 1 ${p4.x} ${p4.y}`,
      'Z',
    ].join(' ');
  }

  const largeArcFlag = sweep > 180 ? 1 : 0;
  const outerStart = polarToCartesian(cx, cy, outerR, endAngle);
  const outerEnd = polarToCartesian(cx, cy, outerR, startAngle);
  const innerStart = polarToCartesian(cx, cy, innerR, startAngle);
  const innerEnd = polarToCartesian(cx, cy, innerR, endAngle);

  return [
    `M ${outerStart.x} ${outerStart.y}`,
    `A ${outerR} ${outerR} 0 ${largeArcFlag} 0 ${outerEnd.x} ${outerEnd.y}`,
    `L ${innerStart.x} ${innerStart.y}`,
    `A ${innerR} ${innerR} 0 ${largeArcFlag} 1 ${innerEnd.x} ${innerEnd.y}`,
    'Z',
  ].join(' ');
}

export default function Dashboard({
  expenses = [],
  categories = [],
  selectedMonth = '',
}) {
  const [periodMode, setPeriodMode] = useState('selected_month'); // 'selected_month' | 'all'
  const [categoryFilter, setCategoryFilter] = useState('all');

  const allCategoryNames = useMemo(() => {
    const fromExpenses = expenses.map((e) => e.category || 'General');
    return Array.from(new Set([...(categories || []), ...fromExpenses]));
  }, [categories, expenses]);

  const filteredExpenses = useMemo(() => {
    return expenses.filter((exp) => {
      if (periodMode === 'selected_month' && selectedMonth) {
        if (toYearMonth(exp.date) !== selectedMonth) return false;
      }
      if (categoryFilter !== 'all') {
        const expCat = exp.category || 'General';
        if (expCat !== categoryFilter) return false;
      }
      return true;
    });
  }, [expenses, periodMode, selectedMonth, categoryFilter]);

  const totalSpent = useMemo(
    () => filteredExpenses.reduce((sum, item) => sum + (Number(item.amount) || 0), 0),
    [filteredExpenses]
  );

  const slices = useMemo(() => {
    if (totalSpent <= 0) return [];

    const grouped = {};
    filteredExpenses.forEach((item) => {
      const cat = item.category || 'General';
      grouped[cat] = (grouped[cat] || 0) + (Number(item.amount) || 0);
    });

    const entries = Object.entries(grouped).sort((a, b) => b[1] - a[1]);
    let currentAngle = 0;

    return entries.map(([cat, amount], idx) => {
      const percent = (amount / totalSpent) * 100;
      const sweep = (amount / totalSpent) * 360;
      const startAngle = currentAngle;
      const endAngle = currentAngle + sweep;
      currentAngle = endAngle;

      return {
        category: cat,
        amount,
        percent,
        color: PALETTE[idx % PALETTE.length],
        path: describeDonutSlice(110, 110, 96, 56, startAngle, endAngle),
      };
    });
  }, [filteredExpenses, totalSpent]);

  return (
    <div
      style={{
        backgroundColor: '#1e293b',
        border: '1px solid #334155',
        borderRadius: '14px',
        padding: '1.1rem',
        color: '#f8fafc',
      }}
    >
      <div style={{ fontSize: '0.82rem', color: '#94a3b8' }}>Resumen de Gastos</div>
      <div
        style={{
          fontSize: '1.85rem',
          fontWeight: 700,
          color: '#f8fafc',
          marginTop: '0.15rem',
          marginBottom: '0.85rem',
        }}
      >
        S/.{totalSpent.toFixed(2)}
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: '0.55rem',
          marginBottom: '1rem',
        }}
      >
        <select
          value={periodMode}
          onChange={(e) => setPeriodMode(e.target.value)}
          style={{
            padding: '0.48rem 0.6rem',
            borderRadius: '8px',
            border: '1px solid #475569',
            backgroundColor: '#0f172a',
            color: '#f8fafc',
            fontSize: '0.82rem',
          }}
        >
          <option value="selected_month">Este mes</option>
          <option value="all">Todo el historial</option>
        </select>

        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          style={{
            padding: '0.48rem 0.6rem',
            borderRadius: '8px',
            border: '1px solid #475569',
            backgroundColor: '#0f172a',
            color: '#f8fafc',
            fontSize: '0.82rem',
          }}
        >
          <option value="all">Todas las categorías</option>
          {allCategoryNames.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
      </div>

      {slices.length === 0 ? (
        <div
          style={{
            padding: '2.5rem 1rem',
            textAlign: 'center',
            color: '#64748b',
            fontSize: '0.88rem',
          }}
        >
          No hay gastos registrados en este periodo.
        </div>
      ) : (
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '0.9rem',
          }}
        >
          <svg
            width="220"
            height="220"
            viewBox="0 0 220 220"
            role="img"
            aria-label="Distribución de gastos por categoría"
          >
            {slices.map((slice) => (
              <path
                key={slice.category}
                d={slice.path}
                fill={slice.color}
                stroke="#1e293b"
                strokeWidth="2"
              />
            ))}
          </svg>

          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'center',
              gap: '0.55rem 0.9rem',
              fontSize: '0.78rem',
            }}
          >
            {slices.map((slice) => (
              <div
                key={slice.category}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.38rem',
                  color: '#e2e8f0',
                }}
              >
                <span
                  style={{
                    width: '12px',
                    height: '8px',
                    borderRadius: '2px',
                    backgroundColor: slice.color,
                    display: 'inline-block',
                  }}
                />
                <span>
                  {slice.category} ({slice.percent.toFixed(0)}%)
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}