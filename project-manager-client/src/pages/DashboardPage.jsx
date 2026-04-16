import { useEffect, useState } from 'react';
import api from '../api/api';
import ProjectForm from '../components/ProjectForm';
import ProjectList from '../components/ProjectList';

function DashboardPage() {
  const [projects, setProjects] = useState([]);
  const [message, setMessage] = useState('');

  const fetchProjects = async () => {
    try {
      const res = await api.get('/projects');
      setProjects(res.data);
    } catch (error) {
      setMessage('Не удалось загрузить проекты');
    }
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  const createProject = async (projectData) => {
    try {
      await api.post('/projects', projectData);
      fetchProjects();
    } catch (error) {
      setMessage(error.response?.data?.message || 'Ошибка создания проекта');
    }
  };

  const deleteProject = async (id) => {
    try {
      await api.delete(`/projects/${id}`);
      fetchProjects();
    } catch (error) {
      setMessage(error.response?.data?.message || 'Ошибка удаления проекта');
    }
  };

  return (
    <div className="page">
      <h1 className="section-title">Мои проекты</h1>

      <ProjectForm onCreate={createProject} />

      {message && <p className="message">{message}</p>}

      <ProjectList projects={projects} onDelete={deleteProject} />

      {projects.length === 0 && (
        <p className="empty-text">Пока нет ни одного проекта</p>
      )}
    </div>
  );
}

export default DashboardPage;