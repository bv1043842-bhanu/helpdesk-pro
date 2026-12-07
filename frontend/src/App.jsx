
import { useEffect, useState } from 'react';
import { api } from './api';

const statuses = ['OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED'];
const priorities = ['LOW', 'MEDIUM', 'HIGH', 'URGENT'];

const emptyForm = {
  title: '',
  description: '',
  requesterName: '',
  requesterEmail: '',
  priority: 'MEDIUM'
};

function Dashboard({ user, onLogout }) {
  const [items, setItems] = useState([]);
  const [stats, setStats] = useState({});
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('ALL');
  const [show, setShow] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);

  async function load() {
    setLoading(true);
    setError('');
    try {
      const [tickets, summary] = await Promise.all([
        api.list(),
        api.stats()
      ]);
      setItems(tickets);
      setStats(summary);
    } catch (e) {
      setError(e.message + ' — check backend and MySQL are running.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  function openCreate() {
    setEditingId(null);
    setForm({ ...emptyForm });
    setShow(true);
  }

  function openEdit(ticket) {
    setEditingId(ticket.id);
    setForm({
      title: ticket.title,
      description: ticket.description,
      requesterName: ticket.requesterName,
      requesterEmail: ticket.requesterEmail,
      priority: ticket.priority
    });
    setShow(true);
  }

  function closeForm() {
    setShow(false);
    setEditingId(null);
    setForm({ ...emptyForm });
  }

  async function submit(e) {
    e.preventDefault();
    setSaving(true);
    setError('');

    try {
      if (editingId === null) {
        await api.create(form);
      } else {
        await api.update(editingId, form);
      }
      closeForm();
      await load();
    } catch (e) {
      setError(e.message);
    } finally {
      setSaving(false);
    }
  }

  async function change(id, status) {
    setError('');
    try {
      await api.status(id, status);
      await load();
    } catch (e) {
      setError(e.message);
    }
  }

  async function remove(id) {
    if (!window.confirm(`Delete ticket #${id}? This cannot be undone.`)) {
      return;
    }
    setError('');
    try {
      await api.remove(id);
      await load();
    } catch (e) {
      setError(e.message);
    }
  }

  const rows = items.filter(ticket =>
    (filter === 'ALL' || ticket.status === filter) &&
    `${ticket.title} ${ticket.requesterName} ${ticket.requesterEmail}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const label = value =>
    value.replaceAll('_', ' ').toLowerCase()
      .replace(/\b\w/g, char => char.toUpperCase());

  return (
    <div className="layout">
      <aside>
        <div className="logo">◈ <b>HelpDesk<span>-Pro</span></b></div>
        <p className="navhead">WORKSPACE</p>
        <div className="nav active">▦ &nbsp; Overview</div>
        <div className="aside-note">
          <b>Support workspace</b>
          <p>Manage incoming requests and track resolution progress.</p>
        </div>
        <small className="aside-foot">JAVA · REACT · MYSQL</small>
      </aside>

      <main>
        <header>
          <span>Workspace / <b>Overview</b> · {user.name} ({user.role})</span>
          <div style={{display:"flex",gap:8}}><button className="light" onClick={load}>↻ Refresh</button><button className="light" onClick={onLogout}>Sign out</button></div>
        </header>

        <section>
          <div className="intro">
            <div>
              <small>SUPPORT OPERATIONS</small>
              <h1>Help requests, <em>under control.</em></h1>
              <p>Review your queue, prioritize issues, and keep requesters informed.</p>
            </div>
            <button onClick={openCreate}>＋ Create ticket</button>
          </div>

          {error && <div className="error">{error}</div>}

          <div className="cards">
            {[
              ['Total tickets', stats.total ?? 0, 'All requests'],
              ['Open', stats.open ?? 0, 'Waiting for action'],
              ['In progress', stats.inProgress ?? 0, 'Being handled'],
              ['Resolved', stats.resolved ?? 0, 'Successfully handled'],
              ['Closed', stats.closed ?? 0, 'Closed requests']
            ].map(([name, value, description]) => (
              <div className="card" key={name}>
                <small>{name}</small>
                <strong>{value}</strong>
                <span>{description}</span>
              </div>
            ))}
          </div>

          <div className="panel">
            <div className="panelhead">
              <div>
                <h2>Recent tickets</h2>
                <p>Manage and update support requests.</p>
              </div>
              <div className="tools">
                <input
                  placeholder="Search tickets..."
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                />
                <select value={filter} onChange={e => setFilter(e.target.value)}>
                  <option value="ALL">All statuses</option>
                  {statuses.map(status => (
                    <option key={status} value={status}>{label(status)}</option>
                  ))}
                </select>
              </div>
            </div>

            {loading ? (
              <div className="empty">Loading tickets…</div>
            ) : rows.length === 0 ? (
              <div className="empty">No tickets found. Create a ticket to get started.</div>
            ) : (
              <div className="tablewrap">
                <table>
                  <thead>
                    <tr>
                      <th>Ticket</th>
                      <th>Requester</th>
                      <th>Priority</th>
                      <th>Status</th>
                      <th>Created</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map(ticket => (
                      <tr key={ticket.id}>
                        <td>
                          <b>#{ticket.id} · {ticket.title}</b>
                          <small>{ticket.description}</small>
                        </td>
                        <td>
                          {ticket.requesterName}
                          <small>{ticket.requesterEmail}</small>
                        </td>
                        <td>
                          <span className={`pill ${ticket.priority.toLowerCase()}`}>
                            {label(ticket.priority)}
                          </span>
                        </td>
                        <td>
                          <select
                            className="status"
                            value={ticket.status}
                            onChange={e => change(ticket.id, e.target.value)}
                          >
                            {statuses.map(status => (
                              <option key={status} value={status}>{label(status)}</option>
                            ))}
                          </select>
                        </td>
                        <td>
                          {ticket.createdAt
                            ? new Date(ticket.createdAt).toLocaleDateString()
                            : '—'}
                        </td>
                        <td>
                          <button
                            type="button"
                            className="light"
                            onClick={() => openEdit(ticket)}
                          >
                            Edit
                          </button>
                          {user.role === 'ADMIN' && <button
                            type="button"
                            className="delete"
                            onClick={() => remove(ticket.id)}
                            title="Delete"
                          >×</button>}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            <div className="footrow">
              Showing {rows.length} of {items.length} tickets
              <span>Live data from MySQL</span>
            </div>
          </div>

          <footer>HELPDESK-PRO · LOCAL DEVELOPMENT STARTER</footer>
        </section>
      </main>

      {show && (
        <div className="overlay">
          <form className="modal" onSubmit={submit}>
            <div className="modalhead">
              <div>
                <small>{editingId === null ? 'NEW REQUEST' : 'UPDATE REQUEST'}</small>
                <h2>{editingId === null ? 'Create a ticket' : `Edit ticket #${editingId}`}</h2>
              </div>
              <button type="button" className="close" onClick={closeForm}>×</button>
            </div>

            <label>
              Title
              <input
                required
                maxLength="150"
                value={form.title}
                onChange={e => setForm({ ...form, title: e.target.value })}
              />
            </label>

            <label>
              Description
              <textarea
                required
                maxLength="5000"
                rows="4"
                value={form.description}
                onChange={e => setForm({ ...form, description: e.target.value })}
              />
            </label>

            <div className="two">
              <label>
                Requester name
                <input
                  required
                  maxLength="120"
                  value={form.requesterName}
                  onChange={e => setForm({ ...form, requesterName: e.target.value })}
                />
              </label>
              <label>
                Requester email
                <input
                  required
                  type="email"
                  maxLength="180"
                  value={form.requesterEmail}
                  onChange={e => setForm({ ...form, requesterEmail: e.target.value })}
                />
              </label>
            </div>

            <label>
              Priority
              <select
                value={form.priority}
                onChange={e => setForm({ ...form, priority: e.target.value })}
              >
                {priorities.map(priority => (
                  <option key={priority} value={priority}>{label(priority)}</option>
                ))}
              </select>
            </label>

            <div className="actions">
              <button type="button" className="light" onClick={closeForm}>
                Cancel
              </button>
              <button type="submit" disabled={saving}>
                {saving ? 'Saving…' : editingId === null ? 'Create ticket' : 'Save changes'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}


function AuthScreen({ onAuthenticated }) {
  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault(); setBusy(true); setError('');
    try {
      const result = mode === 'login'
        ? await api.login({ email, password })
        : await api.register({ name, email, password });
      sessionStorage.setItem('helpdesk_token', result.token);
      const user = { id: result.id, name: result.name, email: result.email, role: result.role };
      sessionStorage.setItem('helpdesk_user', JSON.stringify(user));
      onAuthenticated(user);
    } catch (e) { setError(e.message); }
    finally { setBusy(false); }
  }

  return <div className="auth-page"><form className="auth-card" onSubmit={submit}>
    <div className="logo">◈ <b>HelpDesk<span>-Pro</span></b></div>
    <small>SUPPORT OPERATIONS</small>
    <h1>{mode === 'login' ? 'Welcome back' : 'Create your account'}</h1>
    <p>{mode === 'login' ? 'Sign in to manage your support workspace.' : 'New accounts are assigned the Agent role.'}</p>
    {error && <div className="error">{error}</div>}
    {mode === 'register' && <label>Full name<input required maxLength="120" value={name} onChange={e=>setName(e.target.value)} /></label>}
    <label>Email<input required type="email" maxLength="180" value={email} onChange={e=>setEmail(e.target.value)} /></label>
    <label>Password<input required type="password" minLength="8" maxLength="100" value={password} onChange={e=>setPassword(e.target.value)} /></label>
    <button type="submit" disabled={busy}>{busy ? 'Please wait…' : mode === 'login' ? 'Sign in' : 'Register'}</button>
    <button type="button" className="light auth-switch" onClick={()=>{setMode(mode==='login'?'register':'login');setError('')}}>
      {mode === 'login' ? 'Create an Agent account' : 'Already have an account? Sign in'}
    </button>
  </form></div>;
}

export default function App() {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(sessionStorage.getItem('helpdesk_user') || 'null'); } catch { return null; }
  });
  useEffect(() => {
    const clear = () => setUser(null);
    window.addEventListener('helpdesk:unauthorized', clear);
    return () => window.removeEventListener('helpdesk:unauthorized', clear);
  }, []);
  function logout() {
    sessionStorage.removeItem('helpdesk_token');
    sessionStorage.removeItem('helpdesk_user');
    setUser(null);
  }
  return user && sessionStorage.getItem('helpdesk_token')
    ? <Dashboard user={user} onLogout={logout} />
    : <AuthScreen onAuthenticated={setUser} />;
}
