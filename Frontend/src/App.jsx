import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import AuthPortal from './pages/AuthPortal';
import AdminDashboard from './pages/AdminDashboard';
import StudentDashboard from './pages/StudentDashboard';

function App() {
  const [user, setUser] = useState(null);
  const [checkedAuth, setCheckedAuth] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('pms_token');
    const storedUser = localStorage.getItem('pms_user');
    
    if (token && storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch (e) {
        // Fallback for corrupted localstorage
        localStorage.removeItem('pms_token');
        localStorage.removeItem('pms_user');
      }
    }
    setCheckedAuth(true);
  }, []);

  const handleLoginSuccess = () => {
    const storedUser = localStorage.getItem('pms_user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('pms_token');
    localStorage.removeItem('pms_user');
    setUser(null);
  };

  if (!checkedAuth) {
    return (
      <div style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: '1rem',
        color: 'var(--text-secondary)'
      }}>
        Initializing application...
      </div>
    );
  }

  return (
    <div style={{
      maxWidth: '1280px',
      margin: '0 auto',
      padding: '0 24px 48px 24px',
      minHeight: '100vh',
      display: 'flex',
      flexDirection: 'column'
    }}>
      <Navbar user={user} onLogout={handleLogout} />
      
      <main style={{ flex: 1 }}>
        {!user ? (
          <AuthPortal onLoginSuccess={handleLoginSuccess} />
        ) : user.role === 'ADMIN' ? (
          <AdminDashboard />
        ) : (
          <StudentDashboard user={user} />
        )}
      </main>
    </div>
  );
}

export default App;
