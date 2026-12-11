'use client';
import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { SelectAll } from './BulkBar';
import { CONTACT_TOPICS, MESSAGE_STATUSES, CONTACT_METHODS, topicLabel, messageStatusLabel, telDigits, waDigits } from '@/lib/fields';

const fmt = new Intl.DateTimeFormat('en-GB', { timeZone: 'Africa/Kampala', day: 'numeric', month: 'short', year: 'numeric' });
const fmtTime = new Intl.DateTimeFormat('en-GB', { timeZone: 'Africa/Kampala', hour: '2-digit', minute: '2-digit' });
const fmtFull = new Intl.DateTimeFormat('en-GB', { timeZone: 'Africa/Kampala', day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
const methodLabel = v => (CONTACT_METHODS.find(c => c.value === v) || {}).label || v;
const replyMail = m => `mailto:${m.email}?subject=${encodeURIComponent('Re: your message to WeGaat')}`;

function ReplyLinks({ m }) {
  return (
    <span className="contact-links">
      <a href={replyMail(m)} title={`Email ${m.email}`} aria-label={`Email ${m.name}`}><i className="bi bi-envelope" aria-hidden="true" /></a>
      {m.phone ? <a href={`tel:${telDigits(m.phone)}`} title={`Call ${m.phone}`} aria-label={`Call ${m.name}`}><i className="bi bi-telephone" aria-hidden="true" /></a> : null}
      {m.phone ? <a href={`https://wa.me/${waDigits(m.phone)}`} target="_blank" rel="noopener" title="WhatsApp" aria-label={`WhatsApp ${m.name}`}><i className="bi bi-whatsapp" aria-hidden="true" /></a> : null}
    </span>
  );
}

// sel/setSel: ticked messages by id (kept by the dashboard, which shows the bar to email them).
// onSendEmail(person): opens the email screen to answer one person.
export default function MessagesPanel({ messages, setMessages, onToast, sel = {}, setSel = () => {}, onSendEmail }) {
  const router = useRouter();
  const [q, setQ] = useState('');
  const [topic, setTopic] = useState('');
  const [status, setStatus] = useState('');
  const [openId, setOpenId] = useState(null);
  const [notes, setNotes] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    if (!openId) return;
    const onKey = ev => { if (ev.key === 'Escape') setOpenId(null); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [openId]);

  const open = messages.find(m => m.id === openId) || null;

  const stats = useMemo(() => {
    const weekAgo = Date.now() - 7 * 864e5;
    return {
      total: messages.length,
      fresh: messages.filter(m => (m.status || 'new') === 'new').length,
      week: messages.filter(m => new Date(m.createdAt).getTime() > weekAgo).length,
      demo: messages.filter(m => m.source === 'demo').length,
    };
  }, [messages]);

  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    return messages.filter(m =>
      (!topic || m.topic === topic) &&
      (!status || (m.status || 'new') === status) &&
      (!s || [m.name, m.company, m.email, m.phone, m.message].some(v => String(v || '').toLowerCase().includes(s))));
  }, [messages, q, topic, status]);

  async function patch(id, body, okMsg) {
    const res = await fetch(`/api/admin/messages/${id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).catch(() => null);
    const data = res ? await res.json().catch(() => ({})) : {};
    if (res && res.status === 401) { router.refresh(); return; }
    if (!res || !data.ok) { onToast(data.message || 'Could not save. Try again.'); return; }
    setMessages(all => all.map(m => (m.id === id ? data.entry : m)));
    onToast(okMsg);
  }

  async function remove(id) {
    const res = await fetch(`/api/admin/messages/${id}`, { method: 'DELETE' }).catch(() => null);
    if (!res || !res.ok) { onToast('Could not delete. Try again.'); return; }
    setMessages(all => all.filter(m => m.id !== id));
    setSel(x => { const n = { ...x }; delete n[id]; return n; });
    setOpenId(null); setConfirmDelete(false);
    onToast('Message deleted.');
  }

  const show = m => { setOpenId(m.id); setNotes(m.notes || ''); setConfirmDelete(false); };

  return (
    <div role="tabpanel" id="panel-messages" aria-labelledby="tab-messages">
      <div className="stat-grid four">
        <div className="stat"><div className="lbl"><i className="bi bi-chat-left-text" aria-hidden="true" />Messages</div><div className="val">{stats.total}</div><div className="sub" suppressHydrationWarning>{stats.week} in the last 7 days</div></div>
        <div className="stat"><div className="lbl"><i className="bi bi-bell" aria-hidden="true" />To answer</div><div className="val">{stats.fresh}</div></div>
        <div className="stat"><div className="lbl"><i className="bi bi-check2-circle" aria-hidden="true" />Replied</div><div className="val">{messages.filter(m => m.status === 'replied').length}</div></div>
        <div className="stat"><div className="lbl"><i className="bi bi-laptop" aria-hidden="true" />From the demo</div><div className="val">{stats.demo}</div></div>
      </div>

      <div className="panel">
        <div className="toolbar">
          <div className="search">
            <i className="bi bi-search" aria-hidden="true" />
            <label className="visually-hidden" htmlFor="mq">Search messages</label>
            <input id="mq" className="form-control" type="search" placeholder="Search name, company, email, phone or message" value={q} onChange={e => setQ(e.target.value)} />
          </div>
          <label className="visually-hidden" htmlFor="mTopic">Topic</label>
          <select id="mTopic" className="form-select" value={topic} onChange={e => setTopic(e.target.value)}>
            <option value="">All topics</option>
            {CONTACT_TOPICS.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
          </select>
          <label className="visually-hidden" htmlFor="mStatus">Status</label>
          <select id="mStatus" className="form-select" value={status} onChange={e => setStatus(e.target.value)}>
            <option value="">All statuses</option>
            {MESSAGE_STATUSES.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
          </select>
          <a className="btn btn-wg btn-sm" href="/api/admin/export?kind=messages"><i className="bi bi-download me-2" aria-hidden="true" />Export CSV</a>
        </div>

        {list.length ? (
          <div className="table-scroll">
            <table className="wl-table msg-table has-pick">
              <thead>
                <tr><th className="pick"><SelectAll rows={list} sel={sel} setSel={setSel} label={`Select all ${list.length} shown`} /></th><th>Received</th><th>From</th><th>Topic</th><th>Message</th><th>Reply by</th><th>Status</th><th><span className="visually-hidden">Open</span></th></tr>
              </thead>
              <tbody>
                {list.map(m => (
                  <tr key={m.id} data-id={m.id} className={[(m.status || 'new') === 'new' ? 'is-new' : '', sel[m.id] ? 'picked' : ''].filter(Boolean).join(' ')}>
                    <td className="pick"><input type="checkbox" className="form-check-input" aria-label={`Select the message from ${m.name}`} checked={Boolean(sel[m.id])} onChange={() => setSel(x => { const n = { ...x }; if (n[m.id]) delete n[m.id]; else n[m.id] = true; return n; })} /></td>
                    <td className="text-nowrap">{fmt.format(new Date(m.createdAt))}<div className="sub">{fmtTime.format(new Date(m.createdAt))}{m.source === 'demo' ? ', from demo' : ''}</div></td>
                    <td><button type="button" className="btn p-0 text-start co border-0" style={{ fontWeight: 700 }} onClick={() => show(m)}>{m.name}</button><div className="sub">{[m.company, m.senderRole].filter(Boolean).join(', ')}</div></td>
                    <td><span className="topic-pill">{topicLabel(m.topic)}</span></td>
                    <td className="msg-cell"><span className="msg-preview">{m.message}</span></td>
                    <td><div className="d-flex align-items-center gap-2 flex-wrap"><ReplyLinks m={m} /><span className="sub">{methodLabel(m.contactMethod)}</span></div></td>
                    <td>
                      <label className="visually-hidden" htmlFor={`ms-${m.id}`}>Status of the message from {m.name}</label>
                      <select id={`ms-${m.id}`} className="form-select" value={m.status || 'new'} onChange={ev => patch(m.id, { status: ev.target.value }, `${m.name}: ${messageStatusLabel(ev.target.value)}`)}>
                        {MESSAGE_STATUSES.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
                      </select>
                    </td>
                    <td><button type="button" className="btn btn-line btn-sm" onClick={() => show(m)}>Read</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="empty">
            <i className="bi bi-chat-left-text" aria-hidden="true" />
            {messages.length ? 'No message matches these filters.' : 'No messages yet. When someone uses "Contact the WeGaat team", it will appear here.'}
          </div>
        )}
      </div>
      <p className="small text-grey mt-3 mb-0">Showing {list.length} of {messages.length}. Tick people to answer them or send the demo link.</p>

      {open ? (
        <>
          <div className="drawer-back" onClick={() => setOpenId(null)} />
          <aside className="drawer" role="dialog" aria-modal="true" aria-labelledby="msgTitle">
            <div className="drawer-head">
              <div>
                <span className="topic-pill">{topicLabel(open.topic)}</span>
                <h2 id="msgTitle" className="h4 mt-2 mb-1">{open.name}</h2>
                <div className="text-grey small">{[open.company, open.senderRole].filter(Boolean).join(', ')}{open.company || open.senderRole ? '. ' : ''}Sent {fmtFull.format(new Date(open.createdAt))}</div>
              </div>
              <button type="button" className="btn btn-line btn-sm" onClick={() => setOpenId(null)} aria-label="Close"><i className="bi bi-x-lg" aria-hidden="true" /></button>
            </div>
            <div className="drawer-body">
              <div className="msg-full mb-3">{open.message}</div>
              <div className="d-flex gap-2 flex-wrap mb-3">
                <a className="btn btn-wg btn-sm" href={replyMail(open)}><i className="bi bi-envelope me-2" aria-hidden="true" />Reply by email</a>
                {onSendEmail ? <button type="button" className="btn btn-line btn-sm" onClick={() => { const p = { email: open.email, name: open.name, company: open.company || '', messageId: open.id }; setOpenId(null); onSendEmail(p); }}><i className="bi bi-send me-2" aria-hidden="true" />Reply with a template</button> : null}
                {open.phone ? <a className="btn btn-line btn-sm" href={`tel:${telDigits(open.phone)}`}><i className="bi bi-telephone me-2" aria-hidden="true" />Call</a> : null}
                {open.phone ? <a className="btn btn-line btn-sm" href={`https://wa.me/${waDigits(open.phone)}`} target="_blank" rel="noopener"><i className="bi bi-whatsapp me-2" aria-hidden="true" />WhatsApp</a> : null}
              </div>
              <div className="mb-3">
                <label className="form-label" htmlFor="mdStatus">Status</label>
                <select id="mdStatus" className="form-select" value={open.status || 'new'} onChange={ev => patch(open.id, { status: ev.target.value }, `Status: ${messageStatusLabel(ev.target.value)}`)}>
                  {MESSAGE_STATUSES.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
                </select>
              </div>
              <dl className="dl mb-4">
                {[
                  ['Email', open.email],
                  ['Phone', open.phone],
                  ['Reply by', methodLabel(open.contactMethod)],
                  ['Came from', open.source === 'demo' ? 'The WeGaat demo' : 'The wish list website'],
                  ['Email alert', open.notified ? 'Sent' : open.notifyError ? `Not sent (${open.notifyError})` : 'Not sent'],
                  ['Last email', open.lastEmailAt ? `${open.lastEmailName || 'An email'}, ${fmtFull.format(new Date(open.lastEmailAt))}` : ''],
                  ['Demo email', open.demoSentAt ? `Sent ${fmtFull.format(new Date(open.demoSentAt))}` : open.demoOpenedAt ? `Opened in your email app ${fmtFull.format(new Date(open.demoOpenedAt))}` : ''],
                ].filter(([, v]) => v).map(([k, v]) => (
                  <div key={k} style={{ display: 'contents' }}><dt>{k}</dt><dd>{v}</dd></div>
                ))}
              </dl>
              <label className="form-label" htmlFor="mdNotes">Your notes</label>
              <textarea id="mdNotes" className="form-control" rows={4} value={notes} onChange={e => setNotes(e.target.value)} placeholder="What you answered, next steps" maxLength={4000} />
              <button type="button" className="btn btn-wg btn-sm mt-2" disabled={notes === (open.notes || '')} onClick={() => patch(open.id, { notes }, 'Notes saved.')}>Save notes</button>
            </div>
            <div className="drawer-foot">
              {confirmDelete ? (
                <div className="d-flex gap-2 align-items-center flex-wrap">
                  <span className="small">Delete this message for good?</span>
                  <button type="button" className="btn btn-sm" style={{ background: '#a2432f', color: '#fff' }} onClick={() => remove(open.id)}>Delete</button>
                  <button type="button" className="btn btn-line btn-sm" onClick={() => setConfirmDelete(false)}>Keep</button>
                </div>
              ) : (
                <button type="button" className="btn btn-line btn-sm" onClick={() => setConfirmDelete(true)}><i className="bi bi-trash3 me-2" aria-hidden="true" />Delete message</button>
              )}
              <button type="button" className="btn btn-line btn-sm" onClick={() => setOpenId(null)}>Close</button>
            </div>
          </aside>
        </>
      ) : null}
    </div>
  );
}
