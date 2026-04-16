import { useState } from 'react';

function TaskForm({ onCreate }) {
  const [form, setForm] = useState({
    title: '',
    description: '',
    status: 'todo',
    priority: 'medium',
    deadline: ''
  });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!form.title.trim()) return;

    onCreate(form);
    setForm({
      title: '',
      description: '',
      status: 'todo',
      priority: 'medium',
      deadline: ''
    });
  };

  return (
    <form className="card" onSubmit={handleSubmit}>
      <h3>Добавить задачу</h3>

      <input
        name="title"
        type="text"
        placeholder="Название задачи"
        value={form.title}
        onChange={handleChange}
      />

      <textarea
        name="description"
        placeholder="Описание задачи"
        value={form.description}
        onChange={handleChange}
      />

      <select name="status" value={form.status} onChange={handleChange}>
        <option value="todo">To do</option>
        <option value="in_progress">In progress</option>
        <option value="done">Done</option>
      </select>

      <select name="priority" value={form.priority} onChange={handleChange}>
        <option value="low">Низкий</option>
        <option value="medium">Средний</option>
        <option value="high">Высокий</option>
      </select>

      <input
        name="deadline"
        type="date"
        value={form.deadline}
        onChange={handleChange}
      />

      <button type="submit">Добавить</button>
    </form>
  );
}

export default TaskForm;