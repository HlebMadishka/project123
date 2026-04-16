import { useState } from 'react';

function ProjectForm({ onCreate }) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!title.trim()) return;

    onCreate({ title, description });
    setTitle('');
    setDescription('');
  };

  return (
    <form className="card" onSubmit={handleSubmit}>
      <h3>Создать проект</h3>
      <input
        type="text"
        placeholder="Название проекта"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
      />
      <textarea
        placeholder="Описание проекта"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
      />
      <button type="submit">Создать</button>
    </form>
  );
}

export default ProjectForm;