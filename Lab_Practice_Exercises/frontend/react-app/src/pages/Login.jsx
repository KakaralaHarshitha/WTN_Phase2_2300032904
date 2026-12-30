import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    setIsSubmitting(true);
    try {
      await login(username.trim(), password);
      navigate('/', { replace: true });
    } catch (loginError) {
      setError(loginError.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="login-page">
      <form className="login-card" onSubmit={submit}>
        <p className="eyebrow">WIPRO TALENTNEXT · REACT PRACTICAL</p>
        <h1>Welcome to your lab</h1>
        <p className="subheading">Sign in through the Student Management capstone API.</p>
        {error && <p className="error-banner" role="alert">{error}</p>}
        <label>Username<input aria-label="Username" value={username} onChange={(event) => { setUsername(event.target.value); setError(''); }} autoComplete="username" required autoFocus /></label>
        <label>Password<input aria-label="Password" type="password" value={password} onChange={(event) => { setPassword(event.target.value); setError(''); }} autoComplete="current-password" required /></label>
        <button className="wide-button" disabled={isSubmitting}>{isSubmitting ? 'Signing in…' : 'Sign in'}</button>
        <p className="auth-disclaimer">Local learning accounts: admin / admin-dev-only, faculty / faculty-dev-only, or student / student-dev-only. Start the capstone services and gateway first.</p>
      </form>
    </main>
  );
}
