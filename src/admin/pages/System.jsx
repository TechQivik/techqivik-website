import { useCallback, useEffect, useState } from 'react';
import * as A from '../api.js';
import { Button, Card, Empty, I, Modal, Status, Switch, ago, dateTime, useConfirm, useToast } from '../ui.jsx';

/* ---------- chat, AI and email ---------- */
export function SettingsPage() {
  const [d, setD] = useState(null);
  const [s, setS] = useState(null);
  const [busy, setBusy] = useState('');
  const [result, setResult] = useState({});
  const toast = useToast();
  const load = useCallback(() => A.get('/settings').then((r) => { setD(r); setS(r.settings); }).catch((e) => toast(e.message, 'error')), [toast]);
  useEffect(() => { load(); }, [load]);
  if (!d || !s) return <p className="muted">Loading</p>;
  const dirty = JSON.stringify(s) !== JSON.stringify(d.settings);
  const set = (k) => (v) => setS({ ...s, [k]: v });
  const num = (k, label, help) => <div className="f f-short"><label htmlFor={`s-${k}`}>{label}</label><input id={`s-${k}`} type="number" value={s[k]} onChange={(e) => set(k)(Number(e.target.value))} /><small className="help">{help}</small></div>;
  const save = async () => { setBusy('save'); try { await A.put('/settings', { data: s }); toast('Settings saved'); load(); } catch (e) { toast(e.message, 'error'); } finally { setBusy(''); } };
  const test = async (what) => {
    setBusy(what); setResult({ ...result, [what]: null });
    try {
      const r = await A.post(what === 'email' ? '/test-email' : '/test-ai');
      setResult({ ...result, [what]: { ok: true, text: what === 'email' ? `Test email sent to ${r.to}. Check the inbox and the Spam folder.` : `The AI answered: “${r.reply}”` } });
    } catch (e) { setResult({ ...result, [what]: { ok: false, text: e.message } }); }
    setBusy(''); load();
  };
  const logList = (rows) => (rows.length ? <ul className="log">{rows.map((l, i) => <li key={i} className={l.ok ? '' : 'bad'}><small>{dateTime(l.at)}</small>{l.text}</li>)}</ul> : <p className="muted">Nothing yet.</p>);

  return (
    <div className="settings">
      <Card title="Email" desc="Website enquiries and chat alerts are sent from your Hostinger mailbox." actions={<Status ok={d.status.email}>{d.status.email ? 'Ready' : 'Needs setup'}</Status>}>
        {!d.status.email && <p className="note">Add <b>SMTP_PASS</b> (the password of {d.status.mailUser}) in the Hostinger environment variables, then restart the app.</p>}
        <div className="f"><label htmlFor="s-notify">Send alerts to</label><input id="s-notify" type="email" value={s.notifyEmail} onChange={(e) => set('notifyEmail')(e.target.value)} /><small className="help">Enquiries and new chats are emailed here. Sent through {d.status.smtpHost} as {d.status.mailUser}.</small></div>
        <div className="row"><Button icon="mail" busy={busy === 'email'} onClick={() => test('email')} disabled={dirty}>Send a test email</Button>{dirty && <small className="muted">Save first to test the new address.</small>}</div>
        {result.email && <p className={result.email.ok ? 'ok-msg' : 'err'} role="status">{result.email.text}</p>}
        <details><summary>Recent email log</summary>{logList(d.mailLog)}</details>
      </Card>
      <Card title="AI assistant" desc="Answers website chats when no one from the team replies in time." actions={<Status ok={d.status.ai}>{d.status.ai ? `Ready (${d.status.model})` : 'Needs setup'}</Status>}>
        {!d.status.ai && <p className="note">Add <b>ANTHROPIC_API_KEY</b> in the Hostinger environment variables. Until then, visitors get a polite holding reply.</p>}
        <Switch id="s-ai" checked={s.aiEnabled} onChange={set('aiEnabled')} label="Let the AI answer chats" />
        <div className="f"><label htmlFor="s-notes">Extra facts for the AI</label><textarea id="s-notes" rows={4} value={s.aiNotes} placeholder="For example: office hours, demo booking steps, offers you want it to mention." onChange={(e) => set('aiNotes')(e.target.value)} /><small className="help">The AI already knows everything on the website, including Smart School AI plans and prices.</small></div>
        <div className="row"><Button icon="cpu" busy={busy === 'ai'} onClick={() => test('ai')}>Test the AI</Button></div>
        {result.ai && <p className={result.ai.ok ? 'ok-msg' : 'err'} role="status">{result.ai.text}</p>}
        <details><summary>Recent AI errors</summary>{logList(d.aiLog)}</details>
      </Card>
      <Card title="Live chat timing" desc="How long the AI waits for a person on the Live chats page.">
        <div className="fields">
          <div className="fw-half">{num('teamWait', 'Wait for the team (seconds)', 'When someone is on the Live chats page.')}</div>
          <div className="fw-half">{num('seenWait', 'Wait after a chat is opened (seconds)', 'Once a team member has opened it.')}</div>
          <div className="fw-half">{num('takeover', 'AI stays quiet after a team reply (minutes)', 'So it does not talk over you.')}</div>
        </div>
      </Card>
      <div className={`savebar ${dirty ? 'dirty' : ''}`}>
        <p>{dirty ? <><i className="dot" />Unsaved settings</> : 'Settings are saved'}</p>
        <div className="row">{dirty && <Button onClick={() => setS(d.settings)}>Discard</Button>}<Button kind="primary" busy={busy === 'save'} disabled={!dirty} onClick={save}>Save settings</Button></div>
      </div>
    </div>
  );
}

/* ---------- admin users ---------- */
const ROLES = [['owner', 'Owner', 'Everything, including users, settings and activity'], ['editor', 'Editor', 'Website content, images, chats and enquiries'], ['support', 'Support', 'Chats and enquiries only']];

function UserModal({ user, onClose, onSaved }) {
  const [f, setF] = useState({ name: user?.name || '', email: user?.email || '', role: user?.role || 'editor', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const save = async () => {
    setBusy(true); setError('');
    try {
      if (user) await A.patch(`/users/${user.id}`, { name: f.name, role: f.role, ...(f.password ? { password: f.password } : {}) });
      else await A.post('/users', f);
      onSaved(user ? 'User updated' : `${f.name} can now sign in`);
    } catch (e) { setError(e.message); } finally { setBusy(false); }
  };
  return (
    <Modal title={user ? `Edit ${user.name}` : 'Add an admin user'} onClose={onClose} footer={<><Button onClick={onClose}>Cancel</Button><Button kind="primary" busy={busy} onClick={save}>{user ? 'Save' : 'Add user'}</Button></>}>
      <div className="f"><label htmlFor="u-name">Name</label><input id="u-name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></div>
      <div className="f"><label htmlFor="u-email">Email (used to sign in)</label><input id="u-email" type="email" value={f.email} disabled={Boolean(user)} onChange={(e) => setF({ ...f, email: e.target.value })} /></div>
      <fieldset className="roles"><legend>Role</legend>
        {ROLES.map(([v, t, d]) => <label key={v} className={f.role === v ? 'on' : ''}><input type="radio" name="role" value={v} checked={f.role === v} onChange={() => setF({ ...f, role: v })} /><b>{t}</b><small>{d}</small></label>)}
      </fieldset>
      <div className="f"><label htmlFor="u-pw">{user ? 'New password (leave empty to keep)' : 'Password (at least 10 characters)'}</label><input id="u-pw" type="password" autoComplete="new-password" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} /><small className="help">Share it with them in person or by phone, not by email.</small></div>
      {error && <p className="err" role="alert">{error}</p>}
    </Modal>
  );
}

export function UsersPage({ me }) {
  const [users, setUsers] = useState(null);
  const [edit, setEdit] = useState(null);
  const toast = useToast();
  const confirm = useConfirm();
  const load = useCallback(() => A.get('/users').then((r) => setUsers(r.users)).catch((e) => toast(e.message, 'error')), [toast]);
  useEffect(() => { load(); }, [load]);
  const act = async (u, body, msg) => { try { await A.patch(`/users/${u.id}`, body); toast(msg); load(); } catch (e) { toast(e.message, 'error'); } };
  const remove = async (u) => {
    if (!(await confirm({ title: `Remove ${u.name}?`, text: `${u.email} will no longer be able to sign in. This cannot be undone.`, confirm: 'Remove', danger: true }))) return;
    try { await A.del(`/users/${u.id}`); toast('User removed'); load(); } catch (e) { toast(e.message, 'error'); }
  };
  return (
    <Card title="Admin users" desc="People who can sign in to this admin panel." actions={<Button kind="primary" icon="plus" onClick={() => setEdit('new')}>Add user</Button>}>
      {!users ? <p className="muted">Loading</p> : (
        <table className="table">
          <thead><tr><th>Name</th><th>Role</th><th className="hide-sm">Last sign-in</th><th><span className="sr">Actions</span></th></tr></thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id} className={u.active ? '' : 'off'}>
                <td><b>{u.name}{u.id === me.id && <span className="pill p-you">you</span>}</b><small>{u.email}</small></td>
                <td><span className={`pill p-${u.role}`}>{u.role}</span>{!u.active && <span className="pill p-closed">deactivated</span>}</td>
                <td className="hide-sm"><small>{u.lastLoginAt ? ago(u.lastLoginAt) : 'Never'}</small></td>
                <td className="acts">
                  <Button kind="ghost" onClick={() => setEdit(u)}>Edit</Button>
                  {u.id !== me.id && <Button kind="ghost" onClick={() => act(u, { active: !u.active }, u.active ? 'Deactivated and signed out' : 'Activated')}>{u.active ? 'Deactivate' : 'Activate'}</Button>}
                  {u.id !== me.id && <Button kind="ghost-danger" icon="trash" aria-label={`Remove ${u.name}`} onClick={() => remove(u)} />}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {edit && <UserModal user={edit === 'new' ? null : edit} onClose={() => setEdit(null)} onSaved={(m) => { toast(m); setEdit(null); load(); }} />}
    </Card>
  );
}

/* ---------- activity ---------- */
const TYPES = [['', 'All'], ['admin', 'Changes'], ['login', 'Sign-ins'], ['mail', 'Email'], ['ai', 'AI']];
const TYPE_ICON = { admin: 'pen', login: 'lock', mail: 'mail', ai: 'cpu' };

export function ActivityPage() {
  const [type, setType] = useState('');
  const [rows, setRows] = useState(null);
  useEffect(() => { setRows(null); A.get(`/activity${type ? `?type=${type}` : ''}`).then((r) => setRows(r.activity)).catch(() => setRows([])); }, [type]);
  return (
    <Card title="Activity" desc="Changes, sign-ins, emails and AI errors from the last 90 days.">
      <div className="filters" role="group" aria-label="Filter activity">{TYPES.map(([v, t]) => <button key={v} type="button" aria-pressed={type === v} onClick={() => setType(v)}>{t}</button>)}</div>
      {!rows ? <p className="muted">Loading</p> : !rows.length ? <Empty icon="activity" title="Nothing here yet" /> : (
        <ul className="timeline">
          {rows.map((r) => (
            <li key={r.id} className={r.ok ? '' : 'bad'}>
              <span className="tl-ico"><I name={TYPE_ICON[r.type]} size={16} /></span>
              <p>{r.text}{r.user && <small> · {r.user}</small>}</p>
              <time dateTime={r.at}>{dateTime(r.at)}</time>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
