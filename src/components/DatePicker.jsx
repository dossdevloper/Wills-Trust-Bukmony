import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import gsap from 'gsap';
import { CalendarDays, ChevronLeft, ChevronRight } from 'lucide-react';

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const WEEK = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];
const MAX_AGE = 120;

const pad = (n) => String(n).padStart(2, '0');
const toIso = (y, m, d) => `${y}-${pad(m + 1)}-${pad(d)}`;
const toText = (iso) => (iso ? iso.split('-').reverse().join('/') : '');
const todayIso = () => { const n = new Date(); return toIso(n.getFullYear(), n.getMonth(), n.getDate()); };

/** 'DD/MM/YYYY' → 'YYYY-MM-DD', or '' if it is not a real date of birth */
function parseText(text) {
  const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(text);
  if (!match) return '';
  const [, d, m, y] = match.map(Number);
  const date = new Date(y, m - 1, d);
  if (date.getFullYear() !== y || date.getMonth() !== m - 1 || date.getDate() !== d) return '';
  const iso = toIso(y, m - 1, d);
  return iso <= todayIso() && y >= new Date().getFullYear() - MAX_AGE ? iso : '';
}

/** Adds the slashes while the user types */
function mask(raw) {
  const n = raw.replace(/\D/g, '').slice(0, 8);
  return [n.slice(0, 2), n.slice(2, 4), n.slice(4)].filter(Boolean).join('/');
}

function Calendar({ value, onPick, onClear, anchor, popRef }) {
  const now = new Date();
  const thisYear = now.getFullYear();
  const selected = value ? value.split('-').map(Number) : null;
  const [view, setView] = useState(selected ? 'days' : 'years'); // a new birth date starts with the year
  const [year, setYear] = useState(selected ? selected[0] : thisYear - 40);
  const [month, setMonth] = useState(selected ? selected[1] - 1 : now.getMonth());
  const [pos, setPos] = useState({ top: 0, left: 0 });
  const grid = useRef(null);

  /* the calendar floats above the page so that cards and windows cannot cut it off */
  const place = useCallback(() => {
    const a = anchor.current?.getBoundingClientRect();
    const box = popRef.current;
    if (!a || !box) return;
    const w = box.offsetWidth; const h = box.offsetHeight; const gap = 6; const edge = 8;
    const clampX = (x) => Math.min(Math.max(edge, x), window.innerWidth - w - edge);
    let top = a.bottom + gap;
    let left = clampX(a.left);
    if (top + h > window.innerHeight - edge) {
      if (a.top - h - gap >= edge) top = a.top - h - gap;
      else {
        // short window: sit beside the field so the typed date stays visible
        top = Math.max(edge, window.innerHeight - h - edge);
        if (a.right + gap + w <= window.innerWidth - edge) left = a.right + gap;
        else if (a.left - gap - w >= edge) left = a.left - gap - w;
      }
    }
    setPos({ top, left });
  }, [anchor, popRef]);

  useLayoutEffect(() => { place(); }, [place, view, year, month]);
  useEffect(() => {
    window.addEventListener('resize', place);
    window.addEventListener('scroll', place, true);
    return () => { window.removeEventListener('resize', place); window.removeEventListener('scroll', place, true); };
  }, [place]);

  useLayoutEffect(() => {
    const tw = gsap.fromTo(popRef.current, { opacity: 0, scale: 0.94, y: -6 }, { opacity: 1, scale: 1, y: 0, duration: 0.28, ease: 'back.out(1.8)', clearProps: 'transform' });
    return () => tw.kill();
  }, [popRef]);

  useLayoutEffect(() => {
    const tw = gsap.from(grid.current.children, { opacity: 0, y: 8, duration: 0.25, stagger: { amount: 0.16 }, ease: 'power2.out', clearProps: 'all' });
    return () => tw.progress(1).kill();
  }, [view, month, year]);

  const decade = year - ((year - (thisYear - MAX_AGE)) % 12);
  const step = (dir) => {
    if (view === 'years') setYear((y) => Math.min(thisYear, Math.max(thisYear - MAX_AGE, y + dir * 12)));
    else if (view === 'months') setYear((y) => Math.min(thisYear, Math.max(thisYear - MAX_AGE, y + dir)));
    else {
      const d = new Date(year, month + dir, 1);
      if (d.getFullYear() > thisYear || d.getFullYear() < thisYear - MAX_AGE) return;
      setYear(d.getFullYear()); setMonth(d.getMonth());
    }
  };

  const lead = (new Date(year, month, 1).getDay() + 6) % 7; // Monday first
  const length = new Date(year, month + 1, 0).getDate();
  const today = todayIso();

  return createPortal(
    <div className="cal" ref={popRef} style={pos} role="dialog" aria-label="Choose a date">
      <div className="cal-head">
        <button type="button" className="cal-arrow" onClick={() => step(-1)} aria-label="Previous"><ChevronLeft size={18} /></button>
        <div className="cal-title">
          {view === 'days' && <button type="button" onClick={() => setView('months')}>{MONTHS[month]}</button>}
          <button type="button" onClick={() => setView(view === 'years' ? 'days' : 'years')}>
            {view === 'years' ? `${decade} – ${Math.min(thisYear, decade + 11)}` : year}
          </button>
        </div>
        <button type="button" className="cal-arrow" onClick={() => step(1)} aria-label="Next"><ChevronRight size={18} /></button>
      </div>
      <p className="cal-hint">{view === 'years' ? 'Choose a year' : view === 'months' ? 'Choose a month' : 'Choose a day'}</p>

      {view === 'days' && <div className="cal-week">{WEEK.map((d) => <span key={d}>{d}</span>)}</div>}

      <div className={`cal-grid ${view}`} ref={grid}>
        {view === 'years' && Array.from({ length: 12 }, (_, i) => decade + i).map((y) => (
          <button type="button" key={y} disabled={y > thisYear} className={selected?.[0] === y ? 'on' : ''}
            onClick={() => { setYear(y); setView('months'); }}>{y}</button>
        ))}
        {view === 'months' && MONTHS.map((name, i) => (
          <button type="button" key={name} disabled={year === thisYear && i > now.getMonth()}
            className={selected && selected[0] === year && selected[1] === i + 1 ? 'on' : ''}
            onClick={() => { setMonth(i); setView('days'); }}>{name.slice(0, 3)}</button>
        ))}
        {view === 'days' && Array.from({ length: lead }, (_, i) => <span key={`gap${i}`} />)}
        {view === 'days' && Array.from({ length }, (_, i) => {
          const iso = toIso(year, month, i + 1);
          return (
            <button type="button" key={iso} disabled={iso > today} aria-pressed={iso === value}
              aria-label={`${i + 1} ${MONTHS[month]} ${year}`}
              className={`${iso === value ? 'on' : ''} ${iso === today ? 'today' : ''}`} onClick={() => onPick(iso)}>{i + 1}</button>
          );
        })}
      </div>

      <div className="cal-foot">
        <button type="button" onClick={onClear}>Clear</button>
        <button type="button" onClick={() => onPick(today)}>Today</button>
      </div>
    </div>,
    document.body,
  );
}

/** Date of birth field: type DD/MM/YYYY or pick from the calendar. Value is 'YYYY-MM-DD' or ''. */
export function DatePicker({ value, onChange, error, disabled, label = 'Date of birth' }) {
  const [text, setText] = useState(() => toText(value));
  const [open, setOpen] = useState(false);
  const [bad, setBad] = useState(false);
  const anchor = useRef(null);
  const pop = useRef(null);
  const emitted = useRef(value || '');

  /* follow changes made elsewhere, without wiping a half-typed date */
  useEffect(() => {
    if ((value || '') !== emitted.current) { emitted.current = value || ''; setText(toText(value)); setBad(false); }
  }, [value]);

  useEffect(() => {
    if (!open) return undefined;
    const outside = (e) => { if (!anchor.current?.contains(e.target) && !pop.current?.contains(e.target)) setOpen(false); };
    const escape = (e) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('mousedown', outside);
    document.addEventListener('keydown', escape);
    return () => { document.removeEventListener('mousedown', outside); document.removeEventListener('keydown', escape); };
  }, [open]);

  const emit = (iso) => { emitted.current = iso; onChange?.(iso); };
  const type = (raw) => {
    const next = mask(raw);
    setText(next); setBad(next.length === 10 && !parseText(next));
    emit(parseText(next));
  };
  const pick = (iso) => { setText(toText(iso)); setBad(false); emit(iso); setOpen(false); };

  return (
    <>
      <div ref={anchor} className={`input datepick ${error || bad ? 'invalid' : ''} ${disabled ? 'disabled' : ''} ${open ? 'open' : ''}`}>
        <input type="text" inputMode="numeric" placeholder={disabled ? '' : 'DD/MM/YYYY'} aria-label={label} autoComplete="off"
          value={disabled ? toText(value) : text} disabled={disabled}
          onChange={(e) => { setOpen(false); type(e.target.value); }}
          onClick={() => setOpen(false)}
          onKeyDown={(e) => setOpen(e.key === 'ArrowDown')}
          onBlur={() => setBad(text !== '' && !parseText(text))} />
        <button type="button" className="datepick-btn" disabled={disabled} onClick={() => setOpen((o) => !o)} aria-label="Open calendar" aria-expanded={open}>
          <CalendarDays size={17} />
        </button>
      </div>
      {bad && !error && <p className="err">Enter a real past date as DD/MM/YYYY</p>}
      {open && !disabled && <Calendar value={value} anchor={anchor} popRef={pop} onPick={pick} onClear={() => pick('')} />}
    </>
  );
}
