import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { projectAPI, taskAPI } from '../api';
import '../App.css';

function DashboardPage({ user, onLogout }) {
  const [stats, setStats] = useState(null);
  const [projects, setProjects] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [showNewProject, setShowNewProject] = useState(false);
  const [newProject, setNewProject] = useState({ name: '', description: '' });
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [statsRes, projectsRes] = await Promise.all([
        taskAPI.getStats(),
        projectAPI.getAll()
      ]);
      setStats(statsRes.data.stats);
      setProjects(projectsRes.data.projects);
    } catch (err) {
      setError('Failed to load data');
    }
  };

  const handleCreateProject = async (e) => {
    e.preventDefault();
    try {
      await projectAPI.create(newProject);
      setNewProject({ name: '', description: '' });
      setShowNewProject(false);
      fetchData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create project');
    }
  };

  return (
    <div>
      <div className="header">
        <div className="header-content">
          <h1>Dashboard</h1>
          <div className="header-actions">
            <span style={{ fontSize: '14px' }}>Welcome, {user?.name}</span>
            <button className="btn btn-secondary" onClick={onLogout}>Logout</button>
          </div>
        </div>
      </div>

      <div className="container">
        {error && <div className="error">{error}</div>}

        {stats && (
          <div className="stats">
            <div className="stat-box">
              <p>Total Tasks</p>
              <h3>{stats.totalTasks}</h3>
            </div>
            <div className="stat-box">
              <p>Completed</p>
              <h3 style={{ color: '#27ae60' }}>{stats.completedTasks}</h3>
            </div>
            <div className="stat-box">
              <p>In Progress</p>
              <h3 style={{ color: '#3498db' }}>{stats.inProgressTasks}</h3>
            </div>
            <div className="stat-box">
              <p>To Do</p>
              <h3 style={{ color: '#f39c12' }}>{stats.todoTasks}</h3>
            </div>
            <div className="stat-box">
              <p>Overdue</p>
              <h3 style={{ color: '#e74c3c' }}>{stats.overdueTasks}</h3>
            </div>
          </div>
        )}

        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2>Projects</h2>
            <button
              className="btn btn-success"
              onClick={() => setShowNewProject(true)}
            >
              + New Project
            </button>
          </div>

          {showNewProject && (
            <div className="card" style={{ marginTop: '20px', background: '#f9f9f9' }}>
              <form onSubmit={handleCreateProject}>
                <div className="form-group">
                  <label>Project Name</label>
                  <input
                    type="text"
                    value={newProject.name}
                    onChange={(e) => setNewProject({ ...newProject, name: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Description</label>
                  <textarea
                    value={newProject.description}
                    onChange={(e) => setNewProject({ ...newProject, description: e.target.value })}
                    rows="3"
                  />
                </div>
                <div className="flex">
                  <button type="submit" className="btn btn-primary">Create</button>
                  <button
                    type="button"
                    className="btn"
                    style={{ background: '#ccc', color: '#333' }}
                    onClick={() => setShowNewProject(false)}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          )}

          <div className="projects-grid" style={{ marginTop: '20px' }}>
            {projects.map(project => (
              <div
                key={project._id}
                className="project-card"
                onClick={() => navigate(`/projects/${project._id}`)}
              >
                <h3>{project.name}</h3>
                <p>{project.description}</p>
                <p style={{ fontSize: '12px', color: '#999' }}>
                  Members: {project.members.length + 1}
                </p>
                <p style={{ fontSize: '12px', color: project.status === 'Active' ? '#27ae60' : '#999' }}>
                  {project.status}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="card" style={{ marginTop: '30px' }}>
          <h2>Quick Links</h2>
          <div style={{ marginTop: '15px' }}>
            <button
              className="btn btn-primary"
              onClick={() => navigate('/projects')}
              style={{ marginRight: '10px' }}
            >
              View All Projects
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default DashboardPage;
