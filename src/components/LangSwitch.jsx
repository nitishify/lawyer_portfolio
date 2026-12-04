import { motion } from 'motion/react';
import { useSite } from '../site';

const OPTIONS = [
  { code: 'en', label: 'EN', name: 'English' },
  { code: 'hi', label: 'हिंदी', name: 'हिंदी (Hindi)' }
];

/* EN / हिंदी selector. The gold pill slides between the options. */
export default function LangSwitch({ id = 'lang', className = '' }) {
  const { lang, setLang, t, switching } = useSite();
  const current = switching || lang;
  return (
    <div className={`lang ${className}`} role="group" aria-label={t('common.language')}>
      {OPTIONS.map((o) => (
        <button
          key={o.code}
          type="button"
          lang={o.code}
          className={`lang__btn${current === o.code ? ' is-active' : ''}`}
          aria-pressed={current === o.code}
          aria-label={o.name}
          onClick={() => setLang(o.code)}
        >
          {current === o.code && (
            <motion.span layoutId={`${id}-pill`} className="lang__pill" transition={{ type: 'spring', stiffness: 420, damping: 34 }} />
          )}
          <span className="lang__label">{o.label}</span>
        </button>
      ))}
    </div>
  );
}
