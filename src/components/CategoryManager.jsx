import React, { useState } from 'react';

export default function CategoryManager({
  categoriesMap = {},
  onAddCategory,
  onRenameCategory,
  onDeleteCategory,
  onAddSubcategory,
  onRenameSubcategory,
  onDeleteSubcategory,
}) {
  const [newCategory, setNewCategory] = useState('');
  const [initialSubsText, setInitialSubsText] = useState('');

  const [editingCat, setEditingCat] = useState(null);
  const [editingCatValue, setEditingCatValue] = useState('');

  const [newSubInputs, setNewSubInputs] = useState({});
  const [editingSub, setEditingSub] = useState(null); // { category, oldName }
  const [editingSubValue, setEditingSubValue] = useState('');

  const handleCreateCategory = (e) => {
    e.preventDefault();
    if (!newCategory.trim()) return;

    const initialSubs = initialSubsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    onAddCategory(newCategory.trim(), initialSubs);
    setNewCategory('');
    setInitialSubsText('');
  };

  const startEditCategory = (catName) => {
    setEditingCat(catName);
    setEditingCatValue(catName);
  };

  const saveEditCategory = (oldName) => {
    if (editingCatValue.trim() && editingCatValue.trim() !== oldName) {
      onRenameCategory(oldName, editingCatValue.trim());
    }
    setEditingCat(null);
    setEditingCatValue('');
  };

  const handleAddSub = (e, catName) => {
    e.preventDefault();
    const val = (newSubInputs[catName] || '').trim();
    if (!val) return;
    onAddSubcategory(catName, val);
    setNewSubInputs((prev) => ({ ...prev, [catName]: '' }));
  };

  const startEditSub = (catName, subName) => {
    setEditingSub({ category: catName, oldName: subName });
    setEditingSubValue(subName);
  };

  const saveEditSub = () => {
    if (!editingSub) return;
    const cleanVal = editingSubValue.trim();
    if (cleanVal && cleanVal !== editingSub.oldName) {
      onRenameSubcategory(editingSub.category, editingSub.oldName, cleanVal);
    }
    setEditingSub(null);
    setEditingSubValue('');
  };

  const categories = Object.keys(categoriesMap);

  return (
    <div
      style={{
        backgroundColor: '#1e293b',
        padding: '1rem',
        borderRadius: '12px',
        color: '#f8fafc',
        marginTop: '1rem',
      }}
    >
      <h3 style={{ marginTop: 0, marginBottom: '0.75rem', fontSize: '1.05rem' }}>
        Categorías y subcategorías
      </h3>

      <form
        onSubmit={handleCreateCategory}
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '0.55rem',
          marginBottom: '1rem',
          paddingBottom: '0.9rem',
          borderBottom: '1px solid #334155',
        }}
      >
        <input
          type="text"
          placeholder="Nueva categoría (ej. Comida)"
          value={newCategory}
          onChange={(e) => setNewCategory(e.target.value)}
          style={{
            padding: '0.5rem 0.7rem',
            borderRadius: '8px',
            border: '1px solid #475569',
            backgroundColor: '#0f172a',
            color: '#f8fafc',
          }}
        />
        <input
          type="text"
          placeholder="Subcategorías opcionales separadas por coma (ej. Desayunos, Almuerzos, Cenas, Gustos)"
          value={initialSubsText}
          onChange={(e) => setInitialSubsText(e.target.value)}
          style={{
            padding: '0.5rem 0.7rem',
            borderRadius: '8px',
            border: '1px solid #475569',
            backgroundColor: '#0f172a',
            color: '#f8fafc',
            fontSize: '0.85rem',
          }}
        />
        <button
          type="submit"
          style={{
            padding: '0.5rem 0.9rem',
            borderRadius: '8px',
            border: 'none',
            backgroundColor: '#2563eb',
            color: '#fff',
            fontWeight: 600,
            cursor: 'pointer',
          }}
        >
          + Crear categoría
        </button>
      </form>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
        {categories.map((catName) => {
          const subs = categoriesMap[catName] || [];
          const isEditingThisCat = editingCat === catName;

          return (
            <div
              key={catName}
              style={{
                backgroundColor: '#0f172a',
                padding: '0.75rem',
                borderRadius: '10px',
                border: '1px solid #334155',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '0.5rem',
                  flexWrap: 'wrap',
                }}
              >
                {isEditingThisCat ? (
                  <div style={{ display: 'flex', gap: '0.4rem', flex: 1 }}>
                    <input
                      type="text"
                      value={editingCatValue}
                      onChange={(e) => setEditingCatValue(e.target.value)}
                      style={{
                        flex: 1,
                        padding: '0.35rem 0.55rem',
                        borderRadius: '6px',
                        border: '1px solid #64748b',
                        backgroundColor: '#1e293b',
                        color: '#f8fafc',
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => saveEditCategory(catName)}
                      style={{
                        padding: '0.35rem 0.65rem',
                        borderRadius: '6px',
                        border: 'none',
                        backgroundColor: '#10b981',
                        color: '#fff',
                        fontSize: '0.78rem',
                        cursor: 'pointer',
                      }}
                    >
                      Guardar
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingCat(null)}
                      style={{
                        padding: '0.35rem 0.6rem',
                        borderRadius: '6px',
                        border: '1px solid #475569',
                        backgroundColor: 'transparent',
                        color: '#cbd5e1',
                        fontSize: '0.78rem',
                        cursor: 'pointer',
                      }}
                    >
                      Cancelar
                    </button>
                  </div>
                ) : (
                  <>
                    <strong style={{ fontSize: '0.95rem' }}>{catName}</strong>
                    <div style={{ display: 'flex', gap: '0.4rem' }}>
                      <button
                        type="button"
                        onClick={() => startEditCategory(catName)}
                        style={{
                          padding: '0.28rem 0.55rem',
                          borderRadius: '6px',
                          border: '1px solid #475569',
                          backgroundColor: '#1e293b',
                          color: '#e2e8f0',
                          fontSize: '0.76rem',
                          cursor: 'pointer',
                        }}
                      >
                        Editar
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteCategory(catName)}
                        style={{
                          padding: '0.28rem 0.55rem',
                          borderRadius: '6px',
                          border: 'none',
                          backgroundColor: '#7f1d1d',
                          color: '#fecaca',
                          fontSize: '0.76rem',
                          cursor: 'pointer',
                        }}
                      >
                        Eliminar
                      </button>
                    </div>
                  </>
                )}
              </div>

              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: '0.4rem',
                  marginTop: '0.6rem',
                }}
              >
                {subs.length === 0 ? (
                  <span style={{ fontSize: '0.78rem', color: '#64748b' }}>
                    Sin subcategorías aún
                  </span>
                ) : (
                  subs.map((subName) => {
                    const isEditingThisSub =
                      editingSub &&
                      editingSub.category === catName &&
                      editingSub.oldName === subName;

                    if (isEditingThisSub) {
                      return (
                        <div
                          key={subName}
                          style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}
                        >
                          <input
                            type="text"
                            value={editingSubValue}
                            onChange={(e) => setEditingSubValue(e.target.value)}
                            style={{
                              padding: '0.22rem 0.45rem',
                              borderRadius: '6px',
                              border: '1px solid #64748b',
                              backgroundColor: '#1e293b',
                              color: '#f8fafc',
                              fontSize: '0.78rem',
                              width: '115px',
                            }}
                          />
                          <button
                            type="button"
                            onClick={saveEditSub}
                            style={{
                              padding: '0.22rem 0.45rem',
                              borderRadius: '6px',
                              border: 'none',
                              backgroundColor: '#10b981',
                              color: '#fff',
                              fontSize: '0.74rem',
                              cursor: 'pointer',
                            }}
                          >
                            OK
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingSub(null)}
                            style={{
                              padding: '0.22rem 0.4rem',
                              borderRadius: '6px',
                              border: '1px solid #475569',
                              backgroundColor: 'transparent',
                              color: '#cbd5e1',
                              fontSize: '0.74rem',
                              cursor: 'pointer',
                            }}
                          >
                            ✕
                          </button>
                        </div>
                      );
                    }

                    return (
                      <span
                        key={subName}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '0.35rem',
                          backgroundColor: '#1e293b',
                          border: '1px solid #334155',
                          borderRadius: '999px',
                          padding: '0.22rem 0.55rem',
                          fontSize: '0.78rem',
                          color: '#e2e8f0',
                        }}
                      >
                        <span>{subName}</span>
                        <button
                          type="button"
                          onClick={() => startEditSub(catName, subName)}
                          title="Editar subcategoría"
                          style={{
                            background: 'none',
                            border: 'none',
                            color: '#93c5fd',
                            cursor: 'pointer',
                            padding: 0,
                            fontSize: '0.74rem',
                          }}
                        >
                          ✎
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteSubcategory(catName, subName)}
                          title="Eliminar subcategoría"
                          style={{
                            background: 'none',
                            border: 'none',
                            color: '#fca5a5',
                            cursor: 'pointer',
                            padding: 0,
                            fontSize: '0.78rem',
                          }}
                        >
                          ×
                        </button>
                      </span>
                    );
                  })
                )}
              </div>

              <form
                onSubmit={(e) => handleAddSub(e, catName)}
                style={{ display: 'flex', gap: '0.4rem', marginTop: '0.6rem' }}
              >
                <input
                  type="text"
                  placeholder="Añadir subcategoría..."
                  value={newSubInputs[catName] || ''}
                  onChange={(e) =>
                    setNewSubInputs((prev) => ({ ...prev, [catName]: e.target.value }))
                  }
                  style={{
                    flex: 1,
                    padding: '0.35rem 0.55rem',
                    borderRadius: '6px',
                    border: '1px solid #334155',
                    backgroundColor: '#1e293b',
                    color: '#f8fafc',
                    fontSize: '0.8rem',
                  }}
                />
                <button
                  type="submit"
                  style={{
                    padding: '0.35rem 0.65rem',
                    borderRadius: '6px',
                    border: 'none',
                    backgroundColor: '#334155',
                    color: '#f8fafc',
                    fontSize: '0.78rem',
                    cursor: 'pointer',
                  }}
                >
                  + Sub
                </button>
              </form>
            </div>
          );
        })}
      </div>
    </div>
  );
}