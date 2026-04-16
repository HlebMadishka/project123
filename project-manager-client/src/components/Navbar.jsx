import { Link, useNavigate } from 'react-router-dom';

function Navbar() {
  const navigate = useNavigate();
  const isAuth = !!localStorage.getItem('token');
  const user = JSON.parse(localStorage.getItem('user'));

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <Link to="/">Project Manager</Link>

      <div>
        {isAuth && user && (
          <span>
            {user.name} ({user.role})
          </span>
        )}

        {!isAuth ? (
          <>
            <Link to="/login">Вход</Link>
            <Link to="/register">Регистрация</Link>
          </>
        ) : (
          <button onClick={logout}>Выйти</button>
        )}
      </div>
    </nav>
  );
}

export default Navbar;