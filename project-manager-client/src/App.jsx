import { Navigate, Route, Routes } from 'react-router-dom';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import DashboardPage from './pages/DashboardPage';
import ProjectDetailsPage from './pages/ProjectDetailsPage';
import Navbar from './components/Navbar';

function App() {
  const isAuth = !!localStorage.getItem('token');

  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/" element={isAuth ? <DashboardPage /> : <Navigate to="/login" />} />
        <Route path="/projects/:id" element={isAuth ? <ProjectDetailsPage /> : <Navigate to="/login" />} />
      </Routes>
    </>
  );
}

export default App;