import React, { useEffect, useRef } from 'react';
import { X } from 'lucide-react';

export default function Modal({ title, onClose, children }) {
  const dialogRef = useRef(null);
  // The latest onClose, so the effect below runs once: re-running it would pull
  // focus back to the dialog whenever the page behind it updates.
  const closeRef = useRef(onClose);
  useEffect(() => {
    closeRef.current = onClose;
  });

  // Focus moves into the dialog when it opens (to the field marked data-autofocus,
  // if there is one), and back to where it was on closing.
  useEffect(() => {
    const opener = document.activeElement;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') closeRef.current();
    };
    document.addEventListener('keydown', onKeyDown);
    (dialogRef.current?.querySelector('[data-autofocus]') || dialogRef.current)?.focus();
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      if (opener?.isConnected) opener.focus();
    };
  }, []);

  return (
    <div
      className="modal-backdrop"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
        ref={dialogRef}
        tabIndex={-1}
      >
        <div className="modal-header">
          <h2 id="modal-title" style={{ fontSize: '1.15em' }}>{title}</h2>
          <button type="button" className="icon-btn ghost" aria-label="Close dialog" onClick={onClose}>
            <X size={18} aria-hidden="true" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
