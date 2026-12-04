/* Small static line icons (24 × 24) for contact details, form options and
   the footer. Decorative only: the text beside each icon carries the meaning. */
const PATHS = {
  user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM4.5 20.5c.9-3.6 3.9-5.5 7.5-5.5s6.6 1.9 7.5 5.5',
  chamber: 'M4 20.5h16M5.5 20.5V9.5L12 5l6.5 4.5v11M9.5 20.5v-5h5v5M9 11.5h1M14 11.5h1',
  phone: 'M6.6 3.5h2.6l1.4 4-1.9 1.3a10.6 10.6 0 0 0 6.5 6.5l1.3-1.9 4 1.4v2.6a1.8 1.8 0 0 1-1.9 1.8C11.4 18.8 5.2 12.6 4.8 5.4a1.8 1.8 0 0 1 1.8-1.9Z',
  mail: 'M3.5 6.5h17v11h-17v-11ZM3.8 7l8.2 6.2L20.2 7',
  court: 'M3.5 9 12 4l8.5 5h-17ZM5.5 11v6.5M9.8 11v6.5M14.2 11v6.5M18.5 11v6.5M3.5 20h17',
  languages: 'M12 20.5a8.5 8.5 0 1 0 0-17 8.5 8.5 0 0 0 0 17ZM3.5 12h17M12 3.5c2.3 2.4 3.4 5.2 3.4 8.5s-1.1 6.1-3.4 8.5c-2.3-2.4-3.4-5.2-3.4-8.5S9.7 5.9 12 3.5Z',
  whatsapp: 'M4.5 19.5l1.1-3.9A8 8 0 1 1 8.6 18.5l-4.1 1ZM9.3 8.6c.2 2.9 3.2 5.9 6.1 6.1l.9-1.3-1.8-.9-.8.8c-1.2-.4-2.1-1.3-2.5-2.5l.8-.8-.9-1.8-1.3.9-.3-.5Z',
  lock: 'M6.5 10.5h11v9.5h-11v-9.5ZM8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5M12 14v2.5',
  pin: 'M12 21s6.5-5.8 6.5-11a6.5 6.5 0 0 0-13 0c0 5.2 6.5 11 6.5 11ZM12 12.3a2.3 2.3 0 1 0 0-4.6 2.3 2.3 0 0 0 0 4.6Z',
  up: 'M12 19V5M6 11l6-6 6 6',
  scroll: 'M7 4.5h10.5a2 2 0 0 1 2 2v0a2 2 0 0 1-2 2H17v11H6.5a2 2 0 0 1-2-2v-11a2 2 0 0 1 2-2H7ZM17 8.5H7M8.5 12h6M8.5 15h4',
  docs: 'M7 3.5h7.5l3.5 3.5v13.5H7V3.5ZM14.5 3.5V7H18M9.5 11h6M9.5 14h6M9.5 17h4',
  calendar: 'M4.5 6h15v14h-15V6ZM4.5 10h15M8.5 3.5V7.5M15.5 3.5V7.5M8 13.5h2M11 13.5h2M14 13.5h2M8 16.5h2M11 16.5h2',
  cap: 'M2.5 9.5 12 5l9.5 4.5L12 14 2.5 9.5ZM6.5 11.5v4c1.5 1.4 3.4 2 5.5 2s4-.6 5.5-2v-4M21.5 9.5v5',
  badge: 'M4 5.5h16v13H4v-13ZM8.5 12a1.8 1.8 0 1 0 0-3.6 1.8 1.8 0 0 0 0 3.6ZM5.8 15.5c.5-1.5 1.5-2.2 2.7-2.2s2.2.7 2.7 2.2M13.5 9.5h4M13.5 12.5h4',
  scales: 'M12 4v16M8 20h8M5 7h14M5 7l-2.5 6h5L5 7ZM19 7l-2.5 6h5L19 7ZM2.5 13a2.5 1.3 0 0 0 5 0M16.5 13a2.5 1.3 0 0 0 5 0',
  arrow: 'M5 12h14M13 6l6 6-6 6',
  external: 'M14 4.5h5.5V10M19.5 4.5 11 13M17 14v5.5H4.5V7H10'
};

export default function UiIcon({ name, className = '' }) {
  return (
    <svg className={`uicon ${className}`} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d={PATHS[name]} />
    </svg>
  );
}
