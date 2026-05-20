import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { projectAPI } from '../api';
import '../App.css';

function ProjectsPage({ user, onLogout }) {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    try {
      const { data } = await projectAPI.getAll();
      setProjects(data.projects);
    } catch (err) {
      setError('Failed to load projects');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="loading">Loading projects...</div>;
  }

  return (
    <div>
      <div className="header">
        <div className="header-content">
          <h1>Projects</h1>
          <div className="header-actions">
            <button
              className="btn btn-primary"
              onClick={() => navigate('/dashboard')}
              style={{ marginRight: '10px' }}
            >
              Dashboard
            </button>
            <button className="btn btn-secondary" onClick={onLogout}>Logout</button>
          </div>
        </div>
      </div>

      <div className="container">
        {error && <div className="error">{error}</div>}

        <div className="projects-grid">
          {projects.map(project => (
            <div
              key={project._id}
              className="project-card"
              onClick={() => navigate(`/projects/${project._id}`)}
              style={{ cursor: 'pointer' }}
            >
              <h3>{project.name}</h3>
              <p>{project.description || 'No description'}</p>
              <p style={{ fontSize: '12px', color: '#999', marginTop: '10px' }}>
                Owner: {project.owner.name}
              </p>
              <p style={{ fontSize: '12px', color: '#999' }}>
                Members: {project.members.length + 1}
              </p>
              <span
                style={{
                  display: 'inline-block',
                  padding: '5px 10px',
                  borderRadius: '3px',
                  fontSize: '12px',
                  background: project.status === 'Active' ? '#27ae60' : '#ccc',
                  color: 'white',
                  marginTop: '10px'
                }}
              >
                {project.status}
              </span>
            </div>
          ))}
        </div>

        {projects.length === 0 && (
          <div className="card text-center">
            <p>No projects yet. Create one from the dashboard!</p>
            <button
              className="btn btn-primary"
              onClick={() => navigate('/dashboard')}
              style={{ marginTop: '15px' }}
            >
              Back to Dashboard
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default ProjectsPage;
