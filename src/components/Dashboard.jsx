import React, { useState, useMemo, useRef } from 'react';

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

function parseCsvLine(line) {
  const result = [];
  let current = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === ',' && !inQuotes) {
      result.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  result.push(current.trim());
  return result;
}

export default function Dashboard({
  expenses = [],
  allExpenses = [],
  onImportExpenses,
  categories = [],
  selectedMonth = '',
}) {
  const [periodMode, setPeriodMode] = useState('selected_month');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [chartType, setChartType] = useState('donut'); // 'donut' | 'bars'
  const [activeCategory, setActiveCategory] = useState(null);
  const fileInputRef = useRef(null);

  const handleExportCsv = () => {
    const listToExport = allExpenses.length > 0 ? allExpenses : expenses;
    const headers = ['id', 'amount', 'reason', 'category', 'subcategory', 'date'];
    const rows = listToExport.map((item) =>
      headers
        .map((field) => {
          const val = String(item[field] ?? '').replace(/"/g, '""');
          return `"${val}"`;
        })
        .join(',')
    );
    const csvContent = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `gastos-${selectedMonth || 'respaldo'}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleImportFile = (e) => {
    const file = e.target.files?.[0];
    if (!file || !onImportExpenses) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const text = String(event.target?.result || '');
      const lines = text
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter(Boolean);
      if (lines.length <= 1) return;

      const parsed = lines.slice(1).map((line) => {
        const [id, amount, reason, category, subcategory, date] = parseCsvLine(line);
        return {
          id: id || crypto.randomUUID(),
          amount: parseFloat(amount) || 0,
          reason: reason || 'Gasto importado',
          category: category || 'General',
          subcategory: subcategory || 'Sin subcategoría',
          date: date || '',
        };
      });
      onImportExpenses(parsed);
    };
    reader.readAsText(file);
    e.target.value = '';
  };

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
    const maxAmount = entries.length > 0 ? entries[0][1] : 1;
    let currentAngle = 0;

    return entries.map(([cat, amount], idx) => {
      const percent = (amount / totalSpent) * 100;
      const barPercent = (amount / maxAmount) * 100;
      const sweep = (amount / totalSpent) * 360;
      const startAngle = currentAngle;
      const endAngle = currentAngle + sweep;
      currentAngle = endAngle;

      return {
        category: cat,
        amount,
        percent,
        barPercent,
        color: PALETTE[idx % PALETTE.length],
        path: describeDonutSlice(110, 110, 96, 56, startAngle, endAngle),
      };
    });
  }, [filteredExpenses, totalSpent]);

  const modalExpenses = useMemo(() => {
    if (!activeCategory) return [];
    return filteredExpenses.filter(
      (item) => (item.category || 'General') === activeCategory
    );
  }, [activeCategory, filteredExpenses]);

  const modalTotal = useMemo(
    () => modalExpenses.reduce((sum, item) => sum + (Number(item.amount) || 0), 0),
    [modalExpenses]
  );

  const modalColor = useMemo(() => {
    const found = slices.find((s) => s.category === activeCategory);
    return found ? found.color : '#38bdf8';
  }, [slices, activeCategory]);

  const subtleBtnStyle = {
    backgroundColor: 'rgba(15, 23, 42, 0.7)',
    border: '1px solid #334155',
    color: '#94a3b8',
    borderRadius: '6px',
    padding: '0.24rem 0.5rem',
    fontSize: '0.7rem',
    fontWeight: 500,
    cursor: 'pointer',
    lineHeight: 1.2,
  };

  const toggleBtnStyle = (active) => ({
    flex: 1,
    padding: '0.38rem 0.6rem',
    borderRadius: '7px',
    border: active ? '1px solid rgba(167, 139, 250, 0.5)' : '1px solid transparent',
    backgroundColor: active ? 'rgba(124, 58, 237, 0.28)' : 'transparent',
    color: active ? '#f8fafc' : '#94a3b8',
    fontWeight: active ? 600 : 500,
    fontSize: '0.78rem',
    cursor: 'pointer',
    transition: 'all 0.15s ease',
  });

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
      {/* Cabecera: Resumen de Gastos a la izquierda + CSV sutiles arriba a la derecha */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '0.5rem',
          marginBottom: '0.85rem',
        }}
      >
        <div style={{ fontSize: '0.92rem', fontWeight: 600, color: '#e2e8f0' }}>
          Resumen de Gastos
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
          <button
            type="button"
            onClick={handleExportCsv}
            style={subtleBtnStyle}
            title="Exportar gastos a CSV"
          >
            Exportar CSV
          </button>
          {onImportExpenses && (
            <>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                style={subtleBtnStyle}
                title="Importar gastos desde CSV"
              >
                Importar CSV
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept=".csv,text/csv"
                onChange={handleImportFile}
                style={{ display: 'none' }}
              />
            </>
          )}
        </div>
      </div>

      {/* Filtros de periodo y categoría */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: '0.55rem',
          marginBottom: '0.7rem',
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

      {/* Selector Dona / Barras */}
      <div
        role="group"
        aria-label="Tipo de gráfico"
        style={{
          display: 'flex',
          gap: '0.3rem',
          padding: '0.22rem',
          borderRadius: '9px',
          backgroundColor: '#0f172a',
          border: '1px solid #334155',
          marginBottom: '1rem',
        }}
      >
        <button
          type="button"
          onClick={() => setChartType('donut')}
          style={toggleBtnStyle(chartType === 'donut')}
        >
          Dona
        </button>
        <button
          type="button"
          onClick={() => setChartType('bars')}
          style={toggleBtnStyle(chartType === 'bars')}
        >
          Barras
        </button>
      </div>

      {slices.length === 0 ? (
        <div
          style={{
            padding: '2.2rem 1rem',
            textAlign: 'center',
            color: '#64748b',
            fontSize: '0.88rem',
          }}
        >
          No hay gastos registrados en este periodo.
        </div>
      ) : chartType === 'donut' ? (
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
                onClick={() => setActiveCategory(slice.category)}
                style={{ cursor: 'pointer', transition: 'opacity 0.15s ease' }}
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
              <button
                key={slice.category}
                type="button"
                onClick={() => setActiveCategory(slice.category)}
                style={{
                  background: 'none',
                  border: 'none',
                  padding: '0.15rem 0.25rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.38rem',
                  color: '#e2e8f0',
                  cursor: 'pointer',
                  fontSize: '0.78rem',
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
              </button>
            ))}
          </div>
        </div>
      ) : (
        /* Vista de Barras por categoría */
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {slices.map((slice) => (
            <button
              key={slice.category}
              type="button"
              onClick={() => setActiveCategory(slice.category)}
              style={{
                width: '100%',
                backgroundColor: '#0f172a',
                border: '1px solid #334155',
                borderRadius: '10px',
                padding: '0.65rem 0.75rem',
                color: '#f8fafc',
                cursor: 'pointer',
                textAlign: 'left',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'baseline',
                  gap: '0.5rem',
                  marginBottom: '0.4rem',
                  fontSize: '0.82rem',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.42rem', fontWeight: 600 }}>
                  <span
                    style={{
                      width: '9px',
                      height: '9px',
                      borderRadius: '50%',
                      backgroundColor: slice.color,
                      display: 'inline-block',
                    }}
                  />
                  <span>{slice.category}</span>
                  <span style={{ color: '#94a3b8', fontWeight: 400 }}>
                    ({slice.percent.toFixed(0)}%)
                  </span>
                </div>
                <strong style={{ color: '#f8fafc' }}>
                  S/. {slice.amount.toFixed(2)}
                </strong>
              </div>

              <div
                style={{
                  width: '100%',
                  height: '8px',
                  borderRadius: '999px',
                  backgroundColor: '#1e293b',
                  overflow: 'hidden',
                }}
              >
                <div
                  style={{
                    width: `${Math.min(Math.max(slice.barPercent, 3), 100)}%`,
                    height: '100%',
                    backgroundColor: slice.color,
                    borderRadius: '999px',
                    transition: 'width 0.25s ease',
                  }}
                />
              </div>
            </button>
          ))}
        </div>
      )}

      {activeCategory && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Desglose de ${activeCategory}`}
          onClick={() => setActiveCategory(null)}
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(2, 6, 23, 0.78)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1rem',
            zIndex: 2000,
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              width: '100%',
              maxWidth: '430px',
              maxHeight: '80vh',
              overflowY: 'auto',
              backgroundColor: '#1e293b',
              border: '1px solid #475569',
              borderRadius: '14px',
              padding: '1.1rem',
              color: '#f8fafc',
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                paddingBottom: '0.65rem',
                borderBottom: '1px solid #334155',
              }}
            >
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                  <span
                    style={{
                      width: '10px',
                      height: '10px',
                      borderRadius: '50%',
                      backgroundColor: modalColor,
                      display: 'inline-block',
                    }}
                  />
                  <h3 style={{ margin: 0, fontSize: '1.05rem' }}>{activeCategory}</h3>
                </div>
                <div style={{ fontSize: '0.84rem', color: '#38bdf8', marginTop: '0.2rem' }}>
                  Total gastado: <strong>S/. {modalTotal.toFixed(2)}</strong> ·{' '}
                  {modalExpenses.length}{' '}
                  {modalExpenses.length === 1 ? 'movimiento' : 'movimientos'}
                </div>
              </div>

              <button
                type="button"
                onClick={() => setActiveCategory(null)}
                style={{
                  border: '1px solid #475569',
                  backgroundColor: '#0f172a',
                  color: '#e2e8f0',
                  borderRadius: '8px',
                  padding: '0.35rem 0.65rem',
                  cursor: 'pointer',
                  fontSize: '0.82rem',
                }}
              >
                Cerrar
              </button>
            </div>

            <div
              style={{
                marginTop: '0.85rem',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.55rem',
              }}
            >
              {modalExpenses.length === 0 ? (
                <p style={{ color: '#94a3b8', margin: '0.5rem 0', fontSize: '0.88rem' }}>
                  No hay gastos en esta categoría para el periodo actual.
                </p>
              ) : (
                modalExpenses.map((item) => (
                  <div
                    key={item.id}
                    style={{
                      backgroundColor: '#0f172a',
                      border: '1px solid #334155',
                      borderRadius: '8px',
                      padding: '0.7rem 0.8rem',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: '0.5rem',
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>
                        {item.reason || item.title || item.description || 'Gasto sin título'}
                      </div>
                      <div style={{ fontSize: '0.76rem', color: '#94a3b8', marginTop: '0.15rem' }}>
                        {item.subcategory || 'Sin subcategoría'} · {item.date}
                      </div>
                    </div>
                    <strong style={{ color: '#f8fafc', fontSize: '0.92rem' }}>
                      S/. {(Number(item.amount) || 0).toFixed(2)}
                    </strong>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}