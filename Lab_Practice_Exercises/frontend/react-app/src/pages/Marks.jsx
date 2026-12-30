import { useEffect, useState } from 'react';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';
import { useBackend } from '../context/BackendContext';

const emptyForm = { studentId: '', courseId: '', assessment: '', score: '', maxScore: '100' };

export default function Marks() {
  const { mode } = useBackend();
  const { user } = useAuth();
  const isStaff = user.role === 'ADMIN' || user.role === 'FACULTY';
  const [marks, setMarks] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const loadMarks = async () => {
    if (mode === 'node') return;
    setLoading(true);
    setError('');
    try {
      const path = isStaff ? '/marks' : `/marks/student/${encodeURIComponent(user.studentId)}`;
      const payload = await api(path);
      if (!Array.isArray(payload)) throw new Error('The backend returned an unexpected marks response.');
      setMarks(payload);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMarks();
  }, [mode, user.role, user.studentId]);

  const submit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError('');
    const request = {
      studentId: Number(form.studentId),
      courseId: Number(form.courseId),
      assessment: form.assessment.trim(),
      score: Number(form.score),
      maxScore: Number(form.maxScore),
    };
    try {
      await api(editingId ? `/marks/${editingId}` : '/marks', {
        method: editingId ? 'PUT' : 'POST',
        body: JSON.stringify(request),
      });
      setForm(emptyForm);
      setEditingId(null);
      await loadMarks();
    } catch (requestError) {
      setError(requestError.message);
      setLoading(false);
    }
  };

  const edit = (mark) => {
    setEditingId(mark.id);
    setForm({
      studentId: String(mark.studentId),
      courseId: String(mark.courseId),
      assessment: mark.assessment,
      score: String(mark.score),
      maxScore: String(mark.maxScore),
    });
  };

  const remove = async (markId) => {
    setLoading(true);
    setError('');
    try {
      await api(`/marks/${markId}`, { method: 'DELETE' });
      await loadMarks();
    } catch (requestError) {
      setError(requestError.message);
      setLoading(false);
    }
  };

  if (mode === 'node') {
    return <section><div className="page-title-row"><div><p className="eyebrow">PORTAL · ACADEMIC RECORDS</p><h1>Marks</h1></div></div><div className="info-note large-note"><strong>Marks are not exposed by the Node API.</strong><p>Switch to the capstone gateway or Spring Boot to use marks operations.</p></div></section>;
  }

  return (
    <section>
      <div className="page-title-row"><div><p className="eyebrow">PORTAL · ACADEMIC RECORDS</p><h1>Marks</h1><p className="subheading">{isStaff ? 'Create, update, and remove marks.' : 'View your own marks.'}</p></div><span className="backend-badge">{mode === 'capstone' ? 'Capstone Gateway' : 'Spring Boot'}</span></div>
      {isStaff && <section className="panel form-panel">
        <h2>{editingId ? `Update mark #${editingId}` : 'Record a mark'}</h2>
        <form className="data-form" onSubmit={submit}>
          <label>Student ID<input required type="number" min="1" value={form.studentId} onChange={(event) => setForm({ ...form, studentId: event.target.value })} /></label>
          <label>Course ID<input required type="number" min="1" value={form.courseId} onChange={(event) => setForm({ ...form, courseId: event.target.value })} /></label>
          <label>Assessment<input required maxLength="80" value={form.assessment} onChange={(event) => setForm({ ...form, assessment: event.target.value })} /></label>
          <label>Score<input required type="number" min="0" value={form.score} onChange={(event) => setForm({ ...form, score: event.target.value })} /></label>
          <label>Maximum score<input required type="number" min="1" value={form.maxScore} onChange={(event) => setForm({ ...form, maxScore: event.target.value })} /></label>
          <div className="form-actions"><button disabled={loading}>{editingId ? 'Save changes' : 'Record mark'}</button>{editingId && <button type="button" className="button-quiet" onClick={() => { setEditingId(null); setForm(emptyForm); }}>Cancel</button>}</div>
        </form>
      </section>}
      {error && <p className="error-banner" role="alert">{error}</p>}
      {loading && <p className="status-message" role="status">Loading marks…</p>}
      <div className="table-wrap"><table><thead><tr><th>Student</th><th>Course</th><th>Assessment</th><th>Score</th>{isStaff && <th>Actions</th>}</tr></thead><tbody>
        {marks.map((mark) => <tr key={mark.id}><td>{mark.studentId}</td><td>{mark.courseId}</td><td>{mark.assessment}</td><td><strong>{mark.score}</strong> / {mark.maxScore}</td>{isStaff && <td><button className="button-quiet" onClick={() => edit(mark)}>Edit</button> <button className="button-quiet" onClick={() => remove(mark.id)}>Delete</button></td>}</tr>)}
        {!loading && !marks.length && <tr><td className="empty-cell" colSpan={isStaff ? 5 : 4}>No marks found.</td></tr>}
      </tbody></table></div>
    </section>
  );
}
