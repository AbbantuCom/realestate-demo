'use client';
import { useState } from 'react';

/** Password box with an eye button that shows or hides what was typed. */
export default function PasswordInput({ id, value, onChange, autoComplete, invalid = false, describedBy, inputRef, disabled = false, autoFocus = false }) {
  const [visible, setVisible] = useState(false);
  return (
    <div className="pw-wrap">
      <input
        ref={inputRef} id={id} type={visible ? 'text' : 'password'} autoComplete={autoComplete} value={value}
        onChange={onChange} disabled={disabled} autoFocus={autoFocus} spellCheck={false} autoCapitalize="off" autoCorrect="off"
        className={`form-control${invalid ? ' is-invalid' : ''}`} aria-invalid={invalid || undefined} aria-describedby={describedBy}
      />
      <button
        type="button" className="pw-eye" onClick={() => setVisible(v => !v)} disabled={disabled}
        aria-label={visible ? 'Hide password' : 'Show password'} aria-pressed={visible} aria-controls={id} title={visible ? 'Hide password' : 'Show password'}
      >
        <i className={`bi ${visible ? 'bi-eye-slash' : 'bi-eye'}`} aria-hidden="true" />
      </button>
    </div>
  );
}
