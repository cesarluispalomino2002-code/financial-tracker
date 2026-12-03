import React, { useState } from 'react';

const WEEKDAYS = ['LUN', 'MAR', 'MIÉ', 'JUE', 'VIE', 'SÁB', 'DOM'];

function toLocalDateKey(dateValue) {
  if (!dateValue) return '';
  if (/^\d{4}-\d{2}-\d{2}$/.test(dateValue)) return dateValue;
  const parsed = new Date(dateValue);
  if (Number.isNaN(parsed.getTime())) return '';
  const y = parsed.getFullYear();
  const m = String(parsed.getMonth() + 1).padStart(2, '0');
  const d = String(parsed.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export default function CalendarView({ selectedMonth, expenses = [] }) {
  const [activeDayKey, setActiveDayKey] = useState(null);

  const [year, month] = selectedMonth.split('-').map(Number);
  const firstDayOfMonth = new Date(year, month - 1, 1);
  const daysInMonth = new Date(year, month, 0).getDate();

  // Convertir domingo (0) -> 6, lunes (1) -> 0
  const startOffset = (firstDayOfMonth.getDay() + 6) % 7;

  // Agrupar gastos del mes por YYYY-MM-DD
  const expensesByDay = {};
  expenses.forEach((exp) => {
    const key = toLocalDateKey(exp.date);
    if (!key.startsWith(`${selectedMonth}-`)) return;
    if (!expensesByDay[key]) expensesByDay[key] = [];
    expensesByDay[key].push(exp);
  });

  const cells = [];
  for (let i = 0; i < startOffset; i++) {
    cells.push({ type: 'empty', key: `empty-${i}` });
  }
  for (let day = 1; day <= daysInMonth; day++) {
    const dd = String(day).padStart(2, '0');
    const mm = String(month).padStart(2, '0');
    const dateKey = `${year}-${mm}-${dd}`;
    const dayExpenses = expensesByDay[dateKey] || [];
    const dayTotal = dayExpenses.reduce((sum, item) => sum + (Number(item.amount) || 0), 0);
    cells.push({
      type: 'day',
      day,
      dateKey,
      dayExpenses,
      dayTotal,
    });
  }

  const selectedDayExpenses = activeDayKey ? expensesByDay[activeDayKey] || [] : [];
  const selectedDayTotal = selectedDayExpenses.reduce(
    (sum, item) => sum + (Number(item.amount) || 0),
    0
  );

  return (
    <div
      style={{
        backgroundColor: '#1e293b',
        border: '1px solid #334155',
        borderRadius: '12px',
        padding: '0.9rem',
        color: '#f8fafc',
      }}
    >
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(7, 1fr)',
          gap: '0.35rem',
          marginBottom: '0.45rem',
          textAlign: 'center',
        }}
      >
        {WEEKDAYS.map((wd) => (
          <div
            key={wd}
            style={{
              fontSize: '0.7rem',
              fontWeight: 700,
              color: '#94a3b8',
              padding: '0.25rem 0',
            }}
          >
            {wd}
          </div>
        ))}
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(7, 1fr)',
          gap: '0.35rem',
        }}
      >
        {cells.map((cell) => {
          if (cell.type === 'empty') {
            return (
              <div
                key={cell.key}
                style={{
                  minHeight: '58px',
                  borderRadius: '8px',
                  backgroundColor: 'rgba(15, 23, 42, 0.35)',
                }}
              />
            );
          }

          const hasSpent = cell.dayTotal > 0;
          return (
            <button
              key={cell.dateKey}
              type="button"
              onClick={() => setActiveDayKey(cell.dateKey)}
              style={{
                minHeight: '58px',
                borderRadius: '8px',
                border: hasSpent ? '1px solid #0284c7' : '1px solid #334155',
                backgroundColor: hasSpent ? 'rgba(2, 132, 199, 0.16)' : '#0f172a',
                color: '#f8fafc',
                padding: '0.3rem',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                alignItems: 'flex-start',
                cursor: 'pointer',
                textAlign: 'left',
              }}
            >
              <span style={{ fontSize: '0.78rem', fontWeight: 600, color: '#e2e8f0' }}>
                {cell.day}
              </span>
              {hasSpent ? (
                <span
                  style={{
                    fontSize: '0.68rem',
                    fontWeight: 700,
                    color: '#38bdf8',
                    lineHeight: 1.15,
                    wordBreak: 'break-word',
                  }}
                >
                  S/.{cell.dayTotal.toFixed(0)}
                </span>
              ) : (
                <span style={{ fontSize: '0.65rem', color: '#475569' }}>—</span>
              )}
            </button>
          );
        })}
      </div>

      {activeDayKey && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Movimientos del ${activeDayKey}`}
          onClick={() => setActiveDayKey(null)}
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
                <h3 style={{ margin: 0, fontSize: '1.05rem' }}>
                  Gastos del {activeDayKey}
                </h3>
                <div style={{ fontSize: '0.84rem', color: '#38bdf8', marginTop: '0.2rem' }}>
                  Total del día: <strong>S/. {selectedDayTotal.toFixed(2)}</strong>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setActiveDayKey(null)}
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

            <div style={{ marginTop: '0.85rem', display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
              {selectedDayExpenses.length === 0 ? (
                <p style={{ color: '#94a3b8', margin: '0.5rem 0', fontSize: '0.88rem' }}>
                  No hay gastos registrados en esta fecha.
                </p>
              ) : (
                selectedDayExpenses.map((item) => (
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
                        {item.category || 'General'} · {item.subcategory || 'Sin subcategoría'}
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