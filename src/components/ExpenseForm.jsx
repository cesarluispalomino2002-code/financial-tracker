import React, { useState, useEffect } from 'react';
import styles from './ExpenseForm.module.scss';

function getTodayString() {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

const primaryBtnStyle = {
  backgroundColor: '#0284c7',
  border: '1px solid #38bdf8',
  color: '#ffffff',
  borderRadius: '10px',
  padding: '0.55rem 1rem',
  fontWeight: 600,
  fontSize: '0.88rem',
  cursor: 'pointer',
  lineHeight: 1.25,
};

const secondaryBtnStyle = {
  backgroundColor: '#0f172a',
  border: '1px solid #475569',
  color: '#e2e8f0',
  borderRadius: '10px',
  padding: '0.55rem 0.9rem',
  fontWeight: 500,
  fontSize: '0.86rem',
  cursor: 'pointer',
  lineHeight: 1.25,
};

export default function ExpenseForm({
  categories = [],
  categoriesMap = {},
  onSave,
  editingExpense,
  onCancelEdit,
  externalOpen = false,
  onExternalClose,
  hideTrigger = false,
}) {
  const getDefaultSubcategory = (catName) => {
    const subs = categoriesMap[catName] || [];
    return subs.length > 0 ? subs[0] : 'Sin subcategoría';
  };

  const [isOpen, setIsOpen] = useState(false);
  const [step, setStep] = useState(1);
  const [errorMsg, setErrorMsg] = useState('');

  const [amount, setAmount] = useState('');
  const [reason, setReason] = useState('');
  const [category, setCategory] = useState(categories[0] || '');
  const [subcategory, setSubcategory] = useState(() =>
    getDefaultSubcategory(categories[0] || '')
  );
  const [date, setDate] = useState(getTodayString());

  const availableSubs = categoriesMap[category] || [];

  const resetFormState = () => {
    const defaultCat = categories[0] || '';
    setStep(1);
    setErrorMsg('');
    setAmount('');
    setReason('');
    setCategory(defaultCat);
    setSubcategory(getDefaultSubcategory(defaultCat));
    setDate(getTodayString());
  };

  useEffect(() => {
    if (externalOpen) {
      if (onCancelEdit) onCancelEdit();
      resetFormState();
      setIsOpen(true);
    }
  }, [externalOpen]);

  useEffect(() => {
    if (editingExpense) {
      const initialCat = editingExpense.category || categories[0] || '';
      const subsForInitialCat = categoriesMap[initialCat] || [];
      setAmount(String(editingExpense.amount ?? ''));
      setReason(editingExpense.reason ?? '');
      setCategory(initialCat);
      setSubcategory(
        subsForInitialCat.length > 0
          ? subsForInitialCat.includes(editingExpense.subcategory)
            ? editingExpense.subcategory
            : subsForInitialCat[0]
          : 'Sin subcategoría'
      );
      setDate(editingExpense.date || getTodayString());
      setStep(1);
      setErrorMsg('');
      setIsOpen(true);
    }
  }, [editingExpense, categories, categoriesMap]);

  useEffect(() => {
    if (category && !categories.includes(category)) {
      const fallback = categories[0] || '';
      setCategory(fallback);
      setSubcategory(getDefaultSubcategory(fallback));
    }
  }, [categories, category, categoriesMap]);

  const handleOpenNew = () => {
    if (onCancelEdit) onCancelEdit();
    resetFormState();
    setIsOpen(true);
  };

  const handleClose = () => {
    setIsOpen(false);
    setStep(1);
    setErrorMsg('');
    if (editingExpense && onCancelEdit) {
      onCancelEdit();
    }
    if (onExternalClose) {
      onExternalClose();
    }
  };

  const commitExpense = (chosenCat, chosenSub) => {
    const numericAmount = parseFloat(amount);
    if (!numericAmount || numericAmount <= 0) {
      setErrorMsg('Ingresa un monto mayor a 0.');
      setStep(1);
      return;
    }
    if (!reason.trim()) {
      setErrorMsg('Escribe el motivo o descripción.');
      setStep(2);
      return;
    }
    const finalCat = chosenCat || categories[0] || 'General';
    const subsForCat = categoriesMap[finalCat] || [];
    const finalSub =
      subsForCat.length > 0
        ? subsForCat.includes(chosenSub)
          ? chosenSub
          : subsForCat[0]
        : 'Sin subcategoría';

    const finalDate = editingExpense ? date || getTodayString() : getTodayString();

    onSave({
      amount: numericAmount,
      reason: reason.trim(),
      category: finalCat,
      subcategory: finalSub,
      date: finalDate,
    });

    setIsOpen(false);
    setStep(1);
    setErrorMsg('');
    resetFormState();
    if (onExternalClose) {
      onExternalClose();
    }
  };

  const handleNextFromStep1 = () => {
    const numericAmount = parseFloat(amount);
    if (!amount || Number.isNaN(numericAmount) || numericAmount <= 0) {
      setErrorMsg('Ingresa un monto válido mayor a 0.');
      return;
    }
    setErrorMsg('');
    setStep(2);
  };

  const handleNextFromStep2 = () => {
    if (!reason.trim()) {
      setErrorMsg('Escribe un motivo o descripción.');
      return;
    }
    setErrorMsg('');
    setStep(3);
  };

  const handleSelectCategoryAndAdvance = (newCat) => {
    setErrorMsg('');
    setCategory(newCat);
    const subsForCat = categoriesMap[newCat] || [];

    if (subsForCat.length > 0) {
      const nextSub = subsForCat.includes(subcategory) ? subcategory : subsForCat[0];
      setSubcategory(nextSub);
      setStep(4);
    } else {
      setSubcategory('Sin subcategoría');
      commitExpense(newCat, 'Sin subcategoría');
    }
  };

  const handleSelectSubcategoryAndSave = (subName) => {
    setErrorMsg('');
    setSubcategory(subName);
    commitExpense(category, subName);
  };

  const chipStyle = (active) => ({
    padding: '0.5rem 0.85rem',
    borderRadius: '999px',
    border: active ? '1px solid #38bdf8' : '1px solid #475569',
    backgroundColor: active ? '#0284c7' : '#0f172a',
    color: active ? '#ffffff' : '#e2e8f0',
    fontWeight: active ? 600 : 400,
    fontSize: '0.86rem',
    cursor: 'pointer',
    transition: 'all 0.15s ease',
  });

  const totalSteps = availableSubs.length > 0 ? 4 : 3;

  return (
    <>
      {!hideTrigger && (
        <button
          type="button"
          onClick={handleOpenNew}
          style={{
            ...primaryBtnStyle,
            width: '100%',
            padding: '0.82rem 1rem',
            borderRadius: '12px',
            fontSize: '0.95rem',
          }}
        >
          Registrar Nuevo Gasto
        </button>
      )}

      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={editingExpense ? 'Editar gasto' : 'Registrar nuevo gasto'}
          onClick={handleClose}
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
              backgroundColor: '#1e293b',
              border: '1px solid #475569',
              borderRadius: '14px',
              padding: '1.15rem',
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
                  {editingExpense ? 'Editar Gasto' : 'Registrar Nuevo Gasto'}
                </h3>
                <div style={{ fontSize: '0.78rem', color: '#38bdf8', marginTop: '0.2rem' }}>
                  Paso {Math.min(step, totalSteps)} de {totalSteps}
                </div>
              </div>

              <button
                type="button"
                onClick={handleClose}
                style={secondaryBtnStyle}
              >
                Cerrar
              </button>
            </div>

            {errorMsg && (
              <div
                style={{
                  marginTop: '0.7rem',
                  padding: '0.5rem 0.7rem',
                  borderRadius: '8px',
                  backgroundColor: 'rgba(127, 29, 29, 0.45)',
                  border: '1px solid #ef4444',
                  color: '#fecaca',
                  fontSize: '0.82rem',
                }}
              >
                {errorMsg}
              </div>
            )}

            <div style={{ marginTop: '0.95rem' }}>
              {step === 1 && (
                <div className={styles.inputGroup}>
                  <label style={{ display: 'block', marginBottom: '0.4rem' }}>
                    Monto (S/.)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0.01"
                    placeholder="0.00"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleNextFromStep1();
                      }
                    }}
                    autoFocus
                    style={{ width: '100%' }}
                  />
                  {editingExpense && (
                    <div style={{ marginTop: '0.75rem' }}>
                      <label style={{ display: 'block', marginBottom: '0.35rem', fontSize: '0.82rem' }}>
                        Fecha
                      </label>
                      <input
                        type="date"
                        value={date}
                        onChange={(e) => setDate(e.target.value)}
                        style={{ width: '100%' }}
                      />
                    </div>
                  )}
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'flex-end',
                      marginTop: '1rem',
                    }}
                  >
                    <button
                      type="button"
                      style={primaryBtnStyle}
                      onClick={handleNextFromStep1}
                    >
                      Siguiente
                    </button>
                  </div>
                </div>
              )}

              {step === 2 && (
                <div className={styles.inputGroup}>
                  <label style={{ display: 'block', marginBottom: '0.4rem' }}>
                    Motivo / Descripción
                  </label>
                  <input
                    type="text"
                    placeholder="Ej. Almuerzo de trabajo"
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleNextFromStep2();
                      }
                    }}
                    autoFocus
                    style={{ width: '100%' }}
                  />
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      gap: '0.5rem',
                      marginTop: '1rem',
                    }}
                  >
                    <button
                      type="button"
                      style={secondaryBtnStyle}
                      onClick={() => setStep(1)}
                    >
                      Atrás
                    </button>
                    <button
                      type="button"
                      style={primaryBtnStyle}
                      onClick={handleNextFromStep2}
                    >
                      Siguiente
                    </button>
                  </div>
                </div>
              )}

              {step === 3 && (
                <div className={styles.inputGroup}>
                  <label style={{ display: 'block', marginBottom: '0.5rem' }}>
                    Selecciona la categoría
                  </label>
                  <div
                    role="group"
                    aria-label="Seleccionar categoría"
                    style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}
                  >
                    {categories.map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => handleSelectCategoryAndAdvance(cat)}
                        style={chipStyle(category === cat)}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'flex-start',
                      marginTop: '1rem',
                    }}
                  >
                    <button
                      type="button"
                      style={secondaryBtnStyle}
                      onClick={() => setStep(2)}
                    >
                      Atrás
                    </button>
                  </div>
                </div>
              )}

              {step === 4 && (
                <div className={styles.inputGroup}>
                  <label style={{ display: 'block', marginBottom: '0.5rem' }}>
                    Subcategoría de {category}
                  </label>
                  <div
                    role="group"
                    aria-label="Seleccionar subcategoría"
                    style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}
                  >
                    {availableSubs.map((sub) => (
                      <button
                        key={sub}
                        type="button"
                        onClick={() => handleSelectSubcategoryAndSave(sub)}
                        style={chipStyle(subcategory === sub)}
                      >
                        {sub}
                      </button>
                    ))}
                  </div>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'flex-start',
                      marginTop: '1rem',
                    }}
                  >
                    <button
                      type="button"
                      style={secondaryBtnStyle}
                      onClick={() => setStep(3)}
                    >
                      Atrás
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}