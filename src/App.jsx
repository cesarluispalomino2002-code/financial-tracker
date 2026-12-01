import React, { useState, useEffect } from 'react';
import Dashboard from './components/Dashboard';
import ExpenseForm from './components/ExpenseForm';
import ExpenseList from './components/ExpenseList';
import CategoryManager from './components/CategoryManager';
import { MonthFilter } from './components/MonthFilter';
import DataBackup from './components/DataBackup';
import BudgetPanel from './components/BudgetPanel';
import HistoryView from './components/HistoryView';
import BottomNav from './components/BottomNav';
import styles from './App.module.scss';

const DEFAULT_CATEGORIES_MAP = {
  Comida: ['Desayunos', 'Almuerzos', 'Cenas', 'Gustos'],
  Gasolina: [],
  Ropa: [],
  Servicios: [],
  Entretenimiento: [],
};

const FALLBACK_CATEGORY = 'General';

function normalizeCategoriesMap(raw) {
  if (!raw) return DEFAULT_CATEGORIES_MAP;

  if (Array.isArray(raw)) {
    const map = {};
    raw.forEach((cat) => {
      if (typeof cat === 'string' && cat.trim()) {
        map[cat.trim()] = DEFAULT_CATEGORIES_MAP[cat.trim()]
          ? [...DEFAULT_CATEGORIES_MAP[cat.trim()]]
          : [];
      }
    });
    return Object.keys(map).length > 0 ? map : DEFAULT_CATEGORIES_MAP;
  }

  if (typeof raw === 'object') {
    const map = {};
    Object.entries(raw).forEach(([catName, subs]) => {
      if (!catName || !catName.trim()) return;
      const cleanCat = catName.trim();
      const cleanSubs = Array.from(
        new Set((Array.isArray(subs) ? subs : []).map((s) => String(s).trim()).filter(Boolean))
      );
      map[cleanCat] = cleanSubs;
    });
    return Object.keys(map).length > 0 ? map : DEFAULT_CATEGORIES_MAP;
  }

  return DEFAULT_CATEGORIES_MAP;
}

export default function App() {
  const [expenses, setExpenses] = useState(() => {
    const saved = localStorage.getItem('expenses_data');
    return saved ? JSON.parse(saved) : [];
  });

  const [categoriesMap, setCategoriesMap] = useState(() => {
    const saved = localStorage.getItem('categories_data');
    return normalizeCategoriesMap(saved ? JSON.parse(saved) : null);
  });

  const [budgets, setBudgets] = useState(() => {
    const saved = localStorage.getItem('budgets_data');
    return saved ? JSON.parse(saved) : {};
  });

  const [editingExpense, setEditingExpense] = useState(null);
  const [selectedMonth, setSelectedMonth] = useState('all');
  const [activeTab, setActiveTab] = useState('home'); // 'home' | 'history' | 'budgets' | 'categories'

  useEffect(() => {
    localStorage.setItem('expenses_data', JSON.stringify(expenses));
  }, [expenses]);

  useEffect(() => {
    localStorage.setItem('categories_data', JSON.stringify(categoriesMap));
  }, [categoriesMap]);

  useEffect(() => {
    localStorage.setItem('budgets_data', JSON.stringify(budgets));
  }, [budgets]);

  const categories = Object.keys(categoriesMap);

  const handleSaveExpense = (expenseData) => {
    const normalizedPayload = {
      ...expenseData,
      subcategory: expenseData.subcategory || 'Sin subcategoría',
    };

    if (editingExpense) {
      setExpenses(
        expenses.map((e) =>
          e.id === editingExpense.id ? { ...normalizedPayload, id: e.id } : e
        )
      );
      setEditingExpense(null);
    } else {
      setExpenses([{ ...normalizedPayload, id: crypto.randomUUID() }, ...expenses]);
    }
  };

  const handleDeleteExpense = (id) => {
    setExpenses(expenses.filter((e) => e.id !== id));
  };

  const handleAddCategory = (newCatName, initialSubcategories = []) => {
    const cleanName = String(newCatName || '').trim();
    if (!cleanName) return;

    const cleanSubs = Array.from(
      new Set(
        (Array.isArray(initialSubcategories) ? initialSubcategories : [])
          .map((s) => String(s).trim())
          .filter(Boolean)
      )
    );

    setCategoriesMap((prev) => {
      if (prev[cleanName]) {
        const merged = Array.from(new Set([...prev[cleanName], ...cleanSubs]));
        return { ...prev, [cleanName]: merged };
      }
      return { ...prev, [cleanName]: cleanSubs };
    });
  };

  const handleRenameCategory = (oldName, newName) => {
    const cleanNew = String(newName || '').trim();
    if (!oldName || !cleanNew || oldName === cleanNew) return;

    setCategoriesMap((prev) => {
      if (!prev[oldName]) return prev;
      const next = {};
      Object.entries(prev).forEach(([key, subs]) => {
        if (key === oldName) {
          const existingTargetSubs = next[cleanNew] || [];
          next[cleanNew] = Array.from(new Set([...existingTargetSubs, ...subs]));
        } else {
          next[key] = subs;
        }
      });
      return next;
    });

    setExpenses((prev) =>
      prev.map((exp) =>
        exp.category === oldName ? { ...exp, category: cleanNew } : exp
      )
    );

    setBudgets((prev) => {
      if (!(oldName in prev)) return prev;
      const next = { ...prev };
      next[cleanNew] = next[oldName];
      delete next[oldName];
      return next;
    });
  };

  const handleDeleteCategory = (categoryName) => {
    if (!categoryName) return;

    setCategoriesMap((prev) => {
      const next = { ...prev };
      delete next[categoryName];
      if (Object.keys(next).length === 0) {
        next[FALLBACK_CATEGORY] = [];
      }
      return next;
    });

    setExpenses((prev) =>
      prev.map((exp) =>
        exp.category === categoryName
          ? { ...exp, category: FALLBACK_CATEGORY, subcategory: 'Sin subcategoría' }
          : exp
      )
    );

    setBudgets((prev) => {
      const next = { ...prev };
      delete next[categoryName];
      return next;
    });
  };

  const handleAddSubcategory = (categoryName, subName) => {
    const cleanSub = String(subName || '').trim();
    if (!categoryName || !cleanSub) return;

    setCategoriesMap((prev) => {
      if (!prev[categoryName]) return prev;
      if (prev[categoryName].includes(cleanSub)) return prev;
      return {
        ...prev,
        [categoryName]: [...prev[categoryName], cleanSub],
      };
    });
  };

  const handleRenameSubcategory = (categoryName, oldSubName, newSubName) => {
    const cleanNewSub = String(newSubName || '').trim();
    if (!categoryName || !oldSubName || !cleanNewSub || oldSubName === cleanNewSub) return;

    setCategoriesMap((prev) => {
      if (!prev[categoryName]) return prev;
      const updatedSubs = prev[categoryName].map((s) =>
        s === oldSubName ? cleanNewSub : s
      );
      return {
        ...prev,
        [categoryName]: Array.from(new Set(updatedSubs)),
      };
    });

    setExpenses((prev) =>
      prev.map((exp) =>
        exp.category === categoryName && exp.subcategory === oldSubName
          ? { ...exp, subcategory: cleanNewSub }
          : exp
      )
    );
  };

  const handleDeleteSubcategory = (categoryName, subName) => {
    if (!categoryName || !subName) return;

    setCategoriesMap((prev) => {
      if (!prev[categoryName]) return prev;
      return {
        ...prev,
        [categoryName]: prev[categoryName].filter((s) => s !== subName),
      };
    });

    setExpenses((prev) =>
      prev.map((exp) =>
        exp.category === categoryName && exp.subcategory === subName
          ? { ...exp, subcategory: 'Sin subcategoría' }
          : exp
      )
    );
  };

  const handleSetBudget = (category, amount) => {
    const numericAmount = Number(amount);
    if (!category || Number.isNaN(numericAmount) || numericAmount <= 0) return;
    setBudgets((prev) => ({
      ...prev,
      [category]: numericAmount,
    }));
  };

  const handleRemoveBudget = (category) => {
    setBudgets((prev) => {
      const updated = { ...prev };
      delete updated[category];
      return updated;
    });
  };

  const getExpenseMonthIndex = (dateValue) => {
    if (!dateValue) return null;
    const dateStr = dateValue.includes('T') ? dateValue : `${dateValue}T00:00:00`;
    const parsedDate = new Date(dateStr);
    if (Number.isNaN(parsedDate.getTime())) return null;
    return parsedDate.getMonth().toString();
  };

  const monthFilteredExpenses = expenses.filter((expense) => {
    if (selectedMonth === 'all') return true;
    return getExpenseMonthIndex(expense.date) === selectedMonth;
  });

  return (
    <div className={styles.appContainer} style={{ paddingBottom: '84px' }}>
      <header className={styles.header}>
        <h1>Control Financiero</h1>
        <span className={styles.badge}>App de Finanzas</span>
      </header>

      <main className={styles.mainGrid}>
        {activeTab === 'home' && (
          <>
            <section className={styles.leftColumn}>
              <MonthFilter
                selectedMonth={selectedMonth}
                onSelectMonth={setSelectedMonth}
              />
              <DataBackup expenses={expenses} setExpenses={setExpenses} />
              <Dashboard expenses={monthFilteredExpenses} categories={categories} />
            </section>

            <section className={styles.rightColumn}>
              <ExpenseForm
                categories={categories}
                categoriesMap={categoriesMap}
                onSave={handleSaveExpense}
                editingExpense={editingExpense}
                onCancelEdit={() => setEditingExpense(null)}
              />
              <ExpenseList
                expenses={monthFilteredExpenses}
                onEdit={(exp) => {
                  setEditingExpense(exp);
                  setActiveTab('home');
                }}
                onDelete={handleDeleteExpense}
              />
            </section>
          </>
        )}

        {activeTab === 'budgets' && (
          <section style={{ gridColumn: '1 / -1' }}>
            <MonthFilter
              selectedMonth={selectedMonth}
              onSelectMonth={setSelectedMonth}
            />
            <BudgetPanel
              categories={categories}
              categoriesMap={categoriesMap}
              budgets={budgets}
              expenses={monthFilteredExpenses}
              selectedMonth={selectedMonth}
              onSetBudget={handleSetBudget}
              onRemoveBudget={handleRemoveBudget}
              onAddCategory={handleAddCategory}
            />
          </section>
        )}

        {activeTab === 'history' && (
          <section style={{ gridColumn: '1 / -1' }}>
            <HistoryView
              expenses={expenses}
              categories={categories}
              categoriesMap={categoriesMap}
              initialMonth={selectedMonth}
              onEdit={(exp) => {
                setEditingExpense(exp);
                setActiveTab('home');
              }}
              onDelete={handleDeleteExpense}
            />
          </section>
        )}

        {activeTab === 'categories' && (
          <section style={{ gridColumn: '1 / -1' }}>
            <CategoryManager
              categoriesMap={categoriesMap}
              onAddCategory={handleAddCategory}
              onRenameCategory={handleRenameCategory}
              onDeleteCategory={handleDeleteCategory}
              onAddSubcategory={handleAddSubcategory}
              onRenameSubcategory={handleRenameSubcategory}
              onDeleteSubcategory={handleDeleteSubcategory}
            />
          </section>
        )}
      </main>

      <BottomNav activeTab={activeTab} onChangeTab={setActiveTab} />
    </div>
  );
}