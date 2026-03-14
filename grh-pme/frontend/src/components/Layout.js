// frontend/src/components/Layout.js
import React, { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const navItems = [
  { path: '/dashboard', label: 'Tableau de bord', icon: '📊' },
  { path: '/employes', label: 'Employés', icon: '👥' },
  { path: '/departements', label: 'Départements', icon: '🏢' },
  { path: '/grades', label: 'Grades', icon: '🎖️' },
  { path: '/conges', label: 'Congés', icon: '🌴' },
  { path: '/paie', label: 'Paie', icon: '💰' },
];

export default function Layout() {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const linkStyle = (isActive) => ({
    display: 'flex', alignItems: 'center', gap: '10px',
    padding: '10px 14px', borderRadius: '8px', textDecoration: 'none',
    fontSize: '14px', fontWeight: '500', transition: 'all 0.15s',
    background: isActive ? '#2563eb' : 'transparent',
    color: isActive ? 'white' : '#64748b',
    marginBottom: '2px'
  });

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: '#f8fafc', fontFamily: 'Inter, system-ui, sans-serif' }}>
      {/* Sidebar */}
      <aside style={{
        width: sidebarOpen ? '240px' : '64px', background: 'white',
        borderRight: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column',
        transition: 'width 0.2s', overflow: 'hidden', flexShrink: 0
      }}>
        {/* Brand */}
        <div style={{ padding: '20px 16px', borderBottom: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{ width: '36px', height: '36px', background: '#2563eb', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <span style={{ fontSize: '18px' }}>👥</span>
          </div>
          {sidebarOpen && <span style={{ fontWeight: '700', fontSize: '16px', color: '#1e293b', whiteSpace: 'nowrap' }}>GRH PME</span>}
        </div>

        {/* Nav */}
        <nav style={{ flex: 1, padding: '16px 8px' }}>
          {navItems.map(item => (
            <NavLink key={item.path} to={item.path} style={({ isActive }) => linkStyle(isActive)}>
              <span style={{ fontSize: '18px', flexShrink: 0 }}>{item.icon}</span>
              {sidebarOpen && <span style={{ whiteSpace: 'nowrap' }}>{item.label}</span>}
            </NavLink>
          ))}
        </nav>

        {/* User */}
        <div style={{ padding: '16px', borderTop: '1px solid #e2e8f0' }}>
          {sidebarOpen && (
            <div style={{ marginBottom: '8px' }}>
              <p style={{ margin: 0, fontSize: '13px', fontWeight: '600', color: '#1e293b' }}>{user?.nom}</p>
              <p style={{ margin: 0, fontSize: '12px', color: '#94a3b8' }}>{user?.role}</p>
            </div>
          )}
          <button onClick={handleLogout} style={{
            width: '100%', padding: '8px', background: '#fef2f2', color: '#dc2626',
            border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '13px', fontWeight: '500'
          }}>
            {sidebarOpen ? '🚪 Déconnexion' : '🚪'}
          </button>
        </div>
      </aside>

      {/* Content */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'auto' }}>
        {/* Topbar */}
        <header style={{
          background: 'white', borderBottom: '1px solid #e2e8f0',
          padding: '0 24px', height: '60px', display: 'flex', alignItems: 'center', justifyContent: 'space-between'
        }}>
          <button onClick={() => setSidebarOpen(!sidebarOpen)} style={{
            background: 'none', border: 'none', cursor: 'pointer', fontSize: '20px', color: '#64748b'
          }}>☰</button>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div style={{ width: '32px', height: '32px', background: '#dbeafe', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <span style={{ fontSize: '14px' }}>👤</span>
            </div>
            <span style={{ fontSize: '14px', fontWeight: '500', color: '#1e293b' }}>{user?.nom}</span>
            {isAdmin && <span style={{ fontSize: '11px', background: '#dbeafe', color: '#2563eb', padding: '2px 8px', borderRadius: '20px', fontWeight: '600' }}>ADMIN</span>}
          </div>
        </header>

        <main style={{ flex: 1, padding: '24px' }}>
          <Outlet />
        </main>
      </div>
    </div>
  );
}
