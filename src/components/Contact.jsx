import { useRef, useState } from 'react';
import { AnimatePresence, motion, useScroll, useTransform } from 'motion/react';
import { INTERESTS } from '../data/content.js';
import { EMAIL, INSTAGRAM, LOCATION } from '../data/site.js';
import { api } from '../lib/api.js';
import qr from '../assets/instagram-qr.webp';
import Heading from './Heading.jsx';
import Icon from './Icon.jsx';
import { Magnetic } from './Interactive.jsx';
import WhatsAppButton from './WhatsApp.jsx';

const RULES = {
  name: (v) => (v.trim() ? '' : 'Enter your name.'),
  email: (v) => (/^\S+@\S+\.\S+$/.test(v.trim()) ? '' : 'Enter an email address like name@example.com.'),
  phone: (v) => (!v.trim() || /^[+\d][\d\s()-]{7,}$/.test(v.trim()) ? '' : 'Enter a phone number like +91 98765 43210, or leave it empty.'),
  message: (v) => (v.trim() ? '' : 'Tell us a little about your project.'),
};

const mailLink = (f) => `mailto:${EMAIL}?subject=${encodeURIComponent(`Enquiry from ${f.name}`)}&body=${encodeURIComponent(f.message)}`;
const EMPTY = { name: '', email: '', phone: '', interest: INTERESTS[0], message: '', trap: '' };

export default function Contact() {
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState('idle'); // idle, sending, sent, failed
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'start 0.2'] });
  const scale = useTransform(scrollYProgress, [0, 1], [0.9, 1]);
  const [copied, setCopied] = useState(false);

  const set = (k) => (e) => {
    setForm({ ...form, [k]: e.target.value });
    if (status === 'sent') setStatus('idle');
    if (errors[k]) setErrors({ ...errors, [k]: RULES[k](e.target.value) });
  };

  const submit = async (e) => {
    e.preventDefault();
    if (status === 'sending') return;
    const found = Object.fromEntries(Object.entries(RULES).map(([k, f]) => [k, f(form[k])]).filter(([, m]) => m));
    setErrors(found);
    const first = ['name', 'email', 'phone', 'message'].find((k) => found[k]);
    if (first) { setStatus('idle'); document.getElementById(`f-${first}`).focus(); return; }
    setStatus('sending');
    try {
      await api('contact', '', form);
      setForm(EMPTY);
      setStatus('sent');
    } catch {
      setStatus('failed'); // the typed message stays in the form
    }
  };

  const copy = async () => {
    try { await navigator.clipboard.writeText(EMAIL); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch { /* clipboard blocked */ }
  };

  const field = (k, label, props) => {
    const Tag = props.rows ? 'textarea' : 'input';
    return (
      <label htmlFor={`f-${k}`}>{label}
        <Tag id={`f-${k}`} value={form[k]} onChange={set(k)} aria-invalid={!!errors[k]} aria-describedby={errors[k] ? `e-${k}` : undefined} {...props} />
        {errors[k] && <span className="error" id={`e-${k}`}>{errors[k]}</span>}
      </label>
    );
  };

  return (
    <motion.section className="block contact" id="contact" ref={ref} style={{ scale }}>
      <div className="contact-left">
        <Heading title="Let’s build your digital future">Tell us about your project. Send us a message, email us, or chat with us now.</Heading>
        <div className="mail">
          <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
          <button className="btn btn-line btn-small" onClick={copy} aria-live="polite">{copied ? 'Copied' : 'Copy email'}</button>
        </div>
        <div className="contact-acts">
          <button type="button" className="btn" onClick={() => window.dispatchEvent(new Event('tq-open-chat'))}><Icon name="chat" size={20} />Chat with us</button>
          <WhatsAppButton className="btn wa-wide">WhatsApp</WhatsAppButton>
        </div>
        <p className="place"><Icon name="pin" size={20} />{LOCATION}</p>
        <div className="insta">
          <img src={qr} alt="QR code for the TechQIVIK Instagram page" width="132" height="132" loading="lazy" />
          <div><b>@techqivik</b><p>Scan the code or open the page to follow our work.</p><a href={INSTAGRAM} target="_blank" rel="noopener noreferrer">Open Instagram</a></div>
        </div>
      </div>
      <form onSubmit={submit} noValidate>
        {field('name', 'Your name', { autoComplete: 'name' })}
        <div className="pair">
          {field('email', 'Email', { type: 'email', autoComplete: 'email' })}
          {field('phone', 'Phone (optional)', { type: 'tel', autoComplete: 'tel' })}
        </div>
        <label htmlFor="f-interest">I am interested in
          <select id="f-interest" value={form.interest} onChange={set('interest')}>{INTERESTS.map((x) => <option key={x}>{x}</option>)}</select>
        </label>
        {field('message', 'Message', { rows: 5 })}
        <label className="trap" aria-hidden="true">Leave this empty<input tabIndex={-1} autoComplete="off" value={form.trap} onChange={set('trap')} /></label>
        <Magnetic as="button" className="btn btn-shine btn-send" type="submit" aria-disabled={status === 'sending'}>
          {status === 'sending' ? 'Sending' : 'Send message'}
          <AnimatePresence mode="wait" initial={false}>
            <motion.span key={status === 'sent' ? 'sent' : status === 'sending' ? 'sending' : 'ready'} initial={{ x: -26, y: 20, opacity: 0 }} animate={{ x: 0, y: 0, opacity: 1 }} exit={{ x: 46, y: -40, opacity: 0 }} transition={{ duration: 0.45 }}>
              {status === 'sending' ? <i className="spinner" /> : <Icon name={status === 'sent' ? 'check' : 'send'} size={19} />}
            </motion.span>
          </AnimatePresence>
        </Magnetic>
        <div className="sent" role="status">
          {status === 'sent' && <p className="ok">Message sent. We will reply to you by email.</p>}
          {status === 'failed' && <p className="error">The message was not sent. Try again, or email us at <a href={mailLink(form)}>{EMAIL}</a>.</p>}
          {status !== 'sent' && status !== 'failed' && <p>We usually reply within one working day.</p>}
        </div>
      </form>
    </motion.section>
  );
}
