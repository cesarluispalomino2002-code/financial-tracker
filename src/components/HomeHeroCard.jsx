import React, { useMemo } from 'react';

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
  if (!ym || !/^\d{4}-\d{2}$/.test(ym)) return getCurrentYearMonthHero();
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

function getTodayDateString() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function parseExpenseDate(dateValue) {
  if (!dateValue) return null;
  const match = String(dateValue).match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (match) {
    return {
      fullDate: `${match[1]}-${match[2]}-${match[3]}`,
      ym: `${match[1]}-${match[2]}`,
      day: parseInt(match[3], 10),
    };
  }
  const parsed = new Date(dateValue);
  if (Number.isNaN(parsed.getTime())) return null;
  const y = parsed.getFullYear();
  const m = String(parsed.getMonth() + 1).padStart(2, '0');
  const d = String(parsed.getDate()).padStart(2, '0');
  return {
    fullDate: `${y}-${m}-${d}`,
    ym: `${y}-${m}`,
    day: parsed.getDate(),
  };
}

function getDaysInYM(ym) {
  if (!ym || !/^\d{4}-\d{2}$/.test(ym)) return 30;
  const [y, m] = ym.split('-').map(Number);
  return new Date(y, m, 0).getDate();
}

const shortcutBtnStyle = {
  flex: 1,
  minWidth: 0,
  backgroundColor: 'rgba(15, 23, 42, 0.72)',
  border: '1px solid rgba(56, 189, 248, 0.28)',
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
  expenses = [],
  onAddExpense,
  onCreateCategory,
  onRecentHistory,
}) {
  const currentYM = getCurrentYearMonthHero();
  const todayStr = getTodayDateString();
  const todayDay = new Date().getDate();
  const isCurrent = selectedMonth === currentYM;

  const summaryStats = useMemo(() => {
    const activeYM = selectedMonth || currentYM;
    const prevYM = shiftYearMonth(activeYM, -1);

    const maxDayForSelected = Math.min(todayDay, getDaysInYM(activeYM));
    const maxDayForPrev = Math.min(todayDay, getDaysInYM(prevYM));

    let todaySpent = 0;
    let selectedCumToDay = 0;
    let prevCumToDay = 0;

    (expenses || []).forEach((exp) => {
      const parsed = parseExpenseDate(exp.date);
      if (!parsed) return;
      const amt = Number(exp.amount) || 0;

      if (parsed.fullDate === todayStr) {
        todaySpent += amt;
      }

      if (parsed.ym === activeYM && parsed.day >= 1 && parsed.day <= maxDayForSelected) {
        selectedCumToDay += amt;
      }

      if (parsed.ym === prevYM && parsed.day >= 1 && parsed.day <= maxDayForPrev) {
        prevCumToDay += amt;
      }
    });

    const diffVsPrev = selectedCumToDay - prevCumToDay;

    return {
      todaySpent,
      diffVsPrev,
      compareDay: todayDay,
    };
  }, [expenses, selectedMonth, currentYM, todayStr, todayDay]);

  const isHigher = summaryStats.diffVsPrev > 0;
  const isLower = summaryStats.diffVsPrev < 0;

  return (
    <div
      style={{
        background:
          'linear-gradient(135deg, rgba(2, 132, 199, 0.34) 0%, rgba(14, 116, 144, 0.22) 48%, #1e293b 100%)',
        border: '1px solid rgba(56, 189, 248, 0.42)',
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
          <div style={{ fontSize: '0.84rem', color: '#bae6fd', fontWeight: 500 }}>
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
                color: '#7dd3fc',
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
              backgroundColor: 'rgba(15, 23, 42, 0.68)',
              border: '1px solid rgba(56, 189, 248, 0.25)',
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
            backgroundColor: '#0284c7',
            border: '1px solid #38bdf8',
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

      {/* Espacio resumen inferior 40/60: Hoy has gastado + Llevas gastado vs mes anterior */}
      <div
        style={{
          marginTop: '0.85rem',
          paddingTop: '0.75rem',
          borderTop: '1px solid rgba(56, 189, 248, 0.22)',
          display: 'grid',
          gridTemplateColumns: 'minmax(0, 0.4fr) minmax(0, 0.6fr)',
          gap: '0.55rem',
        }}
      >
        <div
          style={{
            backgroundColor: 'rgba(15, 23, 42, 0.62)',
            border: '1px solid rgba(148, 163, 184, 0.2)',
            borderRadius: '11px',
            padding: '0.6rem 0.7rem',
            minWidth: 0,
          }}
        >
          <div
            style={{
              fontSize: '0.74rem',
              fontWeight: 500,
              color: '#cbd5e1',
            }}
          >
            Hoy has gastado
          </div>
          <div
            style={{
              fontSize: '0.95rem',
              fontWeight: 700,
              color: '#f8fafc',
              marginTop: '0.22rem',
            }}
          >
            S/. {summaryStats.todaySpent.toFixed(2)}
          </div>
        </div>

        <div
          style={{
            backgroundColor: isHigher
              ? 'rgba(127, 29, 29, 0.35)'
              : isLower
              ? 'rgba(6, 78, 59, 0.35)'
              : 'rgba(15, 23, 42, 0.62)',
            border: isHigher
              ? '1px solid rgba(239, 68, 68, 0.55)'
              : isLower
              ? '1px solid rgba(16, 185, 129, 0.55)'
              : '1px solid rgba(148, 163, 184, 0.2)',
            borderRadius: '11px',
            padding: '0.6rem 0.7rem',
            minWidth: 0,
          }}
        >
          <div
            style={{
              fontSize: '0.74rem',
              fontWeight: 500,
              color: isHigher ? '#fecaca' : isLower ? '#a7f3d0' : '#cbd5e1',
            }}
          >
            Llevas gastado (día {summaryStats.compareDay})
          </div>
          <div
            style={{
              fontSize: '0.92rem',
              fontWeight: 700,
              color: isHigher ? '#f87171' : isLower ? '#34d399' : '#e2e8f0',
              marginTop: '0.22rem',
            }}
          >
            {isHigher
              ? `+S/. ${summaryStats.diffVsPrev.toFixed(2)} vs mes ant.`
              : isLower
              ? `-S/. ${Math.abs(summaryStats.diffVsPrev).toFixed(2)} vs mes ant.`
              : 'S/. 0.00 vs mes ant.'}
          </div>
        </div>
      </div>
    </div>
  );
}