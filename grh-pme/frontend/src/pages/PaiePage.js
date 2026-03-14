// frontend/src/pages/PaiePage.js
import React, { useEffect, useState } from 'react';
import { paieService } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function PaiePage() {
  const [paies, setPaies] = useState([]);
  const [mois, setMois] = useState(new Date().getMonth() + 1);
  const [annee, setAnnee] = useState(new Date().getFullYear());
  const [loading, setLoading] = useState(false);
  const { isAdmin } = useAuth();

  const load = async () => {
    setLoading(true);
    try {
      const res = await paieService.getAll(mois, annee);
      setPaies(res.data);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [mois, annee]);

  const handleGenerer = async () => {
    if (!window.confirm(`Générer les fiches de paie pour ${mois}/${annee} ?`)) return;
    try {
      const res = await paieService.generer(mois, annee);
      alert(res.data.message);
      load();
    } catch (err) { alert('Erreur'); }
  };

  const handlePayer = async (id) => {
    try { await paieService.payer(id); load(); }
    catch (err) { alert('Erreur'); }
  };

  const totalNet = paies.reduce((s, p) => s + Number(p.salaire_net || 0), 0);
  const totalPayes = paies.filter(p => p.statut === 'paye').length;

  const moisNoms = ['', 'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'];

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '24px' }}>
        <div>
          <h1 style={{ margin: '0 0 4px', fontSize: '22px', fontWeight: '700', color: '#1e293b' }}>💰 Gestion de la Paie</h1>
          <p style={{ margin: 0, color: '#64748b', fontSize: '14px' }}>{totalPayes}/{paies.length} employés payés ce mois</p>
        </div>
        <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
          <select value={mois} onChange={e => setMois(Number(e.target.value))} style={{ padding: '8px', border: '1px solid #d1d5db', borderRadius: '6px', fontSize: '14px' }}>
            {moisNoms.slice(1).map((m, i) => <option key={i+1} value={i+1}>{m}</option>)}
          </select>
          <select value={annee} onChange={e => setAnnee(Number(e.target.value))} style={{ padding: '8px', border: '1px solid #d1d5db', borderRadius: '6px', fontSize: '14px' }}>
            {[2023, 2024, 2025].map(y => <option key={y} value={y}>{y}</option>)}
          </select>
          {isAdmin && (
            <button onClick={handleGenerer} style={{ background: '#2563eb', color: 'white', border: 'none', padding: '8px 16px', borderRadius: '6px', cursor: 'pointer', fontSize: '14px', fontWeight: '500' }}>
              ⚡ Générer bulletins
            </button>
          )}
        </div>
      </div>

      {/* Summary cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px', marginBottom: '24px' }}>
        {[
          { label: 'Masse salariale nette', value: `${totalNet.toLocaleString('fr-FR')} €`, icon: '💰', color: '#2563eb' },
          { label: 'Bulletins générés', value: paies.length, icon: '📄', color: '#7c3aed' },
          { label: 'Payés', value: `${totalPayes} / ${paies.length}`, icon: '✅', color: '#10b981' }
        ].map(s => (
          <div key={s.label} style={{ background: 'white', borderRadius: '10px', padding: '16px 20px', border: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', gap: '14px' }}>
            <div style={{ width: '44px', height: '44px', background: s.color + '15', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px' }}>
              {s.icon}
            </div>
            <div>
              <p style={{ margin: '0 0 2px', fontSize: '12px', color: '#64748b' }}>{s.label}</p>
              <p style={{ margin: 0, fontSize: '20px', fontWeight: '700', color: '#1e293b' }}>{s.value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Table */}
      {loading ? <p style={{ color: '#94a3b8' }}>Chargement...</p> : (
        <div style={{ background: 'white', borderRadius: '12px', border: '1px solid #e2e8f0', overflow: 'hidden' }}>
          <div style={{ padding: '16px 20px', borderBottom: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <h3 style={{ margin: 0, fontSize: '15px', fontWeight: '600', color: '#1e293b' }}>
              Bulletins de paie — {moisNoms[mois]} {annee}
            </h3>
          </div>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: '#f8fafc' }}>
                {['Employé', 'Poste', 'Salaire de base', 'Primes', 'Retenues', 'Salaire net', 'Statut', isAdmin ? 'Action' : ''].filter(Boolean).map(h => (
                  <th key={h} style={{ padding: '12px 16px', textAlign: 'left', fontSize: '12px', fontWeight: '600', color: '#64748b', textTransform: 'uppercase' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {paies.map(p => (
                <tr key={p.id} style={{ borderTop: '1px solid #f1f5f9' }}>
                  <td style={{ padding: '14px 16px', fontWeight: '500', fontSize: '14px', color: '#1e293b' }}>{p.employe_nom}</td>
                  <td style={{ padding: '14px 16px', fontSize: '13px', color: '#64748b' }}>{p.poste || '—'}</td>
                  <td style={{ padding: '14px 16px', fontSize: '14px', color: '#374151' }}>{Number(p.salaire_base).toLocaleString('fr-FR')} €</td>
                  <td style={{ padding: '14px 16px', fontSize: '14px', color: '#10b981' }}>+{Number(p.prime || 0).toLocaleString('fr-FR')} €</td>
                  <td style={{ padding: '14px 16px', fontSize: '14px', color: '#ef4444' }}>-{Number(p.retenue || 0).toLocaleString('fr-FR')} €</td>
                  <td style={{ padding: '14px 16px', fontSize: '15px', fontWeight: '700', color: '#2563eb' }}>{Number(p.salaire_net).toLocaleString('fr-FR')} €</td>
                  <td style={{ padding: '14px 16px' }}>
                    <span style={{ fontSize: '12px', fontWeight: '600', background: p.statut === 'paye' ? '#dcfce7' : '#fef9c3', color: p.statut === 'paye' ? '#16a34a' : '#a16207', padding: '4px 12px', borderRadius: '20px' }}>
                      {p.statut === 'paye' ? '✅ Payé' : '⏳ En attente'}
                    </span>
                  </td>
                  {isAdmin && (
                    <td style={{ padding: '14px 16px' }}>
                      {p.statut === 'en_attente' && (
                        <button onClick={() => handlePayer(p.id)} style={{ background: '#dcfce7', color: '#16a34a', border: 'none', padding: '5px 12px', borderRadius: '6px', cursor: 'pointer', fontSize: '12px', fontWeight: '600' }}>
                          Marquer payé
                        </button>
                      )}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
          {paies.length === 0 && (
            <div style={{ textAlign: 'center', padding: '48px', color: '#94a3b8' }}>
              <p style={{ fontSize: '18px' }}>📄</p>
              <p>Aucun bulletin pour {moisNoms[mois]} {annee}.</p>
              {isAdmin && <button onClick={handleGenerer} style={{ background: '#2563eb', color: 'white', border: 'none', padding: '10px 20px', borderRadius: '8px', cursor: 'pointer' }}>Générer maintenant</button>}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
