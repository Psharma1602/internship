import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { projectAPI, taskAPI } from '../api';
import '../App.css';

function ProjectDetailPage({ user, onLogout }) {
  const { id } = useParams();
  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showNewTask, setShowNewTask] = useState(false);
  const [newTask, setNewTask] = useState({
    title: '',
    description: '',
    priority: 'Medium',
    dueDate: '',
    assignee: ''
  });
  const navigate = useNavigate();

  useEffect(() => {
    fetchData();
  }, [id]);

  const fetchData = async () => {
    try {
      const [projectRes, tasksRes] = await Promise.all([
        projectAPI.getById(id),
        taskAPI.getByProject(id)
      ]);
      setProject(projectRes.data.project);
      setTasks(tasksRes.data.tasks);
    } catch (err) {
      setError('Failed to load project');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateTask = async (e) => {
    e.preventDefault();
    try {
      const taskData = {
        ...newTask,
        project: id,
        assignee: newTask.assignee || undefined
      };
      await taskAPI.create(taskData);
      setNewTask({ title: '', description: '', priority: 'Medium', dueDate: '', assignee: '' });
      setShowNewTask(false);
      fetchData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create task');
    }
  };

  const handleUpdateTaskStatus = async (taskId, newStatus) => {
    try {
      await taskAPI.update(taskId, { status: newStatus });
      fetchData();
    } catch (err) {
      setError('Failed to update task');
    }
  };

  const handleDeleteTask = async (taskId) => {
    if (window.confirm('Are you sure you want to delete this task?')) {
      try {
        await taskAPI.delete(taskId);
        fetchData();
      } catch (err) {
        setError('Failed to delete task');
      }
    }
  };

  if (loading) {
    return <div className="loading">Loading project...</div>;
  }

  if (!project) {
    return (
      <div className="container" style={{ marginTop: '50px' }}>
        <div className="card text-center">
          <p>Project not found</p>
          <button className="btn btn-primary" onClick={() => navigate('/projects')}>
            Back to Projects
          </button>
        </div>
      </div>
    );
  }

  const isOwner = project.owner._id === user?.id;

  return (
    <div>
      <div className="header">
        <div className="header-content">
          <h1>{project.name}</h1>
          <div className="header-actions">
            <button
              className="btn btn-primary"
              onClick={() => navigate('/projects')}
              style={{ marginRight: '10px' }}
            >
              Back
            </button>
            <button className="btn btn-secondary" onClick={onLogout}>Logout</button>
          </div>
        </div>
      </div>

      <div className="container">
        {error && <div className="error">{error}</div>}

        <div className="card">
          <h3>Project Details</h3>
          <p style={{ color: '#666', marginBottom: '15px' }}>{project.description}</p>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
            <div>
              <p><strong>Owner:</strong> {project.owner.name}</p>
              <p><strong>Status:</strong> <span style={{ color: project.status === 'Active' ? '#27ae60' : '#999' }}>{project.status}</span></p>
            </div>
            <div>
              <p><strong>Members:</strong> {project.members.length + 1}</p>
              <p><strong>Created:</strong> {new Date(project.createdAt).toLocaleDateString()}</p>
            </div>
          </div>

          <div className="member-list">
            <h4>Team Members</h4>
            <div style={{ marginTop: '10px' }}>
              <div className="member-item">
                <span>{project.owner.name} (Owner)</span>
                <span style={{ fontSize: '12px', color: '#999' }}>Admin</span>
              </div>
              {project.members.map(member => (
                <div key={member._id} className="member-item">
                  <span>{member.user.name}</span>
                  <span style={{ fontSize: '12px', color: '#999' }}>{member.role}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="card" style={{ marginTop: '30px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3>Tasks</h3>
            <button
              className="btn btn-success"
              onClick={() => setShowNewTask(true)}
            >
              + New Task
            </button>
          </div>

          {showNewTask && (
            <div style={{ marginTop: '20px', padding: '20px', background: '#f9f9f9', borderRadius: '5px' }}>
              <form onSubmit={handleCreateTask}>
                <div className="form-group">
                  <label>Task Title</label>
                  <input
                    type="text"
                    value={newTask.title}
                    onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Description</label>
                  <textarea
                    value={newTask.description}
                    onChange={(e) => setNewTask({ ...newTask, description: e.target.value })}
                    rows="3"
                  />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                  <div className="form-group">
                    <label>Priority</label>
                    <select
                      value={newTask.priority}
                      onChange={(e) => setNewTask({ ...newTask, priority: e.target.value })}
                    >
                      <option>Low</option>
                      <option>Medium</option>
                      <option>High</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Due Date</label>
                    <input
                      type="date"
                      value={newTask.dueDate}
                      onChange={(e) => setNewTask({ ...newTask, dueDate: e.target.value })}
                    />
                  </div>
                </div>
                <div className="flex">
                  <button type="submit" className="btn btn-primary">Create Task</button>
                  <button
                    type="button"
                    className="btn"
                    style={{ background: '#ccc', color: '#333' }}
                    onClick={() => setShowNewTask(false)}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          )}

          <div style={{ marginTop: '20px' }}>
            {tasks.length === 0 ? (
              <p style={{ color: '#999', textAlign: 'center', padding: '20px' }}>
                No tasks yet. Create one to get started!
              </p>
            ) : (
              tasks.map(task => (
                <div key={task._id} className="task-item">
                  <div className="task-info" style={{ flex: 1 }}>
                    <h4 style={{ textDecoration: task.status === 'Done' ? 'line-through' : 'none' }}>
                      {task.title}
                    </h4>
                    <p>{task.description}</p>
                    <div style={{ marginTop: '8px', fontSize: '12px' }}>
                      <span className={`priority-${task.priority.toLowerCase()}`}>
                        {task.priority}
                      </span>
                      {task.dueDate && (
                        <span style={{ marginLeft: '10px', color: '#999' }}>
                          Due: {new Date(task.dueDate).toLocaleDateString()}
                        </span>
                      )}
                      {task.assignee && (
                        <span style={{ marginLeft: '10px', color: '#999' }}>
                          Assigned to: {task.assignee.name}
                        </span>
                      )}
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                    <select
                      value={task.status}
                      onChange={(e) => handleUpdateTaskStatus(task._id, e.target.value)}
                      style={{ padding: '5px', borderRadius: '3px', border: '1px solid #ddd' }}
                    >
                      <option>Todo</option>
                      <option>In Progress</option>
                      <option>Done</option>
                    </select>
                    <button
                      className="btn"
                      style={{ background: '#e74c3c', color: 'white', padding: '5px 10px' }}
                      onClick={() => handleDeleteTask(task._id)}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default ProjectDetailPage;
