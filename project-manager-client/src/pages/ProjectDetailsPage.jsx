import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import api from '../api/api';
import TaskForm from '../components/TaskForm';
import TaskList from '../components/TaskList';
import AddMemberForm from '../components/AddMemberForm';

function ProjectDetailsPage() {
  const { id } = useParams();
  const [tasks, setTasks] = useState([]);
  const [message, setMessage] = useState('');
  const user = JSON.parse(localStorage.getItem('user'));

  const fetchTasks = async () => {
    try {
      const res = await api.get(`/tasks/project/${id}`);
      setTasks(res.data);
    } catch (error) {
      setMessage(error.response?.data?.message || 'Не удалось загрузить задачи');
    }
  };

  useEffect(() => {
    fetchTasks();
  }, [id]);

  const createTask = async (taskData) => {
    try {
      await api.post('/tasks', { ...taskData, project_id: id });
      setMessage('');
      fetchTasks();
    } catch (error) {
      setMessage(error.response?.data?.message || 'Ошибка создания задачи');
    }
  };

  const deleteTask = async (taskId) => {
    try {
      await api.delete(`/tasks/${taskId}`);
      setMessage('');
      fetchTasks();
    } catch (error) {
      setMessage(error.response?.data?.message || 'Ошибка удаления задачи');
    }
  };

  const addMember = async (email) => {
    try {
      await api.post(`/projects/${id}/members`, { email });
      setMessage('Участник успешно добавлен');
    } catch (error) {
      setMessage(error.response?.data?.message || 'Ошибка при добавлении участника');
    }
  };

  return (
    <div className="page">
      <h1 className="section-title">Задачи проекта</h1>

      {user?.role === 'manager' && <AddMemberForm onAdd={addMember} />}

      <TaskForm onCreate={createTask} />

      {message && <p className="message">{message}</p>}

      <TaskList tasks={tasks} onDelete={deleteTask} onRefresh={fetchTasks} />

      {tasks.length === 0 && (
        <p className="empty-text">Пока нет задач</p>
      )}
    </div>
  );
}

export default ProjectDetailsPage;