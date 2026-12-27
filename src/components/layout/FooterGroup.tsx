'use client';

import { useId, useState, type ReactNode } from 'react';
import { ChevronDown } from 'lucide-react';

export function FooterGroup({ title, children }: { title: string; children: ReactNode }) {
  const id = useId();
  const [expanded, setExpanded] = useState(false);
  return (
    <nav aria-label={title}>
      <h2>
        <span>{title}</span>
        <button
          type="button"
          aria-expanded={expanded}
          aria-controls={id}
          onClick={() => setExpanded(!expanded)}
        >
          {title} <ChevronDown size={16} />
        </button>
      </h2>
      <div id={id} className="footer-links" data-expanded={expanded}>
        {children}
      </div>
    </nav>
  );
}
