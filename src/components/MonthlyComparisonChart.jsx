import React, { useState, useMemo } from 'react';

function getCurrentYM() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  return `${y}-${m}`;
}

function getTodayDayOfMonth() {
  return new Date().getDate();
}

function shiftYM(ym, deltaMonths) {
  if (!ym || !/^\d{4}-\d{2}$/.test(ym)) return getCurrentYM();
  const [y, m] = ym.split('-').map(Number);
  const d = new Date(y, m - 1 + deltaMonths, 1);
  const nextY = d.getFullYear();
  const nextM = String(d.getMonth() + 1).padStart(2, '0');
  return `${nextY}-${nextM}`;
}

function getDaysInMonth(ym) {
  if (!ym || !/^\d{4}-\d{2}$/.test(ym)) return 30;
  const [y, m] = ym.split('-').map(Number);
  return new Date(y, m, 0).getDate();
}

function formatMonthLabel(ym) {
  if (!ym || !/^\d{4}-\d{2}$/.test(ym)) return 'Mes';
  const [y, m] = ym.split('-').map(Number);
  const d = new Date(y, m - 1, 1);
  const str = new Intl.DateTimeFormat('es-PE', {
    month: 'short',
    year: 'numeric',
  }).format(d);
  return str.replace('.', '').trim();
}

function parseExpenseDateParts(dateValue) {
  if (!dateValue) return null;
  const match = String(dateValue).match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (match) {
    return {
      ym: `${match[1]}-${match[2]}`,
      day: parseInt(match[3], 10),
    };
  }
  const parsed = new Date(dateValue);
  if (Number.isNaN(parsed.getTime())) return null;
  const y = parsed.getFullYear();
  const m = String(parsed.getMonth() + 1).padStart(2, '0');
  return {
    ym: `${y}-${m}`,
    day: parsed.getDate(),
  };
}

function buildDailyMapForMonth(expenses, targetYM, categoryFilter) {
  const daysCount = getDaysInMonth(targetYM);
  const daily = new Array(daysCount).fill(0);

  (expenses || []).forEach((exp) => {
    const parts = parseExpenseDateParts(exp.date);
    if (!parts || parts.ym !== targetYM) return;
    if (categoryFilter !== 'all') {
      const cat = exp.category || 'General';
      if (cat !== categoryFilter) return;
    }
    if (parts.day >= 1 && parts.day <= daysCount) {
      daily[parts.day - 1] += Number(exp.amount) || 0;
    }
  });

  return daily;
}

export default function MonthlyComparisonChart({
  expenses = [],
  categories = [],
  selectedMonth = '',
}) {
  const [mode, setMode] = useState('cumulative'); // 'cumulative' | 'daily'
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [hoveredIndex, setHoveredIndex] = useState(null);

  const activeYM = selectedMonth || getCurrentYM();
  const prevYM = shiftYM(activeYM, -1);
  const currentYM = getCurrentYM();
  const todayDay = getTodayDayOfMonth();

  const isCurrentMonth = activeYM === currentYM;
  const currentMonthMaxRevealDay = isCurrentMonth
    ? Math.min(todayDay, getDaysInMonth(activeYM))
    : getDaysInMonth(activeYM);

  const allCategoryOptions = useMemo(() => {
    const fromExp = (expenses || []).map((e) => e.category || 'General');
    return Array.from(new Set([...(categories || []), ...fromExp])).filter(Boolean);
  }, [categories, expenses]);

  const comparisonData = useMemo(() => {
    const currDaysCount = getDaysInMonth(activeYM);
    const prevDaysCount = getDaysInMonth(prevYM);
    const totalDays = Math.max(currDaysCount, prevDaysCount, 1);

    const currDailyRaw = buildDailyMapForMonth(expenses, activeYM, categoryFilter);
    const prevDailyRaw = buildDailyMapForMonth(expenses, prevYM, categoryFilter);

    let currRunning = 0;
    let prevRunning = 0;

    const points = [];
    for (let day = 1; day <= totalDays; day++) {
      const hasCurrDay = day <= currDaysCount;
      const hasPrevDay = day <= prevDaysCount;
      const isCurrRevealed = hasCurrDay && day <= currentMonthMaxRevealDay;

      const currDayVal = hasCurrDay ? currDailyRaw[day - 1] : 0;
      const prevDayVal = hasPrevDay ? prevDailyRaw[day - 1] : 0;

      if (isCurrRevealed) {
        currRunning += currDayVal;
      }
      if (hasPrevDay) {
        prevRunning += prevDayVal;
      }

      points.push({
        day,
        currValue: isCurrRevealed
          ? mode === 'cumulative'
            ? currRunning
            : currDayVal
          : null,
        prevValue: mode === 'cumulative' ? prevRunning : prevDayVal,
        currDayRaw: isCurrRevealed ? currDayVal : null,
        prevDayRaw: prevDayVal,
        currCumRaw: isCurrRevealed ? currRunning : null,
        prevCumRaw: prevRunning,
      });
    }

    const lastRevealed = [...points]
      .reverse()
      .find((p) => p.currCumRaw !== null);

    const currComparableTotal = lastRevealed ? lastRevealed.currCumRaw : 0;
    const prevComparableTotalAtDay = lastRevealed
      ? lastRevealed.prevCumRaw
      : prevRunning;
    const diffAtPoint = currComparableTotal - prevComparableTotalAtDay;

    return {
      points,
      totalDays,
      currComparableTotal,
      prevComparableTotalAtDay,
      diffAtPoint,
      comparedUpToDay: lastRevealed ? lastRevealed.day : 0,
    };
  }, [expenses, activeYM, prevYM, categoryFilter, mode, currentMonthMaxRevealDay]);

  // Dimensiones SVG responsivas
  const svgWidth = 360;
  const svgHeight = 190;
  const padLeft = 44;
  const padRight = 14;
  const padTop = 14;
  const padBottom = 26;
  const plotW = svgWidth - padLeft - padRight;
  const plotH = svgHeight - padTop - padBottom;

  const maxY = useMemo(() => {
    let maxVal = 0;
    comparisonData.points.forEach((p) => {
      if (typeof p.currValue === 'number' && p.currValue > maxVal) maxVal = p.currValue;
      if (typeof p.prevValue === 'number' && p.prevValue > maxVal) maxVal = p.prevValue;
    });
    return maxVal > 0 ? maxVal * 1.15 : 100;
  }, [comparisonData.points]);

  const getX = (day) => {
    if (comparisonData.totalDays <= 1) return padLeft;
    return padLeft + ((day - 1) / (comparisonData.totalDays - 1)) * plotW;
  };

  const getY = (val) => {
    const ratio = Math.max(0, Number(val) || 0) / maxY;
    return padTop + plotH - ratio * plotH;
  };

  const prevPolyline = comparisonData.points
    .map((p) => `${getX(p.day).toFixed(1)},${getY(p.prevValue).toFixed(1)}`)
    .join(' ');

  const currRevealedPoints = comparisonData.points.filter(
    (p) => typeof p.currValue === 'number'
  );

  const currPolyline = currRevealedPoints
    .map((p) => `${getX(p.day).toFixed(1)},${getY(p.currValue).toFixed(1)}`)
    .join(' ');

  const xTicks = useMemo(() => {
    const n = comparisonData.totalDays;
    if (n <= 6) return Array.from({ length: n }, (_, i) => i + 1);
    const mid1 = Math.max(1, Math.round(n * 0.25));
    const mid2 = Math.max(1, Math.round(n * 0.5));
    const mid3 = Math.max(1, Math.round(n * 0.75));
    return Array.from(new Set([1, mid1, mid2, mid3, n]));
  }, [comparisonData.totalDays]);

  const yTicks = [0, 0.5, 1].map((t) => maxY * t);

  const activePoint =
    hoveredIndex !== null
      ? comparisonData.points[hoveredIndex]
      : currRevealedPoints.length > 0
      ? currRevealedPoints[currRevealedPoints.length - 1]
      : comparisonData.points[0];

  const selectStyle = {
    padding: '0.45rem 0.55rem',
    borderRadius: '8px',
    border: '1px solid #475569',
    backgroundColor: '#0f172a',
    color: '#f8fafc',
    fontSize: '0.8rem',
  };

  const isHigher = comparisonData.diffAtPoint > 0;
  const isLower = comparisonData.diffAtPoint < 0;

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
      {/* Cabecera */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '0.5rem',
          flexWrap: 'wrap',
          marginBottom: '0.75rem',
        }}
      >
        <div>
          <div style={{ fontSize: '0.92rem', fontWeight: 600, color: '#e2e8f0' }}>
            Comparativa mensual
          </div>
          <div style={{ fontSize: '0.74rem', color: '#94a3b8', marginTop: '0.12rem' }}>
            {formatMonthLabel(activeYM)} vs. {formatMonthLabel(prevYM)} ·{' '}
            {isCurrentMonth
              ? `Hasta el día ${comparisonData.comparedUpToDay || 1}`
              : `Hasta el día ${comparisonData.totalDays}`}
          </div>
        </div>

        <span
          style={{
            fontSize: '0.72rem',
            fontWeight: 600,
            padding: '0.22rem 0.55rem',
            borderRadius: '999px',
            backgroundColor: isHigher
              ? 'rgba(239, 68, 68, 0.16)'
              : isLower
              ? 'rgba(16, 185, 129, 0.16)'
              : 'rgba(148, 163, 184, 0.15)',
            color: isHigher ? '#fca5a5' : isLower ? '#6ee7b7' : '#cbd5e1',
            border: isHigher
              ? '1px solid rgba(239, 68, 68, 0.35)'
              : isLower
              ? '1px solid rgba(16, 185, 129, 0.35)'
              : '1px solid rgba(148, 163, 184, 0.25)',
          }}
        >
          {isHigher
            ? `+S/. ${comparisonData.diffAtPoint.toFixed(2)} vs mes ant.`
            : isLower
            ? `-S/. ${Math.abs(comparisonData.diffAtPoint).toFixed(2)} vs mes ant.`
            : 'Igual al mes ant.'}
        </span>
      </div>

      {/* Selectores: Acumulado / Por día y Categoría */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: '0.55rem',
          marginBottom: '0.85rem',
        }}
      >
        <select
          aria-label="Tipo de comparativa"
          value={mode}
          onChange={(e) => setMode(e.target.value)}
          style={selectStyle}
        >
          <option value="cumulative">Acumulado</option>
          <option value="daily">Por día</option>
        </select>

        <select
          aria-label="Filtrar comparativa por categoría"
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          style={selectStyle}
        >
          <option value="all">Todas las categorías</option>
          {allCategoryOptions.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
      </div>

      {/* Leyenda */}
      <div
        style={{
          display: 'flex',
          gap: '1rem',
          flexWrap: 'wrap',
          fontSize: '0.76rem',
          color: '#cbd5e1',
          marginBottom: '0.55rem',
        }}
      >
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
          <span
            style={{
              width: '12px',
              height: '3px',
              borderRadius: '2px',
              backgroundColor: '#a78bfa',
              display: 'inline-block',
            }}
          />
          {formatMonthLabel(activeYM)}
        </span>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
          <span
            style={{
              width: '12px',
              height: '3px',
              borderRadius: '2px',
              backgroundColor: '#38bdf8',
              display: 'inline-block',
            }}
          />
          {formatMonthLabel(prevYM)}
        </span>
      </div>

      {/* Gráfico de líneas SVG */}
      <div
        style={{
          backgroundColor: '#0f172a',
          border: '1px solid #334155',
          borderRadius: '10px',
          padding: '0.5rem',
        }}
      >
        <svg
          viewBox={`0 0 ${svgWidth} ${svgHeight}`}
          style={{ width: '100%', height: 'auto', display: 'block' }}
          role="img"
          aria-label="Comparativa de gastos entre meses"
          onMouseLeave={() => setHoveredIndex(null)}
        >
          {yTicks.map((val, idx) => {
            const yPos = getY(val);
            return (
              <g key={idx}>
                <line
                  x1={padLeft}
                  x2={svgWidth - padRight}
                  y1={yPos}
                  y2={yPos}
                  stroke="#1e293b"
                  strokeWidth="1"
                />
                <text
                  x={padLeft - 6}
                  y={yPos + 3}
                  textAnchor="end"
                  fill="#64748b"
                  fontSize="9"
                >
                  {val >= 1000 ? `${(val / 1000).toFixed(1)}k` : Math.round(val)}
                </text>
              </g>
            );
          })}

          {xTicks.map((day) => {
            const xPos = getX(day);
            return (
              <text
                key={day}
                x={xPos}
                y={svgHeight - 7}
                textAnchor="middle"
                fill="#64748b"
                fontSize="9"
              >
                {day}
              </text>
            );
          })}

          {/* Línea mes anterior */}
          {comparisonData.points.length > 0 && (
            <polyline
              fill="none"
              stroke="#38bdf8"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              points={prevPolyline}
              opacity="0.85"
            />
          )}

          {/* Línea mes seleccionado */}
          {currRevealedPoints.length > 0 && (
            <polyline
              fill="none"
              stroke="#a78bfa"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              points={currPolyline}
            />
          )}

          {/* Puntos interactivos por día */}
          {comparisonData.points.map((pt, idx) => {
            const xPos = getX(pt.day);
            const prevY = getY(pt.prevValue);
            const hasCurr = typeof pt.currValue === 'number';
            const currY = hasCurr ? getY(pt.currValue) : null;
            const isSelected = hoveredIndex === idx;

            return (
              <g
                key={pt.day}
                style={{ cursor: 'pointer' }}
                onMouseEnter={() => setHoveredIndex(idx)}
                onClick={() => setHoveredIndex(idx)}
              >
                <rect
                  x={Math.max(padLeft, xPos - plotW / comparisonData.totalDays / 2)}
                  y={padTop}
                  width={Math.max(8, plotW / comparisonData.totalDays)}
                  height={plotH}
                  fill="transparent"
                />

                <circle
                  cx={xPos}
                  cy={prevY}
                  r={isSelected ? 4 : 2.3}
                  fill="#38bdf8"
                />

                {hasCurr && (
                  <circle
                    cx={xPos}
                    cy={currY}
                    r={isSelected ? 4.5 : 2.8}
                    fill="#a78bfa"
                    stroke="#0f172a"
                    strokeWidth="1"
                  />
                )}
              </g>
            );
          })}
        </svg>
      </div>

      {/* Detalle del día seleccionado / último día visible */}
      {activePoint && (
        <div
          style={{
            marginTop: '0.65rem',
            padding: '0.6rem 0.75rem',
            borderRadius: '9px',
            backgroundColor: '#0f172a',
            border: '1px solid #334155',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '0.5rem',
            flexWrap: 'wrap',
            fontSize: '0.78rem',
          }}
        >
          <span style={{ color: '#94a3b8', fontWeight: 600 }}>
            Día {activePoint.day} ({mode === 'cumulative' ? 'Acumulado' : 'Del día'}):
          </span>

          <div style={{ display: 'flex', gap: '0.85rem', flexWrap: 'wrap' }}>
            <span style={{ color: '#ddd6fe' }}>
              {formatMonthLabel(activeYM)}:{' '}
              <strong>
                {typeof activePoint.currValue === 'number'
                  ? `S/. ${activePoint.currValue.toFixed(2)}`
                  : 'Pendiente'}
              </strong>
            </span>
            <span style={{ color: '#7dd3fc' }}>
              {formatMonthLabel(prevYM)}:{' '}
              <strong>S/. {activePoint.prevValue.toFixed(2)}</strong>
            </span>
          </div>
        </div>
      )}
    </div>
  );
}