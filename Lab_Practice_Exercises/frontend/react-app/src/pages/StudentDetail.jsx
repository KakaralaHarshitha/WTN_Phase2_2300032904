import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api, normalizeStudents } from '../api';
import { useBackend } from '../context/BackendContext';

export default function StudentDetail() {
  const { studentId } = useParams();
  const { mode } = useBackend();
  const [student, setStudent] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    const request = mode === 'spring'
      ? api(`/students/${encodeURIComponent(studentId)}`)
      : api('/students').then(normalizeStudents).then((students) => students.find((item) => String(item.id) === studentId) || null);
    request.then((result) => {
      if (active) {
        setStudent(result);
        if (!result) setError(`Student ${studentId} was not found.`);
      }
    }).catch((requestError) => { if (active) setError(requestError.message); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [mode, studentId]);

  return (
    <section>
      <Link className="back-link" to="/students">← Back to students</Link>
      <div className="page-title-row"><div><p className="eyebrow">STUDENT DIRECTORY · RECORD {studentId}</p><h1>Student profile</h1></div></div>
      {loading && <p className="status-message" role="status">Loading student record…</p>}
      {error && <p className="error-banner" role="alert">{error}</p>}
      {!loading && student && <article className="panel detail-card">
        <div className="avatar">{student.name?.slice(0, 1).toUpperCase() || '?'}</div>
        <div><h2>{student.name}</h2><dl><dt>Student ID</dt><dd>{student.id}</dd><dt>Email</dt><dd>{student.email || 'Not provided by Node API'}</dd><dt>Department</dt><dd>{student.department || '—'}</dd></dl></div>
      </article>}
    </section>
  );
}
