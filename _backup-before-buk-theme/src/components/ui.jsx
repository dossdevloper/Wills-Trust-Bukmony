import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { AlertCircle, Check, ChevronDown, Info as InfoIcon, Search, StickyNote, Trash2 } from 'lucide-react';
import { DIAL_CODES } from '../data/options';

export function Field({ label, error, children, className = '' }) {
  return (
    <div className={`field ${error ? 'has-error' : ''} ${className}`}>
      {label && <label className="label">{label}</label>}
      <div className="control">
        {children}
        {error && (
          <p className="err">
            <AlertCircle size={12} /> {error === 'Required' ? 'This field is required' : error}
          </p>
        )}
      </div>
    </div>
  );
}

export function TextInput({ value, onChange, search, error, type = 'text', disabled, ...rest }) {
  return (
    <div className={`input ${error ? 'invalid' : ''} ${disabled ? 'disabled' : ''}`}>
      <input type={type} value={value ?? ''} disabled={disabled} onChange={(e) => onChange?.(e.target.value)} {...rest} />
      {search && <Search size={15} className="input-icon-r" />}
    </div>
  );
}

export function SelectInput({ value, onChange, options, placeholder = '', error, disabled, ...rest }) {
  return (
    <div className={`input select ${error ? 'invalid' : ''} ${disabled ? 'disabled' : ''}`}>
      <select value={value ?? ''} disabled={disabled} onChange={(e) => onChange?.(e.target.value)} {...rest}>
        <option value="">{placeholder}</option>
        {options.map((o) => {
          const v = typeof o === 'string' ? o : o.value;
          const l = typeof o === 'string' ? o : o.label;
          return <option key={v} value={v}>{l}</option>;
        })}
      </select>
      <ChevronDown size={15} className="chev" />
    </div>
  );
}

/** Segmented Yes / No with a sliding highlight */
export function YesNo({ value, onChange, error, disabled }) {
  return (
    <div className={`yesno ${error ? 'invalid' : ''}`} role="radiogroup" data-value={value || ''}>
      <i className="thumb" aria-hidden="true" />
      {['Yes', 'No'].map((o) => (
        <button type="button" key={o} role="radio" aria-checked={value === o} disabled={disabled}
          className={value === o ? 'on' : ''} onClick={() => onChange?.(o)}>
          {o}
        </button>
      ))}
    </div>
  );
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const pad = (n) => String(n).padStart(2, '0');
const split = (v) => {
  const [y = '', m = '', d = ''] = (v || '').split('-');
  return { y, m, d };
};

/** Day / Month / Year dropdowns. Emits 'YYYY-MM-DD' once all three are chosen, otherwise ''. */
export function DateSelect({ value, onChange, error, disabled }) {
  const [parts, setParts] = useState(() => split(value));
  useEffect(() => { if (value) setParts(split(value)); }, [value]);
  const daysIn = (y, m) => new Date(Number(y) || 2000, Number(m), 0).getDate();
  const days = parts.m ? daysIn(parts.y, parts.m) : 31;
  const now = new Date().getFullYear();
  const update = (k, v) => {
    const n = { ...parts, [k]: v };
    if (n.d && n.m && Number(n.d) > daysIn(n.y, n.m)) n.d = '';
    setParts(n);
    onChange?.(n.y && n.m && n.d ? `${n.y}-${n.m}-${n.d}` : '');
  };
  const common = { error, disabled };
  return (
    <div className="date-row">
      <SelectInput {...common} aria-label="Day" placeholder="Day" value={parts.d} onChange={(v) => update('d', v)}
        options={Array.from({ length: days }, (_, i) => ({ value: pad(i + 1), label: String(i + 1) }))} />
      <SelectInput {...common} aria-label="Month" placeholder="Month" value={parts.m} onChange={(v) => update('m', v)}
        options={MONTHS.map((l, i) => ({ value: pad(i + 1), label: l }))} />
      <SelectInput {...common} aria-label="Year" placeholder="Year" value={parts.y} onChange={(v) => update('y', v)}
        options={Array.from({ length: 121 }, (_, i) => String(now - i))} />
    </div>
  );
}

export function PhoneInput({ code, value, onCode, onChange, disabled, children }) {
  return (
    <div className="phone-row">
      <div className="dial"><SelectInput aria-label="Dialling code" value={code || '+44'} onChange={onCode} options={DIAL_CODES} disabled={disabled} /></div>
      <TextInput type="tel" placeholder="Number" value={value} onChange={onChange} disabled={disabled} />
      {children}
    </div>
  );
}

export function Textarea({ value, onChange, rows = 3, ...rest }) {
  return (
    <div className="input textarea">
      <textarea rows={rows} value={value ?? ''} onChange={(e) => onChange(e.target.value)} {...rest} />
    </div>
  );
}

export function Checkbox({ checked, onChange, label }) {
  const ref = useRef(null);
  const toggle = () => {
    onChange(!checked);
    if (!checked) gsap.fromTo(ref.current, { scale: 0.6 }, { scale: 1, duration: 0.45, ease: 'back.out(3)' });
  };
  return (
    <button type="button" className={`check-card ${checked ? 'on' : ''}`} onClick={toggle} role="checkbox" aria-checked={checked}>
      <span className="box" ref={ref}>{checked && <Check size={14} strokeWidth={3} />}</span>
      <span>{label}</span>
    </button>
  );
}

export function Button({ variant = 'primary', icon: Icon, iconRight: IconR, children, className = '', disabled, onClick, ...rest }) {
  const ref = useRef(null);
  const press = (e) => {
    gsap.fromTo(ref.current, { scale: 1 }, { scale: 0.94, duration: 0.11, ease: 'power2.out', yoyo: true, repeat: 1, overwrite: 'auto', clearProps: 'transform' });
    onClick?.(e);
  };
  return (
    <button type="button" ref={ref} className={`btn btn-${variant} ${className}`} disabled={disabled} onClick={press} {...rest}>
      {Icon && <Icon size={16} />}
      {children}
      {IconR && <span className="btn-icon-r"><IconR size={16} /></span>}
    </button>
  );
}

export function Card({ title, icon: Icon, aside, children, className = '' }) {
  return (
    <section className={`card ${className}`}>
      {title && (
        <header className="card-head">
          <h3>{Icon && <span className="card-icon"><Icon size={16} /></span>}{title}</h3>
          {aside}
        </header>
      )}
      {children}
    </section>
  );
}

/** Page body. The title lives in the illustrated panel on the left; `bare` pages supply their own cards. */
export function Page({ intro, bare, children }) {
  if (bare) return <div className="page">{children}</div>;
  return (
    <div className="page">
      <section className="card flow">
        {intro && <p className="intro">{intro}</p>}
        {children}
      </section>
    </div>
  );
}

export function InfoNote({ children, action }) {
  return (
    <div className="info-note">
      <InfoIcon size={16} />
      <p>{children}</p>
      {action}
    </div>
  );
}

/** Height + fade reveal for conditionally shown content */
export function Reveal({ children, className = '' }) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const el = ref.current;
    el.style.overflow = 'hidden';
    const tw = gsap.fromTo(el, { height: 0, opacity: 0 }, {
      height: 'auto', opacity: 1, duration: 0.35, ease: 'power3.out',
      onComplete: () => { el.style.overflow = ''; el.style.height = ''; },
    });
    return () => tw.kill();
  }, []);
  return <div ref={ref} className={`reveal ${className}`}>{children}</div>;
}

/** Repeater card: animates in when added and collapses when removed */
export function Item({ children, onRemove }) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const tw = gsap.from(ref.current, { y: 16, opacity: 0, scale: 0.98, duration: 0.45, ease: 'power3.out', clearProps: 'transform,opacity' });
    return () => tw.progress(1).kill();
  }, []);
  const remove = () =>
    gsap.to(ref.current, {
      opacity: 0, scale: 0.97, height: 0, paddingTop: 0, paddingBottom: 0, marginTop: -14, overflow: 'hidden', duration: 0.3,
      ease: 'power2.in', onComplete: onRemove,
    });
  return (
    <div className="item" ref={ref}>
      <div className="item-top">
        <span className="item-label" />
        <button type="button" className="icon-btn danger" onClick={remove} aria-label="Remove">
          <Trash2 size={15} />
        </button>
      </div>
      {children}
    </div>
  );
}

export function Notes({ value, onChange }) {
  const [open, setOpen] = useState(Boolean(value));
  return (
    <div className="notes">
      {!open ? (
        <Button variant="ghost" icon={StickyNote} onClick={() => setOpen(true)}>Add Notes</Button>
      ) : (
        <div className="field">
          <label className="label">Notes</label>
          <Textarea value={value} onChange={onChange} />
        </div>
      )}
    </div>
  );
}
