import { useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { AlertCircle, Check, ChevronDown, Info as InfoIcon, StickyNote, Trash2 } from 'lucide-react';

export function Field({ label, error, hint, children, span, className = '' }) {
  return (
    <div className={`field ${error ? 'has-error' : ''} ${span === 2 ? 'span-2' : ''} ${className}`}>
      {label && <label className="label">{label}</label>}
      {children}
      {hint && !error && <p className="hint">{hint}</p>}
      {error && (
        <p className="err">
          <AlertCircle size={12} /> {error}
        </p>
      )}
    </div>
  );
}

export function TextInput({ value, onChange, icon: Icon, error, type = 'text', prefix, ...rest }) {
  return (
    <div className={`input ${error ? 'invalid' : ''}`}>
      {Icon && <Icon size={16} className="input-icon" />}
      {prefix && <span className="input-prefix">{prefix}</span>}
      <input type={type} value={value ?? ''} onChange={(e) => onChange(e.target.value)} {...rest} />
    </div>
  );
}

export function SelectInput({ value, onChange, options, placeholder = 'Select…', error }) {
  return (
    <div className={`input select ${error ? 'invalid' : ''} ${value ? '' : 'is-empty'}`}>
      <select value={value ?? ''} onChange={(e) => onChange(e.target.value)}>
        <option value="">{placeholder}</option>
        {options.map((o) => {
          const v = typeof o === 'string' ? o : o.value;
          const l = typeof o === 'string' ? o : o.label;
          return <option key={v} value={v}>{l}</option>;
        })}
      </select>
      <ChevronDown size={16} className="chev" />
    </div>
  );
}

export function YesNo({ value, onChange, error }) {
  return (
    <div className={`yesno ${error ? 'invalid' : ''}`} role="radiogroup">
      {['Yes', 'No'].map((o) => (
        <button type="button" key={o} role="radio" aria-checked={value === o}
          className={value === o ? 'on' : ''} onClick={() => onChange(o)}>
          {o}
        </button>
      ))}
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

export function Button({ variant = 'primary', icon: Icon, iconRight: IconR, children, className = '', onClick, disabled, ...rest }) {
  const btnRef = useRef(null);
  const iconRef = useRef(null);
  const handleClick = (e) => {
    if (!disabled) {
      const btn = btnRef.current;
      if (btn) gsap.fromTo(btn, { scale: 1 }, { scale: 0.93, duration: 0.12, ease: 'power2.out', yoyo: true, repeat: 1, overwrite: 'auto' });
      if (iconRef.current) gsap.fromTo(iconRef.current, { x: 0 }, { x: 6, duration: 0.2, ease: 'power2.out', yoyo: true, repeat: 1, overwrite: 'auto' });
    }
    onClick?.(e);
  };
  return (
    <button type="button" ref={btnRef} className={`btn btn-${variant} ${className}`} disabled={disabled} onClick={handleClick} {...rest}>
      {Icon && <Icon size={16} />}
      {children}
      {IconR && <span className="btn-icon-r" ref={iconRef}><IconR size={16} /></span>}
    </button>
  );
}

export function Card({ title, icon: Icon, children, aside, className = '' }) {
  return (
    <section className={`card ${className}`}>
      {(title || aside) && (
        <header className="card-head">
          <h3>{Icon && <Icon size={16} />}{title}</h3>
          {aside}
        </header>
      )}
      {children}
    </section>
  );
}

// Step titles now live in the hero panel (App.jsx)
export function StepHeader() {
  return null;
}

export function InfoNote({ children }) {
  return (
    <div className="info-note">
      <InfoIcon size={16} />
      <p>{children}</p>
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
      height: 'auto', opacity: 1, duration: 0.4, ease: 'power3.out',
      onComplete: () => { el.style.overflow = ''; el.style.height = ''; },
    });
    return () => tw.kill();
  }, []);
  return <div ref={ref} className={className}>{children}</div>;
}

/** Repeater item: animates in on mount and out on remove */
export function Item({ children, onRemove, label }) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const tw = gsap.from(ref.current, { y: 14, opacity: 0, duration: 0.45, ease: 'power3.out' });
    return () => tw.kill();
  }, []);
  const remove = () =>
    gsap.to(ref.current, {
      opacity: 0, scale: 0.97, height: 0, marginTop: 0, paddingTop: 0, paddingBottom: 0, duration: 0.3,
      ease: 'power2.in', onComplete: onRemove,
    });
  return (
    <div className="item" ref={ref}>
      <div className="item-top">
        <span className="item-label">{label}</span>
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
        <Button variant="ghost" icon={StickyNote} onClick={() => setOpen(true)}>Add notes</Button>
      ) : (
        <Reveal>
          <Field label="Notes">
            <Textarea value={value} onChange={onChange} placeholder="Anything the drafter should know…" />
          </Field>
        </Reveal>
      )}
    </div>
  );
}
