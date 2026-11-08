import React, { useState } from 'react';

/** One message box used for answers and follow-ups on a question. Clears itself after sending. */
export default function QuestionReplyForm({ id, label, hint, submitLabel, placeholder, onSubmit, children }) {
  const [text, setText] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    onSubmit(text.trim());
    setText('');
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="field">
        <label htmlFor={id}>{label}</label>
        <textarea id={id} required value={text} onChange={(e) => setText(e.target.value)} placeholder={placeholder} />
        {hint && <p className="field-hint">{hint}</p>}
      </div>
      <div className="page-actions">
        <button type="submit" className="primary">{submitLabel}</button>
        {children}
      </div>
    </form>
  );
}
