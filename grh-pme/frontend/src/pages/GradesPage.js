// frontend/src/pages/GradesPage.js
import React, { useEffect, useState } from 'react';
import { gradeService } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Modal, FormField, FormActions, ErrorBanner, SuccessBanner, ConfirmDialog, inputStyle } from '../components/Modal';

const INIT = { nom_grade: '', niveau: '', salaire_min: '', salaire_max: '' };

const LEVEL_COLORS = [
  null,
  { bg: '#dbeafe', text: '#2563eb', border: '#93c5fd' },
  { bg: '#dcfce7', text: '#16a34a', border: '#86efac' },
  { bg: '#fef9c3', text: '#a16207', border: '#fde047' },
  { bg: '#fce7f3', text: '#db2777', border: '#f9a8d4' },
  { bg: '#ede9fe', text: '#7c3aed', border: '#c4b5fd' },
];

function getColor(n) {
  return LEVEL_COLORS[n] || { bg: '#f1f5f9', text: '#475569', border: '#cbd5e1' };
}

export default function GradesPage() {
  const [grades, setGrades] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(INIT);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [confirm, setConfirm] = useState(null);
  const { isAdmin } = useAuth();

  const load = async () => {
    setLoading(true);
    try {
      const res = await gradeService.getAll();
      setGrades(res.data);
    } catch { setError('Erreur chargement des grades.'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const openCreate = () => { setEditing(null); setForm(INIT); setError(''); setShowForm(true); };

  const openEdit = (g) => {
    setEditing(g.id);
    setForm({ nom_grade: g.nom_grade, niveau: String(g.niveau), salaire_min: String(g.salaire_min), salaire_max: String(g.salaire_max) });
    setError(''); setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault(); setSaving(true); setError('');
    try {
      const payload = { nom_grade: form.nom_grade.trim(), niveau: Number(form.niveau), salaire_min: Number(form.salaire_min), salaire_max: Number(form.salaire_max) };
      if (editing) { await gradeService.update(editing, payload); setSuccess(`Grade "${payload.nom_grade}" modifié.`); }
      else { await gradeService.create(payload); setSuccess(`Grade "${payload.nom_grade}" créé.`); }
      setShowForm(false); setEditing(null); setForm(INIT); load();
    } catch (err) { setError(err.response?.data?.message || 'Une erreur est survenue.'); }
    finally { setSaving(false); }
  };

  const handleDeleteConfirm = async () => {
    try { await gradeService.remove(confirm.id); setSuccess(`Grade "${confirm.nom}" supprimé.`); setConfirm(null); load(); }
    catch (err) { setError(err.response?.data?.message || 'Erreur suppression.'); setConfirm(null); }
  };

  const col = getColor(Number(form.niveau));

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '24px' }}>
        <div>
          <h1 style={{ margin: '0 0 4px', fontSize: '22px', fontWeight: '700', color: '#1e293b' }}>🎖️ Grades Hiérarchiques</h1>
          <p style={{ margin: 0, color: '#64748b', fontSize: '14px' }}>{grades.length} grade(s) configuré(s)</p>
        </div>
        {isAdmin && (
          <button onClick={openCreate} style={{ background: '#2563eb', color: 'white', border: 'none', padding: '9px 18px', borderRadius: '8px', cursor: 'pointer', fontSize: '14px', fontWeight: '600' }}>
            + Nouveau grade
          </button>
        )}
      </div>

      <SuccessBanner message={success} onClose={() => setSuccess('')} />
      <ErrorBanner message={error} onClose={() => setError('')} />

      {loading ? (
        <div style={{ textAlign: 'center', padding: '60px', color: '#94a3b8' }}>Chargement...</div>
      ) : grades.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '60px', background: 'white', borderRadius: '12px', border: '2px dashed #e2e8f0' }}>
          <p style={{ fontSize: '40px', margin: '0 0 12px' }}>🎖️</p>
          <p style={{ margin: '0 0 16px', fontSize: '16px', color: '#64748b' }}>Aucun grade défini</p>
          {isAdmin && <button onClick={openCreate} style={{ background: '#2563eb', color: 'white', border: 'none', padding: '10px 22px', borderRadius: '8px', cursor: 'pointer', fontWeight: '600' }}>Créer le premier grade</button>}
        </div>
      ) : (
        <div style={{ display: 'grid', gap: '10px' }}>
          {grades.map(g => {
            const c = getColor(g.niveau);
            return (
              <div key={g.id} style={{ background: 'white', borderRadius: '12px', padding: '18px 22px', border: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', gap: '18px', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
                <div style={{ width: '54px', height: '54px', background: c.bg, border: `2px solid ${c.border}`, borderRadius: '12px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <span style={{ fontSize: '20px', fontWeight: '800', color: c.text, lineHeight: 1 }}>{g.niveau}</span>
                  <span style={{ fontSize: '9px', color: c.text, fontWeight: '600', textTransform: 'uppercase' }}>niv.</span>
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '5px', flexWrap: 'wrap' }}>
                    <h3 style={{ margin: 0, fontSize: '16px', fontWeight: '700', color: '#1e293b' }}>{g.nom_grade}</h3>
                    <span style={{ fontSize: '11px', background: c.bg, color: c.text, padding: '2px 10px', borderRadius: '20px', fontWeight: '700', border: `1px solid ${c.border}` }}>Niveau {g.niveau}</span>
                    <span style={{ fontSize: '12px', color: '#94a3b8', background: '#f8fafc', padding: '2px 10px', borderRadius: '20px', border: '1px solid #e2e8f0' }}>👤 {g.nb_employes} employé(s)</span>
                  </div>
                  <p style={{ margin: 0, fontSize: '13px', color: '#64748b' }}>
                    Salaire : <span style={{ fontWeight: '600', color: '#374151' }}>{Number(g.salaire_min).toLocaleString('fr-FR')} € – {Number(g.salaire_max).toLocaleString('fr-FR')} €</span> <span style={{ color: '#10b981' }}>/an</span>
                  </p>
                </div>
                {isAdmin && (
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button onClick={() => openEdit(g)} style={{ padding: '7px 14px', background: '#f1f5f9', color: '#374151', border: '1px solid #e2e8f0', borderRadius: '8px', cursor: 'pointer', fontSize: '13px', fontWeight: '500' }}>✏️ Modifier</button>
                    <button onClick={() => setConfirm({ id: g.id, nom: g.nom_grade, nb: g.nb_employes })} style={{ padding: '7px 14px', background: '#fef2f2', color: '#dc2626', border: '1px solid #fecaca', borderRadius: '8px', cursor: 'pointer', fontSize: '13px', fontWeight: '500' }}>🗑️ Supprimer</button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {grades.length > 0 && (
        <div style={{ background: '#f0f9ff', borderRadius: '10px', padding: '14px 18px', marginTop: '20px', border: '1px solid #bae6fd' }}>
          <p style={{ margin: 0, fontSize: '13px', color: '#0369a1' }}>ℹ️ Un grade ne peut être supprimé que si aucun employé actif ne lui est rattaché.</p>
        </div>
      )}

      {/* Modal formulaire */}
      {showForm && (
        <Modal title={editing ? '✏️ Modifier le grade' : '➕ Nouveau grade'} onClose={() => { setShowForm(false); setError(''); }}>
          <ErrorBanner message={error} onClose={() => setError('')} />
          <form onSubmit={handleSubmit}>
            <FormField label="Nom du grade" required>
              <input type="text" value={form.nom_grade} onChange={e => setForm({ ...form, nom_grade: e.target.value })} required placeholder="Ex : Junior, Senior, Manager..." style={inputStyle} onFocus={e => e.target.style.borderColor = '#2563eb'} onBlur={e => e.target.style.borderColor = '#e2e8f0'} />
            </FormField>
            <FormField label="Niveau (1 = débutant, 10 = direction)" required>
              <input type="number" value={form.niveau} onChange={e => setForm({ ...form, niveau: e.target.value })} required min={1} max={10} placeholder="Ex : 1, 2, 3..." style={inputStyle} onFocus={e => e.target.style.borderColor = '#2563eb'} onBlur={e => e.target.style.borderColor = '#e2e8f0'} />
            </FormField>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
              <FormField label="Salaire min (€/an)" required>
                <input type="number" value={form.salaire_min} onChange={e => setForm({ ...form, salaire_min: e.target.value })} required min={0} placeholder="25000" style={inputStyle} onFocus={e => e.target.style.borderColor = '#2563eb'} onBlur={e => e.target.style.borderColor = '#e2e8f0'} />
              </FormField>
              <FormField label="Salaire max (€/an)" required>
                <input type="number" value={form.salaire_max} onChange={e => setForm({ ...form, salaire_max: e.target.value })} required min={0} placeholder="40000" style={inputStyle} onFocus={e => e.target.style.borderColor = '#2563eb'} onBlur={e => e.target.style.borderColor = '#e2e8f0'} />
              </FormField>
            </div>
            {form.nom_grade && form.niveau && (
              <div style={{ background: col.bg, border: `1px solid ${col.border}`, borderRadius: '8px', padding: '10px 14px', marginBottom: '16px' }}>
                <p style={{ margin: 0, fontSize: '13px', color: col.text, fontWeight: '600' }}>
                  Aperçu : {form.nom_grade} · Niveau {form.niveau}
                  {form.salaire_min && form.salaire_max && <span style={{ fontWeight: '400' }}> · {Number(form.salaire_min).toLocaleString('fr-FR')} € – {Number(form.salaire_max).toLocaleString('fr-FR')} €</span>}
                </p>
              </div>
            )}
            <FormActions onCancel={() => { setShowForm(false); setError(''); }} saving={saving} saveLabel={editing ? 'Mettre à jour' : 'Créer le grade'} />
          </form>
        </Modal>
      )}

      {confirm && (
        <ConfirmDialog
          message={`Supprimer le grade "${confirm.nom}" ?${Number(confirm.nb) > 0 ? ` ⚠️ ${confirm.nb} employé(s) sont rattachés à ce grade.` : ''}`}
          onConfirm={handleDeleteConfirm}
          onCancel={() => setConfirm(null)}
        />
      )}
    </div>
  );
}
