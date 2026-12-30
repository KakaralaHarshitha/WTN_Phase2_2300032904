import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, normalizeStudents } from '../api';
import { useBackend } from '../context/BackendContext';

const blankForm = { name: '', email: '', department: '' };

export default function Students() {
  const { mode } = useBackend();
  const supportsCrud = mode !== 'node';
  const [students, setStudents] = useState([]);
  const [form, setForm] = useState(blankForm);
  const [editingId, setEditingId] = useState(null);
  const [query, setQuery] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const requestId = useRef(0);

  const load = useCallback(async (searchTerm = '') => {
    const currentRequestId = ++requestId.current;
    setLoading(true);
    setError('');
    try {
      const endpoint = mode === 'spring' && searchTerm.trim()
        ? `/students/search?q=${encodeURIComponent(searchTerm.trim())}`
        : mode === 'spring' ? '/students?page=0&size=100&sort=name' : '/students';
      const payload = await api(endpoint);
      if (currentRequestId === requestId.current) setStudents(normalizeStudents(payload));
    } catch (requestError) {
      if (currentRequestId === requestId.current) setError(requestError.message);
    } finally {
      if (currentRequestId === requestId.current) setLoading(false);
    }
  }, [mode]);

  useEffect(() => { load(query); }, [load, query]);

  const visibleStudents = useMemo(() => students.filter((student) => {
    const term = query.trim().toLowerCase();
    return mode === 'spring' || !term || [student.name, student.email, student.department]
      .some((value) => String(value || '').toLowerCase().includes(term));
  }), [students, query, mode]);

  const startEditing = (student) => {
    setEditingId(student.id);
    setForm({ name: student.name || '', email: student.email || '', department: student.department || '' });
    document.getElementById('student-form')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const cancelEditing = () => {
    setEditingId(null);
    setForm(blankForm);
  };

  const submit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    const body = mode === 'spring'
      ? form
      : mode === 'capstone'
        ? { name: form.name.trim(), email: form.email.trim() }
        : { name: form.name.trim(), department: form.department.trim() };
    try {
      await api(editingId ? `/students/${editingId}` : '/students', {
        method: editingId ? 'PUT' : 'POST',
        body: JSON.stringify(body),
      });
      cancelEditing();
      await load(query);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSaving(false);
    }
  };

  const remove = async (student) => {
    if (!window.confirm(`Delete ${student.name}?`)) return;
    setError('');
    try {
      await api(`/students/${student.id}`, { method: 'DELETE' });
      await load(query);
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  return (
    <section>
      <div className="page-title-row">
        <div><p className="eyebrow">PORTAL · DATA MANAGEMENT</p><h1>Students</h1><p className="subheading">Create, search and maintain student records.</p></div>
        <span className="backend-badge">{mode === 'spring' ? 'Spring CRUD' : mode === 'capstone' ? 'Capstone Gateway' : 'Node integration'}</span>
      </div>
      <section className="panel form-panel" id="student-form">
        <div className="section-heading compact"><div><h2>{editingId ? 'Edit student' : 'Add a student'}</h2><p>{mode === 'spring' ? 'Required fields are validated before the API request.' : mode === 'capstone' ? 'The capstone requires a name and email address.' : 'The Node API accepts a name and optional department.'}</p></div></div>
        <form className="data-form" onSubmit={submit}>
          <label>Name <input required minLength="2" maxLength="100" autoComplete="name" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} placeholder="e.g. Maya Chen" /></label>
          {mode !== 'node' && <label>Email <input required type="email" autoComplete="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} placeholder="maya@example.com" /></label>}
          {mode !== 'capstone' && <label>Department <input required value={form.department} onChange={(event) => setForm({ ...form, department: event.target.value })} placeholder="e.g. Computer Science" /></label>}
          <div className="form-actions"><button disabled={saving}>{saving ? 'Saving…' : editingId ? 'Save changes' : 'Add student'}</button>{editingId && <button className="button-secondary" type="button" onClick={cancelEditing}>Cancel</button>}</div>
        </form>
      </section>

      <div className="section-heading list-heading"><div><h2>Student directory</h2><p>{visibleStudents.length} record{visibleStudents.length === 1 ? '' : 's'} shown{mode === 'node' && query.trim() ? ' · filtered in this browser' : ''}</p></div><label className="search-field"><span>Search</span><input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Name, email or department" /></label></div>
      {error && <p className="error-banner" role="alert">{error}</p>}
      {loading ? <p className="status-message" role="status">Loading students…</p> : (
        <div className="table-wrap">
          <table><thead><tr><th>Student</th><th>Email</th><th>Department</th><th>Actions</th></tr></thead>
            <tbody>{visibleStudents.map((student) => <tr key={student.id}>
              <td><Link className="student-link" to={`/students/${student.id}`}>{student.name}</Link><small className="table-id">ID {student.id}</small></td>
              <td>{student.email || <span className="not-provided">Not provided by Node API</span>}</td><td>{student.department || '—'}</td>
              <td className="row-actions">{supportsCrud && <><button className="text-button" onClick={() => startEditing(student)}>Edit</button><button className="text-button danger-text" onClick={() => remove(student)}>Delete</button></>}</td>
            </tr>)}
            {!visibleStudents.length && <tr><td colSpan="4" className="empty-cell">{students.length ? 'No students match your search.' : 'No students yet. Add the first student above.'}</td></tr>}
            </tbody>
          </table>
        </div>
      )}
      {mode === 'node' && <p className="info-note">Node / Express supports student list and create only. Search is filtered in this browser. Update, delete, courses, marks and server-side search are available through the Spring Boot API.</p>}
    </section>
  );
}
