import React, { useState, useEffect } from 'react';
import { api } from '../api/client';
import { Plus, Check, MessageSquare, Clipboard, Users, FileText, BarChart2, Calendar, Award, Shield, User, ArrowRight } from 'lucide-react';

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState('projects'); // 'projects', 'groups', 'submissions', 'students'
  
  // Data lists
  const [projects, setProjects] = useState([]);
  const [groups, setGroups] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [students, setStudents] = useState([]);
  const [unassignedStudents, setUnassignedStudents] = useState([]);

  // Form states
  const [projTitle, setProjTitle] = useState('');
  const [projDesc, setProjDesc] = useState('');
  const [projDeadline, setProjDeadline] = useState('');

  const [selectedProjectId, setSelectedProjectId] = useState('');
  const [milestoneTitle, setMilestoneTitle] = useState('');
  const [milestoneDesc, setMilestoneDesc] = useState('');
  const [milestoneDueDate, setMilestoneDueDate] = useState('');

  const [groupName, setGroupName] = useState('');
  const [groupProjId, setGroupProjId] = useState('');
  const [selectedStudentIds, setSelectedStudentIds] = useState([]);

  const [gradingSubId, setGradingSubId] = useState(null);
  const [grade, setGrade] = useState('');
  const [feedback, setFeedback] = useState('');

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  // Stats
  const [stats, setStats] = useState({
    projectsCount: 0,
    groupsCount: 0,
    studentsCount: 0,
    pendingSubmissions: 0
  });

  useEffect(() => {
    fetchData();
  }, [activeTab]);

  const fetchData = async () => {
    setError('');
    setLoading(true);
    try {
      // Always fetch minimal overview stats for the top cards
      const projs = await api.get('/admin/projects');
      const gps = await api.get('/admin/groups');
      const studs = await api.get('/admin/students');
      const subs = await api.get('/admin/submissions');

      setProjects(projs);
      setGroups(gps);
      setStudents(studs);
      setSubmissions(subs);
      setUnassignedStudents(studs.filter(s => !s.group));

      setStats({
        projectsCount: projs.length,
        groupsCount: gps.length,
        studentsCount: studs.length,
        pendingSubmissions: subs.filter(s => s.status === 'SUBMITTED').length
      });

    } catch (err) {
      setError(err.message || 'Failed to fetch data.');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateProject = async (e) => {
    e.preventDefault();
    if (!projTitle || !projDesc || !projDeadline) {
      setError('Please fill out all project fields.');
      return;
    }
    setError('');
    setSuccess('');
    try {
      await api.post('/admin/projects', {
        title: projTitle,
        description: projDesc,
        deadline: projDeadline
      });
      setSuccess('Project created successfully!');
      setProjTitle('');
      setProjDesc('');
      setProjDeadline('');
      fetchData();
    } catch (err) {
      setError(err.message || 'Failed to create project.');
    }
  };

  const handleCreateMilestone = async (e) => {
    e.preventDefault();
    if (!selectedProjectId || !milestoneTitle || !milestoneDueDate) {
      setError('Please fill out all milestone fields.');
      return;
    }
    setError('');
    setSuccess('');
    try {
      await api.post(`/admin/projects/${selectedProjectId}/milestones`, {
        title: milestoneTitle,
        description: milestoneDesc,
        dueDate: milestoneDueDate
      });
      setSuccess('Milestone added successfully!');
      setMilestoneTitle('');
      setMilestoneDesc('');
      setMilestoneDueDate('');
      fetchData();
    } catch (err) {
      setError(err.message || 'Failed to add milestone.');
    }
  };

  const handleCreateGroup = async (e) => {
    e.preventDefault();
    if (!groupName || !groupProjId || selectedStudentIds.length === 0) {
      setError('Group name, project assignment, and at least one student are required.');
      return;
    }
    setError('');
    setSuccess('');
    try {
      await api.post('/admin/groups', {
        name: groupName,
        projectId: parseInt(groupProjId),
        studentIds: selectedStudentIds.map(id => parseInt(id))
      });
      setSuccess('Student Group created and assigned successfully!');
      setGroupName('');
      setGroupProjId('');
      setSelectedStudentIds([]);
      fetchData();
    } catch (err) {
      setError(err.message || 'Failed to create group.');
    }
  };

  const handleGradeSubmission = async (e) => {
    e.preventDefault();
    if (!grade || !feedback) {
      setError('Grade and feedback comments are required.');
      return;
    }
    setError('');
    setSuccess('');
    try {
      await api.post(`/admin/submissions/${gradingSubId}/grade`, { grade, feedback });
      setSuccess('Submission graded successfully!');
      setGradingSubId(null);
      setGrade('');
      setFeedback('');
      fetchData();
    } catch (err) {
      setError(err.message || 'Failed to grade submission.');
    }
  };

  const handleStudentSelect = (studentId) => {
    if (selectedStudentIds.includes(studentId)) {
      setSelectedStudentIds(selectedStudentIds.filter(id => id !== studentId));
    } else {
      setSelectedStudentIds([...selectedStudentIds, studentId]);
    }
  };

  return (
    <div className="dashboard-grid animate-fade-in">
      
      {/* Sidebar Navigation */}
      <div className="glass-panel" style={{ padding: '24px 16px', display: 'flex', flexDirection: 'column', gap: '8px', height: 'fit-content' }}>
        <div style={{ padding: '0 12px 16px 12px', borderBottom: '1px solid var(--border-color)', marginBottom: '16px' }}>
          <h3 style={{ fontSize: '1.05rem', fontWeight: 800, color: 'var(--text-primary)' }}>Teacher Console</h3>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Administrator Workspace</span>
        </div>
        
        <button
          onClick={() => setActiveTab('projects')}
          className="btn-secondary"
          style={{
            justifyContent: 'flex-start',
            background: activeTab === 'projects' ? 'var(--primary-gradient)' : 'transparent',
            borderColor: activeTab === 'projects' ? 'transparent' : 'transparent',
            color: activeTab === 'projects' ? '#fff' : 'var(--text-secondary)',
            fontWeight: activeTab === 'projects' ? 700 : 500,
            padding: '12px 16px'
          }}
        >
          <Clipboard size={16} />
          <span>Projects & Milestones</span>
        </button>

        <button
          onClick={() => setActiveTab('groups')}
          className="btn-secondary"
          style={{
            justifyContent: 'flex-start',
            background: activeTab === 'groups' ? 'var(--primary-gradient)' : 'transparent',
            borderColor: activeTab === 'groups' ? 'transparent' : 'transparent',
            color: activeTab === 'groups' ? '#fff' : 'var(--text-secondary)',
            fontWeight: activeTab === 'groups' ? 700 : 500,
            padding: '12px 16px'
          }}
        >
          <Users size={16} />
          <span>Groups Allocation</span>
        </button>

        <button
          onClick={() => setActiveTab('submissions')}
          className="btn-secondary"
          style={{
            justifyContent: 'flex-start',
            background: activeTab === 'submissions' ? 'var(--primary-gradient)' : 'transparent',
            borderColor: activeTab === 'submissions' ? 'transparent' : 'transparent',
            color: activeTab === 'submissions' ? '#fff' : 'var(--text-secondary)',
            fontWeight: activeTab === 'submissions' ? 700 : 500,
            padding: '12px 16px'
          }}
        >
          <FileText size={16} />
          <span>Submissions Grading</span>
        </button>

        <button
          onClick={() => setActiveTab('students')}
          className="btn-secondary"
          style={{
            justifyContent: 'flex-start',
            background: activeTab === 'students' ? 'var(--primary-gradient)' : 'transparent',
            borderColor: activeTab === 'students' ? 'transparent' : 'transparent',
            color: activeTab === 'students' ? '#fff' : 'var(--text-secondary)',
            fontWeight: activeTab === 'students' ? 700 : 500,
            padding: '12px 16px'
          }}
        >
          <User size={16} />
          <span>Student Registry</span>
        </button>
      </div>

      {/* Main Panel Content */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
        
        {/* Top Statistics Cards Row */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '20px' }}>
          
          <div className="glass-panel" style={{ padding: '20px', display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div style={{ background: 'rgba(99, 102, 241, 0.1)', padding: '12px', borderRadius: '12px', color: 'var(--accent-purple)' }}>
              <Clipboard size={22} />
            </div>
            <div>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontWeight: 600, textTransform: 'uppercase' }}>Active Projects</span>
              <h4 style={{ fontSize: '1.5rem', fontWeight: 800, marginTop: '2px' }}>{stats.projectsCount}</h4>
            </div>
          </div>

          <div className="glass-panel" style={{ padding: '20px', display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div style={{ background: 'rgba(6, 182, 212, 0.1)', padding: '12px', borderRadius: '12px', color: 'var(--accent-blue)' }}>
              <Users size={22} />
            </div>
            <div>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontWeight: 600, textTransform: 'uppercase' }}>Allocated Groups</span>
              <h4 style={{ fontSize: '1.5rem', fontWeight: 800, marginTop: '2px' }}>{stats.groupsCount}</h4>
            </div>
          </div>

          <div className="glass-panel" style={{ padding: '20px', display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div style={{ background: 'rgba(245, 158, 11, 0.1)', padding: '12px', borderRadius: '12px', color: 'var(--accent-amber)' }}>
              <FileText size={22} />
            </div>
            <div>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontWeight: 600, textTransform: 'uppercase' }}>Pending Review</span>
              <h4 style={{ fontSize: '1.5rem', fontWeight: 800, marginTop: '2px', color: stats.pendingSubmissions > 0 ? 'var(--accent-rose)' : 'var(--text-primary)' }}>
                {stats.pendingSubmissions}
              </h4>
            </div>
          </div>

          <div className="glass-panel" style={{ padding: '20px', display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div style={{ background: 'rgba(16, 185, 129, 0.1)', padding: '12px', borderRadius: '12px', color: 'var(--accent-green)' }}>
              <User size={22} />
            </div>
            <div>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontWeight: 600, textTransform: 'uppercase' }}>Students Registered</span>
              <h4 style={{ fontSize: '1.5rem', fontWeight: 800, marginTop: '2px' }}>{stats.studentsCount}</h4>
            </div>
          </div>

        </div>

        {/* Global Feedback Notifications */}
        {error && (
          <div style={{
            background: 'rgba(244, 63, 94, 0.08)',
            color: 'var(--accent-rose)',
            padding: '14px 18px',
            borderRadius: '12px',
            fontSize: '0.85rem',
            fontWeight: 500,
            border: '1px solid rgba(244, 63, 94, 0.15)'
          }}>
            {error}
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
            border: '1px solid rgba(16, 185, 129, 0.15)'
          }}>
            {success}
          </div>
        )}

        {/* Tab 1: Projects & Milestones */}
        {activeTab === 'projects' && (
          <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
            
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
              
              {/* Form to create project */}
              <div className="glass-panel" style={{ padding: '28px' }}>
                <h4 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <Clipboard size={20} color="var(--accent-purple)" /> 
                  <span>Create Project Scope</span>
                </h4>
                <form onSubmit={handleCreateProject} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  <input
                    type="text"
                    placeholder="Project Title"
                    value={projTitle}
                    onChange={(e) => setProjTitle(e.target.value)}
                    className="glass-input"
                  />
                  <textarea
                    placeholder="Project Description & Scope guidelines..."
                    value={projDesc}
                    onChange={(e) => setProjDesc(e.target.value)}
                    className="glass-input"
                    rows="3"
                    style={{ resize: 'vertical' }}
                  />
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <label style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', fontWeight: 600 }}>Final Project Deadline</label>
                    <input
                      type="datetime-local"
                      value={projDeadline}
                      onChange={(e) => setProjDeadline(e.target.value)}
                      className="glass-input"
                    />
                  </div>
                  <button type="submit" className="btn-primary" style={{ alignSelf: 'flex-start', marginTop: '4px' }}>
                    <Plus size={16} /> 
                    <span>Create Project</span>
                  </button>
                </form>
              </div>

              {/* Form to create milestone */}
              <div className="glass-panel" style={{ padding: '28px' }}>
                <h4 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <Calendar size={20} color="var(--accent-blue)" /> 
                  <span>Add Milestone Checkpoint</span>
                </h4>
                <form onSubmit={handleCreateMilestone} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  <select
                    value={selectedProjectId}
                    onChange={(e) => setSelectedProjectId(e.target.value)}
                    className="glass-input"
                    style={{ appearance: 'none', background: 'rgba(3, 7, 18, 0.45)', cursor: 'pointer' }}
                  >
                    <option value="">Select Project Scope</option>
                    {projects.map(p => (
                      <option key={p.id} value={p.id}>{p.title}</option>
                    ))}
                  </select>
                  <input
                    type="text"
                    placeholder="Milestone Title (e.g., Phase 1: Architecture Plan)"
                    value={milestoneTitle}
                    onChange={(e) => setMilestoneTitle(e.target.value)}
                    className="glass-input"
                  />
                  <textarea
                    placeholder="Deliverable details & submission requirements..."
                    value={milestoneDesc}
                    onChange={(e) => setMilestoneDesc(e.target.value)}
                    className="glass-input"
                    rows="2"
                    style={{ resize: 'vertical' }}
                  />
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <label style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', fontWeight: 600 }}>Milestone Due Date</label>
                    <input
                      type="datetime-local"
                      value={milestoneDueDate}
                      onChange={(e) => setMilestoneDueDate(e.target.value)}
                      className="glass-input"
                    />
                  </div>
                  <button type="submit" className="btn-primary" style={{ alignSelf: 'flex-start', marginTop: '4px' }}>
                    <Plus size={16} /> 
                    <span>Add Milestone</span>
                  </button>
                </form>
              </div>

            </div>

            {/* List of Projects */}
            <div>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '20px', fontFamily: 'Outfit' }}>
                Existing Project Scopes ({projects.length})
              </h3>
              {projects.length === 0 ? (
                <div className="glass-panel" style={{ padding: '32px', textAlign: 'center', color: 'var(--text-secondary)' }}>
                  No projects defined. Use the forms above to set up a new project scope.
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                  {projects.map(p => (
                    <div key={p.id} className="glass-panel glass-panel-hover" style={{ padding: '24px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                        <h4 style={{ fontSize: '1.2rem', color: 'var(--text-primary)', fontWeight: 700 }}>{p.title}</h4>
                        <span className="badge badge-high" style={{ fontSize: '0.7rem', padding: '4px 10px' }}>
                          Deadline: {new Date(p.deadline).toLocaleDateString()}
                        </span>
                      </div>
                      <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', marginBottom: '20px', lineHeight: '1.6' }}>{p.description}</p>
                      
                      {/* Milestones list for this project */}
                      <div style={{ borderTop: '1px solid rgba(255, 255, 255, 0.05)', paddingTop: '16px' }}>
                        <h5 style={{ fontSize: '0.78rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '12px', fontWeight: 800 }}>Project Milestones Checkpoints</h5>
                        {p.milestones && p.milestones.length > 0 ? (
                          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '12px' }}>
                            {p.milestones.map(m => (
                              <div key={m.id} style={{ 
                                display: 'flex', 
                                flexDirection: 'column', 
                                gap: '6px', 
                                background: 'rgba(255, 255, 255, 0.015)', 
                                padding: '12px 16px', 
                                borderRadius: '12px', 
                                border: '1px solid rgba(255, 255, 255, 0.03)' 
                              }}>
                                <span style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-primary)' }}>{m.title}</span>
                                <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', lineHeight: '1.4' }}>{m.description || 'No description provided.'}</span>
                                <span style={{ fontSize: '0.7rem', color: 'var(--accent-purple)', fontWeight: 600, marginTop: '4px' }}>
                                  Due: {new Date(m.dueDate).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}
                                </span>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>No milestones checkpoints configured yet.</span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

          </div>
        )}

        {/* Tab 2: Groups Allocation */}
        {activeTab === 'groups' && (
          <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
            
            <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '24px' }}>
              
              {/* Form to form group */}
              <div className="glass-panel" style={{ padding: '28px' }}>
                <h4 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <Users size={20} color="var(--accent-purple)" /> 
                  <span>Create Student Group</span>
                </h4>
                <form onSubmit={handleCreateGroup} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                  <input
                    type="text"
                    placeholder="Group Name (e.g. Group Alpha)"
                    value={groupName}
                    onChange={(e) => setGroupName(e.target.value)}
                    className="glass-input"
                  />
                  
                  <select
                    value={groupProjId}
                    onChange={(e) => setGroupProjId(e.target.value)}
                    className="glass-input"
                    style={{ appearance: 'none', background: 'rgba(3, 7, 18, 0.45)', cursor: 'pointer' }}
                  >
                    <option value="">Assign Project Scope</option>
                    {projects.map(p => (
                      <option key={p.id} value={p.id}>{p.title}</option>
                    ))}
                  </select>
                  
                  {/* Unassigned student list checkboxes */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                      <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                        Select Students
                      </label>
                      <span className="badge badge-progress" style={{ fontSize: '0.65rem' }}>
                        {selectedStudentIds.length} Selected
                      </span>
                    </div>
                    
                    <div style={{
                      maxHeight: '220px',
                      overflowY: 'auto',
                      background: 'rgba(3, 7, 18, 0.45)',
                      borderRadius: '12px',
                      border: '1px solid rgba(255, 255, 255, 0.05)',
                      padding: '12px',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '8px'
                    }}>
                      {unassignedStudents.length === 0 ? (
                        <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', padding: '16px', textAlign: 'center' }}>
                          No unassigned students available in the database.
                        </span>
                      ) : (
                        unassignedStudents.map(s => (
                          <label key={s.id} style={{ 
                            display: 'flex', 
                            alignItems: 'center', 
                            gap: '12px', 
                            fontSize: '0.85rem', 
                            cursor: 'pointer', 
                            padding: '8px 10px', 
                            borderRadius: '8px', 
                            transition: 'var(--transition-smooth)',
                            background: selectedStudentIds.includes(s.id) ? 'rgba(99, 102, 241, 0.08)' : 'transparent',
                            border: selectedStudentIds.includes(s.id) ? '1px solid rgba(99, 102, 241, 0.2)' : '1px solid transparent'
                          }}>
                            <input
                              type="checkbox"
                              checked={selectedStudentIds.includes(s.id)}
                              onChange={() => handleStudentSelect(s.id)}
                              style={{ width: '16px', height: '16px', accentColor: 'var(--accent-purple)' }}
                            />
                            <div style={{ display: 'flex', flexDirection: 'column' }}>
                              <span style={{ fontWeight: 600 }}>{s.name} ({s.id})</span>
                              <span style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>Dept: {s.department} | Sec: {s.section}</span>
                            </div>
                          </label>
                        ))
                      )}
                    </div>
                  </div>

                  <button type="submit" className="btn-primary" style={{ alignSelf: 'flex-start', width: '100%', padding: '16px' }}>
                    <span>Form & Allocate Group</span>
                    <ArrowRight size={16} />
                  </button>
                </form>
              </div>

              {/* Group overview listing */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                <h4 style={{ fontSize: '1.2rem', fontWeight: 800 }}>Active Workspace Teams ({groups.length})</h4>
                {groups.length === 0 ? (
                  <div className="glass-panel" style={{ padding: '32px', textAlign: 'center', color: 'var(--text-secondary)' }}>
                    No student groups created yet. Form one on the left.
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', maxHeight: '520px', overflowY: 'auto' }}>
                    {groups.map(g => (
                      <div key={g.id} className="glass-panel glass-panel-hover" style={{ padding: '20px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                          <strong style={{ fontSize: '1rem', color: 'var(--text-primary)' }}>{g.name}</strong>
                          <span className="badge badge-completed" style={{ fontSize: '0.65rem', padding: '3px 8px' }}>GID: {g.id}</span>
                        </div>
                        <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '12px' }}>
                          <span style={{ color: 'var(--text-muted)' }}>Project:</span> {g.project ? g.project.title : 'No Project Assigned'}
                        </div>
                        <div style={{ borderTop: '1px solid rgba(255, 255, 255, 0.03)', paddingTop: '10px' }}>
                          <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 800, marginBottom: '6px' }}>Team Members</div>
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                            {g.members && g.members.length > 0 ? (
                              g.members.map(m => (
                                <span key={m.id} className="badge badge-todo" style={{ textTransform: 'none', fontSize: '0.7rem' }}>
                                  {m.name}
                                </span>
                              ))
                            ) : (
                              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>No members allocated.</span>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

            </div>

          </div>
        )}

        {/* Tab 3: Submissions & Grading Terminal */}
        {activeTab === 'submissions' && (
          <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 800 }}>Submissions Inbox</h3>
            
            {submissions.length === 0 ? (
              <div className="glass-panel" style={{ padding: '48px', textAlign: 'center', color: 'var(--text-secondary)' }}>
                No milestone submissions received from student groups yet.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                {submissions.map(sub => (
                  <div key={sub.id} className="glass-panel glass-panel-hover" style={{ padding: '24px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
                      <div>
                        <h4 style={{ fontSize: '1.15rem', color: 'var(--text-primary)', fontWeight: 700 }}>
                          Team: <span style={{ color: 'var(--accent-purple)' }}>{sub.group.name}</span>
                        </h4>
                        <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
                          Milestone: <strong style={{ color: 'var(--text-primary)' }}>{sub.milestone.title}</strong> of project <em>{sub.milestone.project.title}</em>
                        </p>
                      </div>
                      <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                        <span className={sub.status === 'GRADED' ? 'badge badge-completed' : 'badge badge-review'}>
                          {sub.status}
                        </span>
                        {sub.grade && (
                          <span className="badge" style={{ fontSize: '0.72rem', fontWeight: 800, background: 'rgba(16, 185, 129, 0.1)', border: '1px solid var(--accent-green)', color: 'var(--accent-green)' }}>
                            Grade: {sub.grade}
                          </span>
                        )}
                      </div>
                    </div>

                    <div style={{ background: 'rgba(3, 7, 18, 0.45)', padding: '16px', borderRadius: '12px', marginBottom: '20px', border: '1px solid rgba(255,255,255,0.03)' }}>
                      <div style={{ marginBottom: '8px', fontSize: '0.85rem' }}>
                        <strong style={{ color: 'var(--text-secondary)' }}>Submission Deliverable URL: </strong>
                        <a href={sub.submissionUrl} target="_blank" rel="noreferrer" style={{ color: 'var(--accent-blue)', textDecoration: 'none', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                          <span>{sub.submissionUrl}</span>
                          <ArrowRight size={12} />
                        </a>
                      </div>
                      <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', lineHeight: '1.5' }}>
                        <strong style={{ color: 'var(--text-muted)' }}>Student Comments: </strong> {sub.comments || 'No comments left by the group.'}
                      </p>
                    </div>

                    {sub.feedback && (
                      <div style={{ 
                        background: 'rgba(16, 185, 129, 0.02)', 
                        borderLeft: '4px solid var(--accent-green)', 
                        padding: '12px 16px', 
                        margin: '16px 0', 
                        borderRadius: '0 8px 8px 0',
                        fontSize: '0.88rem', 
                        color: 'var(--text-secondary)',
                        lineHeight: '1.5'
                      }}>
                        <strong style={{ color: 'var(--text-primary)' }}>Teacher Feedback: </strong>{sub.feedback}
                      </div>
                    )}

                    {sub.status === 'SUBMITTED' && gradingSubId !== sub.id && (
                      <button onClick={() => setGradingSubId(sub.id)} className="btn-primary" style={{ padding: '8px 18px', fontSize: '0.8rem' }}>
                        <Award size={14} /> 
                        <span>Evaluate Submission</span>
                      </button>
                    )}

                    {gradingSubId === sub.id && (
                      <form onSubmit={handleGradeSubmission} className="glass-panel" style={{ padding: '20px', marginTop: '16px', display: 'flex', flexDirection: 'column', gap: '16px', background: 'rgba(3,7,18,0.6)', border: '1px solid rgba(124, 58, 237, 0.2)' }}>
                        <h5 style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--text-primary)' }}>Evaluation Terminal</h5>
                        <div style={{ display: 'grid', gridTemplateColumns: '150px 1fr', gap: '16px' }}>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                            <label style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', fontWeight: 600 }}>Grade/Score</label>
                            <input
                              type="text"
                              placeholder="e.g. A+ or 9.5"
                              value={grade}
                              onChange={(e) => setGrade(e.target.value)}
                              className="glass-input"
                            />
                          </div>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                            <label style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', fontWeight: 600 }}>Feedback comments</label>
                            <input
                              type="text"
                              placeholder="Write evaluation comments..."
                              value={feedback}
                              onChange={(e) => setFeedback(e.target.value)}
                              className="glass-input"
                            />
                          </div>
                        </div>
                        <div style={{ display: 'flex', gap: '12px', marginTop: '6px' }}>
                          <button type="submit" className="btn-primary" style={{ padding: '10px 20px', fontSize: '0.85rem' }}>Publish Evaluation</button>
                          <button type="button" onClick={() => setGradingSubId(null)} className="btn-secondary" style={{ padding: '10px 20px', fontSize: '0.85rem' }}>Dismiss</button>
                        </div>
                      </form>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab 4: Student Registry */}
        {activeTab === 'students' && (
          <div className="glass-panel animate-fade-in" style={{ padding: '32px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 800, fontFamily: 'Outfit' }}>Student Registry Directory</h3>
              <span className="badge badge-progress" style={{ fontSize: '0.75rem', padding: '4px 12px' }}>{students.length} Students Total</span>
            </div>
            
            {students.length === 0 ? (
              <p style={{ color: 'var(--text-secondary)', textAlign: 'center', padding: '32px' }}>No students registered in the platform yet.</p>
            ) : (
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
                  <thead>
                    <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.06)', color: 'var(--text-muted)', fontSize: '0.78rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                      <th style={{ padding: '14px 16px', fontWeight: 800 }}>Roll Number</th>
                      <th style={{ padding: '14px 16px', fontWeight: 800 }}>Name</th>
                      <th style={{ padding: '14px 16px', fontWeight: 800 }}>Department</th>
                      <th style={{ padding: '14px 16px', fontWeight: 800 }}>Year / Sec</th>
                      <th style={{ padding: '14px 16px', fontWeight: 800 }}>Contact Info</th>
                      <th style={{ padding: '14px 16px', fontWeight: 800 }}>Assigned Workspace</th>
                    </tr>
                  </thead>
                  <tbody>
                    {students.map(s => (
                      <tr key={s.id} style={{ 
                        borderBottom: '1px solid rgba(255,255,255,0.02)', 
                        transition: 'var(--transition-smooth)'
                      }}
                      onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.01)'}
                      onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                      >
                        <td style={{ padding: '14px 16px', fontWeight: 700, color: 'var(--text-primary)' }}>{s.id}</td>
                        <td style={{ padding: '14px 16px', fontWeight: 600, color: '#f3f4f6' }}>{s.name}</td>
                        <td style={{ padding: '14px 16px', color: 'var(--text-secondary)' }}>{s.department}</td>
                        <td style={{ padding: '14px 16px', color: 'var(--text-secondary)' }}>{s.year} Yr | {s.section}</td>
                        <td style={{ padding: '14px 16px', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                          <div>{s.email}</div>
                          <div style={{ color: 'var(--text-muted)', marginTop: '2px' }}>{s.contact}</div>
                        </td>
                        <td style={{ padding: '14px 16px' }}>
                          {s.group ? (
                            <span className="badge badge-completed" style={{ fontSize: '0.65rem', textTransform: 'none', padding: '3px 10px' }}>{s.group.name}</span>
                          ) : (
                            <span className="badge badge-todo" style={{ fontSize: '0.65rem', padding: '3px 10px' }}>Unassigned</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

      </div>
    </div>
  );
}
