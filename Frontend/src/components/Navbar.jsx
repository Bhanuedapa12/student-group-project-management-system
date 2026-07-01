import React from 'react';
import { LogOut, BookOpen, User, Shield, Layers } from 'lucide-react';

export default function Navbar({ user, onLogout }) {
  return (
    <nav className="glass-panel animate-fade-in" style={{
      borderRadius: '0 0 var(--border-radius-lg) var(--border-radius-lg)',
      borderTop: 'none',
      borderLeft: 'none',
      borderRight: 'none',
      padding: '20px 40px',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: '32px',
      position: 'sticky',
      top: 0,
      zIndex: 100,
      background: 'rgba(9, 13, 22, 0.7)',
      borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
      boxShadow: '0 10px 30px rgba(0, 0, 0, 0.3)'
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
        <div style={{
          background: 'var(--primary-gradient)',
          padding: '10px',
          borderRadius: '12px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: 'var(--shadow-glow)'
        }}>
          <Layers size={20} color="#fff" />
        </div>
        <span style={{
          fontSize: '1.4rem',
          fontWeight: 800,
          fontFamily: 'Outfit, sans-serif',
          letterSpacing: '-0.03em',
          background: 'var(--primary-gradient)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent'
        }}>
          ProjectHub
        </span>
      </div>

      {user && (
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            background: 'rgba(255, 255, 255, 0.03)',
            padding: '8px 18px',
            borderRadius: '99px',
            border: '1px solid rgba(255, 255, 255, 0.05)'
          }}>
            {user.role === 'ADMIN' ? (
              <Shield size={15} color="var(--accent-amber)" />
            ) : (
              <User size={15} color="var(--accent-blue)" />
            )}
            <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontWeight: 500 }}>
              Welcome, <strong style={{ color: 'var(--text-primary)', fontWeight: 700 }}>{user.name}</strong>
            </span>
            <span className={user.role === 'ADMIN' ? 'badge badge-review' : 'badge badge-progress'} style={{ fontSize: '0.62rem', padding: '3px 10px' }}>
              {user.role === 'ADMIN' ? 'Teacher' : 'Student'}
            </span>
          </div>

          <button 
            onClick={onLogout}
            className="btn-secondary"
            style={{ 
              padding: '10px 18px', 
              fontSize: '0.85rem',
              borderRadius: '99px',
              fontWeight: 600,
              gap: '6px',
              border: '1px solid rgba(244, 63, 94, 0.15)',
              color: '#f43f5e',
              background: 'rgba(244, 63, 94, 0.03)'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = 'rgba(244, 63, 94, 0.08)';
              e.currentTarget.style.borderColor = 'rgba(244, 63, 94, 0.3)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'rgba(244, 63, 94, 0.03)';
              e.currentTarget.style.borderColor = 'rgba(244, 63, 94, 0.15)';
            }}
          >
            <LogOut size={15} />
            <span>Sign Out</span>
          </button>
        </div>
      )}
    </nav>
  );
}
