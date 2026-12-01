import React, { useState, useEffect } from 'react';
import styles from './ExpenseForm.module.scss';

export default function ExpenseForm({
  categories = [],
  categoriesMap = {},
  onSave,
  editingExpense,
  onCancelEdit,
}) {
  const getTodayString = () => {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const getDefaultSubcategory = (catName) => {
    const subs = categoriesMap[catName] || [];
    return subs.length > 0 ? subs[0] : 'Sin subcategoría';
  };

  const [amount, setAmount] = useState('');
  const [reason, setReason] = useState('');
  const [category, setCategory] = useState(categories[0] || '');
  const [subcategory, setSubcategory] = useState(() =>
    getDefaultSubcategory(categories[0] || '')
  );
  const [date, setDate] = useState(getTodayString());

  const availableSubs = categoriesMap[category] || [];

  useEffect(() => {
    if (editingExpense) {
      const initialCat = editingExpense.category || categories[0] || '';
      const subsForInitialCat = categoriesMap[initialCat] || [];
      setAmount(editingExpense.amount);
      setReason(editingExpense.reason);
      setCategory(initialCat);
      setSubcategory(
        subsForInitialCat.length > 0
          ? subsForInitialCat.includes(editingExpense.subcategory)
            ? editingExpense.subcategory
            : subsForInitialCat[0]
          : 'Sin subcategoría'
      );
      setDate(editingExpense.date);
    } else {
      const defaultCat = categories[0] || '';
      setAmount('');
      setReason('');
      setCategory(defaultCat);
      setSubcategory(getDefaultSubcategory(defaultCat));
      setDate(getTodayString());
    }
  }, [editingExpense, categories, categoriesMap]);

  useEffect(() => {
    if (category && !categories.includes(category)) {
      const fallback = categories[0] || '';
      setCategory(fallback);
      setSubcategory(getDefaultSubcategory(fallback));
    }
  }, [categories, category, categoriesMap]);

  const handleSelectCategory = (newCat) => {
    setCategory(newCat);
    const subsForCat = categoriesMap[newCat] || [];
    if (subsForCat.length > 0) {
      setSubcategory(subsForCat.includes(subcategory) ? subcategory : subsForCat[0]);
    } else {
      setSubcategory('Sin subcategoría');
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!amount || !reason || !category) return;

    const finalSub =
      availableSubs.length > 0
        ? availableSubs.includes(subcategory)
          ? subcategory
          : availableSubs[0]
        : 'Sin subcategoría';

    onSave({
      amount: parseFloat(amount),
      reason,
      category,
      subcategory: finalSub,
      date,
    });

    if (!editingExpense) {
      setAmount('');
      setReason('');
      setSubcategory(getDefaultSubcategory(category));
    }
  };

  const chipStyle = (active) => ({
    padding: '0.45rem 0.75rem',
    borderRadius: '999px',
    border: active ? '1px solid #38bdf8' : '1px solid #475569',
    backgroundColor: active ? '#0284c7' : '#0f172a',
    color: active ? '#ffffff' : '#e2e8f0',
    fontWeight: active ? 600 : 400,
    fontSize: '0.84rem',
    cursor: 'pointer',
    transition: 'all 0.15s ease',
  });

  return (
    <form className={styles.formCard} onSubmit={handleSubmit}>
      <h3>{editingExpense ? 'Editar Gasto' : 'Registrar Nuevo Gasto'}</h3>

      <div className={styles.inputGroup}>
        <label>Monto (S/.)</label>
        <input
          type="number"
          step="0.01"
          placeholder="0.00"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          required
        />
      </div>

      <div className={styles.inputGroup}>
        <label>Motivo / Descripción</label>
        <input
          type="text"
          placeholder="Ej. Almuerzo de trabajo"
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          required
        />
      </div>

      <div className={styles.inputGroup}>
        <label>Categoría</label>
        <div
          role="group"
          aria-label="Seleccionar categoría"
          style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem', marginTop: '0.25rem' }}
        >
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => handleSelectCategory(cat)}
              style={chipStyle(category === cat)}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div className={styles.inputGroup}>
        <label>Subcategoría</label>
        <div
          role="group"
          aria-label="Seleccionar subcategoría"
          style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem', marginTop: '0.25rem' }}
        >
          {availableSubs.length === 0 ? (
            <button
              type="button"
              onClick={() => setSubcategory('Sin subcategoría')}
              style={chipStyle(true)}
            >
              Sin subcategoría
            </button>
          ) : (
            availableSubs.map((sub) => (
              <button
                key={sub}
                type="button"
                onClick={() => setSubcategory(sub)}
                style={chipStyle(subcategory === sub)}
              >
                {sub}
              </button>
            ))
          )}
        </div>
      </div>

      <div className={styles.inputGroup}>
        <label>Fecha</label>
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          required
        />
      </div>

      <div className={styles.actions}>
        <button type="submit" className={styles.btnPrimary}>
          {editingExpense ? 'Actualizar' : 'Guardar Gasto'}
        </button>
        {editingExpense && (
          <button
            type="button"
            className={styles.btnSecondary}
            onClick={onCancelEdit}
          >
            Cancelar
          </button>
        )}
      </div>
    </form>
  );
}