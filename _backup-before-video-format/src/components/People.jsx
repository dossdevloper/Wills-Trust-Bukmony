import { useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import gsap from 'gsap';
import { Plus, UserPlus, Users, X } from 'lucide-react';
import { useForm } from '../state/FormContext';
import { Button, Field, Item, SelectInput, TextInput } from './ui';
import { GroupedForm } from './SchemaForm';
import { PERSON_GROUPS, flatten } from '../data/schema';
import { CLASS_GIFTS, PREDECEASED, CHILD_RELATIONSHIPS } from '../data/options';
import { ageFrom, fmtDate, fullName, initials, uid, validateFields } from '../data/helpers';

export function Avatar({ person, size = 40 }) {
  return <span className="avatar" style={{ width: size, height: size, fontSize: size * 0.36 }}>{initials(person)}</span>;
}

export function PersonChip({ person }) {
  const age = ageFrom(person.dob);
  const meta = [person.role || person.relationship, person.dob && `${fmtDate(person.dob)}${age != null ? ` · ${age}y` : ''}`,
    [person.town, person.postcode].filter(Boolean).join(', ')].filter(Boolean);
  return (
    <div className="chip">
      <Avatar person={person} size={34} />
      <div>
        <strong>{fullName(person)}</strong>
        <span>{meta.join('  •  ')}</span>
      </div>
    </div>
  );
}

export function PersonModal({ initial, onSave, onClose }) {
  const [vals, setVals] = useState(initial || { country: 'United Kingdom', deceased: 'No', capacity: 'Yes' });
  const [errs, setErrs] = useState({});
  const { data } = useForm();
  const box = useRef(null);
  const veil = useRef(null);

  useLayoutEffect(() => {
    gsap.fromTo(veil.current, { opacity: 0 }, { opacity: 1, duration: 0.25 });
    gsap.fromTo(box.current, { y: 40, opacity: 0, scale: 0.97 }, { y: 0, opacity: 1, scale: 1, duration: 0.45, ease: 'power3.out' });
  }, []);

  const close = () => {
    gsap.to(box.current, { y: 30, opacity: 0, duration: 0.22 });
    gsap.to(veil.current, { opacity: 0, duration: 0.22, onComplete: onClose });
  };
  const setField = (k, v) => setVals((x) => ({ ...x, [k]: v }));
  const save = () => {
    const e = validateFields(flatten(PERSON_GROUPS), vals, 'person', {});
    if (Object.keys(e).length) {
      setErrs(e);
      gsap.fromTo(box.current, { x: -8 }, { x: 0, duration: 0.5, ease: 'elastic.out(1,0.3)' });
      return;
    }
    onSave(vals);
  };
  const age = ageFrom(vals.dob);
  const isChild = CHILD_RELATIONSHIPS.includes(vals.relationship);

  return createPortal(
    <div className="modal-veil" ref={veil} onMouseDown={(e) => e.target === veil.current && close()}>
      <div className="modal" ref={box}>
        <header>
          <h3><UserPlus size={18} />{initial ? 'Edit person' : 'Add person'}</h3>
          <button className="icon-btn" onClick={close} aria-label="Close"><X size={18} /></button>
        </header>
        <div className="modal-body">
          <GroupedForm groups={PERSON_GROUPS} values={vals} onChange={setField} errors={errs} prefix="person" />
          {age != null && <p className="age-pill">{age >= 18 ? 'Aged 18 or over' : `Under 18 (${age})`}</p>}
          {isChild && (
            <div className="grid">
              <Field label="Whose child is this?">
                <SelectInput value={vals.childOf ?? ''} onChange={(v) => setField('childOf', v)}
                  options={[{ value: 'both', label: 'Both clients' }, { value: 'c1', label: 'Client 1' }, { value: 'c2', label: 'Client 2' }]} />
              </Field>
            </div>
          )}
        </div>
        <footer>
          <Button variant="ghost" onClick={close}>Cancel</Button>
          <Button onClick={save}>Save person</Button>
        </footer>
      </div>
    </div>,
    document.body,
  );
}

/** Pick an existing person or create a new one on the fly */
export function PersonSelect({ value, onChange, error, filter, label = 'Person', hint }) {
  const { people, addPerson } = useForm();
  const [open, setOpen] = useState(false);
  const opts = people.filter((p) => !filter || filter(p)).map((p) => ({
    value: p.id, label: `${fullName(p)}${p.role || p.relationship ? ` · ${p.role || p.relationship}` : ''}`,
  }));
  const sel = people.find((p) => p.id === value);
  return (
    <Field label={label} error={error} hint={hint} span={2}>
      <div className="ps-row">
        <SelectInput value={value} onChange={onChange} options={opts} placeholder="Choose a person…" error={error} />
        <Button variant="ghost" icon={Plus} onClick={() => setOpen(true)}>New</Button>
      </div>
      {sel && <PersonChip person={sel} />}
      {open && <PersonModal onClose={() => setOpen(false)} onSave={(p) => { onChange(addPerson(p)); setOpen(false); }} />}
    </Field>
  );
}

/** Repeating list of person pickers (executors, guardians, exclusions…) */
export function PersonList({ path, addLabel = 'Add person', itemLabel = 'Person', filter, hint }) {
  const { get, set, errors } = useForm();
  const items = get(path) || [];
  return (
    <div className="stack">
      {items.map((it, i) => (
        <Item key={it.id} label={`${itemLabel} ${i + 1}`} onRemove={() => set(path, items.filter((x) => x.id !== it.id))}>
          <PersonSelect value={it.personId} filter={filter} hint={hint} label="Person"
            error={errors[`${path}.${i}.personId`]} onChange={(v) => set(`${path}.${i}.personId`, v)} />
        </Item>
      ))}
      <Button variant="soft" icon={Plus} onClick={() => set(path, [...items, { id: uid(), personId: '' }])}>{addLabel}</Button>
    </div>
  );
}

/** Beneficiaries: person or class, with predeceased rule and optional % share */
export function BeneficiaryList({ path, equal = true, allowClass = true, charities }) {
  const { get, set, errors } = useForm();
  const items = get(path) || [];
  const total = items.reduce((a, b) => a + (Number(b.percent) || 0), 0);
  return (
    <div className="stack">
      {items.map((it, i) => (
        <Item key={it.id} label={it.kind === 'class' ? 'Class beneficiary' : `Beneficiary ${i + 1}`}
          onRemove={() => set(path, items.filter((x) => x.id !== it.id))}>
          <div className="grid">
            {it.kind === 'class' ? (
              <Field label="Class gift recipient" span={2} error={errors[`${path}.${i}.classGift`]}>
                <SelectInput value={it.classGift} options={CLASS_GIFTS} error={errors[`${path}.${i}.classGift`]}
                  onChange={(v) => set(`${path}.${i}.classGift`, v)} />
              </Field>
            ) : (
              <PersonSelect value={it.personId} error={errors[`${path}.${i}.personId`]}
                onChange={(v) => set(`${path}.${i}.personId`, v)} />
            )}
            <Field label="If predeceased, their share passes to…" error={errors[`${path}.${i}.predeceased`]}>
              <SelectInput value={it.predeceased} options={PREDECEASED} error={errors[`${path}.${i}.predeceased`]}
                onChange={(v) => set(`${path}.${i}.predeceased`, v)} />
            </Field>
            {equal ? (
              <Field label="Share"><div className="share-pill">1 / {items.length}</div></Field>
            ) : (
              <Field label="Share (%)" error={errors[`${path}.${i}.percent`]}>
                <TextInput type="number" min="0" max="100" value={it.percent} error={errors[`${path}.${i}.percent`]}
                  onChange={(v) => set(`${path}.${i}.percent`, v)} />
              </Field>
            )}
          </div>
        </Item>
      ))}
      {!equal && items.length > 0 && (
        <div className={`totals ${total === 100 ? 'ok' : ''}`}>
          <span>Allocated <b>{total}%</b></span>
          <span>Unallocated <b>{100 - total}%</b></span>
        </div>
      )}
      <div className="row">
        <Button variant="soft" icon={Plus}
          onClick={() => set(path, [...items, { id: uid(), kind: 'person', personId: '', predeceased: '', percent: '' }])}>
          Add beneficiary
        </Button>
        {allowClass && (
          <Button variant="ghost" icon={Users}
            onClick={() => set(path, [...items, { id: uid(), kind: 'class', classGift: '', predeceased: '', percent: '' }])}>
            Add a class
          </Button>
        )}
        {charities}
      </div>
    </div>
  );
}

export const validateBeneficiaries = (data, path, out, equal = true) => {
  const items = path.split('.').reduce((o, k) => o?.[k], data) || [];
  if (!items.length) out[`${path}.__empty`] = 'Add at least one beneficiary';
  items.forEach((it, i) => {
    if (it.kind === 'class') { if (!it.classGift) out[`${path}.${i}.classGift`] = 'Required'; }
    else if (!it.personId) out[`${path}.${i}.personId`] = 'Required';
    if (!it.predeceased) out[`${path}.${i}.predeceased`] = 'Required';
    if (!equal && !it.percent) out[`${path}.${i}.percent`] = 'Required';
  });
  if (!equal && items.length && items.reduce((a, b) => a + (Number(b.percent) || 0), 0) !== 100)
    out[`${path}.__total`] = 'Shares must total 100%';
};
