// frontend/src/components/Modal.js
import React from 'react';

export function Modal({ title, onClose, children }) {
  return (
    <div style={{
      position: 'fixed', inset: 0, background: 'rgba(15,23,42,0.5)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      zIndex: 200, padding: '20px'
    }}>
      <div style={{
        background: 'white', borderRadius: '14px', width: '100%', maxWidth: '520px',
        maxHeight: '90vh', overflow: 'auto',
        boxShadow: '0 20px 60px rgba(0,0,0,0.3)'
      }}>
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '20px 24px', borderBottom: '1px solid #e2e8f0'
        }}>
          <h2 style={{ margin: 0, fontSize: '17px', fontWeight: '700', color: '#1e293b' }}>{title}</h2>
          <button onClick={onClose} style={{
            background: '#f1f5f9', border: 'none', borderRadius: '8px',
            width: '32px', height: '32px', cursor: 'pointer', fontSize: '16px',
            display: 'flex', alignItems: 'center', justifyContent: 'center'
          }}>✕</button>
        </div>
        <div style={{ padding: '24px' }}>{children}</div>
      </div>
    </div>
  );
}

export function FormField({ label, required, children }) {
  return (
    <div style={{ marginBottom: '16px' }}>
      <label style={{
        display: 'block', fontSize: '13px', fontWeight: '600',
        color: '#374151', marginBottom: '6px'
      }}>
        {label} {required && <span style={{ color: '#ef4444' }}>*</span>}
      </label>
      {children}
    </div>
  );
}

export const inputStyle = {
  width: '100%', padding: '9px 13px', border: '1.5px solid #e2e8f0',
  borderRadius: '8px', fontSize: '14px', color: '#1e293b',
  boxSizing: 'border-box', outline: 'none', transition: 'border-color 0.15s',
  background: 'white'
};

export function FormActions({ onCancel, saving, saveLabel = 'Enregistrer' }) {
  return (
    <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '8px' }}>
      <button type="button" onClick={onCancel} style={{
        padding: '9px 20px', background: '#f1f5f9', color: '#374151',
        border: 'none', borderRadius: '8px', cursor: 'pointer',
        fontSize: '14px', fontWeight: '500'
      }}>Annuler</button>
      <button type="submit" disabled={saving} style={{
        padding: '9px 20px', background: saving ? '#93c5fd' : '#2563eb',
        color: 'white', border: 'none', borderRadius: '8px',
        cursor: saving ? 'not-allowed' : 'pointer',
        fontSize: '14px', fontWeight: '600'
      }}>
        {saving ? '⏳ Sauvegarde...' : saveLabel}
      </button>
    </div>
  );
}

export function ErrorBanner({ message, onClose }) {
  if (!message) return null;
  return (
    <div style={{
      background: '#fef2f2', border: '1px solid #fecaca', borderRadius: '8px',
      padding: '10px 14px', marginBottom: '16px', color: '#dc2626',
      fontSize: '13px', display: 'flex', justifyContent: 'space-between', alignItems: 'center'
    }}>
      <span>⚠️ {message}</span>
      <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#dc2626', fontSize: '16px' }}>✕</button>
    </div>
  );
}

export function SuccessBanner({ message, onClose }) {
  if (!message) return null;
  return (
    <div style={{
      background: '#f0fdf4', border: '1px solid #86efac', borderRadius: '8px',
      padding: '10px 14px', marginBottom: '16px', color: '#16a34a',
      fontSize: '13px', display: 'flex', justifyContent: 'space-between', alignItems: 'center'
    }}>
      <span>✅ {message}</span>
      <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#16a34a', fontSize: '16px' }}>✕</button>
    </div>
  );
}

export function ConfirmDialog({ message, onConfirm, onCancel }) {
  return (
    <div style={{
      position: 'fixed', inset: 0, background: 'rgba(15,23,42,0.5)',
      display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 300
    }}>
      <div style={{
        background: 'white', borderRadius: '14px', padding: '28px',
        width: '380px', boxShadow: '0 20px 60px rgba(0,0,0,0.3)', textAlign: 'center'
      }}>
        <div style={{ fontSize: '36px', marginBottom: '12px' }}>⚠️</div>
        <p style={{ margin: '0 0 20px', fontSize: '15px', color: '#374151', lineHeight: '1.6' }}>{message}</p>
        <div style={{ display: 'flex', gap: '10px', justifyContent: 'center' }}>
          <button onClick={onCancel} style={{
            padding: '9px 24px', background: '#f1f5f9', color: '#374151',
            border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: '500'
          }}>Annuler</button>
          <button onClick={onConfirm} style={{
            padding: '9px 24px', background: '#dc2626', color: 'white',
            border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: '600'
          }}>Confirmer</button>
        </div>
      </div>
    </div>
  );
}
