import React from 'react';

function formatYearMonthSpanish(ym) {
  if (!ym || !/^\d{4}-\d{2}$/.test(ym)) return 'Mes actual';
  const [y, m] = ym.split('-').map(Number);
  const date = new Date(y, m - 1, 1);
  const formatted = new Intl.DateTimeFormat('es-PE', {
    month: 'long',
    year: 'numeric',
  }).format(date);
  return formatted.charAt(0).toLowerCase() + formatted.slice(1);
}

function shiftYearMonth(ym, deltaMonths) {
  const [y, m] = ym.split('-').map(Number);
  const d = new Date(y, m - 1 + deltaMonths, 1);
  const nextY = d.getFullYear();
  const nextM = String(d.getMonth() + 1).padStart(2, '0');
  return `${nextY}-${nextM}`;
}

export function getCurrentYearMonth() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  return `${y}-${m}`;
}

export default function MonthStepper({
  selectedMonth,
  onChangeMonth,
  monthTotal = 0,
  monthCount = 0,
  showSummary = true,
}) {
  const currentYM = getCurrentYearMonth();
  const isCurrent = selectedMonth === currentYM;

  return (
    <div
      style={{
        backgroundColor: '#1e293b',
        border: '1px solid #334155',
        borderRadius: '12px',
        padding: '0.85rem 1rem',
        color: '#f8fafc',
        marginBottom: '0.85rem',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '0.5rem',
        }}
      >
        <button
          type="button"
          onClick={() => onChangeMonth(shiftYearMonth(selectedMonth, -1))}
          aria-label="Mes anterior"
          style={{
            width: '38px',
            height: '38px',
            borderRadius: '10px',
            border: '1px solid #475569',
            backgroundColor: '#0f172a',
            color: '#f8fafc',
            fontSize: '1.15rem',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          ‹
        </button>

        <div style={{ textAlign: 'center', flex: 1 }}>
          <div style={{ fontSize: '0.92rem', color: '#94a3b8' }}>
            {formatYearMonthSpanish(selectedMonth)}
          </div>
          {showSummary && (
            <div style={{ fontSize: '1.35rem', fontWeight: 700, color: '#f8fafc', marginTop: '0.15rem' }}>
              S/. {Number(monthTotal || 0).toFixed(2)}
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={() => onChangeMonth(shiftYearMonth(selectedMonth, 1))}
          aria-label="Mes siguiente"
          style={{
            width: '38px',
            height: '38px',
            borderRadius: '10px',
            border: '1px solid #475569',
            backgroundColor: '#0f172a',
            color: '#f8fafc',
            fontSize: '1.15rem',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          ›
        </button>
      </div>

      {showSummary && (
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginTop: '0.6rem',
            paddingTop: '0.55rem',
            borderTop: '1px solid #334155',
            fontSize: '0.8rem',
            color: '#94a3b8',
          }}
        >
          <span>{monthCount} {monthCount === 1 ? 'movimiento' : 'movimientos'} en el mes</span>
          {!isCurrent && (
            <button
              type="button"
              onClick={() => onChangeMonth(currentYM)}
              style={{
                background: 'none',
                border: 'none',
                color: '#38bdf8',
                fontWeight: 600,
                cursor: 'pointer',
                padding: 0,
                fontSize: '0.8rem',
              }}
            >
              Ir a mes actual
            </button>
          )}
        </div>
      )}
    </div>
  );
}