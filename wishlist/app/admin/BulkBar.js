'use client';
import { useEffect, useRef, useState } from 'react';
import { DEMO_TEMPLATE_ID, MAX_RECIPIENTS } from '@/lib/demoEmail';

// The bar that appears at the bottom of the screen once people are ticked in a list.
// onSend(templateId) opens the email screen with those people chosen; 'new' starts a new email.
export default function BulkBar({ count, templates, onSend, onClear }) {
  const [menu, setMenu] = useState(false);
  const box = useRef(null);

  useEffect(() => {
    if (!menu) return;
    const away = e => { if (box.current && !box.current.contains(e.target)) setMenu(false); };
    const key = e => { if (e.key === 'Escape') setMenu(false); };
    document.addEventListener('mousedown', away);
    document.addEventListener('keydown', key);
    return () => { document.removeEventListener('mousedown', away); document.removeEventListener('keydown', key); };
  }, [menu]);
  useEffect(() => { if (!count) setMenu(false); }, [count]);

  if (!count) return null;
  const others = templates.filter(t => t.id !== DEMO_TEMPLATE_ID);
  return (
    <div className="bulk-bar" role="region" aria-label="Selected people">
      <div className="bulk-inner">
        <div className="bulk-count">
          <strong>{count} selected</strong>
          {count > MAX_RECIPIENTS ? <span className="small d-block">Up to {MAX_RECIPIENTS} can be sent at a time</span> : null}
        </div>
        <div className="bulk-acts">
          <button type="button" className="btn btn-wg btn-sm" onClick={() => onSend(DEMO_TEMPLATE_ID)}>
            <i className="bi bi-send me-2" aria-hidden="true" />Send demo link email
          </button>
          <div className="bulk-more" ref={box}>
            <button type="button" className="btn btn-line-light btn-sm" aria-haspopup="menu" aria-expanded={menu} onClick={() => setMenu(v => !v)}>
              <i className="bi bi-envelope me-2" aria-hidden="true" />Send another email
            </button>
            {menu ? (
              <div className="bulk-menu" role="menu" aria-label="Choose an email">
                <div className="bulk-menu-h">Choose an email</div>
                {others.map(t => (
                  <button key={t.id} type="button" role="menuitem" onClick={() => { setMenu(false); onSend(t.id); }}>{t.name || 'Untitled email'}</button>
                ))}
                <button type="button" role="menuitem" className="new" onClick={() => { setMenu(false); onSend('new'); }}><i className="bi bi-plus-lg me-2" aria-hidden="true" />Write a new email</button>
              </div>
            ) : null}
          </div>
          <button type="button" className="btn btn-sm bulk-clear" onClick={onClear}>Clear</button>
        </div>
      </div>
    </div>
  );
}

/** Tick box for a header row: ticks or clears every row shown; shows a dash when only some are ticked. */
export function SelectAll({ rows, sel, setSel, label }) {
  const on = rows.filter(r => sel[r.id]).length;
  const all = rows.length > 0 && on === rows.length;
  return (
    <input type="checkbox" className="form-check-input" aria-label={label} checked={all}
      ref={el => { if (el) el.indeterminate = on > 0 && !all; }}
      onChange={() => setSel(x => { const n = { ...x }; if (all) rows.forEach(r => delete n[r.id]); else rows.forEach(r => { n[r.id] = true; }); return n; })} />
  );
}
