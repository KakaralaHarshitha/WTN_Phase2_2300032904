import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, normalizeStudents } from '../api';
import { useAuth } from '../context/AuthContext';
import { useBackend } from '../context/BackendContext';

export default function Dashboard() {
  const { user } = useAuth();
  const { mode } = useBackend();
  const [summary, setSummary] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    const requests = mode !== 'node'
      ? Promise.all([api('/students?page=0&size=100'), api('/courses')])
      : Promise.all([api('/students'), Promise.resolve(null)]);
    requests.then(([studentPayload, coursePayload]) => {
      if (!active) return;
      setSummary({
        students: normalizeStudents(studentPayload).length,
        courses: coursePayload ? coursePayload.length : null,
      });
    }).catch((requestError) => {
      if (active) setError(requestError.message);
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => { active = false; };
  }, [mode]);

  return (
    <section>
      <div className="hero">
        <div>
          <p className="eyebrow">STUDENT MANAGEMENT · REACT CAPSTONE</p>
          <h1>Welcome back, {user.name}</h1>
          <p>Explore the live student portal or open a guided lab to practise React concepts.</p>
          <Link className="button-link" to="/labs">Open the React labs <span aria-hidden="true">→</span></Link>
        </div>
        <div className="hero-mark" aria-hidden="true">R<span>+</span></div>
      </div>
      <div className="section-heading">
        <div><p className="eyebrow">LIVE DATA</p><h2>Portal snapshot</h2></div>
        <Link to="/students">Manage students →</Link>
      </div>
      {loading && <p className="status-message" role="status">Loading data from the selected backend…</p>}
      {error && <p className="error-banner" role="alert">{error}</p>}
      {!loading && !error && summary && (
        <div className="stats-grid">
          <article className="stat-card"><span>Students</span><strong>{summary.students}</strong><small>Loaded from {mode === 'node' ? 'Node / Express' : mode === 'capstone' ? 'Capstone Gateway' : 'Spring Boot'}</small></article>
          {summary.courses !== null
            ? <article className="stat-card"><span>Courses</span><strong>{summary.courses}</strong><small>Spring Boot catalogue</small></article>
            : <article className="stat-card muted"><span>Courses</span><strong>—</strong><small>Not exposed by this Node API</small></article>}
          <article className="stat-card"><span>Current role</span><strong className="role-value">{user.role}</strong><small>Authenticated with the capstone API</small></article>
        </div>
      )}
      <div className="info-note"><strong>Backend setup:</strong> use the API selector in the header to switch between the capstone gateway, Spring monolith, and small Node student API. Choose a URL with <code>VITE_API_BASE_URL</code> for a custom server.</div>
    </section>
  );
}
