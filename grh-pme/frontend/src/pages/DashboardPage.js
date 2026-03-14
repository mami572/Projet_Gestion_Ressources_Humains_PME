// frontend/src/pages/DashboardPage.js
import React, { useEffect, useState } from 'react';
import { employeService, departementService, congeService, paieService } from '../services/api';

const StatCard = ({ icon, label, value, color, sub }) => (
  <div style={{
    background: 'white', borderRadius: '12px', padding: '20px',
    boxShadow: '0 1px 3px rgba(0,0,0,0.07)', border: '1px solid #e2e8f0',
    display: 'flex', alignItems: 'center', gap: '16px', transition: 'transform 0.15s',
    cursor: 'default'
  }}
  onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-2px)'}
  onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}
  >
    <div style={{ width: '48px', height: '48px', background: color + '20', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '22px', flexShrink: 0 }}>
      {icon}
    </div>
    <div>
      <p style={{ margin: '0 0 2px', fontSize: '13px', color: '#64748b' }}>{label}</p>
      <p style={{ margin: 0, fontSize: '26px', fontWeight: '700', color: '#1e293b' }}>{value ?? '—'}</p>
      {sub && <p style={{ margin: '2px 0 0', fontSize: '12px', color: '#94a3b8' }}>{sub}</p>}
    </div>
  </div>
);

export default function DashboardPage() {
  const [stats, setStats] = useState({});
  const [employes, setEmployes] = useState([]);
  const [conges, setConges] = useState([]);
  const [departements, setDepartements] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      employeService.getStats(),
      employeService.getAll(),
      congeService.getAll(),
      departementService.getAll()
    ]).then(([s, e, c, d]) => {
      setStats(s.data);
      setEmployes(e.data.slice(0, 5));
      setConges(c.data.filter(x => x.statut === 'en_attente').slice(0, 5));
      setDepartements(d.data);
    }).catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '300px', color: '#64748b' }}>
      Chargement...
    </div>
  );

  const statusColor = { approuve: '#10b981', refuse: '#ef4444', en_attente: '#f59e0b' };
  const statusLabel = { approuve: 'Approuvé', refuse: 'Refusé', en_attente: 'En attente' };

  return (
    <div>
      <div style={{ marginBottom: '28px' }}>
        <h1 style={{ margin: '0 0 4px', fontSize: '24px', fontWeight: '700', color: '#1e293b' }}>Tableau de bord</h1>
        <p style={{ margin: 0, color: '#64748b' }}>Vue d'ensemble de votre système RH</p>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '16px', marginBottom: '28px' }}>
        <StatCard icon="👥" label="Total employés" value={stats.total} color="#2563eb" />
        <StatCard icon="🏢" label="Départements" value={departements.length} color="#7c3aed" />
        <StatCard icon="🌴" label="Congés en attente" value={conges.length} color="#f59e0b" />
        <StatCard icon="💰" label="Masse salariale" value={stats.masse_salariale ? `${(stats.masse_salariale/1000).toFixed(0)}k €` : '—'} color="#10b981" />
      </div>

      {/* Grids */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '20px' }}>
        {/* Employés */}
        <div style={{ background: 'white', borderRadius: '12px', padding: '20px', border: '1px solid #e2e8f0' }}>
          <h3 style={{ margin: '0 0 16px', fontSize: '16px', fontWeight: '600', color: '#1e293b' }}>Employés récents</h3>
          {employes.length === 0 ? <p style={{ color: '#94a3b8', fontSize: '14px' }}>Aucun employé</p> : employes.map(e => (
            <div key={e.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid #f1f5f9' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <div style={{ width: '36px', height: '36px', background: '#dbeafe', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '14px' }}>
                  {e.prenom?.[0]}{e.nom?.[0]}
                </div>
                <div>
                  <p style={{ margin: 0, fontWeight: '500', fontSize: '14px', color: '#1e293b' }}>{e.prenom} {e.nom}</p>
                  <p style={{ margin: 0, fontSize: '12px', color: '#94a3b8' }}>{e.poste}</p>
                </div>
              </div>
              <span style={{ fontSize: '12px', color: '#64748b', background: '#f1f5f9', padding: '2px 8px', borderRadius: '20px' }}>{e.departement_nom}</span>
            </div>
          ))}
        </div>

        {/* Congés en attente */}
        <div style={{ background: 'white', borderRadius: '12px', padding: '20px', border: '1px solid #e2e8f0' }}>
          <h3 style={{ margin: '0 0 16px', fontSize: '16px', fontWeight: '600', color: '#1e293b' }}>Congés en attente</h3>
          {conges.length === 0 ? <p style={{ color: '#94a3b8', fontSize: '14px' }}>Aucun congé en attente</p> : conges.map(c => (
            <div key={c.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid #f1f5f9' }}>
              <div>
                <p style={{ margin: 0, fontWeight: '500', fontSize: '14px', color: '#1e293b' }}>{c.employe_nom}</p>
                <p style={{ margin: 0, fontSize: '12px', color: '#94a3b8' }}>{c.type_conge} • {c.date_debut} → {c.date_fin}</p>
              </div>
              <span style={{ fontSize: '11px', fontWeight: '600', background: statusColor[c.statut] + '20', color: statusColor[c.statut], padding: '3px 10px', borderRadius: '20px' }}>
                {statusLabel[c.statut]}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Départements */}
      <div style={{ background: 'white', borderRadius: '12px', padding: '20px', border: '1px solid #e2e8f0' }}>
        <h3 style={{ margin: '0 0 16px', fontSize: '16px', fontWeight: '600', color: '#1e293b' }}>Départements</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '12px' }}>
          {departements.map(d => (
            <div key={d.id} style={{ padding: '14px', background: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
              <p style={{ margin: '0 0 4px', fontWeight: '600', fontSize: '14px', color: '#1e293b' }}>🏢 {d.nom}</p>
              <p style={{ margin: 0, fontSize: '13px', color: '#64748b' }}>{d.nb_employes} employé(s)</p>
              {d.manager_nom && <p style={{ margin: '4px 0 0', fontSize: '12px', color: '#94a3b8' }}>👤 {d.manager_nom}</p>}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
