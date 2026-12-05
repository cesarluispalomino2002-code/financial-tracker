import React from 'react';

function formatYearMonthSpanish(ym) {
  if (!ym || !/^\d{4}-\d{2}$/.test(ym)) return 'Mes actual';
  const [y, m] = ym.split('-').map(Number);
  const date = new Date(y, m - 1, 1);
  const formatted = new Intl.DateTimeFormat('es-PE', {
    month: 'long',
    year: 'numeric',
  }).format(date);
  return formatted.charAt(0).toUpperCase() + formatted.slice(1);
}

function shiftYearMonth(ym, deltaMonths) {
  const [y, m] = ym.split('-').map(Number);
  const d = new Date(y, m - 1 + deltaMonths, 1);
  const nextY = d.getFullYear();
  const nextM = String(d.getMonth() + 1).padStart(2, '0');
  return `${nextY}-${nextM}`;
}

export function getCurrentYearMonthHero() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  return `${y}-${m}`;
}

const shortcutBtnStyle = {
  flex: 1,
  minWidth: 0,
  backgroundColor: 'rgba(15, 23, 42, 0.65)',
  border: '1px solid rgba(167, 139, 250, 0.28)',
  borderRadius: '12px',
  padding: '0.62rem 0.5rem',
  color: '#f8fafc',
  fontSize: '0.78rem',
  fontWeight: 600,
  cursor: 'pointer',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: '0.35rem',
  transition: 'background-color 0.15s ease, border-color 0.15s ease',
  whiteSpace: 'nowrap',
};

export default function HomeHeroCard({
  selectedMonth,
  onChangeMonth,
  monthTotal = 0,
  monthCount = 0,
  onAddExpense,
  onCreateCategory,
  onRecentHistory,
}) {
  const currentYM = getCurrentYearMonthHero();
  const isCurrent = selectedMonth === currentYM;

  return (
    <div
      style={{
        background:
          'linear-gradient(135deg, rgba(124, 58, 237, 0.32) 0%, rgba(88, 28, 135, 0.22) 45%, #1e293b 100%)',
        border: '1px solid rgba(139, 92, 246, 0.42)',
        borderRadius: '16px',
        padding: '1.1rem',
        color: '#f8fafc',
        margin: 0,
      }}
    >
      {/* Fila superior: Total gastado a la izquierda + Mes actual y selector de mes a la derecha */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          gap: '0.6rem',
        }}
      >
        <div>
          <div style={{ fontSize: '0.84rem', color: '#ddd6fe', fontWeight: 500 }}>
            Total gastado
          </div>
          <div style={{ fontSize: '0.75rem', color: '#94a3b8', marginTop: '0.15rem' }}>
            {monthCount} {monthCount === 1 ? 'movimiento' : 'movimientos'} en el mes
          </div>
        </div>

        {/* "Mes actual" a la izquierda del selector de mes */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.45rem',
            flexWrap: 'wrap',
            justifyContent: 'flex-end',
          }}
        >
          {!isCurrent && (
            <button
              type="button"
              onClick={() => onChangeMonth(currentYM)}
              style={{
                background: 'none',
                border: 'none',
                color: '#c4b5fd',
                fontSize: '0.75rem',
                fontWeight: 600,
                cursor: 'pointer',
                padding: '0.15rem 0.2rem',
                whiteSpace: 'nowrap',
              }}
            >
              Mes actual
            </button>
          )}

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.3rem',
              backgroundColor: 'rgba(15, 23, 42, 0.65)',
              border: '1px solid rgba(148, 163, 184, 0.25)',
              borderRadius: '10px',
              padding: '0.2rem 0.3rem',
            }}
          >
            <button
              type="button"
              onClick={() => onChangeMonth(shiftYearMonth(selectedMonth, -1))}
              aria-label="Mes anterior"
              style={{
                width: '26px',
                height: '26px',
                borderRadius: '7px',
                border: '1px solid #334155',
                backgroundColor: '#0f172a',
                color: '#f8fafc',
                fontSize: '1rem',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                lineHeight: 1,
              }}
            >
              ‹
            </button>

            <span
              style={{
                fontSize: '0.78rem',
                fontWeight: 600,
                color: '#f1f5f9',
                padding: '0 0.25rem',
              }}
            >
              {formatYearMonthSpanish(selectedMonth)}
            </span>

            <button
              type="button"
              onClick={() => onChangeMonth(shiftYearMonth(selectedMonth, 1))}
              aria-label="Mes siguiente"
              style={{
                width: '26px',
                height: '26px',
                borderRadius: '7px',
                border: '1px solid #334155',
                backgroundColor: '#0f172a',
                color: '#f8fafc',
                fontSize: '1rem',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                lineHeight: 1,
              }}
            >
              ›
            </button>
          </div>
        </div>
      </div>

      {/* Monto grande en soles */}
      <div
        style={{
          fontSize: '2rem',
          fontWeight: 700,
          color: '#ffffff',
          marginTop: '0.75rem',
          marginBottom: '1rem',
          letterSpacing: '-0.02em',
        }}
      >
        S/. {Number(monthTotal || 0).toFixed(2)}
      </div>

      {/* 3 botones de atajo */}
      <div
        style={{
          display: 'flex',
          gap: '0.5rem',
        }}
      >
        <button
          type="button"
          onClick={onAddExpense}
          style={{
            ...shortcutBtnStyle,
            backgroundColor: 'rgba(124, 58, 237, 0.35)',
            border: '1px solid rgba(167, 139, 250, 0.5)',
          }}
        >
          <span>+</span>
          <span>Añadir gasto</span>
        </button>

        <button
          type="button"
          onClick={onCreateCategory}
          style={shortcutBtnStyle}
        >
          <span>Crear categoría</span>
        </button>

        <button
          type="button"
          onClick={onRecentHistory}
          style={shortcutBtnStyle}
        >
          <span>Historial reciente</span>
        </button>
      </div>
    </div>
  );
}