import React, { useState, useMemo } from 'react';

const ACCENTS = [
  { bg: 'rgba(16, 185, 129, 0.14)', border: 'rgba(16, 185, 129, 0.45)', bar: '#10b981', badgeBg: 'rgba(16, 185, 129, 0.2)', badgeText: '#6ee7b7' },
  { bg: 'rgba(139, 92, 246, 0.15)', border: 'rgba(139, 92, 246, 0.45)', bar: '#8b5cf6', badgeBg: 'rgba(139, 92, 246, 0.22)', badgeText: '#c4b5fd' },
  { bg: 'rgba(56, 189, 248, 0.14)', border: 'rgba(56, 189, 248, 0.45)', bar: '#38bdf8', badgeBg: 'rgba(56, 189, 248, 0.2)', badgeText: '#7dd3fc' },
  { bg: 'rgba(245, 158, 11, 0.15)', border: 'rgba(245, 158, 11, 0.45)', bar: '#f59e0b', badgeBg: 'rgba(245, 158, 11, 0.22)', badgeText: '#fcd34d' },
  { bg: 'rgba(236, 72, 153, 0.14)', border: 'rgba(236, 72, 153, 0.45)', bar: '#ec4899', badgeBg: 'rgba(236, 72, 153, 0.2)', badgeText: '#f9a8d4' },
];

export default function BudgetPanel({
  categories = [],
  categoriesMap = {},
  budgets = {},
  expenses = [],
  selectedMonth = '',
  onSetBudget,
  onRemoveBudget,
}) {
  const [selectedCatInput, setSelectedCatInput] = useState(categories[0] || '');
  const [amountInput, setAmountInput] = useState('');
  const [editingCat, setEditingCat] = useState(null);
  const [editAmount, setEditAmount] = useState('');
  const [unassignedOpen, setUnassignedOpen] = useState(false);

  const allCategories = useMemo(() => {
    const fromBudgets = Object.keys(budgets || {});
    const fromExpenses = (expenses || []).map((e) => e.category || 'General');
    return Array.from(new Set([...(categories || []), ...fromBudgets, ...fromExpenses])).filter(Boolean);
  }, [categories, budgets, expenses]);

  const spentByCategory = useMemo(() => {
    const map = {};
    (expenses || []).forEach((exp) => {
      const cat = exp.category || 'General';
      map[cat] = (map[cat] || 0) + (Number(exp.amount) || 0);
    });
    return map;
  }, [expenses]);

  const { assignedList, unassignedList } = useMemo(() => {
    const assigned = [];
    const unassigned = [];

    allCategories.forEach((cat, index) => {
      const budgetLimit = Number(budgets?.[cat] || 0);
      const spent = Number(spentByCategory[cat] || 0);
      const subs = categoriesMap?.[cat] || [];
      const accent = ACCENTS[index % ACCENTS.length];

      if (budgetLimit > 0) {
        const pct = (spent / budgetLimit) * 100;
        const remaining = budgetLimit - spent;
        assigned.push({
          category: cat,
          budgetLimit,
          spent,
          remaining,
          pct,
          subsCount: subs.length,
          accent,
        });
      } else {
        unassigned.push({
          category: cat,
          spent,
          subsCount: subs.length,
          accent,
        });
      }
    });

    return { assignedList: assigned, unassignedList: unassigned };
  }, [allCategories, budgets, spentByCategory, categoriesMap]);

  const handleCreateBudget = (e) => {
    e.preventDefault();
    const targetCat = selectedCatInput || allCategories[0];
    const num = parseFloat(amountInput);
    if (!targetCat || Number.isNaN(num) || num <= 0 || !onSetBudget) return;
    onSetBudget(targetCat, num);
    setAmountInput('');
  };

  const handleSaveEdit = (cat) => {
    const num = parseFloat(editAmount);
    if (!cat || Number.isNaN(num) || num <= 0 || !onSetBudget) return;
    onSetBudget(cat, num);
    setEditingCat(null);
    setEditAmount('');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', color: '#f8fafc' }}>
      {/* Panel superior para asignar límite */}
      <div
        style={{
          backgroundColor: '#1e293b',
          border: '1px solid #334155',
          borderRadius: '14px',
          padding: '1rem',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', flexWrap: 'wrap', gap: '0.4rem' }}>
          <h2 style={{ margin: 0, fontSize: '1.08rem' }}>Presupuestos por categoría</h2>
          {selectedMonth && (
            <span style={{ fontSize: '0.78rem', color: '#94a3b8' }}>Periodo: {selectedMonth}</span>
          )}
        </div>
        <p style={{ margin: '0.3rem 0 0.85rem', fontSize: '0.82rem', color: '#94a3b8' }}>
          Define un límite en S/. para controlar lo gastado y lo disponible en cada categoría.
        </p>

        <form
          onSubmit={handleCreateBudget}
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))',
            gap: '0.55rem',
          }}
        >
          <select
            value={selectedCatInput}
            onChange={(e) => setSelectedCatInput(e.target.value)}
            style={{
              padding: '0.52rem 0.65rem',
              borderRadius: '9px',
              border: '1px solid #475569',
              backgroundColor: '#0f172a',
              color: '#f8fafc',
              fontSize: '0.84rem',
            }}
          >
            {allCategories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          <input
            type="number"
            step="0.01"
            min="0.01"
            placeholder="Monto máx. S/."
            value={amountInput}
            onChange={(e) => setAmountInput(e.target.value)}
            style={{
              padding: '0.52rem 0.65rem',
              borderRadius: '9px',
              border: '1px solid #475569',
              backgroundColor: '#0f172a',
              color: '#f8fafc',
              fontSize: '0.84rem',
            }}
          />

          <button
            type="submit"
            style={{
              padding: '0.52rem 0.85rem',
              borderRadius: '9px',
              border: '1px solid #38bdf8',
              backgroundColor: '#0284c7',
              color: '#ffffff',
              fontWeight: 600,
              fontSize: '0.84rem',
              cursor: 'pointer',
            }}
          >
            Guardar límite
          </button>
        </form>
      </div>

      {/* Categorías con presupuesto asignado */}
      {assignedList.length === 0 ? (
        <div
          style={{
            backgroundColor: '#1e293b',
            border: '1px solid #334155',
            borderRadius: '14px',
            padding: '1.3rem',
            textAlign: 'center',
            color: '#94a3b8',
            fontSize: '0.88rem',
          }}
        >
          Aún no tienes presupuestos asignados. Usa el formulario de arriba o despliega las categorías sin presupuesto abajo.
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
          {assignedList.map((item) => {
            const isOver = item.remaining < 0;
            const barWidth = Math.min(Math.max(item.pct, 0), 100);
            const barColor = isOver ? '#ef4444' : item.accent.bar;
            const isEditing = editingCat === item.category;

            return (
              <div
                key={item.category}
                style={{
                  backgroundColor: item.accent.bg,
                  border: `1px solid ${item.accent.border}`,
                  borderRadius: '16px',
                  padding: '1rem',
                  color: '#f8fafc',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-start',
                    gap: '0.6rem',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.7rem' }}>
                    <div
                      style={{
                        width: '38px',
                        height: '38px',
                        borderRadius: '11px',
                        backgroundColor: 'rgba(15, 23, 42, 0.65)',
                        border: `1px solid ${item.accent.border}`,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontWeight: 700,
                        fontSize: '0.95rem',
                        color: item.accent.badgeText,
                        flexShrink: 0,
                      }}
                    >
                      {item.category.charAt(0).toUpperCase()}
                    </div>

                    <div>
                      <div style={{ fontWeight: 700, fontSize: '0.98rem' }}>
                        {item.category}
                      </div>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.3rem', marginTop: '0.25rem' }}>
                        <span
                          style={{
                            fontSize: '0.68rem',
                            padding: '0.12rem 0.45rem',
                            borderRadius: '6px',
                            backgroundColor: item.accent.badgeBg,
                            color: item.accent.badgeText,
                            fontWeight: 600,
                          }}
                        >
                          Mensual
                        </span>
                        <span
                          style={{
                            fontSize: '0.68rem',
                            padding: '0.12rem 0.45rem',
                            borderRadius: '6px',
                            backgroundColor: 'rgba(15, 23, 42, 0.55)',
                            color: '#cbd5e1',
                          }}
                        >
                          {item.subsCount > 0 ? `${item.subsCount} subcat.` : 'Categoría'}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div
                    style={{
                      padding: '0.22rem 0.55rem',
                      borderRadius: '999px',
                      backgroundColor: isOver
                        ? 'rgba(239, 68, 68, 0.2)'
                        : 'rgba(15, 23, 42, 0.55)',
                      color: isOver ? '#fca5a5' : '#e2e8f0',
                      fontSize: '0.78rem',
                      fontWeight: 700,
                    }}
                  >
                    {item.pct.toFixed(0)}%
                  </div>
                </div>

                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr',
                    marginTop: '0.9rem',
                    paddingTop: '0.65rem',
                    borderTop: '1px solid rgba(148, 163, 184, 0.16)',
                  }}
                >
                  <div style={{ paddingRight: '0.6rem', borderRight: '1px solid rgba(148, 163, 184, 0.18)' }}>
                    <div style={{ fontSize: '0.75rem', color: '#cbd5e1' }}>Gastado</div>
                    <div style={{ fontSize: '1.08rem', fontWeight: 700, marginTop: '0.1rem' }}>
                      S/. {item.spent.toFixed(2)}
                    </div>
                  </div>

                  <div style={{ paddingLeft: '0.75rem' }}>
                    <div style={{ fontSize: '0.75rem', color: '#cbd5e1' }}>Presupuesto</div>
                    {isEditing ? (
                      <div style={{ display: 'flex', gap: '0.3rem', marginTop: '0.2rem' }}>
                        <input
                          type="number"
                          step="0.01"
                          min="0.01"
                          value={editAmount}
                          onChange={(e) => setEditAmount(e.target.value)}
                          style={{
                            width: '88px',
                            padding: '0.22rem 0.4rem',
                            borderRadius: '6px',
                            border: '1px solid #475569',
                            backgroundColor: '#0f172a',
                            color: '#f8fafc',
                            fontSize: '0.82rem',
                          }}
                        />
                        <button
                          type="button"
                          onClick={() => handleSaveEdit(item.category)}
                          style={{
                            padding: '0.22rem 0.45rem',
                            borderRadius: '6px',
                            border: 'none',
                            backgroundColor: '#0284c7',
                            color: '#fff',
                            fontSize: '0.76rem',
                            cursor: 'pointer',
                          }}
                        >
                          OK
                        </button>
                      </div>
                    ) : (
                      <div style={{ fontSize: '1.08rem', fontWeight: 700, marginTop: '0.1rem' }}>
                        S/. {item.budgetLimit.toFixed(2)}
                      </div>
                    )}
                  </div>
                </div>

                <div
                  style={{
                    width: '100%',
                    height: '8px',
                    borderRadius: '999px',
                    backgroundColor: 'rgba(15, 23, 42, 0.65)',
                    overflow: 'hidden',
                    marginTop: '0.8rem',
                  }}
                >
                  <div
                    style={{
                      width: `${barWidth}%`,
                      height: '100%',
                      backgroundColor: barColor,
                      borderRadius: '999px',
                      transition: 'width 0.25s ease',
                    }}
                  />
                </div>

                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginTop: '0.7rem',
                    gap: '0.5rem',
                    flexWrap: 'wrap',
                    fontSize: '0.8rem',
                  }}
                >
                  <span style={{ color: isOver ? '#fca5a5' : '#e2e8f0', fontWeight: 600 }}>
                    {isOver
                      ? `Excedido por S/. ${Math.abs(item.remaining).toFixed(2)}`
                      : `Disponible: S/. ${item.remaining.toFixed(2)}`}
                  </span>

                  <div style={{ display: 'flex', gap: '0.4rem' }}>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingCat(isEditing ? null : item.category);
                        setEditAmount(String(item.budgetLimit));
                      }}
                      style={{
                        padding: '0.25rem 0.55rem',
                        borderRadius: '7px',
                        border: '1px solid rgba(148, 163, 184, 0.3)',
                        backgroundColor: 'rgba(15, 23, 42, 0.55)',
                        color: '#e2e8f0',
                        fontSize: '0.74rem',
                        cursor: 'pointer',
                      }}
                    >
                      {isEditing ? 'Cancelar' : 'Editar'}
                    </button>
                    {onRemoveBudget && (
                      <button
                        type="button"
                        onClick={() => onRemoveBudget(item.category)}
                        style={{
                          padding: '0.25rem 0.55rem',
                          borderRadius: '7px',
                          border: '1px solid rgba(239, 68, 68, 0.35)',
                          backgroundColor: 'rgba(127, 29, 29, 0.35)',
                          color: '#fecaca',
                          fontSize: '0.74rem',
                          cursor: 'pointer',
                        }}
                      >
                        Quitar
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Acordeón inferior para categorías sin presupuesto asignado */}
      {unassignedList.length > 0 && (
        <div
          style={{
            backgroundColor: '#1e293b',
            border: '1px solid #334155',
            borderRadius: '14px',
            overflow: 'hidden',
          }}
        >
          <button
            type="button"
            onClick={() => setUnassignedOpen((prev) => !prev)}
            aria-expanded={unassignedOpen}
            style={{
              width: '100%',
              padding: '0.9rem 1rem',
              backgroundColor: 'transparent',
              border: 'none',
              color: '#f8fafc',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              cursor: 'pointer',
              textAlign: 'left',
            }}
          >
            <div>
              <div style={{ fontWeight: 600, fontSize: '0.92rem' }}>
                Categorías sin presupuesto ({unassignedList.length})
              </div>
              <div style={{ fontSize: '0.76rem', color: '#94a3b8', marginTop: '0.12rem' }}>
                Despliega para asignar un límite mensual rápido
              </div>
            </div>
            <span style={{ color: '#38bdf8', fontWeight: 700, fontSize: '1rem' }}>
              {unassignedOpen ? '▲' : '▼'}
            </span>
          </button>

          {unassignedOpen && (
            <div
              style={{
                borderTop: '1px solid #334155',
                padding: '0.75rem 1rem 1rem',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.55rem',
              }}
            >
              {unassignedList.map((item) => (
                <div
                  key={item.category}
                  style={{
                    backgroundColor: '#0f172a',
                    border: '1px solid #334155',
                    borderRadius: '10px',
                    padding: '0.7rem 0.8rem',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '0.6rem',
                    flexWrap: 'wrap',
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '0.88rem' }}>{item.category}</div>
                    <div style={{ fontSize: '0.75rem', color: '#94a3b8', marginTop: '0.12rem' }}>
                      Gastado en el mes: S/. {item.spent.toFixed(2)} · Sin límite asignado
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setSelectedCatInput(item.category);
                      setAmountInput('');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    style={{
                      padding: '0.35rem 0.7rem',
                      borderRadius: '8px',
                      border: '1px solid #38bdf8',
                      backgroundColor: 'rgba(2, 132, 199, 0.2)',
                      color: '#7dd3fc',
                      fontSize: '0.78rem',
                      fontWeight: 600,
                      cursor: 'pointer',
                    }}
                  >
                    Asignar límite
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}