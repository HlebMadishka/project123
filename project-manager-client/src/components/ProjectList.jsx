import { Link } from 'react-router-dom';

function ProjectList({ projects, onDelete }) {
  return (
    <div className="grid">
      {projects.map((project) => (
        <div className="card" key={project.id}>
          <h3>{project.title}</h3>
          <p>{project.description}</p>
          <div className="actions">
            <Link to={`/projects/${project.id}`}>Открыть</Link>
            <button onClick={() => onDelete(project.id)}>Удалить</button>
          </div>
        </div>
      ))}
    </div>
  );
}

export default ProjectList;