import { useState } from 'react';

function AddMemberForm({ onAdd }) {
  const [email, setEmail] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!email.trim()) return;

    onAdd(email);
    setEmail('');
  };

  return (
    <form className="card" onSubmit={handleSubmit}>
      <h3>Добавить участника</h3>

      <input
        type="email"
        placeholder="Email сотрудника"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />

      <button type="submit">Добавить</button>
    </form>
  );
}

export default AddMemberForm;