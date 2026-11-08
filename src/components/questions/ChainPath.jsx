import React from 'react';
import { ChevronRight } from 'lucide-react';
import Avatar from '../common/Avatar.jsx';

/**
 * The people a question passes through, left to right, with arrows between.
 * Each step is { key, name, caption, state } where state is
 * 'done' (already handled), 'current' (has it now) or 'upcoming' (next if referred).
 */
export default function ChainPath({ steps, label = 'Chain of command' }) {
  return (
    <ol className="chain-path" aria-label={label}>
      {steps.map((step, index) => (
        <li
          key={step.key}
          className={`chain-step is-${step.state}`}
          aria-current={step.state === 'current' ? 'step' : undefined}
        >
          {index > 0 && <ChevronRight className="chain-arrow" size={16} aria-hidden="true" />}
          <span className="chain-step-pill">
            <Avatar name={step.name} size="small" />
            <span className="chain-step-text">
              <span className="chain-step-name">{step.name}</span>
              {step.caption && <span className="chain-step-caption">{step.caption}</span>}
            </span>
          </span>
        </li>
      ))}
    </ol>
  );
}
