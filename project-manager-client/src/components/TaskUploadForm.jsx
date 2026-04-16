import { useState } from 'react';
import api from '../api/api';

function TaskUploadForm({ taskId, onUploaded }) {
  const [file, setFile] = useState(null);
  const [message, setMessage] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!file) {
      setMessage('Выбери файл');
      return;
    }

    const formData = new FormData();
    formData.append('file', file);

    try {
      await api.post(`/tasks/${taskId}/upload`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });

      setMessage('Файл загружен');
      setFile(null);
      onUploaded();
    } catch (error) {
      setMessage(error.response?.data?.message || 'Ошибка загрузки файла');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="upload-form">
      <input
        type="file"
        onChange={(e) => setFile(e.target.files[0])}
      />
      <button type="submit">Загрузить файл</button>
      {message && <p className="upload-message">{message}</p>}
    </form>
  );
}

export default TaskUploadForm;