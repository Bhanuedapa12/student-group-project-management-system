import React, { useState, useEffect, useRef } from 'react';
import { api } from '../api/client';
import { Plus, MessageSquare, Clipboard, Send, Check, Clock, User, AlertCircle, Bookmark, FileText, ChevronRight, Calendar, ArrowRight, Award } from 'lucide-react';

export default function StudentDashboard({ user }) {
  const [activeTab, setActiveTab] = useState('overview'); // 'overview', 'tasks', 'collaboration'
  
  // Group state
  const [group, setGroup] = useState(null);
  const [noGroupMsg, setNoGroupMsg] = useState('');
  
  // Task & Comment state
  const [tasks, setTasks] = useState([]);
  const [activeTaskCommentId, setActiveTaskCommentId] = useState(null);
  const [taskComments, setTaskComments] = useState([]);
  const [newCommentText, setNewCommentText] = useState('');

  // Task creation state
  const [showTaskForm, setShowTaskForm] = useState(false);
  const [taskTitle, setTaskTitle] = useState('');
  const [taskDesc, setTaskDesc] = useState('');
  const [taskPriority, setTaskPriority] = useState('MEDIUM');
  const [taskDueDate, setTaskDueDate] = useState('');
  const [taskAssigneeId, setTaskAssigneeId] = useState('');

  // Chat message state
  const [chatMessages, setChatMessages] = useState([]);
  const [newChatMessage, setNewChatMessage] = useState('');

  // Submission state
  const [showSubForm, setShowSubForm] = useState(false);
  const [selectedMilestoneId, setSelectedMilestoneId] = useState('');
  const [subUrl, setSubUrl] = useState('');
  const [subComment, setSubComment] = useState('');
  const [groupSubmissions, setGroupSubmissions] = useState([]);

  // Feedbacks
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  // Reference for chat auto-scroll
  const chatBottomRef = useRef(null);

  // Fetch initial group setup
  useEffect(() => {
    fetchGroupDetails();
  }, []);

  // Set up polling for chat messages if user is in a group and tab is 'collaboration'
  useEffect(() => {
    let intervalId = null;
    if (group && activeTab === 'collaboration') {
      fetchChatMessages();
      intervalId = setInterval(() => {
        fetchChatMessages();
      }, 5000); // 5 seconds polling
    }
    return () => {
      if (intervalId) clearInterval(intervalId);
    };
  }, [group, activeTab]);

  // Fetch other tabs data
  useEffect(() => {
    if (group) {
      if (activeTab === 'tasks') {
        fetchTasks();
      } else if (activeTab === 'overview') {
        fetchSubmissions();
        fetchTasks(); // Refresh tasks count for stats
      }
    }
  }, [group, activeTab]);

  const fetchGroupDetails = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await api.get('/student/group');
      if (response.message) {
        setNoGroupMsg(response.message);
        setGroup(null);
      } else {
        setGroup(response);
      }
    } catch (err) {
      setError(err.message || 'Failed to fetch group details.');
    } finally {
      setLoading(false);
    }
  };

  const fetchTasks = async () => {
    if (!group) return;
    try {
      const ts = await api.get(`/student/groups/${group.id}/tasks`);
      setTasks(ts);
    } catch (err) {
      setError('Failed to fetch tasks.');
    }
  };

  const fetchChatMessages = async () => {
    if (!group) return;
    try {
      const msgs = await api.get(`/student/groups/${group.id}/messages`);
      setChatMessages(msgs);
      setTimeout(() => {
        chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
      }, 150);
    } catch (err) {
      console.error('Failed to poll chat messages', err);
    }
  };

  const fetchSubmissions = async () => {
    if (!group) return;
    try {
      const subs = await api.get(`/student/groups/${group.id}/submissions`);
      setGroupSubmissions(subs);
    } catch (err) {
      setError('Failed to load group submissions.');
    }
  };

  const handleCreateTask = async (e) => {
    e.preventDefault();
    if (!taskTitle) {
      setError('Task Title is required.');
      return;
    }
    setError('');
    setSuccess('');
    try {
      const query = taskAssigneeId ? `?assigneeId=${taskAssigneeId}` : '';
      await api.post(`/student/groups/${group.id}/tasks${query}`, {
        title: taskTitle,
        description: taskDesc,
        status: 'TODO',
        priority: taskPriority,
        dueDate: taskDueDate || null
      });
      setSuccess('Task created successfully!');
      setShowTaskForm(false);
      setTaskTitle('');
      setTaskDesc('');
      setTaskPriority('MEDIUM');
      setTaskDueDate('');
      setTaskAssigneeId('');
      fetchTasks();
    } catch (err) {
      setError(err.message || 'Failed to create task.');
    }
  };

  const handleUpdateTaskStatus = async (taskId, currentStatus) => {
    const statusMap = {
      'TODO': 'IN_PROGRESS',
      'IN_PROGRESS': 'UNDER_REVIEW',
      'UNDER_REVIEW': 'COMPLETED',
      'COMPLETED': 'TODO'
    };
    const nextStatus = statusMap[currentStatus];
    setError('');
    try {
      const task = tasks.find(t => t.id === taskId);
      await api.put(`/student/groups/${group.id}/tasks/${taskId}`, {
        title: task.title,
        description: task.description,
        status: nextStatus,
        priority: task.priority,
        dueDate: task.dueDate,
        assignedTo: task.assignedTo ? { id: task.assignedTo.id } : null
      });
      fetchTasks();
    } catch (err) {
      setError(err.message || 'Failed to update task status.');
    }
  };

  const handlePostChatMessage = async (e) => {
    e.preventDefault();
    if (!newChatMessage.trim()) return;
    setError('');
    try {
      const posted = await api.post(`/student/groups/${group.id}/messages`, {
        message: newChatMessage
      });
      setNewChatMessage('');
      setChatMessages([...chatMessages, posted]);
      setTimeout(() => {
        chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    } catch (err) {
      setError('Failed to post message.');
    }
  };

  const handleOpenTaskComments = async (taskId) => {
    setActiveTaskCommentId(taskId);
    setNewCommentText('');
    try {
      const comments = await api.get(`/student/tasks/${taskId}/comments`);
      setTaskComments(comments);
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!newCommentText.trim()) return;
    try {
      const added = await api.post(`/student/tasks/${activeTaskCommentId}/comments`, {
        comment: newCommentText
      });
      setTaskComments([...taskComments, added]);
      setNewCommentText('');
    } catch (err) {
      setError('Failed to add comment.');
    }
  };

  const handleSubmitMilestone = async (e) => {
    e.preventDefault();
    if (!selectedMilestoneId || !subUrl) {
      setError('Submission Link and Milestone selection are required.');
      return;
    }
    setError('');
    setSuccess('');
    try {
      await api.post(`/student/groups/${group.id}/submissions?milestoneId=${selectedMilestoneId}`, {
        submissionUrl: subUrl,
        comments: subComment
      });
      setSuccess('Milestone submitted successfully!');
      setShowSubForm(false);
      setSelectedMilestoneId('');
      setSubUrl('');
      setSubComment('');
      fetchSubmissions();
    } catch (err) {
      setError(err.message || 'Failed to submit milestone.');
    }
  };

  if (loading && !group) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '50vh', gap: '16px' }}>
        <div style={{ width: '40px', height: '40px', borderRadius: '50%', border: '3px solid rgba(255,255,255,0.05)', borderTopColor: 'var(--accent-purple)', animation: 'spin 1s linear infinite' }} />
        <div style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', fontWeight: 600 }}>Loading workspace details...</div>
        <style dangerouslySetInnerHTML={{__html: `
          @keyframes spin { to { transform: rotate(360deg); } }
        `}} />
      </div>
    );
  }

  // Display empty state if not in a group
  if (!group) {
    return (
      <div className="glass-panel animate-fade-in" style={{ padding: '60px 40px', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '24px', maxWidth: '600px', margin: '40px auto' }}>
        <div style={{ background: 'rgba(245, 158, 11, 0.1)', padding: '16px', borderRadius: '20px', color: 'var(--accent-amber)' }}>
          <AlertCircle size={40} />
        </div>
        <h2 style={{ fontSize: '1.6rem', fontWeight: 800 }}>No Workspace Allocated</h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', lineHeight: '1.6' }}>
          {noGroupMsg || 'You are not assigned to any project group yet. Please contact your instructor to assign you a group and project scope.'}
        </p>
        <button className="btn-primary" onClick={fetchGroupDetails} style={{ marginTop: '8px' }}>
          Refresh Workspace
        </button>
      </div>
    );
  }

  // Calculate statistics for the workspace
  const totalTasksCount = tasks.length;
  const completedTasksCount = tasks.filter(t => t.status === 'COMPLETED').length;
  const taskProgressPct = totalTasksCount > 0 ? Math.round((completedTasksCount / totalTasksCount) * 100) : 0;
  const milestonesCount = group.project.milestones ? group.project.milestones.length : 0;
  const submissionsCount = groupSubmissions.length;

  return (
    <div className="dashboard-grid animate-fade-in">
      
      {/* Sidebar Navigation */}
      <div className="glass-panel" style={{ padding: '24px 16px', display: 'flex', flexDirection: 'column', gap: '8px', height: 'fit-content' }}>
        <div style={{ padding: '0 12px 16px 12px', borderBottom: '1px solid var(--border-color)', marginBottom: '16px' }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--text-primary)' }}>{group.name}</h3>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontWeight: 500 }}>Workspace Panel</span>
        </div>
        
        <button
          onClick={() => setActiveTab('overview')}
          className="btn-secondary"
          style={{
            justifyContent: 'flex-start',
            background: activeTab === 'overview' ? 'var(--primary-gradient)' : 'transparent',
            borderColor: activeTab === 'overview' ? 'transparent' : 'transparent',
            color: activeTab === 'overview' ? '#fff' : 'var(--text-secondary)',
            fontWeight: activeTab === 'overview' ? 700 : 500,
            padding: '12px 16px'
          }}
        >
          <Bookmark size={16} />
          <span>My Team & Submissions</span>
        </button>

        <button
          onClick={() => setActiveTab('tasks')}
          className="btn-secondary"
          style={{
            justifyContent: 'flex-start',
            background: activeTab === 'tasks' ? 'var(--primary-gradient)' : 'transparent',
            borderColor: activeTab === 'tasks' ? 'transparent' : 'transparent',
            color: activeTab === 'tasks' ? '#fff' : 'var(--text-secondary)',
            fontWeight: activeTab === 'tasks' ? 700 : 500,
            padding: '12px 16px'
          }}
        >
          <Clipboard size={16} />
          <span>Kanban Task Board</span>
        </button>

        <button
          onClick={() => setActiveTab('collaboration')}
          className="btn-secondary"
          style={{
            justifyContent: 'flex-start',
            background: activeTab === 'collaboration' ? 'var(--primary-gradient)' : 'transparent',
            borderColor: activeTab === 'collaboration' ? 'transparent' : 'transparent',
            color: activeTab === 'collaboration' ? '#fff' : 'var(--text-secondary)',
            fontWeight: activeTab === 'collaboration' ? 700 : 500,
            padding: '12px 16px'
          }}
        >
          <MessageSquare size={16} />
          <span>Discussion Board</span>
        </button>
      </div>

      {/* Main Workspace Feed */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
        
        {/* Top Overview Cards Row */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '20px' }}>
          
          <div className="glass-panel" style={{ padding: '20px', display: 'flex', flexDirection: 'column', justifyBetween: 'center' }}>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.04em' }}>Task Progress</span>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px', margin: '8px 0 12px 0' }}>
              <h4 style={{ fontSize: '1.6rem', fontWeight: 800 }}>{taskProgressPct}%</h4>
              <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>({completedTasksCount} of {totalTasksCount} done)</span>
            </div>
            <div className="progress-container">
              <div className="progress-bar" style={{ width: `${taskProgressPct}%` }} />
            </div>
          </div>

          <div className="glass-panel" style={{ padding: '20px', display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div style={{ background: 'rgba(6, 182, 212, 0.1)', padding: '12px', borderRadius: '12px', color: 'var(--accent-blue)' }}>
              <FileText size={22} />
            </div>
            <div>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.04em' }}>Milestones Submitted</span>
              <h4 style={{ fontSize: '1.5rem', fontWeight: 800, marginTop: '2px' }}>{submissionsCount} / {milestonesCount}</h4>
            </div>
          </div>

          <div className="glass-panel" style={{ padding: '20px', display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div style={{ background: 'rgba(16, 185, 129, 0.1)', padding: '12px', borderRadius: '12px', color: 'var(--accent-green)' }}>
              <User size={22} />
            </div>
            <div>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.04em' }}>Team Members</span>
              <h4 style={{ fontSize: '1.5rem', fontWeight: 800, marginTop: '2px' }}>{group.members ? group.members.length : 0} Members</h4>
            </div>
          </div>

        </div>
        
        {/* Error/Success Feedbacks */}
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

        {/* Tab 1: Overview & Team Submissions */}
        {activeTab === 'overview' && (
          <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            
            {/* Project Details Panel */}
            <div className="glass-panel" style={{ padding: '28px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '14px' }}>
                <h3 style={{ fontSize: '1.35rem', color: 'var(--accent-blue)', fontWeight: 800 }}>{group.project.title}</h3>
                <span className="badge badge-high" style={{ fontSize: '0.75rem', padding: '4px 12px' }}>Deadline: {new Date(group.project.deadline).toLocaleDateString()}</span>
              </div>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', lineHeight: '1.6', marginBottom: '24px' }}>
                {group.project.description}
              </p>
              
              <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '20px', display: 'flex', flexWrap: 'wrap', gap: '32px' }}>
                <div>
                  <h5 style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 800, marginBottom: '8px' }}>Instructor</h5>
                  <div style={{ fontSize: '0.92rem', fontWeight: 700, color: 'var(--text-primary)' }}>{group.project.createdBy.name}</div>
                </div>
                <div>
                  <h5 style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 800, marginBottom: '8px' }}>Workspace Members</h5>
                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                    {group.members.map(m => (
                      <span key={m.id} className="badge badge-todo" style={{ textTransform: 'none', padding: '4px 10px' }}>
                        {m.name} {m.id === user.id ? '(You)' : ''}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Submissions Section */}
            <div style={{ display: 'grid', gridTemplateColumns: '1.3fr 1fr', gap: '24px' }}>
              
              {/* Submission List */}
              <div className="glass-panel" style={{ padding: '24px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                  <h4 style={{ fontSize: '1.05rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <FileText size={18} color="var(--accent-purple)" /> 
                    <span>Submitted Milestones</span>
                  </h4>
                  <button onClick={() => setShowSubForm(true)} className="btn-primary" style={{ padding: '8px 16px', fontSize: '0.78rem', borderRadius: '8px' }}>
                    Submit Work
                  </button>
                </div>

                {showSubForm && (
                  <form onSubmit={handleSubmitMilestone} className="glass-panel animate-fade-in" style={{ padding: '20px', marginBottom: '20px', display: 'flex', flexDirection: 'column', gap: '14px', background: 'rgba(3,7,18,0.5)', border: '1px solid rgba(124, 58, 237, 0.2)' }}>
                    <h5 style={{ fontSize: '0.9rem', fontWeight: 700 }}>New Milestone Deliverable</h5>
                    
                    <select
                      value={selectedMilestoneId}
                      onChange={(e) => setSelectedMilestoneId(e.target.value)}
                      className="glass-input"
                      style={{ appearance: 'none', background: 'rgba(3, 7, 18, 0.45)', cursor: 'pointer' }}
                    >
                      <option value="">Select Milestone</option>
                      {group.project.milestones && group.project.milestones.map(m => (
                        <option key={m.id} value={m.id}>{m.title}</option>
                      ))}
                    </select>

                    <input
                      type="url"
                      placeholder="Submission URL (GitHub Link, Google Drive)"
                      value={subUrl}
                      onChange={(e) => setSubUrl(e.target.value)}
                      className="glass-input"
                    />

                    <textarea
                      placeholder="Submission notes/comments..."
                      value={subComment}
                      onChange={(e) => setSubComment(e.target.value)}
                      className="glass-input"
                      rows="2"
                    />

                    <div style={{ display: 'flex', gap: '10px' }}>
                      <button type="submit" className="btn-primary" style={{ padding: '8px 16px', fontSize: '0.8rem', borderRadius: '8px' }}>Submit</button>
                      <button type="button" onClick={() => setShowSubForm(false)} className="btn-secondary" style={{ padding: '8px 16px', fontSize: '0.8rem', borderRadius: '8px' }}>Cancel</button>
                    </div>
                  </form>
                )}

                {groupSubmissions.length === 0 ? (
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', padding: '12px 0' }}>No milestones submitted yet. Coordinate with your team and upload deliverables.</p>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                    {groupSubmissions.map(sub => (
                      <div key={sub.id} style={{ 
                        border: '1px solid rgba(255,255,255,0.03)', 
                        borderRadius: '12px', 
                        padding: '16px', 
                        background: 'rgba(255,255,255,0.01)',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '10px'
                      }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <span style={{ fontSize: '0.95rem', fontWeight: 700 }}>{sub.milestone.title}</span>
                          <span className={sub.status === 'GRADED' ? 'badge badge-completed' : 'badge badge-review'} style={{ fontSize: '0.65rem' }}>
                            {sub.status}
                          </span>
                        </div>
                        
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                          <span style={{ color: 'var(--text-muted)' }}>Link: </span>
                          <a href={sub.submissionUrl} target="_blank" rel="noreferrer" style={{ color: 'var(--accent-blue)', textDecoration: 'none', fontWeight: 500 }}>
                            {sub.submissionUrl}
                          </a>
                        </div>
                        
                        {sub.status === 'GRADED' && (
                          <div style={{ background: 'rgba(16, 185, 129, 0.03)', borderLeft: '3px solid var(--accent-green)', padding: '10px 14px', borderRadius: '0 8px 8px 0', fontSize: '0.82rem' }}>
                            <strong>Grade: <span style={{ color: 'var(--accent-green)' }}>{sub.grade}</span></strong>
                            <p style={{ color: 'var(--text-secondary)', marginTop: '4px', lineHeight: '1.4' }}>Feedback: {sub.feedback}</p>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Milestones Tracker */}
              <div className="glass-panel" style={{ padding: '24px' }}>
                <h4 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Clock size={18} color="var(--accent-amber)" /> 
                  <span>Course Milestones</span>
                </h4>
                {group.project.milestones && group.project.milestones.length > 0 ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    {group.project.milestones.map(m => (
                      <div key={m.id} style={{ display: 'flex', flexDirection: 'column', gap: '4px', borderLeft: '2px solid rgba(255,255,255,0.05)', paddingLeft: '14px' }}>
                        <span style={{ fontSize: '0.88rem', fontWeight: 700, color: 'var(--text-primary)' }}>{m.title}</span>
                        <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', lineHeight: '1.4' }}>{m.description}</span>
                        <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '4px', fontWeight: 600 }}>Due: {new Date(m.dueDate).toLocaleDateString()}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>No milestones assigned for this project.</p>
                )}
              </div>

            </div>

          </div>
        )}

        {/* Tab 2: Kanban Tasks Board */}
        {activeTab === 'tasks' && (
          <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 800 }}>Kanban Workspace</h3>
              <button onClick={() => setShowTaskForm(true)} className="btn-primary" style={{ padding: '10px 20px', fontSize: '0.85rem' }}>
                <Plus size={16} /> 
                <span>Create Task</span>
              </button>
            </div>

            {/* Create Task Form Dialog */}
            {showTaskForm && (
              <div style={{
                position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
                background: 'rgba(3,7,18,0.7)', backdropFilter: 'blur(8px)',
                display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000
              }}>
                <form onSubmit={handleCreateTask} className="glass-panel animate-fade-in" style={{ padding: '32px', width: '90%', maxWidth: '500px', display: 'flex', flexDirection: 'column', gap: '16px', border: '1px solid rgba(255,255,255,0.08)' }}>
                  <h4 style={{ fontSize: '1.2rem', fontWeight: 800 }}>Create New Task</h4>
                  
                  <input
                    type="text"
                    placeholder="Task Title"
                    value={taskTitle}
                    onChange={(e) => setTaskTitle(e.target.value)}
                    className="glass-input"
                  />

                  <textarea
                    placeholder="Describe what needs to be done..."
                    value={taskDesc}
                    onChange={(e) => setTaskDesc(e.target.value)}
                    className="glass-input"
                    rows="3"
                  />

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                      <label style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontWeight: 600 }}>Priority</label>
                      <select
                        value={taskPriority}
                        onChange={(e) => setTaskPriority(e.target.value)}
                        className="glass-input"
                        style={{ appearance: 'none', background: 'rgba(3, 7, 18, 0.45)', cursor: 'pointer' }}
                      >
                        <option value="LOW">Low</option>
                        <option value="MEDIUM">Medium</option>
                        <option value="HIGH">High</option>
                      </select>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                      <label style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontWeight: 600 }}>Assign To</label>
                      <select
                        value={taskAssigneeId}
                        onChange={(e) => setTaskAssigneeId(e.target.value)}
                        className="glass-input"
                        style={{ appearance: 'none', background: 'rgba(3, 7, 18, 0.45)', cursor: 'pointer' }}
                      >
                        <option value="">Unassigned</option>
                        {group.members.map(m => (
                          <option key={m.id} value={m.id}>{m.name}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <label style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontWeight: 600 }}>Due Date</label>
                    <input
                      type="datetime-local"
                      value={taskDueDate}
                      onChange={(e) => setTaskDueDate(e.target.value)}
                      className="glass-input"
                    />
                  </div>

                  <div style={{ display: 'flex', gap: '12px', marginTop: '10px' }}>
                    <button type="submit" className="btn-primary" style={{ flex: 1 }}>Create Task</button>
                    <button type="button" onClick={() => setShowTaskForm(false)} className="btn-secondary" style={{ flex: 1 }}>Cancel</button>
                  </div>
                </form>
              </div>
            )}

            {/* Kanban Columns Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px' }}>
              
              {['TODO', 'IN_PROGRESS', 'UNDER_REVIEW', 'COMPLETED'].map(col => {
                const columnTasks = tasks.filter(t => t.status === col);
                const colTitles = {
                  'TODO': { text: 'To Do', badge: 'badge-todo' },
                  'IN_PROGRESS': { text: 'In Progress', badge: 'badge-progress' },
                  'UNDER_REVIEW': { text: 'Under Review', badge: 'badge-review' },
                  'COMPLETED': { text: 'Completed', badge: 'badge-completed' }
                };

                return (
                  <div key={col} className="glass-panel" style={{ padding: '16px 12px', minHeight: '520px', display: 'flex', flexDirection: 'column', gap: '14px', background: 'rgba(3, 7, 18, 0.45)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0 4px 10px 4px', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                      <span style={{ fontSize: '0.9rem', fontWeight: 800 }}>{colTitles[col].text}</span>
                      <span className={`badge ${colTitles[col].badge}`} style={{ fontSize: '0.68rem', padding: '2px 8px' }}>{columnTasks.length}</span>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', overflowY: 'auto', flex: 1 }}>
                      {columnTasks.map(t => (
                        <div key={t.id} className="glass-panel glass-panel-hover" style={{ padding: '14px', border: '1px solid rgba(255,255,255,0.03)' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '10px' }}>
                            <span className={`badge badge-${t.priority.toLowerCase()}`} style={{ fontSize: '0.58rem', padding: '2px 6px', fontWeight: 800 }}>
                              {t.priority}
                            </span>
                            <button 
                              onClick={() => handleUpdateTaskStatus(t.id, t.status)} 
                              className="btn-secondary" 
                              style={{ 
                                padding: '3px 8px', 
                                fontSize: '0.65rem', 
                                border: 'none', 
                                background: 'rgba(255,255,255,0.04)',
                                borderRadius: '6px',
                                fontWeight: 700
                              }}
                            >
                              Move ➔
                            </button>
                          </div>
                          
                          <h5 style={{ fontSize: '0.85rem', fontWeight: 700, marginBottom: '6px', color: 'var(--text-primary)' }}>{t.title}</h5>
                          <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: '12px', lineHeight: '1.4' }}>
                            {t.description}
                          </p>

                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid rgba(255,255,255,0.03)', paddingTop: '10px', fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                            <span style={{ display: 'flex', alignItems: 'center', gap: '4px', color: 'var(--text-secondary)' }}>
                              <User size={10} /> 
                              <span>{t.assignedTo ? t.assignedTo.name : 'Unassigned'}</span>
                            </span>
                            
                            <button 
                              onClick={() => handleOpenTaskComments(t.id)} 
                              style={{ 
                                display: 'flex', 
                                alignItems: 'center', 
                                gap: '4px', 
                                background: 'none', 
                                border: 'none', 
                                color: 'var(--text-muted)', 
                                cursor: 'pointer',
                                transition: 'var(--transition-smooth)'
                              }}
                              onMouseEnter={(e) => e.currentTarget.style.color = '#fff'}
                              onMouseLeave={(e) => e.currentTarget.style.color = 'var(--text-muted)'}
                            >
                              <MessageSquare size={10} /> 
                              <span>Comments</span>
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}

            </div>

            {/* Task Comments Slide Drawer */}
            {activeTaskCommentId && (
              <div style={{
                position: 'fixed', top: 0, right: 0, bottom: 0, width: '400px',
                background: 'rgba(9, 13, 22, 0.95)', backdropFilter: 'blur(20px)',
                borderLeft: '1px solid rgba(255, 255, 255, 0.08)', zIndex: 1100,
                padding: '30px 24px', display: 'flex', flexDirection: 'column', gap: '24px',
                boxShadow: '-10px 0 40px rgba(0,0,0,0.6)'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <h4 style={{ fontSize: '1.1rem', fontWeight: 800 }}>Task Review Feed</h4>
                  <button onClick={() => setActiveTaskCommentId(null)} className="btn-secondary" style={{ padding: '6px 12px', fontSize: '0.75rem', borderRadius: '8px' }}>Close</button>
                </div>

                {/* Comment feeds */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', overflowY: 'auto', flex: 1 }}>
                  {taskComments.length === 0 ? (
                    <span style={{ color: 'var(--text-muted)', fontSize: '0.82rem', textAlign: 'center', padding: '40px 0' }}>No comments on this task. Leave one below!</span>
                  ) : (
                    taskComments.map(c => (
                      <div key={c.id} style={{ 
                        background: 'rgba(255,255,255,0.015)', 
                        padding: '12px', 
                        borderRadius: '10px', 
                        border: '1px solid rgba(255,255,255,0.03)' 
                      }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px', fontSize: '0.75rem', fontWeight: 700 }}>
                          <span style={{ color: 'var(--accent-blue)' }}>{c.senderName}</span>
                          <span style={{ color: 'var(--text-muted)' }}>{new Date(c.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                        </div>
                        <p style={{ fontSize: '0.8rem', color: 'var(--text-primary)', lineHeight: '1.4' }}>{c.comment}</p>
                      </div>
                    ))
                  )}
                </div>

                <form onSubmit={handleAddComment} style={{ display: 'flex', gap: '8px' }}>
                  <input
                    type="text"
                    placeholder="Write comment..."
                    value={newCommentText}
                    onChange={(e) => setNewCommentText(e.target.value)}
                    className="glass-input"
                  />
                  <button type="submit" className="btn-primary" style={{ padding: '14px' }}><Send size={15} /></button>
                </form>
              </div>
            )}

          </div>
        )}

        {/* Tab 3: Group Discussion Board Chat */}
        {activeTab === 'collaboration' && (
          <div className="glass-panel animate-fade-in" style={{ height: '70vh', display: 'flex', flexDirection: 'column', padding: '24px' }}>
            <div style={{ paddingBottom: '16px', borderBottom: '1px solid var(--border-color)', marginBottom: '20px' }}>
              <h3 style={{ fontSize: '1.15rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '8px' }}>
                <MessageSquare size={18} color="var(--accent-purple)" /> 
                <span>Discussion Board</span>
              </h3>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Live messaging (updates automatically every 5 seconds)</p>
            </div>

            {/* Message thread */}
            <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '14px', paddingRight: '8px', marginBottom: '20px' }}>
              {chatMessages.length === 0 ? (
                <span style={{ margin: 'auto', color: 'var(--text-muted)', fontSize: '0.9rem' }}>No discussion messages yet. Say hello to your team!</span>
              ) : (
                chatMessages.map(msg => {
                  const isMe = msg.senderName === user.name;
                  return (
                    <div key={msg.id} style={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: isMe ? 'flex-end' : 'flex-start',
                      maxWidth: '75%',
                      alignSelf: isMe ? 'flex-end' : 'flex-start'
                    }}>
                      <div style={{ display: 'flex', gap: '6px', alignItems: 'center', fontSize: '0.72rem', color: 'var(--text-muted)', marginBottom: '4px' }}>
                        <span style={{ fontWeight: 700, color: isMe ? 'var(--accent-blue)' : 'var(--text-primary)' }}>{msg.senderName}</span>
                        <span className="badge" style={{ 
                          fontSize: '0.55rem', 
                          padding: '1px 5px', 
                          background: msg.senderRole === 'ADMIN' ? 'rgba(245, 158, 11, 0.12)' : 'rgba(14, 165, 233, 0.12)',
                          color: msg.senderRole === 'ADMIN' ? 'var(--accent-amber)' : 'var(--accent-blue)',
                          border: 'none'
                        }}>
                          {msg.senderRole === 'ADMIN' ? 'Teacher' : 'Student'}
                        </span>
                        <span>{new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                      </div>
                      
                      <div style={{
                        background: isMe ? 'var(--primary-gradient)' : 'rgba(255, 255, 255, 0.02)',
                        border: isMe ? 'none' : '1px solid rgba(255, 255, 255, 0.04)',
                        padding: '12px 18px',
                        borderRadius: isMe ? '16px 16px 2px 16px' : '16px 16px 16px 2px',
                        fontSize: '0.88rem',
                        lineHeight: '1.45',
                        color: '#fff',
                        boxShadow: isMe ? '0 4px 12px rgba(124, 58, 237, 0.2)' : 'none'
                      }}>
                        {msg.message}
                      </div>
                    </div>
                  );
                })
              )}
              <div ref={chatBottomRef} />
            </div>

            {/* Typing input */}
            <form onSubmit={handlePostChatMessage} style={{ display: 'flex', gap: '12px' }}>
              <input
                type="text"
                placeholder="Post a message to your team discussion board..."
                value={newChatMessage}
                onChange={(e) => setNewChatMessage(e.target.value)}
                className="glass-input"
              />
              <button type="submit" className="btn-primary" style={{ padding: '14px 24px', flexShrink: 0 }}>
                <Send size={15} />
                <span>Send</span>
              </button>
            </form>
          </div>
        )}

      </div>
    </div>
  );
}
