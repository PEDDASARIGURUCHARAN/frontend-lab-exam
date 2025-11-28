import { useEffect, useMemo, useState } from 'react';

const STORAGE_KEY = 'facultyList';

export default function FacultyPage() {
  const [facultyList, setFacultyList] = useState([]);
  const [form, setForm] = useState({ name: '', department: '', email: '', phone: '' });
  const [errors, setErrors] = useState({});
  const [query, setQuery] = useState('');
  const [sortBy, setSortBy] = useState('name');
  const [sortDir, setSortDir] = useState('asc');

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        setFacultyList(JSON.parse(saved));
      } catch {
        // ignore parse errors
      }
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(facultyList));
  }, [facultyList]);

  function validate(values) {
    const e = {};
    if (!values.name.trim()) e.name = 'Name is required';
    if (!values.department.trim()) e.department = 'Department is required';
    if (!values.email.trim()) e.email = 'Email is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) e.email = 'Invalid email';
    if (!values.phone.trim()) e.phone = 'Phone is required';
    return e;
  }

  function onChange(ev) {
    const { name, value } = ev.target;
    setForm((f) => ({ ...f, [name]: value }));
  }

  function onSubmit(ev) {
    ev.preventDefault();
    const trimmed = {
      name: form.name.trim(),
      department: form.department.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
    };
    const e = validate(trimmed);
    const emailExists = facultyList.some(
      (f) => f.email.toLowerCase() === trimmed.email.toLowerCase()
    );
    if (emailExists) e.email = 'Email already exists in the directory';

    setErrors(e);
    if (Object.keys(e).length > 0) return;

    const entry = { id: Date.now(), ...trimmed };
    setFacultyList((list) => [entry, ...list]);
    setForm({ name: '', department: '', email: '', phone: '' });
  }

  function remove(id) {
    setFacultyList((list) => list.filter((x) => x.id !== id));
  }

  function changeSort(key) {
    if (sortBy === key) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortBy(key);
      setSortDir('asc');
    }
  }

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return facultyList;
    return facultyList.filter((f) =>
      [f.name, f.department, f.email, f.phone]
        .some((v) => (v || '').toLowerCase().includes(q))
    );
  }, [facultyList, query]);

  const sorted = useMemo(() => {
    const data = [...filtered];
    data.sort((a, b) => {
      const av = (a[sortBy] || '').toString().toLowerCase();
      const bv = (b[sortBy] || '').toString().toLowerCase();
      if (av < bv) return sortDir === 'asc' ? -1 : 1;
      if (av > bv) return sortDir === 'asc' ? 1 : -1;
      return 0;
    });
    return data;
  }, [filtered, sortBy, sortDir]);

  const count = facultyList.length;
  const resultCount = sorted.length;

  function SortIndicator({ col }) {
    if (sortBy !== col) return <span className="sort-indicator">⇅</span>;
    return <span className="sort-indicator">{sortDir === 'asc' ? '↑' : '↓'}</span>;
  }

  return (
    <div className="container">
      <header className="header">
        <h1>KL University Departmental List</h1>
        <p className="muted">Official directory of departments and faculty contacts.</p>
      </header>

      <section className="card">
        <h2>Add Faculty</h2>
        <form className="form" onSubmit={onSubmit}>
          <div className="field">
            <label htmlFor="name">Name</label>
            <input id="name" name="name" value={form.name} onChange={onChange} placeholder="e.g., Dr. Jane Doe" required />
            {errors.name && <span className="error" role="alert">{errors.name}</span>}
          </div>

          <div className="field">
            <label htmlFor="department">Department</label>
            <input id="department" name="department" value={form.department} onChange={onChange} placeholder="e.g., Computer Science" required />
            {errors.department && <span className="error" role="alert">{errors.department}</span>}
          </div>

          <div className="field grid-2">
            <div>
              <label htmlFor="email">Email</label>
              <input id="email" type="email" name="email" value={form.email} onChange={onChange} placeholder="name@university.edu" required />
              {errors.email && <span className="error" role="alert">{errors.email}</span>}
            </div>
            <div>
              <label htmlFor="phone">Phone</label>
              <input id="phone" name="phone" value={form.phone} onChange={onChange} placeholder="e.g., +1 555 123 4567" required />
              {errors.phone && <span className="error" role="alert">{errors.phone}</span>}
            </div>
          </div>

          <div className="actions">
            <button type="submit" aria-label="Save Faculty">Save Faculty</button>
          </div>
        </form>
      </section>

      <section className="card">
        <div className="toolbar">
          <div className="toolbar-left">
            <h2>Faculty Directory</h2>
            <p className="muted">{count} total • {resultCount} shown</p>
          </div>
          <div className="toolbar-right">
            <input
              type="search"
              className="search"
              placeholder="Search by name, department, email, phone"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label="Search faculty"
            />
          </div>
        </div>

        {sorted.length === 0 ? (
          <p className="muted">No matching faculty. Try a different search.</p>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th onClick={() => changeSort('name')} role="button" title="Sort by Name">Name <SortIndicator col="name" /></th>
                  <th onClick={() => changeSort('department')} role="button" title="Sort by Department">Department <SortIndicator col="department" /></th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th className="align-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {sorted.map((f) => (
                  <tr key={f.id}>
                    <td><strong>{f.name}</strong></td>
                    <td><span className="muted">{f.department}</span></td>
                    <td><a href={`mailto:${f.email}`}>{f.email}</a></td>
                    <td><a href={`tel:${f.phone}`}>{f.phone}</a></td>
                    <td className="align-right">
                      <button className="danger" onClick={() => remove(f.id)} aria-label={`Remove ${f.name}`}>Remove</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}