import { NavLink, Navigate, Outlet, Route, Routes, useNavigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { BackendProvider, useBackend } from './context/BackendContext';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Students from './pages/Students';
import StudentDetail from './pages/StudentDetail';
import Courses from './pages/Courses';
import Marks from './pages/Marks';
import Labs from './pages/Labs';

function ProtectedRoute() {
  const { user } = useAuth();
  return user ? <Outlet /> : <Navigate to="/login" replace />;
}

function Layout() {
  const { user, logout } = useAuth();
  const { mode, selectMode } = useBackend();
  const navigate = useNavigate();
  return (
    <div className="app-shell">
      <header className="topbar">
        <NavLink className="brand" to="/">TalentNext <span>React lab</span></NavLink>
        <nav aria-label="Main navigation">
          <NavLink to="/" end>Overview</NavLink>
          <NavLink to="/students">Students</NavLink>
          <NavLink to="/courses">Courses</NavLink>
          <NavLink to="/marks">Marks</NavLink>
          <NavLink to="/labs">Hands-on labs</NavLink>
        </nav>
        <div className="topbar-actions">
          <label className="backend-picker">
            <span>API</span>
            <select aria-label="Select backend" value={mode} onChange={(event) => selectMode(event.target.value)}>
              <option value="spring">Spring Boot</option>
              <option value="capstone">Capstone Gateway</option>
              <option value="node">Node / Express</option>
            </select>
          </label>
          <span className="user-chip">{user?.name} · {user?.role}</span>
          <button className="button-quiet" onClick={() => { logout(); navigate('/login'); }}>Sign out</button>
        </div>
      </header>
      <main className="page-content"><Outlet /></main>
      <footer className="site-footer">React practice portal · Sign-in uses the capstone JWT authentication API.</footer>
    </div>
  );
}

function RoutedApp() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route element={<ProtectedRoute />}>
        <Route element={<Layout />}>
          <Route index element={<Dashboard />} />
          <Route path="students" element={<Students />} />
          <Route path="students/:studentId" element={<StudentDetail />} />
          <Route path="courses" element={<Courses />} />
          <Route path="marks" element={<Marks />} />
          <Route path="labs/*" element={<Labs />} />
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return <AuthProvider><BackendProvider><RoutedApp /></BackendProvider></AuthProvider>;
}
