'use client';
import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import Brand from '@/components/Brand';
import PasswordPanel from './PasswordPanel';
import MessagesPanel from './MessagesPanel';
import { BUSINESS_TYPES, STATUSES, CONTACT_METHODS, typeLabel, statusLabel, telDigits, waDigits } from '@/lib/fields';

const STATUS_COLOR = { new: '#651f35', contacted: '#7e5f3a', onboarding: '#3f6fb5', live: '#304c3e', not_fit: '#a2432f' };
const fmt = new Intl.DateTimeFormat('en-GB', { timeZone: 'Africa/Kampala', day: 'numeric', month: 'short', year: 'numeric' });
const fmtFull = new Intl.DateTimeFormat('en-GB', { timeZone: 'Africa/Kampala', day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
const waOf = e => waDigits(e.whatsappSame ? e.phone : e.whatsapp || e.phone);
const methodLabel = v => (CONTACT_METHODS.find(c => c.value === v) || {}).label || v;

function ContactLinks({ e }) {
  return (
    <span className="contact-links">
      <a href={`mailto:${e.email}`} title={`Email ${e.email}`} aria-label={`Email ${e.contactName}`}><i className="bi bi-envelope" aria-hidden="true" /></a>
      <a href={`tel:${telDigits(e.phone)}`} title={`Call ${e.phone}`} aria-label={`Call ${e.contactName}`}><i className="bi bi-telephone" aria-hidden="true" /></a>
      <a href={`https://wa.me/${waOf(e)}`} target="_blank" rel="noopener" title="WhatsApp" aria-label={`WhatsApp ${e.contactName}`}><i className="bi bi-whatsapp" aria-hidden="true" /></a>
    </span>
  );
}

export default function AdminDashboard({ initialEntries, initialMessages = [], initialTab = 'wishlist', dbError, setupPassword = false, passwordChangedAt = null, minPassword = 10 }) {
  const router = useRouter();
  const [entries, setEntries] = useState(initialEntries);
  const [messages, setMessages] = useState(initialMessages);
  const [tab, setTab] = useState(initialTab);
  const [q, setQ] = useState('');
  const [type, setType] = useState('');
  const [status, setStatus] = useState('');
  const [openId, setOpenId] = useState(null);
  const [notes, setNotes] = useState('');
  const [toast, setToast] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [pwOpen, setPwOpen] = useState(false);

  useEffect(() => { setEntries(initialEntries); setMessages(initialMessages); setRefreshing(false); }, [initialEntries, initialMessages]);
  const newMessages = messages.filter(m => (m.status || 'new') === 'new').length;
  const pickTab = t => {
    setTab(t); setOpenId(null);
    window.history.replaceState(null, '', t === 'messages' ? '/admin?tab=messages' : '/admin');
  };
  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(''), 2600); return () => clearTimeout(t); }, [toast]);
  useEffect(() => {
    if (!openId) return;
    const onKey = ev => { if (ev.key === 'Escape') setOpenId(null); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [openId]);

  const open = entries.find(e => e.id === openId) || null;

  const stats = useMemo(() => {
    const weekAgo = Date.now() - 7 * 864e5;
    const by = t => entries.filter(e => e.businessType === t).length;
    return {
      total: entries.length,
      developer: by('developer'),
      vendor: by('vendor'),
      construction: by('construction'),
      fresh: entries.filter(e => (e.status || 'new') === 'new').length,
      week: entries.filter(e => new Date(e.createdAt).getTime() > weekAgo).length,
      demo: entries.filter(e => e.source === 'demo').length,
    };
  }, [entries]);

  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    return entries.filter(e =>
      (!type || e.businessType === type) &&
      (!status || (e.status || 'new') === status) &&
      (!s || [e.companyName, e.contactName, e.email, e.phone, e.city, e.role].some(v => String(v || '').toLowerCase().includes(s))));
  }, [entries, q, type, status]);

  async function patch(id, body, okMsg) {
    const res = await fetch(`/api/admin/entries/${id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).catch(() => null);
    const data = res ? await res.json().catch(() => ({})) : {};
    if (res && res.status === 401) { router.refresh(); return; }
    if (!res || !data.ok) { setToast(data.message || 'Could not save. Try again.'); return; }
    setEntries(list => list.map(e => (e.id === id ? data.entry : e)));
    setToast(okMsg);
  }

  async function remove(id) {
    const res = await fetch(`/api/admin/entries/${id}`, { method: 'DELETE' }).catch(() => null);
    if (!res || !res.ok) { setToast('Could not delete. Try again.'); return; }
    setEntries(list => list.filter(e => e.id !== id));
    setOpenId(null); setConfirmDelete(false);
    setToast('Entry deleted.');
  }

  async function signOut() {
    await fetch('/api/admin/logout', { method: 'POST' }).catch(() => null);
    router.refresh();
  }

  const showEntry = e => { setOpenId(e.id); setNotes(e.notes || ''); setConfirmDelete(false); };

  return (
    <div className="admin-body">
      <header className="admin-top">
        <div className="container-wg bar">
          <div className="d-flex align-items-center gap-2"><Brand light href="/admin" /><span className="tag d-none d-sm-inline">Wish list</span></div>
          <div className="d-flex gap-2">
            <a className="btn btn-line-light btn-sm" href="/" target="_blank" rel="noopener"><span className="d-none d-sm-inline">View site</span><i className="bi bi-box-arrow-up-right d-sm-none" aria-label="View site" /></a>
            <button className="btn btn-line-light btn-sm" type="button" onClick={() => setPwOpen(true)}><i className="bi bi-key me-sm-2" aria-hidden="true" /><span className="d-none d-sm-inline">Password</span><span className="visually-hidden d-sm-none">Change password</span></button>
            <button className="btn btn-gold btn-sm" type="button" onClick={signOut}>Sign out</button>
          </div>
        </div>
      </header>

      <main className="admin-main">
        <div className="container-wg">
          <div className="admin-tabs" role="tablist" aria-label="Dashboard sections">
            <button type="button" role="tab" id="tab-wishlist" aria-controls="panel-wishlist" aria-selected={tab === 'wishlist'} className={tab === 'wishlist' ? 'active' : ''} onClick={() => pickTab('wishlist')}>
              <i className="bi bi-people" aria-hidden="true" />Wish list<span className="cnt">{entries.length}</span>
            </button>
            <button type="button" role="tab" id="tab-messages" aria-controls="panel-messages" aria-selected={tab === 'messages'} className={tab === 'messages' ? 'active' : ''} onClick={() => pickTab('messages')}>
              <i className="bi bi-chat-left-text" aria-hidden="true" />Messages{newMessages ? <span className="cnt new">{newMessages} new</span> : <span className="cnt">{messages.length}</span>}
            </button>
          </div>

          <div className="d-flex justify-content-between align-items-end flex-wrap gap-3 mb-4">
            {tab === 'messages' ? (
              <div>
                <h1 className="h3 mb-1">Messages to the WeGaat team</h1>
                <p className="text-grey mb-0">Sent with the "Contact the WeGaat team" form, newest first. Times are Kampala time.</p>
              </div>
            ) : (
              <div>
                <h1 className="h3 mb-1">People who want to join WeGaat</h1>
                <p className="text-grey mb-0">Everyone who filled in the wish list form, newest first. Times are Kampala time.</p>
              </div>
            )}
            <button className="btn btn-line btn-sm" type="button" disabled={refreshing} onClick={() => { setRefreshing(true); router.refresh(); }}>
              <i className="bi bi-arrow-repeat me-1" aria-hidden="true" />{refreshing ? 'Refreshing' : 'Refresh'}
            </button>
          </div>

          {setupPassword ? (
            <div className="notice mb-4 align-items-center flex-wrap" role="note">
              <i className="bi bi-key" aria-hidden="true" />
              <span className="flex-grow-1">You are signed in with the setup password from ADMIN_PASSWORD. Set your own password so only you can open this dashboard.</span>
              <button type="button" className="btn btn-wg btn-sm" onClick={() => setPwOpen(true)}>Set your password</button>
            </div>
          ) : null}

          {dbError ? (
            <div className="alert-wg mb-4" role="alert"><strong>Database not reachable.</strong> {dbError}</div>
          ) : null}

          {tab === 'messages' ? (
            <MessagesPanel messages={messages} setMessages={setMessages} onToast={setToast} />
          ) : (<div role="tabpanel" id="panel-wishlist" aria-labelledby="tab-wishlist">
          <div className="stat-grid">
            <div className="stat"><div className="lbl"><i className="bi bi-people" aria-hidden="true" />Total</div><div className="val">{stats.total}</div><div className="sub" suppressHydrationWarning>{stats.week} in the last 7 days</div></div>
            <div className="stat"><div className="lbl"><i className="bi bi-buildings" aria-hidden="true" />Developers</div><div className="val">{stats.developer}</div></div>
            <div className="stat"><div className="lbl"><i className="bi bi-house-door" aria-hidden="true" />Vendors</div><div className="val">{stats.vendor}</div></div>
            <div className="stat"><div className="lbl"><i className="bi bi-cone-striped" aria-hidden="true" />Construction</div><div className="val">{stats.construction}</div></div>
            <div className="stat"><div className="lbl"><i className="bi bi-bell" aria-hidden="true" />To contact</div><div className="val">{stats.fresh}</div><div className="sub">{stats.demo} came from the demo</div></div>
          </div>

          <div className="panel">
            <div className="toolbar">
              <div className="search">
                <i className="bi bi-search" aria-hidden="true" />
                <label className="visually-hidden" htmlFor="q">Search</label>
                <input id="q" className="form-control" type="search" placeholder="Search company, name, email, phone or city" value={q} onChange={e => setQ(e.target.value)} />
              </div>
              <label className="visually-hidden" htmlFor="fType">Business type</label>
              <select id="fType" className="form-select" value={type} onChange={e => setType(e.target.value)}>
                <option value="">All business types</option>
                {BUSINESS_TYPES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
              </select>
              <label className="visually-hidden" htmlFor="fStatus">Status</label>
              <select id="fStatus" className="form-select" value={status} onChange={e => setStatus(e.target.value)}>
                <option value="">All statuses</option>
                {STATUSES.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
              </select>
              <a className="btn btn-wg btn-sm" href="/api/admin/export"><i className="bi bi-download me-2" aria-hidden="true" />Export CSV</a>
            </div>

            {list.length ? (
              <div className="table-scroll">
                <table className="wl-table">
                  <thead>
                    <tr><th>Joined</th><th>Company</th><th>Type</th><th>Contact</th><th>Location</th><th>Wants to start</th><th>Status</th><th><span className="visually-hidden">Open</span></th></tr>
                  </thead>
                  <tbody>
                    {list.map(e => (
                      <tr key={e.id} data-id={e.id}>
                        <td className="text-nowrap">{fmt.format(new Date(e.createdAt))}{e.source === 'demo' ? <div className="sub">From demo</div> : null}</td>
                        <td><button type="button" className="btn p-0 text-start co border-0" style={{ fontWeight: 700 }} onClick={() => showEntry(e)}>{e.companyName}</button><div className="sub">{e.portfolio}</div></td>
                        <td><span className={`type-pill ${e.businessType}`}>{typeLabel(e.businessType)}</span></td>
                        <td>
                          <div>{e.contactName}{e.role ? <span className="sub">, {e.role}</span> : null}</div>
                          <div className="d-flex align-items-center gap-2 mt-1 flex-wrap"><ContactLinks e={e} /><span className="sub">{methodLabel(e.contactMethod)}</span></div>
                        </td>
                        <td>{e.city}<div className="sub">{e.country}</div></td>
                        <td className="text-nowrap">{e.timeline}</td>
                        <td>
                          <label className="visually-hidden" htmlFor={`st-${e.id}`}>Status of {e.companyName}</label>
                          <select id={`st-${e.id}`} className="form-select" value={e.status || 'new'} onChange={ev => patch(e.id, { status: ev.target.value }, `${e.companyName}: ${statusLabel(ev.target.value)}`)}>
                            {STATUSES.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
                          </select>
                        </td>
                        <td><button type="button" className="btn btn-line btn-sm" onClick={() => showEntry(e)}>View</button></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="empty">
                <i className="bi bi-inbox" aria-hidden="true" />
                {entries.length ? 'Nobody matches these filters.' : 'No one has joined the wish list yet. New requests will appear here.'}
              </div>
            )}
          </div>
          <p className="small text-grey mt-3 mb-0">Showing {list.length} of {entries.length}.</p>
          </div>)}
        </div>
      </main>

      {open && tab === 'wishlist' ? (
        <>
          <div className="drawer-back" onClick={() => setOpenId(null)} />
          <aside className="drawer" role="dialog" aria-modal="true" aria-labelledby="drawerTitle">
            <div className="drawer-head">
              <div>
                <span className={`type-pill ${open.businessType}`}>{typeLabel(open.businessType)}</span>
                <h2 id="drawerTitle" className="h4 mt-2 mb-1">{open.companyName}</h2>
                <div className="text-grey small">Joined {fmtFull.format(new Date(open.createdAt))}{open.submissions > 1 ? `, sent ${open.submissions} times` : ''}</div>
              </div>
              <button type="button" className="btn btn-line btn-sm" onClick={() => setOpenId(null)} aria-label="Close"><i className="bi bi-x-lg" aria-hidden="true" /></button>
            </div>
            <div className="drawer-body">
              <div className="d-flex gap-2 flex-wrap mb-3">
                <a className="btn btn-wg btn-sm" href={`mailto:${open.email}`}><i className="bi bi-envelope me-2" aria-hidden="true" />Email</a>
                <a className="btn btn-line btn-sm" href={`tel:${telDigits(open.phone)}`}><i className="bi bi-telephone me-2" aria-hidden="true" />Call</a>
                <a className="btn btn-line btn-sm" href={`https://wa.me/${waOf(open)}`} target="_blank" rel="noopener"><i className="bi bi-whatsapp me-2" aria-hidden="true" />WhatsApp</a>
              </div>
              <div className="mb-3">
                <label className="form-label" htmlFor="dStatus">Status</label>
                <select id="dStatus" className="form-select" value={open.status || 'new'} onChange={ev => patch(open.id, { status: ev.target.value }, `Status: ${statusLabel(ev.target.value)}`)}>
                  {STATUSES.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
                </select>
              </div>
              <dl className="dl mb-4">
                {[
                  ['Contact person', open.role ? `${open.contactName}, ${open.role}` : open.contactName],
                  ['Email', open.email],
                  ['Phone', open.phone],
                  ['WhatsApp', open.whatsappSame ? 'Same as phone' : open.whatsapp],
                  ['Location', [open.city, open.country].filter(Boolean).join(', ')],
                  ['Website or social', open.website],
                  ['Would showcase', (open.showcase || []).join(', ')],
                  ['Portfolio size', open.portfolio],
                  ['Team size', open.teamSize],
                  ['Wants to start', open.timeline],
                  ['Reach by', `${methodLabel(open.contactMethod)}, ${open.contactTime}`],
                  ['Heard about us', open.heardFrom],
                  ['Came from', open.source === 'demo' ? 'The WeGaat demo' : 'The wish list website'],
                  ['Email alert', open.notified ? 'Sent' : open.notifyError ? `Not sent (${open.notifyError})` : 'Not sent'],
                  ['Message', open.message],
                ].filter(([, v]) => v).map(([k, v]) => (
                  <div key={k} style={{ display: 'contents' }}><dt>{k}</dt><dd>{v}</dd></div>
                ))}
              </dl>
              <label className="form-label" htmlFor="dNotes">Your notes</label>
              <textarea id="dNotes" className="form-control" rows={4} value={notes} onChange={e => setNotes(e.target.value)} placeholder="Call outcome, next steps, what they need" maxLength={4000} />
              <button type="button" className="btn btn-wg btn-sm mt-2" disabled={notes === (open.notes || '')} onClick={() => patch(open.id, { notes }, 'Notes saved.')}>Save notes</button>
            </div>
            <div className="drawer-foot">
              {confirmDelete ? (
                <div className="d-flex gap-2 align-items-center flex-wrap">
                  <span className="small">Delete {open.companyName} for good?</span>
                  <button type="button" className="btn btn-sm" style={{ background: '#a2432f', color: '#fff' }} onClick={() => remove(open.id)}>Delete</button>
                  <button type="button" className="btn btn-line btn-sm" onClick={() => setConfirmDelete(false)}>Keep</button>
                </div>
              ) : (
                <button type="button" className="btn btn-line btn-sm" onClick={() => setConfirmDelete(true)}><i className="bi bi-trash3 me-2" aria-hidden="true" />Delete entry</button>
              )}
              <button type="button" className="btn btn-line btn-sm" onClick={() => setOpenId(null)}>Close</button>
            </div>
          </aside>
        </>
      ) : null}

      <PasswordPanel
        open={pwOpen}
        onClose={() => setPwOpen(false)}
        onSaved={() => { setPwOpen(false); setToast('Password changed. Other devices are signed out.'); router.refresh(); }}
        setupPassword={setupPassword}
        changedAt={passwordChangedAt}
        minPassword={minPassword}
      />

      {toast ? (
        <div role="status" style={{ position: 'fixed', bottom: 20, left: '50%', transform: 'translateX(-50%)', background: '#302e2b', color: '#fff', padding: '12px 18px', borderRadius: 10, zIndex: 1060, fontSize: 14, boxShadow: '0 10px 30px rgba(0,0,0,.25)', maxWidth: 'calc(100% - 32px)' }}>{toast}</div>
      ) : null}
    </div>
  );
}
