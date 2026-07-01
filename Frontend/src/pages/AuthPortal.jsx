import React, { useState } from 'react';
import { api } from '../api/client';
import { User, Shield, Key, Mail, Phone, BookOpen, Layers, CheckCircle2, ArrowRight } from 'lucide-react';

export default function AuthPortal({ onLoginSuccess }) {
  const [mode, setMode] = useState('student-login'); // 'student-login', 'teacher-login', 'student-register'
  
  // Login State
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  // Register Student State
  const [studentId, setStudentId] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [contact, setContact] = useState('');
  const [department, setDepartment] = useState('');
  const [year, setYear] = useState('1');
  const [section, setSection] = useState('');

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const resetMessages = () => {
    setError('');
    setSuccess('');
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!username || !password) {
      setError('Please fill in all fields.');
      return;
    }
    resetMessages();
    setLoading(true);

    try {
      const endpoint = mode === 'teacher-login' ? '/auth/admin/login' : '/auth/student/login';
      const response = await api.post(endpoint, { username, password });
      
      localStorage.setItem('pms_token', response.token);
      localStorage.setItem('pms_user', JSON.stringify({
        id: response.id,
        name: response.name,
        role: response.role,
        username: response.username,
        email: response.email,
        department: response.department || null,
        year: response.year || null,
        section: response.section || null,
      }));

      onLoginSuccess();
    } catch (err) {
      setError(err.message || 'Login failed. Please check credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterStudent = async (e) => {
    e.preventDefault();
    if (!studentId || !name || !username || !password || !email || !contact || !department || !section) {
      setError('All fields are required.');
      return;
    }
    resetMessages();
    setLoading(true);

    try {
      await api.post('/auth/student/register', {
        id: parseInt(studentId),
        name,
        username,
        password,
        email,
        contact,
        department,
        year: parseInt(year),
        section
      });
      setSuccess('Registration successful! Please log in.');
      setMode('student-login');
      setUsername(username); // Prefill username for login convenience
      setPassword('');
    } catch (err) {
      setError(err.message || 'Registration failed. Check if Roll Number/Username/Email/Contact is already in use.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '85vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '40px 20px',
      position: 'relative',
      overflow: 'hidden'
    }}>
      {/* Decorative Floating Glowing Orbs */}
      <div style={{
        position: 'absolute',
        top: '15%',
        left: '20%',
        width: '350px',
        height: '350px',
        borderRadius: '50%',
        background: 'rgba(99, 102, 241, 0.15)',
        filter: 'blur(80px)',
        zIndex: 0,
        pointerEvents: 'none'
      }} />
      <div style={{
        position: 'absolute',
        bottom: '15%',
        right: '20%',
        width: '400px',
        height: '400px',
        borderRadius: '50%',
        background: 'rgba(217, 70, 239, 0.12)',
        filter: 'blur(100px)',
        zIndex: 0,
        pointerEvents: 'none'
      }} />

      <div className="glass-panel animate-fade-in" style={{
        width: '100%',
        maxWidth: mode === 'student-register' ? '720px' : '480px',
        padding: mode === 'student-register' ? '48px 40px' : '48px',
        display: 'flex',
        flexDirection: 'column',
        gap: '30px',
        zIndex: 1,
        position: 'relative',
        border: '1px solid rgba(255, 255, 255, 0.07)'
      }}>
        {/* Brand Header */}
        <div style={{ textAlign: 'center' }}>
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: '56px',
            height: '56px',
            borderRadius: '16px',
            background: 'var(--primary-gradient)',
            boxShadow: 'var(--shadow-glow)',
            marginBottom: '16px'
          }}>
            <Layers size={26} color="#fff" />
          </div>
          <h2 style={{
            fontSize: '2rem',
            fontWeight: 800,
            letterSpacing: '-0.04em',
            background: 'var(--primary-gradient)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            marginBottom: '6px'
          }}>
            ProjectHub
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', fontWeight: 500 }}>
            Unified Student Group Project & Deliverables Manager
          </p>
        </div>

        {/* Mode Selector Tabs */}
        <div style={{
          display: 'flex',
          background: 'rgba(3, 7, 18, 0.6)',
          padding: '5px',
          borderRadius: '14px',
          border: '1px solid rgba(255, 255, 255, 0.05)'
        }}>
          {['student-login', 'teacher-login', 'student-register'].map((tabMode) => {
            const labelMap = {
              'student-login': 'Student Sign In',
              'teacher-login': 'Teacher Sign In',
              'student-register': 'Register'
            };
            const isActive = mode === tabMode;
            return (
              <button
                key={tabMode}
                onClick={() => { setMode(tabMode); resetMessages(); }}
                style={{
                  flex: 1,
                  padding: '12px 10px',
                  border: 'none',
                  borderRadius: '10px',
                  fontSize: '0.85rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                  background: isActive ? 'var(--primary-gradient)' : 'transparent',
                  color: isActive ? '#fff' : 'var(--text-secondary)',
                  transition: 'var(--transition-smooth)',
                  boxShadow: isActive ? '0 4px 12px rgba(124, 58, 237, 0.25)' : 'none'
                }}
              >
                {labelMap[tabMode]}
              </button>
            );
          })}
        </div>

        {/* Feedback Messages */}
        {error && (
          <div style={{
            background: 'rgba(244, 63, 94, 0.08)',
            color: 'var(--accent-rose)',
            padding: '14px 18px',
            borderRadius: '12px',
            fontSize: '0.85rem',
            fontWeight: 500,
            border: '1px solid rgba(244, 63, 94, 0.15)',
            textAlign: 'left',
            display: 'flex',
            alignItems: 'center',
            gap: '10px'
          }}>
            <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: 'var(--accent-rose)' }} />
            <span>{error}</span>
          </div>
        )}
        {success && (
          <div style={{
            background: 'rgba(16, 185, 129, 0.08)',
            color: 'var(--accent-green)',
            padding: '14px 18px',
            borderRadius: '12px',
            fontSize: '0.85rem',
            fontWeight: 500,
            border: '1px solid rgba(16, 185, 129, 0.15)',
            textAlign: 'left',
            display: 'flex',
            alignItems: 'center',
            gap: '10px'
          }}>
            <CheckCircle2 size={16} />
            <span>{success}</span>
          </div>
        )}

        {/* Forms */}
        {mode !== 'student-register' ? (
          <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Username</label>
              <div style={{ position: 'relative' }}>
                <span style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center' }}>
                  <User size={18} />
                </span>
                <input
                  type="text"
                  placeholder="Enter your username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="glass-input"
                  style={{ paddingLeft: '48px' }}
                />
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Password</label>
              <div style={{ position: 'relative' }}>
                <span style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center' }}>
                  <Key size={18} />
                </span>
                <input
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="glass-input"
                  style={{ paddingLeft: '48px' }}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary"
              style={{ marginTop: '12px', width: '100%', padding: '16px' }}
            >
              <span>{loading ? 'Verifying Credentials...' : 'Sign In to Workspace'}</span>
              {!loading && <ArrowRight size={18} />}
            </button>
          </form>
        ) : (
          <form onSubmit={handleRegisterStudent} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Roll Number (Student ID)</label>
                <input
                  type="number"
                  placeholder="e.g., 2200030123"
                  value={studentId}
                  onChange={(e) => setStudentId(e.target.value)}
                  className="glass-input"
                />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Full Name</label>
                <input
                  type="text"
                  placeholder="e.g., Alex Mercer"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="glass-input"
                />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Username</label>
                <input
                  type="text"
                  placeholder="e.g., alex_mercer"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="glass-input"
                />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Password</label>
                <input
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="glass-input"
                />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Email Address</label>
                <input
                  type="email"
                  placeholder="alex@student.edu"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="glass-input"
                />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Contact Number</label>
                <input
                  type="text"
                  placeholder="e.g., 9123456789"
                  value={contact}
                  onChange={(e) => setContact(e.target.value)}
                  className="glass-input"
                />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Department</label>
                <input
                  type="text"
                  placeholder="e.g., Computer Science"
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  className="glass-input"
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Year</label>
                  <div style={{ position: 'relative' }}>
                    <select
                      value={year}
                      onChange={(e) => setYear(e.target.value)}
                      className="glass-input"
                      style={{ appearance: 'none', background: 'rgba(3, 7, 18, 0.45)', cursor: 'pointer' }}
                    >
                      <option value="1">1st Year</option>
                      <option value="2">2nd Year</option>
                      <option value="3">3rd Year</option>
                      <option value="4">4th Year</option>
                    </select>
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Section</label>
                  <input
                    type="text"
                    placeholder="e.g., CS-A"
                    value={section}
                    onChange={(e) => setSection(e.target.value)}
                    className="glass-input"
                  />
                </div>
              </div>

            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary"
              style={{ marginTop: '16px', width: '100%', padding: '16px' }}
            >
              <span>{loading ? 'Creating Member Profile...' : 'Complete Registration'}</span>
              {!loading && <ArrowRight size={18} />}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
