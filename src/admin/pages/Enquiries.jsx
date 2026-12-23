import { useCallback, useEffect, useState } from 'react';
import * as A from '../api.js';
import { Button, Card, Empty, I, ago, dateTime, useConfirm, useToast, go } from '../ui.jsx';

const FILTERS = [['', 'All'], ['new', 'New'], ['replied', 'Replied'], ['closed', 'Closed']];

export default function Enquiries({ openId }) {
  const [filter, setFilter] = useState('');
  const [data, setData] = useState(null);
  const [note, setNote] = useState('');
  const toast = useToast();
  const confirm = useConfirm();
  const load = useCallback(() => A.get(`/enquiries${filter ? `?status=${filter}` : ''}`).then(setData).catch((e) => toast(e.message, 'error')), [filter, toast]);
  useEffect(() => { load(); }, [load]);
  const open = data?.enquiries.find((e) => e.id === openId);
  useEffect(() => { setNote(open?.note || ''); }, [open?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const update = async (body, msg) => { try { await A.patch(`/enquiries/${openId}`, body); toast(msg); load(); } catch (e) { toast(e.message, 'error'); } };
  const remove = async () => {
    if (!(await confirm({ title: 'Delete this enquiry?', text: 'It is removed from the admin panel for good. The email copy in your mailbox stays.', confirm: 'Delete', danger: true }))) return;
    await A.del(`/enquiries/${openId}`); toast('Enquiry deleted'); go('enquiries'); load();
  };
  const total = data ? Object.values(data.counts).reduce((a, b) => a + b, 0) : 0;
  const mailto = (e) => `mailto:${e.email}?subject=${encodeURIComponent(`Re: your enquiry to TechQIVIK${e.interest ? ` about ${e.interest}` : ''}`)}&body=${encodeURIComponent(`Hello ${e.name},\n\nThank you for contacting TechQIVIK.\n\n\n\n> ${e.message.split('\n').join('\n> ')}`)}`;

  return (
    <div className={`enq ${open ? 'has-open' : ''}`}>
      <Card className="enq-list">
        <div className="filters" role="group" aria-label="Filter by status">
          {FILTERS.map(([v, t]) => <button key={v} type="button" aria-pressed={filter === v} onClick={() => setFilter(v)}>{t}<small>{v ? data?.counts[v] ?? '' : total || ''}</small></button>)}
        </div>
        {!data ? <p className="muted">Loading</p> : !data.enquiries.length ? <Empty icon="mail" title={filter ? `No ${filter} enquiries` : 'No enquiries yet'}>Messages sent with the contact form and the Smart School demo form appear here.</Empty> : (
          <table className="table">
            <thead><tr><th>Name</th><th className="hide-sm">Interested in</th><th>Received</th><th>Status</th></tr></thead>
            <tbody>
              {data.enquiries.map((e) => (
                <tr key={e.id} className={e.id === openId ? 'on' : ''} onClick={() => go(`enquiries/${e.id}`)}>
                  <td><a href={`#enquiries/${e.id}`} onClick={(ev) => ev.stopPropagation()}><b>{e.name}</b></a><small>{e.email}</small></td>
                  <td className="hide-sm">{e.interest || '—'}</td>
                  <td><small>{ago(e.createdAt)}</small></td>
                  <td><span className={`pill p-${e.status}`}>{e.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>
      {open && (
        <Card className="enq-open" title={open.name} desc={`${dateTime(open.createdAt)}${open.page ? ` · from ${open.page}` : ''}`} actions={<a className="b b-ghost" href="#enquiries" aria-label="Close"><I name="x" /></a>}>
          <dl className="enq-meta">
            <div><dt>Email</dt><dd><a href={`mailto:${open.email}`}>{open.email}</a></dd></div>
            {open.phone && <div><dt>Phone</dt><dd><a href={`tel:${open.phone.replace(/\s/g, '')}`}>{open.phone}</a></dd></div>}
            <div><dt>Interested in</dt><dd>{open.interest || '—'}</dd></div>
            <div><dt>Email to you</dt><dd>{open.emailed ? 'Delivered to your mailbox' : 'Not sent. Check the email settings.'}</dd></div>
          </dl>
          <blockquote className="enq-msg">{open.message}</blockquote>
          <div className="row wrap">
            <a className="b b-primary" href={mailto(open)} onClick={() => open.status === 'new' && update({ status: 'replied' }, 'Marked as replied')}><I name="mail" size={18} />Reply by email</a>
            <label className="f-inline" htmlFor="enq-status">Status
              <select id="enq-status" value={open.status} onChange={(e) => update({ status: e.target.value }, 'Status updated')}>
                <option value="new">New</option><option value="replied">Replied</option><option value="closed">Closed</option>
              </select>
            </label>
          </div>
          <div className="f"><label htmlFor="enq-note">Team note (only you see this)</label><textarea id="enq-note" rows={3} value={note} onChange={(e) => setNote(e.target.value)} /></div>
          <div className="row between">
            <Button kind="ghost-danger" icon="trash" onClick={remove}>Delete</Button>
            <Button onClick={() => update({ note }, 'Note saved')} disabled={note === (open.note || '')}>Save note</Button>
          </div>
        </Card>
      )}
    </div>
  );
}
