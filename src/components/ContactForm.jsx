import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { SITE } from '../config';
import { ease, fadeUp, stagger } from '../motion/variants';
import { useT } from '../site';
import { Button } from './primitives';
import { Scales } from './Emblem';
import UiIcon from './UiIcon';

const METHODS = ['phone', 'whatsapp', 'email'];
const isoDay = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const tomorrow = () => { const d = new Date(); d.setDate(d.getDate() + 1); return isoDay(d); };

/* Each rule returns true or the key of its error message, so messages
   follow the selected language even after they are shown. */
const RULES = {
  name: (v) => v.trim().length >= 2 || 'name',
  phone: (v) => {
    const d = v.replace(/[\s\-()]/g, '');
    if (!d) return 'phoneEmpty';
    return /^(\+?91|0)?[6-9]\d{9}$/.test(d) || /^\+\d{10,14}$/.test(d) || 'phone';
  },
  method: (v) => METHODS.includes(v) || 'method',
  email: (v, all) => {
    if (!v.trim()) return all.method === 'email' ? 'emailRequired' : true;
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) || 'email';
  },
  category: (v) => v !== '' || 'category',
  date: (v) => !v || v >= tomorrow() || 'date',
  message: (v) => v.trim().length >= 15 || 'message',
  consent: (v) => v === true || 'consent'
};
const REQUIRED = ['name', 'phone', 'method', 'category', 'message', 'consent'];
const METHOD_ICON = { phone: 'phone', whatsapp: 'whatsapp', email: 'mail' };
const EMPTY = { name: '', phone: '', email: '', method: 'phone', category: '', date: '', message: '', consent: false, company: '' };

function Field({ id, label, error, hint, children }) {
  const t = useT();
  return (
    <motion.div className={`field${error ? ' is-invalid' : ''}`} variants={fadeUp}>
      {children}
      <label htmlFor={id}>{label}</label>
      <span className="field__line" aria-hidden="true" />
      {hint && !error && <p className="field__hint" id={`${id}-hint`}>{hint}</p>}
      <AnimatePresence>
        {error && (
          <motion.p
            id={`${id}-err`}
            className="field__error"
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.3 }}
          >
            {t(`form.errors.${error}`)}
          </motion.p>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

export default function ContactForm() {
  const t = useT();
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [attempted, setAttempted] = useState(false);
  const [status, setStatus] = useState(null); // { type, key }
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const minDate = useMemo(tomorrow, []);
  const categories = t('form.categories');
  // Progress: required fields that currently pass their rule
  const done = REQUIRED.filter((k) => RULES[k](values[k], values) === true).length;
  const pct = done / REQUIRED.length;

  const validate = (vals) => {
    const out = {};
    Object.entries(RULES).forEach(([k, fn]) => { const r = fn(vals[k], vals); if (r !== true) out[k] = r; });
    return out;
  };

  const update = (k) => (e) => {
    const v = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    const next = { ...values, [k]: v };
    setValues(next);
    if (attempted) setErrors(validate(next));
    else if (k === 'method' && errors.email) setErrors((p) => { const n = { ...p }; const r = RULES.email(next.email, next); if (r === true) delete n.email; else n.email = r; return n; });
  };

  const blur = (k) => () => {
    if (!attempted && !values[k]) return;
    const r = RULES[k]?.(values[k], values);
    setErrors((prev) => { const n = { ...prev }; if (r === true || r === undefined) delete n[k]; else n[k] = r; return n; });
  };

  const a11y = (k, hint) => ({
    'aria-invalid': errors[k] ? 'true' : 'false',
    'aria-describedby': errors[k] ? `f-${k}-err` : hint ? `f-${k}-hint` : undefined
  });

  const onSubmit = async (e) => {
    e.preventDefault();
    if (sending) return;
    setAttempted(true);
    const errs = validate(values);
    setErrors(errs);
    if (Object.keys(errs).length) {
      setStatus({ type: 'error', key: 'invalid' });
      const first = Object.keys(RULES).find((k) => errs[k]);
      document.getElementById(first === 'method' ? 'f-method-phone' : `f-${first}`)?.focus();
      return;
    }
    if (values.company) { setSent(true); return; } // honeypot: silently accept

    const S = t('form.summary');
    const data = {
      name: values.name.trim(),
      phone: values.phone.trim(),
      email: values.email.trim(),
      preferredContact: t(`form.methods.${values.method}`),
      category: categories[Number(values.category)],
      preferredDate: values.date || '—',
      message: values.message.trim()
    };
    const summary = `${S.name}: ${data.name}\n${S.phone}: ${data.phone}\n${S.email}: ${data.email || '—'}\n${S.method}: ${data.preferredContact}\n${S.category}: ${data.category}\n${S.date}: ${data.preferredDate}\n\n${data.message}`;
    const subject = `${S.subject} — ${data.category}`;

    if (SITE.formEndpoint) {
      setSending(true);
      setStatus({ type: 'info', key: 'sending' });
      try {
        const res = await fetch(SITE.formEndpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({ ...data, _subject: subject })
        });
        if (!res.ok) throw new Error(String(res.status));
        setValues(EMPTY); setAttempted(false); setStatus(null); setSent(true);
      } catch {
        setStatus({ type: 'error', key: 'failed' });
      } finally {
        setSending(false);
      }
      return;
    }
    // A visitor who prefers WhatsApp is sent there first
    if (values.method === 'whatsapp' && SITE.whatsapp) {
      window.open(`https://wa.me/${SITE.whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(`${subject}

${summary}`)}`, '_blank', 'noopener');
      setStatus({ type: 'success', key: 'whatsapp' });
      return;
    }
    if (SITE.email) {
      window.location.href = `mailto:${SITE.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(summary)}`;
      setStatus({ type: 'success', key: 'mailto' });
      return;
    }
    if (SITE.whatsapp) {
      window.open(`https://wa.me/${SITE.whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(`${subject}\n\n${summary}`)}`, '_blank', 'noopener');
      setStatus({ type: 'success', key: 'whatsapp' });
      return;
    }
    setStatus({ type: 'info', key: 'setup' });
  };

  return (
    <div className="form-panel">
      <AnimatePresence mode="wait">
        {sent ? (
          <motion.div
            key="sent"
            className="form-sent"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0, transition: { duration: 0.8, ease } }}
            exit={{ opacity: 0 }}
            role="status"
          >
            <svg viewBox="0 0 52 52" aria-hidden="true">
              <motion.circle cx="26" cy="26" r="24" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1 }} />
              <motion.path d="M15 27l7 7 15-15" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.6, delay: 0.8 }} />
            </svg>
            <h3>{t('form.sent.title')}</h3>
            <p>{t('form.sent.text')}</p>
            <button type="button" className="text-link" onClick={() => setSent(false)}>{t('form.sent.again')}</button>
          </motion.div>
        ) : (
          <motion.form
            key="form"
            className={`form${sending ? ' is-sending' : ''}`}
            onSubmit={onSubmit}
            noValidate
            aria-busy={sending}
            variants={stagger(0.06)}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, amount: 0.1 }}
            exit={{ opacity: 0, y: -20 }}
          >
            <motion.div className="form__head" variants={fadeUp}>
              <span className="form__seal" aria-hidden="true"><Scales /></span>
              <div>
                <p className="form__kicker">{t('form.kicker')}</p>
                <h3 className="form__title">{t('form.title')}</h3>
              </div>
            </motion.div>
            <motion.div className="form__progress" variants={fadeUp}>
              <div className="form__meter" role="progressbar" aria-valuemin={0} aria-valuemax={REQUIRED.length} aria-valuenow={done} aria-label={t('form.progress', { n: done, total: REQUIRED.length })}>
                <motion.span animate={{ scaleX: pct }} transition={{ type: 'spring', stiffness: 120, damping: 22 }} />
              </div>
              <p className="form__note"><span>{t('form.note')}</span><span>{t('form.progress', { n: done, total: REQUIRED.length })}</span></p>
            </motion.div>

            <Field id="f-name" label={t('form.name')} error={errors.name}>
              <input id="f-name" name="name" type="text" autoComplete="name" placeholder=" " maxLength={80}
                value={values.name} onChange={update('name')} onBlur={blur('name')} {...a11y('name')} />
            </Field>

            <div className="form__row">
              <Field id="f-phone" label={t('form.phone')} error={errors.phone}>
                <input id="f-phone" name="phone" type="tel" autoComplete="tel" inputMode="tel" placeholder=" " maxLength={16}
                  value={values.phone} onChange={update('phone')} onBlur={blur('phone')} {...a11y('phone')} />
              </Field>
              <Field id="f-email" label={values.method === 'email' ? t('form.emailRequired') : t('form.email')} error={errors.email}>
                <input id="f-email" name="email" type="email" autoComplete="email" placeholder=" " maxLength={120}
                  value={values.email} onChange={update('email')} onBlur={blur('email')} {...a11y('email')} />
              </Field>
            </div>

            <motion.fieldset className={`choice${errors.method ? ' is-invalid' : ''}`} variants={fadeUp}>
              <legend>{t('form.method')}</legend>
              <div className="choice__opts">
                {METHODS.map((m) => (
                  <label key={m} className={`choice__opt${values.method === m ? ' is-on' : ''}`}>
                    <input id={`f-method-${m}`} type="radio" name="method" value={m} checked={values.method === m} onChange={update('method')} />
                    {values.method === m && <motion.span layoutId="method-pill" className="choice__pill" transition={{ type: 'spring', stiffness: 420, damping: 34 }} />}
                    <span className="choice__label"><UiIcon name={METHOD_ICON[m]} />{t(`form.methods.${m}`)}</span>
                  </label>
                ))}
              </div>
              {errors.method && <p className="field__error">{t(`form.errors.${errors.method}`)}</p>}
            </motion.fieldset>

            <div className="form__row">
              <Field id="f-category" label={t('form.category')} error={errors.category}>
                <select id="f-category" name="category" value={values.category} onChange={update('category')} onBlur={blur('category')}
                  className={values.category !== '' ? 'has-value' : ''} {...a11y('category')}>
                  <option value="" disabled hidden />
                  {categories.map((c, i) => <option key={c} value={String(i)}>{c}</option>)}
                </select>
              </Field>
              <Field id="f-date" label={t('form.date')} error={errors.date} hint={t('form.dateHint')}>
                <input id="f-date" name="date" type="date" min={minDate} placeholder=" "
                  className={values.date ? 'has-value' : ''}
                  value={values.date} onChange={update('date')} onBlur={blur('date')} {...a11y('date', true)} />
              </Field>
            </div>

            <Field id="f-message" label={t('form.message')} error={errors.message}>
              <textarea id="f-message" name="message" rows={4} placeholder=" " maxLength={2000}
                value={values.message} onChange={update('message')} onBlur={blur('message')} {...a11y('message')} />
            </Field>

            <div className="hp" aria-hidden="true">
              <label htmlFor="f-company">{t('form.company')}</label>
              <input id="f-company" name="company" type="text" tabIndex={-1} autoComplete="off" value={values.company} onChange={update('company')} />
            </div>

            <motion.label className={`check${errors.consent ? ' is-invalid' : ''}`} variants={fadeUp}>
              <input id="f-consent" type="checkbox" checked={values.consent} onChange={update('consent')} {...a11y('consent')} />
              <span className="check__box" aria-hidden="true">
                <motion.svg viewBox="0 0 20 20" initial={false} animate={{ opacity: values.consent ? 1 : 0 }}>
                  <motion.path d="M4 10.5l4 4 8-9" initial={false} animate={{ pathLength: values.consent ? 1 : 0 }} transition={{ duration: 0.35 }} />
                </motion.svg>
              </span>
              <span className="check__text">{t('form.consent')}</span>
            </motion.label>
            <AnimatePresence>
              {errors.consent && (
                <motion.p id="f-consent-err" className="field__error" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>{t(`form.errors.${errors.consent}`)}</motion.p>
              )}
            </AnimatePresence>

            <motion.div variants={fadeUp} className="form__submit">
              <Button type="submit" variant="wine" arrow={!sending} className="btn--block" disabled={sending}>
                {sending && <span className="spinner" aria-hidden="true" />}
                {sending ? t('form.sending') : t('form.submit')}
              </Button>
              <p className="form__privacy"><UiIcon name="lock" />{t('form.privacy')}</p>
            </motion.div>

            <AnimatePresence>
              {status && (
                <motion.p
                  key={status.key}
                  className={`form__status is-${status.type}`}
                  role={status.type === 'error' ? 'alert' : 'status'}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                >
                  {t(`form.status.${status.key}`)}
                </motion.p>
              )}
            </AnimatePresence>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
}
