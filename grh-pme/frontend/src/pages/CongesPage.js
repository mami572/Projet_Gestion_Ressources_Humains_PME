// frontend/src/pages/CongesPage.js
import React, { useEffect, useState } from 'react';
import { congeService, employeService } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Modal, FormField, FormActions, ErrorBanner, SuccessBanner, ConfirmDialog, inputStyle } from '../components/Modal';

const STATUS_COLOR = { approuve: '#10b981', refuse: '#ef4444', en_attente: '#f59e0b' };
const STATUS_BG    = { approuve: '#f0fdf4', refuse: '#fef2f2', en_attente: '#fffbeb' };
const STATUS_LABEL = { approuve: 'Approuvé', refuse: 'Refusé', en_attente: 'En attente' };
const TYPE_ICON    = { annuel: '🌴', maladie: '🏥', exceptionnel: '⭐' };
const TYPE_LABEL   = { annuel: 'Congé annuel', maladie: 'Congé maladie', exceptionnel: 'Congé exceptionnel' };
const INIT = { employe_id: '', date_debut: '', date_fin: '', type_conge: 'annuel', motif: '' };

export default function CongesPage() {
  const [conges, setConges] = useState([]);
  const [employes, setEmployes] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [filter, setFilter] = useState('tous');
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
      const [c, e] = await Promise.all([congeService.getAll(), employeService.getAll()]);
      setConges(c.data); setEmployes(e.data);
    } catch { setError('Erreur chargement.'); }
    finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const handleSubmit = async (ev) => {
    ev.preventDefault(); setSaving(true); setError('');
    try {
      await congeService.create(form);
      setSuccess('Demande de congé soumise.');
      setShowForm(false); setForm(INIT); load();
    } catch (err) { setError(err.response?.data?.message || 'Erreur.'); }
    finally { setSaving(false); }
  };

  const handleStatut = async (id, statut, nom) => {
    try {
      await congeService.updateStatut(id, statut);
      setSuccess(`Congé de "${nom}" ${statut === 'approuve' ? 'approuvé' : 'refusé'}.`);
      load();
    } catch { setError('Erreur mise à jour statut.'); }
  };

  const handleDeleteConfirm = async () => {
    try { await congeService.remove(confirm.id); setSuccess('Demande supprimée.'); setConfirm(null); load(); }
    catch (err) { setError(err.response?.data?.message || 'Erreur suppression.'); setConfirm(null); }
  };

  const filtered = filter === 'tous' ? conges : conges.filter(c => c.statut === filter);
  const nbAttente = conges.filter(c => c.statut === 'en_attente').length;

  // Calcul nombre de jours
  const nbJours = (d1, d2) => {
    if (!d1 || !d2) return 0;
    const diff = new Date(d2) - new Date(d1);
    return Math.max(1, Math.ceil(diff / (1000 * 60 * 60 * 24)) + 1);
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '24px' }}>
        <div>
          <h1 style={{ margin: '0 0 4px', fontSize: '22px', fontWeight: '700', color: '#1e293b' }}>🌴 Gestion des Congés</h1>
          <p style={{ margin: 0, color: '#64748b', fontSize: '14px' }}>
            {nbAttente > 0 ? <span style={{ color: '#f59e0b', fontWeight: '600' }}>⏳ {nbAttente} en attente</span> : '✅ Aucune demande en attente'} · {conges.length} total
          </p>
        </div>
        <button onClick={() => { setForm(INIT); setError(''); setShowForm(true); }} style={{ background: '#2563eb', color: 'white', border: 'none', padding: '9px 18px', borderRadius: '8px', cursor: 'pointer', fontSize: '14px', fontWeight: '600' }}>
          + Nouvelle demande
        </button>
      </div>

      <SuccessBanner message={success} onClose={() => setSuccess('')} />
      <ErrorBanner message={error} onClose={() => setError('')} />

      {/* Filtres */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: '20px', flexWrap: 'wrap' }}>
        {['tous', 'en_attente', 'approuve', 'refuse'].map(f => {
          const count = f === 'tous' ? conges.length : conges.filter(c => c.statut === f).length;
          return (
            <button key={f} onClick={() => setFilter(f)} style={{
              padding: '7px 16px', borderRadius: '20px', border: 'none', cursor: 'pointer', fontSize: '13px', fontWeight: '600',
              background: filter === f ? '#2563eb' : '#f1f5f9', color: filter === f ? 'white' : '#374151',
              display: 'flex', alignItems: 'center', gap: '6px'
            }}>
              {f === 'tous' ? 'Tous' : STATUS_LABEL[f]}
              <span style={{ background: filter === f ? 'rgba(255,255,255,0.3)' : '#e2e8f0', padding: '0 6px', borderRadius: '10px', fontSize: '11px' }}>{count}</span>
            </button>
          );
        })}
      </div>

      {/* Liste */}
      {loading ? <div style={{ textAlign: 'center', padding: '60px', color: '#94a3b8' }}>Chargement...</div>
        : filtered.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '60px', background: 'white', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
            <p style={{ fontSize: '32px', margin: '0 0 8px' }}>🌴</p>
            <p style={{ margin: 0, color: '#94a3b8' }}>Aucun congé dans cette catégorie</p>
          </div>
        ) : (
          <div style={{ display: 'grid', gap: '10px' }}>
            {filtered.map(c => (
              <div key={c.id} style={{ background: 'white', borderRadius: '12px', padding: '16px 20px', border: `1px solid ${STATUS_COLOR[c.statut]}30`, display: 'flex', alignItems: 'center', gap: '16px', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
                {/* Icône type */}
                <div style={{ width: '46px', height: '46px', background: STATUS_BG[c.statut], borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px', flexShrink: 0 }}>
                  {TYPE_ICON[c.type_conge]}
                </div>
                {/* Infos */}
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px', flexWrap: 'wrap' }}>
                    <span style={{ fontWeight: '700', fontSize: '15px', color: '#1e293b' }}>{c.employe_nom}</span>
                    {c.departement && <span style={{ fontSize: '11px', background: '#ede9fe', color: '#7c3aed', padding: '2px 8px', borderRadius: '20px' }}>{c.departement}</span>}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
                    <span style={{ fontSize: '13px', color: '#64748b' }}>{TYPE_LABEL[c.type_conge]}</span>
                    <span style={{ fontSize: '13px', color: '#374151', fontWeight: '500' }}>
                      📅 {new Date(c.date_debut).toLocaleDateString('fr-FR')} → {new Date(c.date_fin).toLocaleDateString('fr-FR')}
                    </span>
                    <span style={{ fontSize: '12px', color: '#94a3b8' }}>({nbJours(c.date_debut, c.date_fin)} jour(s))</span>
                  </div>
                  {c.motif && <p style={{ margin: '4px 0 0', fontSize: '12px', color: '#94a3b8', fontStyle: 'italic' }}>"{c.motif}"</p>}
                </div>
                {/* Statut + actions */}
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '8px', flexShrink: 0 }}>
                  <span style={{ fontSize: '12px', fontWeight: '700', background: STATUS_BG[c.statut], color: STATUS_COLOR[c.statut], padding: '4px 12px', borderRadius: '20px', border: `1px solid ${STATUS_COLOR[c.statut]}40` }}>
                    {STATUS_LABEL[c.statut]}
                  </span>
                  {isAdmin && c.statut === 'en_attente' && (
                    <div style={{ display: 'flex', gap: '6px' }}>
                      <button onClick={() => handleStatut(c.id, 'approuve', c.employe_nom)} style={{ padding: '5px 12px', background: '#dcfce7', color: '#16a34a', border: '1px solid #86efac', borderRadius: '6px', cursor: 'pointer', fontSize: '12px', fontWeight: '600' }}>✓ Approuver</button>
                      <button onClick={() => handleStatut(c.id, 'refuse', c.employe_nom)} style={{ padding: '5px 12px', background: '#fef2f2', color: '#dc2626', border: '1px solid #fecaca', borderRadius: '6px', cursor: 'pointer', fontSize: '12px', fontWeight: '600' }}>✗ Refuser</button>
                    </div>
                  )}
                  {c.statut === 'en_attente' && (
                    <button onClick={() => setConfirm({ id: c.id })} style={{ padding: '4px 10px', background: 'none', color: '#94a3b8', border: 'none', cursor: 'pointer', fontSize: '12px' }}>🗑️ Retirer</button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

      {/* Modal formulaire */}
      {showForm && (
        <Modal title="➕ Nouvelle demande de congé" onClose={() => { setShowForm(false); setError(''); }}>
          <ErrorBanner message={error} onClose={() => setError('')} />
          <form onSubmit={handleSubmit}>
            <FormField label="Employé" required>
              <select value={form.employe_id} onChange={e => setForm({ ...form, employe_id: e.target.value })} required style={inputStyle} onFocus={e => e.target.style.borderColor = '#2563eb'} onBlur={e => e.target.style.borderColor = '#e2e8f0'}>
                <option value="">— Choisir un employé —</option>
                {employes.map(e => <option key={e.id} value={e.id}>{e.prenom} {e.nom}{e.departement_nom ? ` · ${e.departement_nom}` : ''}</option>)}
              </select>
            </FormField>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
              <FormField label="Date de début" required>
                <input type="date" value={form.date_debut} onChange={e => setForm({ ...form, date_debut: e.target.value })} required style={inputStyle} onFocus={e => e.target.style.borderColor = '#2563eb'} onBlur={e => e.target.style.borderColor = '#e2e8f0'} />
              </FormField>
              <FormField label="Date de fin" required>
                <input type="date" value={form.date_fin} onChange={e => setForm({ ...form, date_fin: e.target.value })} required min={form.date_debut} style={inputStyle} onFocus={e => e.target.style.borderColor = '#2563eb'} onBlur={e => e.target.style.borderColor = '#e2e8f0'} />
              </FormField>
            </div>
            {form.date_debut && form.date_fin && (
              <p style={{ margin: '-8px 0 12px', fontSize: '12px', color: '#10b981', fontWeight: '500' }}>
                ✅ Durée : {nbJours(form.date_debut, form.date_fin)} jour(s)
              </p>
            )}
            <FormField label="Type de congé" required>
              <select value={form.type_conge} onChange={e => setForm({ ...form, type_conge: e.target.value })} style={inputStyle} onFocus={e => e.target.style.borderColor = '#2563eb'} onBlur={e => e.target.style.borderColor = '#e2e8f0'}>
                <option value="annuel">🌴 Congé annuel</option>
                <option value="maladie">🏥 Congé maladie</option>
                <option value="exceptionnel">⭐ Congé exceptionnel</option>
              </select>
            </FormField>
            <FormField label="Motif / Justification">
              <textarea value={form.motif} onChange={e => setForm({ ...form, motif: e.target.value })} rows={3} placeholder="Motif de la demande (optionnel)..." style={{ ...inputStyle, resize: 'vertical' }} onFocus={e => e.target.style.borderColor = '#2563eb'} onBlur={e => e.target.style.borderColor = '#e2e8f0'} />
            </FormField>
            <FormActions onCancel={() => { setShowForm(false); setError(''); }} saving={saving} saveLabel="Soumettre la demande" />
          </form>
        </Modal>
      )}

      {confirm && <ConfirmDialog message="Supprimer cette demande de congé ?" onConfirm={handleDeleteConfirm} onCancel={() => setConfirm(null)} />}
    </div>
  );
}
