import { useCallback, useEffect, useState } from 'react';
import { api } from '../api';
import { useBackend } from '../context/BackendContext';

const blankForm = { code: '', title: '', credits: '3' };

export default function Courses() {
  const { mode } = useBackend();
  const [courses, setCourses] = useState([]);
  const [form, setForm] = useState(blankForm);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const payload = await api('/courses');
      if (!Array.isArray(payload)) throw new Error('The backend returned an unexpected courses response.');
      setCourses(payload);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (mode !== 'node') load();
    else { setCourses([]); setLoading(false); setError(''); }
  }, [load, mode]);

  const submit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    try {
      const body = mode === 'capstone'
        ? { code: form.code.trim(), title: form.title.trim(), credits: Number(form.credits) }
        : { code: form.code.trim(), title: form.title.trim() };
      await api(editingId ? `/courses/${editingId}` : '/courses', {
        method: editingId ? 'PUT' : 'POST',
        body: JSON.stringify(body),
      });
      setForm(blankForm);
      setEditingId(null);
      await load();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSaving(false);
    }
  };

  const remove = async (course) => {
    if (!window.confirm(`Delete ${course.code} — ${course.title}?`)) return;
    setError('');
    try {
      await api(`/courses/${course.id}`, { method: 'DELETE' });
      await load();
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  return (
    <section>
      <div className="page-title-row"><div><p className="eyebrow">PORTAL · DATA MANAGEMENT</p><h1>Courses</h1><p className="subheading">Manage the course catalogue exposed by Spring Boot.</p></div><span className="backend-badge">{mode === 'capstone' ? 'Capstone Gateway' : 'Spring CRUD'}</span></div>
      {mode === 'node' ? <div className="info-note large-note"><strong>Courses are not available in the Node API.</strong><p>Switch the API selector in the header to Spring Boot to use course CRUD.</p></div> : <>
        <section className="panel form-panel">
          <div className="section-heading compact"><div><h2>{editingId ? 'Edit course' : 'Add a course'}</h2><p>Course code and title are required.</p></div></div>
          <form className="data-form" onSubmit={submit}>
            <label>Course code<input required value={form.code} onChange={(event) => setForm({ ...form, code: event.target.value })} placeholder="e.g. CS204" /></label>
            <label>Course title<input required value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} placeholder="e.g. Web Development" /></label>
            {mode === 'capstone' && <label>Credits<input required type="number" min="1" value={form.credits} onChange={(event) => setForm({ ...form, credits: event.target.value })} /></label>}
            <div className="form-actions"><button disabled={saving}>{saving ? 'Saving…' : editingId ? 'Save changes' : 'Add course'}</button>{editingId && <button className="button-secondary" type="button" onClick={() => { setEditingId(null); setForm(blankForm); }}>Cancel</button>}</div>
          </form>
        </section>
        {error && <p className="error-banner" role="alert">{error}</p>}
        {loading ? <p className="status-message" role="status">Loading courses…</p> : <div className="table-wrap">
          <table><thead><tr><th>Code</th><th>Title</th><th>Actions</th></tr></thead><tbody>
            {courses.map((course) => <tr key={course.id}><td><span className="course-code">{course.code}</span></td><td>{course.title}</td><td className="row-actions"><button className="text-button" onClick={() => { setEditingId(course.id); setForm({ code: course.code, title: course.title, credits: String(course.credits ?? 3) }); }}>Edit</button><button className="text-button danger-text" onClick={() => remove(course)}>Delete</button></td></tr>)}
            {!courses.length && <tr><td className="empty-cell" colSpan="3">No courses yet. Add the first course above.</td></tr>}
          </tbody></table>
        </div>}
      </>}
    </section>
  );
}
