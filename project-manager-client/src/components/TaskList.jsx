import TaskSubmissionForm from './TaskSubmissionForm';

function TaskList({ tasks, onDelete, onRefresh }) {
  const user = JSON.parse(localStorage.getItem('user'));

  return (
    <div className="grid">
      {tasks.map((task) => (
        <div className="card" key={task.id}>
          <h3>{task.title}</h3>
          <p>{task.description}</p>

          <div className="task-meta">
            <span><strong>Статус:</strong> {task.status}</span>
            <span><strong>Приоритет:</strong> {task.priority}</span>
            <span><strong>Срок:</strong> {task.deadline ? task.deadline.slice(0, 10) : 'Нет'}</span>
          </div>

          {user?.role === 'employee' && (
            <TaskSubmissionForm taskId={task.id} onSubmitted={onRefresh} />
          )}

          {task.submissions && task.submissions.length > 0 && (
            <div className="submissions-block">
              <h4>Ответы по задаче</h4>

              {task.submissions.map((submission) => (
                <div className="submission-card" key={submission.id}>
                  <p>
                    <strong>Сотрудник:</strong> {submission.user_name}
                  </p>

                  {submission.comment && (
                    <p>
                      <strong>Комментарий:</strong> {submission.comment}
                    </p>
                  )}

                  {submission.files && submission.files.length > 0 && (
                    <div className="submission-files">
                      <strong>Файлы:</strong>
                      <ul>
                        {submission.files.map((file) => (
                          <li key={file.id}>
                            <a
                              href={`http://localhost:5000${file.file_path}`}
                              target="_blank"
                              rel="noreferrer"
                            >
                              {file.original_name || 'Открыть файл'}
                            </a>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {user?.role === 'manager' && (
            <button onClick={() => onDelete(task.id)}>Удалить</button>
          )}
        </div>
      ))}
    </div>
  );
}

export default TaskList;