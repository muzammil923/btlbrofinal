import React, { useState, useEffect } from 'react';
import { Tags, Plus, Edit3, Trash2, X, Search } from 'lucide-react';
import { getCategories, createCategory, updateCategory, deleteCategory, getStaffUser } from '../api.js';
import { useFeedback } from '../components/Feedback.jsx';
import { useGlobalSearch } from '../useGlobalSearch.js';
import { c, ui, radius, EmptyState } from '../theme.js';

const MANAGE_ROLES = new Set(['manager', 'bdm', 'ops_manager', 'super_admin']);

export default function CategoriesTab() {
  const { toast, notify, confirm } = useFeedback();
  const [activeType, setActiveType] = useState('brand');
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const search = useGlobalSearch();
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: '', description: '', type: 'brand', status: 'active' });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const canManage = MANAGE_ROLES.has(getStaffUser()?.role);

  useEffect(() => { load(); }, [activeType]);

  async function load() {
    setLoading(true);
    try {
      const res = await getCategories(activeType);
      setCategories(Array.isArray(res.categories) ? res.categories : []);
    } catch (err) {
      notify(err.message || 'Failed to load categories');
    }
    setLoading(false);
  }

  function startEdit(category) {
    if (category) {
      setEditing(category.id);
      setForm({ name: category.name || '', description: category.description || '', type: category.type || activeType, status: category.status || 'active' });
    } else {
      setEditing(null);
      setForm({ name: '', description: '', type: activeType, status: 'active' });
    }
    setError('');
    setShowForm(true);
  }

  async function handleSave() {
    setError('');
    setSaving(true);
    try {
      if (editing === null) {
        const res = await createCategory(form);
        const savedType = res.category?.type || form.type || 'brand';
        if (savedType === activeType) {
          setCategories((prev) => [...prev, res.category].sort((a, b) => String(a.name).localeCompare(String(b.name))));
        }
        toast(`"${res.category.name}" added to ${savedType} categories`);
      } else {
        const res = await updateCategory(editing, form);
        const savedType = res.category?.type || form.type || 'brand';
        setCategories((prev) => prev
          .map((row) => (row.id === editing ? res.category : row))
          .filter((row) => (row.type || 'brand') === activeType && (row.id !== editing || savedType === activeType))
          .sort((a, b) => String(a.name).localeCompare(String(b.name))));
        toast(`"${res.category.name}" updated`);
      }
      setShowForm(false);
      setEditing(null);
    } catch (err) {
      setError(err.message || 'Could not save category');
    }
    setSaving(false);
  }

  async function handleDelete(category) {
    const ok = await confirm({
      title: `Delete "${category.name}"?`,
      body: 'This removes the category from the list. Existing campaign records are not changed.',
      confirmLabel: 'Delete category',
      danger: true,
    });
    if (!ok) return;
    try {
      await deleteCategory(category.id);
      setCategories((prev) => prev.filter((row) => row.id !== category.id));
      toast(`"${category.name}" deleted`);
    } catch (err) {
      notify(err.message || 'Failed to delete category');
    }
  }

  async function handleToggleStatus(category) {
    const status = category.status === 'inactive' ? 'active' : 'inactive';
    try {
      const res = await updateCategory(category.id, { status });
      setCategories((prev) => prev.map((row) => (row.id === category.id ? res.category : row)));
      toast(`"${category.name}" ${status === 'active' ? 'enabled' : 'disabled'}`);
    } catch (err) {
      notify(err.message || 'Failed to update category');
    }
  }

  const visible = categories.filter((category) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return [category.name, category.description].some((value) => String(value || '').toLowerCase().includes(q));
  });

  const s = {
    toolbar: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap', marginBottom: 16 },
    left: { display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' },
    toolbarRight: { display: 'flex', alignItems: 'center', gap: 10 },
    count: { fontSize: 12, color: c.muted, fontWeight: 600, whiteSpace: 'nowrap' },
    primaryBtn: { ...ui.primaryBtn, height: 38, padding: '0 16px', fontSize: 13 },
    toggle: { display: 'inline-flex', gap: 6, padding: 4, borderRadius: 10, background: c.card, border: `1px solid ${c.border}` },
    toggleBtn: (active) => ({ padding: '8px 14px', borderRadius: 8, border: 'none', background: active ? c.accentSoft : 'transparent', color: active ? c.accentDeep : c.muted, fontSize: 12, fontWeight: 700, cursor: 'pointer', whiteSpace: 'nowrap' }),
    switch: (on) => ({ width: 38, height: 22, borderRadius: 999, border: 'none', background: on ? '#059669' : '#D4D4D4', padding: 2, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', justifyContent: on ? 'flex-end' : 'flex-start', transition: 'background .15s', flexShrink: 0 }),
    switchKnob: { width: 18, height: 18, borderRadius: '50%', background: '#fff', boxShadow: '0 1px 2px rgba(0,0,0,0.2)' },
  };

  return (
    <div>
      <div style={s.toolbar}>
        <div style={s.left}>
          <div style={s.toggle}>
            <button style={s.toggleBtn(activeType === 'brand')} onClick={() => setActiveType('brand')}>Brand Categories</button>
            <button style={s.toggleBtn(activeType === 'vendor')} onClick={() => setActiveType('vendor')}>Vendor Categories</button>
          </div>
          <span style={s.count}>{categories.length} {activeType} categories</span>
        </div>
        <div style={s.toolbarRight}>
          {canManage && (
            <button onClick={() => startEdit(null)} style={s.primaryBtn}>
              <Plus size={16} /> Add {activeType === 'brand' ? 'Brand' : 'Vendor'} Category
            </button>
          )}
        </div>
      </div>

      {loading ? (
        <div style={{ padding: 40, textAlign: 'center', color: '#858585' }}>Loading categories…</div>
      ) : categories.length === 0 ? (
        <EmptyState
          icon={<Tags size={30} color="#D4D4D4" />}
          title="No categories yet"
          hint="Add categories such as Printing, Digital Notification or Hoarding to organise campaign work."
        />
      ) : visible.length === 0 ? (
        <EmptyState
          icon={<Search size={30} color="#D4D4D4" />}
          title="No categories match your search"
          hint="Try a different name or description."
        />
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(320px, 100%), 1fr))', gap: 16 }}>
          {visible.map((category) => {
            const active = category.status !== 'inactive';
            return (
              <div key={category.id} style={{
                background: c.card, border: `1px solid ${c.border}`, borderRadius: radius.lg,
                padding: '18px 20px', boxShadow: ui.shadow.sm,
              }}>
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0 }}>
                    <div style={{
                      width: 42, height: 42, borderRadius: 10, background: '#FFF4EC',
                      color: '#FF7518', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                    }}><Tags size={20} /></div>
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontWeight: 800, fontSize: 15, color: '#171717' }}>{category.name}</div>
                      <span style={{
                        display: 'inline-block', fontSize: 10, fontWeight: 700, padding: '2px 8px',
                        borderRadius: 999, marginTop: 5,
                        background: active ? c.okBg : c.dangerBg,
                        color: active ? c.okFg : c.dangerFg,
                        border: `1px solid ${active ? c.okBorder : c.dangerBorder}`,
                      }}>{active ? 'Active' : 'Inactive'}</span>
                    </div>
                  </div>
                  {canManage && (
                    <div style={{ display: 'flex', gap: 4, flexShrink: 0 }}>
                      <button onClick={() => startEdit(category)} title="Edit category" style={{
                        width: 30, height: 30, display: 'flex', alignItems: 'center', justifyContent: 'center',
                        background: 'none', border: 'none', cursor: 'pointer', color: '#FF7518', padding: 0,
                      }}><Edit3 size={16} /></button>
                      <button
                        onClick={() => handleToggleStatus(category)}
                        title={active ? 'Disable category' : 'Enable category'}
                        aria-label={active ? 'Disable category' : 'Enable category'}
                        role="switch"
                        aria-checked={active}
                        style={s.switch(active)}
                      >
                        <span style={s.switchKnob} />
                      </button>
                      <button onClick={() => handleDelete(category)} title="Delete category" style={{
                        width: 30, height: 30, display: 'flex', alignItems: 'center', justifyContent: 'center',
                        background: 'none', border: 'none', cursor: 'pointer', color: '#DC2626', padding: 0,
                      }}><Trash2 size={16} /></button>
                    </div>
                  )}
                </div>
                <p style={{
                  margin: '14px 0 0', fontSize: 12.5, color: c.body, minHeight: 34,
                  overflow: 'hidden', textOverflow: 'ellipsis',
                }}>{category.description || 'No description added'}</p>
                <div style={{ marginTop: 12, paddingTop: 10, borderTop: `1px solid ${c.divider}`, fontSize: 11, color: c.muted }}>
                  Added {category.created_at ? new Date(category.created_at).toLocaleDateString() : '—'}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {showForm && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 9998, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
          onClick={() => setShowForm(false)}>
          <div onClick={(event) => event.stopPropagation()} style={{
            background: '#fff', borderRadius: 16, padding: 22, width: 420, maxWidth: '92vw',
            boxShadow: '0 20px 60px rgba(0,0,0,0.2)', maxHeight: '88vh', overflowY: 'auto',
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <h3 style={{ margin: 0, fontSize: 17, fontWeight: 700 }}>{editing === null ? 'Add Category' : 'Edit Category'}</h3>
              <button onClick={() => setShowForm(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#858585' }}><X size={18} /></button>
            </div>
            {error && (
              <div style={{ padding: '10px 14px', borderRadius: 8, background: '#FEF2F2', color: '#DC2626', fontSize: 13, marginBottom: 14 }}>
                {error}
              </div>
            )}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#5A5A5A', marginBottom: 4 }}>Name *</label>
                <input
                  value={form.name}
                  onChange={(event) => setForm((prev) => ({ ...prev, name: event.target.value }))}
                  placeholder="e.g. Printing, Digital Notification"
                  maxLength={80}
                  style={{ width: '100%', padding: '10px 12px', borderRadius: 8, border: '1.5px solid #EAEAEA', fontSize: 13, boxSizing: 'border-box' }}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#5A5A5A', marginBottom: 4 }}>Category Type *</label>
                <select
                  value={form.type}
                  onChange={(event) => setForm((prev) => ({ ...prev, type: event.target.value }))}
                  style={{ width: '100%', padding: '10px 12px', borderRadius: 8, border: '1.5px solid #EAEAEA', fontSize: 13, boxSizing: 'border-box', background: '#fff' }}
                >
                  <option value="brand">Brand Category</option>
                  <option value="vendor">Vendor Category</option>
                </select>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#5A5A5A', marginBottom: 4 }}>Description</label>
                <textarea
                  value={form.description}
                  onChange={(event) => setForm((prev) => ({ ...prev, description: event.target.value }))}
                  placeholder="What does this category cover?"
                  maxLength={500}
                  style={{ width: '100%', padding: '10px 12px', borderRadius: 8, border: '1.5px solid #EAEAEA', fontSize: 13, minHeight: 84, boxSizing: 'border-box', fontFamily: 'inherit' }}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#5A5A5A', marginBottom: 4 }}>Status</label>
                <select
                  value={form.status}
                  onChange={(event) => setForm((prev) => ({ ...prev, status: event.target.value }))}
                  style={{ width: '100%', padding: '10px 12px', borderRadius: 8, border: '1.5px solid #EAEAEA', fontSize: 13, boxSizing: 'border-box', background: '#fff' }}
                >
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 10, marginTop: 22 }}>
              <button onClick={() => setShowForm(false)} style={{ flex: 1, padding: 11, borderRadius: 8, border: '1px solid #EAEAEA', background: '#fff', fontSize: 13, fontWeight: 500, cursor: 'pointer' }}>Cancel</button>
              <button onClick={handleSave} disabled={saving} style={{ flex: 1, padding: 11, borderRadius: 8, border: 'none', background: saving ? '#EAEAEA' : '#FF7518', color: '#fff', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>
                {saving ? 'Saving…' : editing === null ? 'Create' : 'Update'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
