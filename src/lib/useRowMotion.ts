import { useLayoutEffect, useRef } from 'react';

// Track rows by DOM identity so a resort moves the model, including its scores.
export function useRowMotion() {
  const body = useRef<HTMLTableSectionElement>(null);
  const positions = useRef(new Map<HTMLTableRowElement, number>());

  useLayoutEffect(() => {
    if (!body.current) return;
    const rows = Array.from(body.current.rows);
    const next = new Map(rows.map((row) => [row, row.offsetTop]));
    if (matchMedia('(prefers-reduced-motion: no-preference)').matches) {
      for (const [row, top] of next) {
        const last = positions.current.get(row);
        if (last === undefined || last === top) continue;
        const previous = new DOMMatrixReadOnly(getComputedStyle(row).transform).m42;
        row.animate([{ transform: `translateY(${last - top + previous}px)` }, { transform: 'none' }], {
          duration: 320,
          easing: 'cubic-bezier(.2,.75,.22,1)',
        });
      }
    }
    positions.current = next;
  });
  return body;
}
