// frontend/src/pages/DepartementsPage.js
import React, { useEffect, useState } from 'react';
import { departementService, employeService } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Modal, FormField, FormActions, ErrorBanner, SuccessBanner, ConfirmDialog, inputStyle } from '../components/Modal';

const INIT = { nom: '', description: '', manager_id: '' };
const COLORS = ['#dbeafe','#ede9fe','#dcfce7','#fef9c3','#fce7f3','#e0f2fe','#ffedd5','#f0fdf4'];
const TEXT_C = ['#2563eb','#7c3aed','#16a34a','#a16207','#db2777','#0284c7','#c2410c','#15803d'];

export default function DepartementsPage() {
  const [deps, setDeps] = useState([]);
  const [employes, setEmployes] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(INIT);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [confirm, setConfirm] = useState(null);
  const { isAdmin } = useAuth();

  const load = async () => {
    setLoading(true);
    try {
      const [d, e] = await Promise.all([departementService.getAll(), employeService.getAll()]);
      setDeps(d.data); setEmployes(e.data);
    } catch { setError('Erreur chargement.'); }
    finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const openCreate = () => { setEditing(null); setForm(INIT); setError(''); setShowForm(true); };
  const openEdit = (d) => { setEditing(d.id); setForm({ nom: d.nom, description: d.description || '', manager_id: String(d.manager_id || '') }); setError(''); setShowForm(true); };

  const handleSubmit = async (ev) => {
    ev.preventDefault(); setSaving(true); setError('');
    try {
      if (editing) { await departementService.update(editing, form); setSuccess('Département modifié.'); }
      else { await departementService.create(form); setSuccess('Département créé.'); }
      setShowForm(false); setEditing(null); setForm(INIT); load();
    } catch (err) { setError(err.response?.data?.message || 'Erreur.'); }
    finally { setSaving(false); }
  };

  const handleDeleteConfirm = async () => {
    try { await departementService.remove(confirm.id); setSuccess(`Département "${confirm.nom}" supprimé.`); setConfirm(null); load(); }
    catch (err) { setError(err.response?.data?.message || 'Erreur suppression.'); setConfirm(null); }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '24px' }}>
        <div>
          <h1 style={{ margin: '0 0 4px', fontSize: '22px', fontWeight: '700', color: '#1e293b' }}>🏢 Départements</h1>
          <p style={{ margin: 0, color: '#64748b', fontSize: '14px' }}>{deps.length} département(s)</p>
        </div>
        {isAdmin && <button onClick={openCreate} style={{ background: '#2563eb', color: 'white', border: 'none', padding: '9px 18px', borderRadius: '8px', cursor: 'pointer', fontSize: '14px', fontWeight: '600' }}>+ Nouveau département</button>}
      </div>

      <SuccessBanner message={success} onClose={() => setSuccess('')} />
      <ErrorBanner message={error} onClose={() => setError('')} />

      {loading ? <div style={{ textAlign: 'center', padding: '60px', color: '#94a3b8' }}>Chargement...</div>
        : deps.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '60px', background: 'white', borderRadius: '12px', border: '2px dashed #e2e8f0' }}>
            <p style={{ fontSize: '40px', margin: '0 0 12px' }}>🏢</p>
            <p style={{ margin: '0 0 16px', color: '#64748b', fontSize: '16px' }}>Aucun département créé</p>
            {isAdmin && <button onClick={openCreate} style={{ background: '#2563eb', color: 'white', border: 'none', padding: '10px 22px', borderRadius: '8px', cursor: 'pointer', fontWeight: '600' }}>Créer le premier département</button>}
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(290px, 1fr))', gap: '16px' }}>
            {deps.map((d, i) => {
              const bg = COLORS[i % COLORS.length];
              const tc = TEXT_C[i % TEXT_C.length];
              return (
                <div key={d.id} style={{ background: 'white', borderRadius: '12px', border: '1px solid #e2e8f0', overflow: 'hidden', boxShadow: '0 1px 3px rgba(0,0,0,0.05)', transition: 'box-shadow 0.15s' }}
                  onMouseEnter={e => e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.1)'}
                  onMouseLeave={e => e.currentTarget.style.boxShadow = '0 1px 3px rgba(0,0,0,0.05)'}
                >
                  {/* Bandeau coloré */}
                  <div style={{ background: bg, padding: '16px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <span style={{ fontSize: '22px' }}>🏢</span>
                      <h3 style={{ margin: 0, fontSize: '16px', fontWeight: '700', color: '#1e293b' }}>{d.nom}</h3>
                    </div>
                    <span style={{ fontSize: '13px', fontWeight: '700', color: tc, background: 'white', padding: '3px 10px', borderRadius: '20px' }}>
                      {d.nb_employes} emp.
                    </span>
                  </div>
                  {/* Corps */}
                  <div style={{ padding: '14px 20px' }}>
                    {d.description && <p style={{ margin: '0 0 8px', fontSize: '13px', color: '#64748b', lineHeight: '1.5' }}>{d.description}</p>}
                    {d.manager_nom
                      ? <p style={{ margin: '0 0 12px', fontSize: '13px', color: '#94a3b8' }}>👤 Manager : <span style={{ color: '#374151', fontWeight: '500' }}>{d.manager_nom}</span></p>
                      : <p style={{ margin: '0 0 12px', fontSize: '13px', color: '#cbd5e1' }}>Aucun manager assigné</p>}
                    {isAdmin && (
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <button onClick={() => openEdit(d)} style={{ flex: 1, padding: '7px', background: '#f8fafc', color: '#374151', border: '1px solid #e2e8f0', borderRadius: '7px', cursor: 'pointer', fontSize: '12px', fontWeight: '500' }}>✏️ Modifier</button>
                        <button onClick={() => setConfirm({ id: d.id, nom: d.nom, nb: d.nb_employes })} style={{ flex: 1, padding: '7px', background: '#fef2f2', color: '#dc2626', border: '1px solid #fecaca', borderRadius: '7px', cursor: 'pointer', fontSize: '12px', fontWeight: '500' }}>🗑️ Supprimer</button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

      {showForm && (
        <Modal title={editing ? '✏️ Modifier le département' : '➕ Nouveau département'} onClose={() => { setShowForm(false); setError(''); }}>
          <ErrorBanner message={error} onClose={() => setError('')} />
          <form onSubmit={handleSubmit}>
            <FormField label="Nom du département" required>
              <input type="text" value={form.nom} onChange={e => setForm({ ...form, nom: e.target.value })} required placeholder="Ex : Informatique, Finance..." style={inputStyle} onFocus={e => e.target.style.borderColor = '#2563eb'} onBlur={e => e.target.style.borderColor = '#e2e8f0'} />
            </FormField>
            <FormField label="Description">
              <textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} rows={3} placeholder="Description des activités de ce département..." style={{ ...inputStyle, resize: 'vertical' }} onFocus={e => e.target.style.borderColor = '#2563eb'} onBlur={e => e.target.style.borderColor = '#e2e8f0'} />
            </FormField>
            <FormField label="Manager / Responsable">
              <select value={form.manager_id} onChange={e => setForm({ ...form, manager_id: e.target.value })} style={inputStyle} onFocus={e => e.target.style.borderColor = '#2563eb'} onBlur={e => e.target.style.borderColor = '#e2e8f0'}>
                <option value="">— Aucun manager —</option>
                {employes.map(e => <option key={e.id} value={e.id}>{e.prenom} {e.nom}{e.poste ? ` (${e.poste})` : ''}</option>)}
              </select>
            </FormField>
            <FormActions onCancel={() => { setShowForm(false); setError(''); }} saving={saving} saveLabel={editing ? 'Mettre à jour' : 'Créer le département'} />
          </form>
        </Modal>
      )}

      {confirm && (
        <ConfirmDialog
          message={`Supprimer le département "${confirm.nom}" ?${Number(confirm.nb) > 0 ? ` ⚠️ ${confirm.nb} employé(s) y sont rattachés.` : ''}`}
          onConfirm={handleDeleteConfirm}
          onCancel={() => setConfirm(null)}
        />
      )}
    </div>
  );
}
