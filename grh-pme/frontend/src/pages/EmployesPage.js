// frontend/src/pages/EmployesPage.js
import React, { useEffect, useState } from 'react';
import { employeService, departementService, gradeService } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Modal, FormField, FormActions, ErrorBanner, SuccessBanner, ConfirmDialog, inputStyle } from '../components/Modal';

const INIT = { nom: '', prenom: '', email: '', telephone: '', poste: '', date_embauche: '', salaire_base: '', departement_id: '', grade_id: '' };

export default function EmployesPage() {
  const [employes, setEmployes] = useState([]);
  const [departements, setDepartements] = useState([]);
  const [grades, setGrades] = useState([]);
  const [search, setSearch] = useState('');
  const [filterDept, setFilterDept] = useState('');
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
      const [e, d, g] = await Promise.all([employeService.getAll(), departementService.getAll(), gradeService.getAll()]);
      setEmployes(e.data);
      setDepartements(d.data);
      setGrades(g.data);
    } catch { setError('Erreur lors du chargement.'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const openCreate = () => { setEditing(null); setForm(INIT); setError(''); setShowForm(true); };

  const openEdit = (e) => {
    setEditing(e.id);
    setForm({
      nom: e.nom, prenom: e.prenom, email: e.email,
      telephone: e.telephone || '', poste: e.poste || '',
      date_embauche: e.date_embauche?.split('T')[0] || '',
      salaire_base: String(e.salaire_base),
      departement_id: String(e.departement_id || ''),
      grade_id: String(e.grade_id || '')
    });
    setError(''); setShowForm(true);
  };

  const handleSubmit = async (ev) => {
    ev.preventDefault(); setSaving(true); setError('');
    try {
      if (editing) { await employeService.update(editing, form); setSuccess('Employé modifié avec succès.'); }
      else { await employeService.create(form); setSuccess('Employé ajouté avec succès.'); }
      setShowForm(false); setEditing(null); setForm(INIT); load();
    } catch (err) { setError(err.response?.data?.message || 'Erreur lors de la sauvegarde.'); }
    finally { setSaving(false); }
  };

  const handleDeleteConfirm = async () => {
    try { await employeService.remove(confirm.id); setSuccess(`Employé "${confirm.nom}" supprimé.`); setConfirm(null); load(); }
    catch (err) { setError(err.response?.data?.message || 'Erreur suppression.'); setConfirm(null); }
  };

  const filtered = employes.filter(e => {
    const matchSearch = `${e.prenom} ${e.nom} ${e.email} ${e.poste || ''}`.toLowerCase().includes(search.toLowerCase());
    const matchDept = !filterDept || String(e.departement_id) === filterDept;
    return matchSearch && matchDept;
  });

  const inp = e => ({ ...inputStyle, value: form[e], onChange: ev => setForm({ ...form, [e]: ev.target.value }), onFocus: ev => ev.target.style.borderColor = '#2563eb', onBlur: ev => ev.target.style.borderColor = '#e2e8f0' });

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '24px' }}>
        <div>
          <h1 style={{ margin: '0 0 4px', fontSize: '22px', fontWeight: '700', color: '#1e293b' }}>👥 Employés</h1>
          <p style={{ margin: 0, color: '#64748b', fontSize: '14px' }}>{employes.length} employé(s) actif(s)</p>
        </div>
        {isAdmin && <button onClick={openCreate} style={{ background: '#2563eb', color: 'white', border: 'none', padding: '9px 18px', borderRadius: '8px', cursor: 'pointer', fontSize: '14px', fontWeight: '600' }}>+ Ajouter un employé</button>}
      </div>

      <SuccessBanner message={success} onClose={() => setSuccess('')} />
      <ErrorBanner message={error} onClose={() => setError('')} />

      {/* Filtres */}
      <div style={{ display: 'flex', gap: '10px', marginBottom: '20px', flexWrap: 'wrap' }}>
        <input type="text" placeholder="🔍 Rechercher nom, poste, email..." value={search} onChange={e => setSearch(e.target.value)}
          style={{ ...inputStyle, maxWidth: '300px' }} />
        <select value={filterDept} onChange={e => setFilterDept(e.target.value)} style={{ ...inputStyle, maxWidth: '200px' }}>
          <option value="">Tous les départements</option>
          {departements.map(d => <option key={d.id} value={String(d.id)}>{d.nom}</option>)}
        </select>
        {(search || filterDept) && (
          <button onClick={() => { setSearch(''); setFilterDept(''); }} style={{ padding: '8px 14px', background: '#f1f5f9', border: '1px solid #e2e8f0', borderRadius: '8px', cursor: 'pointer', fontSize: '13px', color: '#64748b' }}>
            ✕ Réinitialiser
          </button>
        )}
      </div>

      {/* Tableau */}
      {loading ? <div style={{ textAlign: 'center', padding: '60px', color: '#94a3b8' }}>Chargement...</div> : (
        <div style={{ background: 'white', borderRadius: '12px', border: '1px solid #e2e8f0', overflow: 'hidden' }}>
          {filtered.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '48px', color: '#94a3b8' }}>
              <p style={{ fontSize: '28px', margin: '0 0 8px' }}>👥</p>
              <p style={{ margin: 0 }}>{employes.length === 0 ? 'Aucun employé enregistré' : 'Aucun résultat pour cette recherche'}</p>
            </div>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '700px' }}>
                <thead>
                  <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
                    {['Employé', 'Poste', 'Département', 'Grade', 'Salaire', 'Embauche', isAdmin ? 'Actions' : ''].filter(Boolean).map(h => (
                      <th key={h} style={{ padding: '11px 16px', textAlign: 'left', fontSize: '11px', fontWeight: '700', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.06em' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filtered.map(e => (
                    <tr key={e.id} style={{ borderBottom: '1px solid #f1f5f9', transition: 'background 0.1s' }}
                      onMouseEnter={ev => ev.currentTarget.style.background = '#fafafa'}
                      onMouseLeave={ev => ev.currentTarget.style.background = 'white'}
                    >
                      <td style={{ padding: '13px 16px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <div style={{ width: '36px', height: '36px', background: '#dbeafe', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '13px', fontWeight: '700', color: '#2563eb', flexShrink: 0 }}>
                            {e.prenom?.[0]?.toUpperCase()}{e.nom?.[0]?.toUpperCase()}
                          </div>
                          <div>
                            <p style={{ margin: 0, fontWeight: '600', fontSize: '14px', color: '#1e293b' }}>{e.prenom} {e.nom}</p>
                            <p style={{ margin: 0, fontSize: '12px', color: '#94a3b8' }}>{e.email}</p>
                          </div>
                        </div>
                      </td>
                      <td style={{ padding: '13px 16px', fontSize: '14px', color: '#374151' }}>{e.poste || <span style={{ color: '#cbd5e1' }}>—</span>}</td>
                      <td style={{ padding: '13px 16px' }}>
                        {e.departement_nom
                          ? <span style={{ fontSize: '12px', background: '#ede9fe', color: '#7c3aed', padding: '3px 10px', borderRadius: '20px', fontWeight: '500' }}>{e.departement_nom}</span>
                          : <span style={{ color: '#cbd5e1', fontSize: '14px' }}>—</span>}
                      </td>
                      <td style={{ padding: '13px 16px', fontSize: '13px', color: '#64748b' }}>{e.nom_grade || <span style={{ color: '#cbd5e1' }}>—</span>}</td>
                      <td style={{ padding: '13px 16px', fontSize: '14px', fontWeight: '700', color: '#1e293b' }}>
                        {Number(e.salaire_base).toLocaleString('fr-FR')} €
                      </td>
                      <td style={{ padding: '13px 16px', fontSize: '13px', color: '#64748b' }}>
                        {e.date_embauche ? new Date(e.date_embauche).toLocaleDateString('fr-FR') : '—'}
                      </td>
                      {isAdmin && (
                        <td style={{ padding: '13px 16px' }}>
                          <div style={{ display: 'flex', gap: '6px' }}>
                            <button onClick={() => openEdit(e)} style={{ padding: '5px 12px', background: '#f1f5f9', color: '#374151', border: '1px solid #e2e8f0', borderRadius: '6px', cursor: 'pointer', fontSize: '12px' }}>✏️</button>
                            <button onClick={() => setConfirm({ id: e.id, nom: `${e.prenom} ${e.nom}` })} style={{ padding: '5px 12px', background: '#fef2f2', color: '#dc2626', border: '1px solid #fecaca', borderRadius: '6px', cursor: 'pointer', fontSize: '12px' }}>🗑️</button>
                          </div>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
              <div style={{ padding: '10px 16px', borderTop: '1px solid #f1f5f9', fontSize: '12px', color: '#94a3b8' }}>
                {filtered.length} résultat(s) affiché(s)
              </div>
            </div>
          )}
        </div>
      )}

      {/* Modal formulaire */}
      {showForm && (
        <Modal title={editing ? '✏️ Modifier l\'employé' : '➕ Nouvel employé'} onClose={() => { setShowForm(false); setError(''); }}>
          <ErrorBanner message={error} onClose={() => setError('')} />
          <form onSubmit={handleSubmit}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
              <FormField label="Nom" required>
                <input type="text" required placeholder="Nom de famille" {...inp('nom')} />
              </FormField>
              <FormField label="Prénom" required>
                <input type="text" required placeholder="Prénom" {...inp('prenom')} />
              </FormField>
              <FormField label="Email professionnel" required>
                <input type="email" required placeholder="email@entreprise.com" {...inp('email')} />
              </FormField>
              <FormField label="Téléphone">
                <input type="tel" placeholder="+222 XX XX XX XX" {...inp('telephone')} />
              </FormField>
              <FormField label="Poste / Fonction">
                <input type="text" placeholder="Ex : Développeur, Comptable..." {...inp('poste')} />
              </FormField>
              <FormField label="Date d'embauche" required>
                <input type="date" required {...inp('date_embauche')} />
              </FormField>
              <FormField label="Salaire de base (€/an)" required>
                <input type="number" required min={0} placeholder="35000" {...inp('salaire_base')} />
              </FormField>
              <FormField label="Département">
                <select style={inputStyle} value={form.departement_id} onChange={e => setForm({ ...form, departement_id: e.target.value })} onFocus={e => e.target.style.borderColor = '#2563eb'} onBlur={e => e.target.style.borderColor = '#e2e8f0'}>
                  <option value="">— Non assigné —</option>
                  {departements.map(d => <option key={d.id} value={d.id}>{d.nom}</option>)}
                </select>
              </FormField>
            </div>
            <FormField label="Grade">
              <select style={inputStyle} value={form.grade_id} onChange={e => setForm({ ...form, grade_id: e.target.value })} onFocus={e => e.target.style.borderColor = '#2563eb'} onBlur={e => e.target.style.borderColor = '#e2e8f0'}>
                <option value="">— Non assigné —</option>
                {grades.map(g => <option key={g.id} value={g.id}>Niv.{g.niveau} — {g.nom_grade} ({Number(g.salaire_min).toLocaleString('fr-FR')} – {Number(g.salaire_max).toLocaleString('fr-FR')} €)</option>)}
              </select>
            </FormField>
            <FormActions onCancel={() => { setShowForm(false); setError(''); }} saving={saving} saveLabel={editing ? 'Mettre à jour' : 'Ajouter l\'employé'} />
          </form>
        </Modal>
      )}

      {confirm && <ConfirmDialog message={`Supprimer l'employé "${confirm.nom}" ?`} onConfirm={handleDeleteConfirm} onCancel={() => setConfirm(null)} />}
    </div>
  );
}
