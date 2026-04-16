import { useState } from 'react';
import api from '../api/api';

function TaskSubmissionForm({ taskId, onSubmitted }) {
  const [comment, setComment] = useState('');
  const [files, setFiles] = useState([]);
  const [message, setMessage] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();

    const formData = new FormData();
    formData.append('comment', comment);

    for (let i = 0; i < files.length; i++) {
      formData.append('files', files[i]);
    }

    try {
      await api.post(`/tasks/${taskId}/submissions`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });

      setMessage('Ответ отправлен');
      setComment('');
      setFiles([]);
      onSubmitted();
    } catch (error) {
      setMessage(error.response?.data?.message || 'Ошибка отправки');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="submission-form">
      <textarea
        placeholder="Комментарий или отчёт по выполнению задачи"
        value={comment}
        onChange={(e) => setComment(e.target.value)}
      />

      <input
        type="file"
        multiple
        onChange={(e) => setFiles(e.target.files)}
      />

      <button type="submit">Отправить ответ</button>

      {message && <p className="upload-message">{message}</p>}
    </form>
  );
}

export default TaskSubmissionForm;