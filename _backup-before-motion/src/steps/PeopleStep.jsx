import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import gsap from 'gsap';
import { ArrowRight, Cake, Mail, MapPin, Pencil, Search, Trash2, UserPlus, X } from 'lucide-react';
import { useForm } from '../state/FormContext';
import { Button, TextInput } from '../components/ui';
import { PersonModal } from '../components/People';
import { ageFrom, childOptions, fmtDate, shortName } from '../data/helpers';

export const validate = () => ({});

const roleOf = (p) => p.role || p.relationship || 'Person';
const initials = (p) => ((p.firstName?.[0] || '') + (p.lastName?.[0] || '')).toUpperCase() || '?';
const isMinor = (p) => {
  const age = ageFrom(p.dob);
  return age != null ? age < 18 : p.isAdult === 'No';
};
const born = (p) => {
  if (!p.dob) return 'No date of birth';
  return `${fmtDate(p.dob)} · ${ageFrom(p.dob)} yrs`;
};
const mobileOf = (p) => (p.mobile ? `${p.mobileCode || '+44'} ${p.mobile}` : '');

const FILTERS = [
  { id: 'all', label: 'Everyone', test: () => true },
  { id: 'clients', label: 'Clients', test: (p) => p.locked },
  { id: 'others', label: 'Family & others', test: (p) => !p.locked },
  { id: 'minors', label: 'Under 18', test: isMinor },
];

function PersonCard({ p, onOpen }) {
  const place = [p.town, p.postcode].filter(Boolean).join(', ');
  return (
    <button type="button" className={`folk-card ${p.locked ? 'is-client' : ''}`} onClick={onOpen} aria-label={`View ${shortName(p) || 'Unnamed'}`}>
      <span className="folk-top">
        <span className="folk-avatar">{initials(p)}</span>
        <span className="folk-id">
          <strong>{shortName(p) || 'Unnamed'}</strong>
          <span className="folk-role">{roleOf(p)}</span>
        </span>
        {isMinor(p) && <span className="folk-flag">Under 18</span>}
      </span>
      <span className="folk-meta">
        <span><Cake size={15} /><i>{born(p)}</i></span>
        <span><MapPin size={15} /><i>{place || 'No address'}</i></span>
        <span><Mail size={15} /><i>{p.email || mobileOf(p) || 'No contact details'}</i></span>
      </span>
      <span className="folk-more">View details <ArrowRight size={15} /></span>
    </button>
  );
}

const Detail = ({ label, children, wide }) => (
  <div className={`folk-detail ${wide ? 'wide' : ''}`}><span>{label}</span><p>{children || '—'}</p></div>
);

/** Full record, sliding in from the right */
function Drawer({ p, parent, paused, onClose, onEdit, onDelete, onGoDetails }) {
  const panel = useRef(null);
  const veil = useRef(null);
  const [confirm, setConfirm] = useState(false);

  useLayoutEffect(() => {
    const tl = gsap.timeline()
      .fromTo(veil.current, { opacity: 0 }, { opacity: 1, duration: 0.25 })
      .fromTo(panel.current, { xPercent: 100 }, { xPercent: 0, duration: 0.45, ease: 'power3.out' }, 0)
      .from(panel.current.querySelectorAll('.folk-detail'), { y: 12, opacity: 0, duration: 0.3, stagger: 0.025 }, 0.15);
    return () => tl.progress(1).kill();
  }, []);

  const close = () => gsap.timeline({ onComplete: onClose })
    .to(panel.current, { xPercent: 100, duration: 0.28, ease: 'power2.in' })
    .to(veil.current, { opacity: 0, duration: 0.2 }, 0.08);

  useEffect(() => {
    const key = (e) => { if (e.key === 'Escape' && !paused) onClose(); };
    document.addEventListener('keydown', key);
    return () => document.removeEventListener('keydown', key);
  }, [paused, onClose]);

  return createPortal(
    <div className="folk-veil" ref={veil} onMouseDown={(e) => e.target === veil.current && close()}>
      <aside className="folk-drawer" ref={panel} role="dialog" aria-modal="true" aria-label={shortName(p)}>
        <header>
          <span className="folk-avatar big">{initials(p)}</span>
          <div>
            <h2>{shortName(p) || 'Unnamed'}</h2>
            <span className="folk-role">{roleOf(p)}</span>
          </div>
          <button type="button" className="folk-close" onClick={close} aria-label="Close"><X size={20} /></button>
        </header>
        <div className="folk-body">
          <h3>Personal Details</h3>
          <div className="folk-details">
            <Detail label="Title">{p.title}</Detail>
            <Detail label="First Name">{p.firstName}</Detail>
            <Detail label="Middle Name">{p.middleName}</Detail>
            <Detail label="Last Name">{p.lastName}</Detail>
            <Detail label="Date of Birth">{fmtDate(p.dob)}</Detail>
            <Detail label="Gender">{p.gender}</Detail>
            {p.id !== 'c1' && <Detail label="Relationship">{p.relationship}</Detail>}
            <Detail label="Is Deceased">{p.deceased}</Detail>
            <Detail label="Has Capacity">{p.capacity}</Detail>
            {parent && <Detail label="Child Parent(s)">{parent}</Detail>}
          </div>
          <h3>Contact Information</h3>
          <div className="folk-details">
            <Detail label="Email Address" wide>{p.email}</Detail>
            <Detail label="Mobile Number">{mobileOf(p)}</Detail>
            <Detail label="Telephone">{p.telephone}</Detail>
            <Detail label="Address" wide>{[p.address, p.town, p.county, p.postcode].filter(Boolean).join(', ')}</Detail>
          </div>
        </div>
        <footer>
          {p.locked && <Button icon={Pencil} onClick={onGoDetails}>Edit on Details page</Button>}
          {!p.locked && confirm && (
            <>
              <span>Delete this person?</span>
              <Button variant="ghost" onClick={() => setConfirm(false)}>Keep</Button>
              <Button className="danger" icon={Trash2} onClick={onDelete}>Delete</Button>
            </>
          )}
          {!p.locked && !confirm && (
            <>
              <Button variant="ghost" icon={Trash2} onClick={() => setConfirm(true)}>Delete</Button>
              <Button icon={Pencil} onClick={onEdit}>Edit Details</Button>
            </>
          )}
        </footer>
      </aside>
    </div>,
    document.body,
  );
}

export default function PeopleStep({ goTo }) {
  const { data, people, addPerson, updatePerson, removePerson } = useForm();
  const [modal, setModal] = useState(null); // null | 'new' | 'edit'
  const [openId, setOpenId] = useState(null);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('all');
  const grid = useRef(null);

  const test = FILTERS.find((f) => f.id === filter).test;
  const shown = people.filter((p) => test(p) && `${shortName(p)} ${roleOf(p)}`.toLowerCase().includes(query.trim().toLowerCase()));
  const person = people.find((p) => p.id === openId);
  const parent = person && childOptions(data.details).find((o) => o.value === person.childOf)?.label;

  useLayoutEffect(() => {
    /* cards arrive one after another from the left */
    const tw = gsap.fromTo(grid.current.children, { x: -90, rotate: -4, opacity: 0 },
      { x: 0, rotate: 0, opacity: 1, duration: 0.65, delay: 0.1, ease: 'back.out(1.4)', stagger: 0.12, clearProps: 'transform,opacity' });
    return () => tw.progress(1).kill();
  }, [filter, people.length]);

  return (
    <div className="folk">
      <div className="folk-tools">
        <div className="folk-search"><Search size={17} /><TextInput aria-label="Search people" placeholder="Search by name or relationship" value={query} onChange={setQuery} /></div>
        <Button icon={UserPlus} onClick={() => setModal('new')}>Add Person</Button>
      </div>
      <div className="folk-filters" role="group" aria-label="Filter people">
        {FILTERS.map((f) => (
          <button type="button" key={f.id} className={f.id === filter ? 'on' : ''} aria-pressed={f.id === filter} onClick={() => setFilter(f.id)}>
            {f.label}<b>{people.filter(f.test).length}</b>
          </button>
        ))}
      </div>

      <div className="folk-grid" ref={grid}>
        {shown.map((p) => <PersonCard key={p.id} p={p} onOpen={() => setOpenId(p.id)} />)}
        <button type="button" className="folk-add" onClick={() => setModal('new')}>
          <span><UserPlus size={22} /></span>Add a new person
        </button>
      </div>
      {!shown.length && <p className="folk-empty">No one matches that search or filter.</p>}

      {person && (
        <Drawer key={person.id} p={person} parent={parent} paused={modal !== null}
          onClose={() => setOpenId(null)} onEdit={() => setModal('edit')}
          onDelete={() => { setOpenId(null); removePerson(person.id); }}
          onGoDetails={() => { setOpenId(null); goTo('details'); }} />
      )}
      {modal && (
        <PersonModal initial={modal === 'edit' ? person : undefined} onClose={() => setModal(null)}
          onSave={(vals) => {
            if (modal === 'edit') updatePerson(person.id, vals);
            else { addPerson(vals); setFilter('all'); setQuery(''); }
            setModal(null);
          }} />
      )}
    </div>
  );
}
