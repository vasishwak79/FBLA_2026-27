import React from 'react';
import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <div className="empty-state">
      <h1 style={{ fontSize: '1.3em' }}>Page not found</h1>
      <p>The page you're looking for doesn't exist.</p>
      <Link to="/">Back to dashboard</Link>
    </div>
  );
}
