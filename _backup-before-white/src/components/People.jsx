import { useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import gsap from 'gsap';
import { Plus } from 'lucide-react';
import { useForm } from '../state/FormContext';
import { DatePicker } from './DatePicker';
import { Button, Field, Item, PhoneInput, SelectInput, TextInput } from './ui';
import { CHILD_RELATIONSHIPS, CLASS_GIFTS, COUNTRIES, GENDERS, PREDECEASED, RELATIONSHIPS, TITLES } from '../data/options';
import { adultFrom, childOptions, req, shortName, uid, validatePerson } from '../data/helpers';

export function PersonModal({ initial, onSave, onClose }) {
  const [v, setV] = useState(() => initial || { country: 'United Kingdom', deceased: 'No', capacity: 'Yes', mobileCode: '+44' });
  const [errs, setErrs] = useState({});
  const { data } = useForm();
  const box = useRef(null);

  useLayoutEffect(() => {
    const tw = gsap.fromTo(box.current, { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 0.3, ease: 'power3.out' });
    return () => tw.kill();
  }, []);

  const set = (k) => (val) => {
    setV((x) => ({ ...x, [k]: val, ...(k === 'dob' && adultFrom(val) ? { isAdult: adultFrom(val) } : {}) }));
    setErrs((e) => ({ ...e, [k]: undefined }));
  };
  const save = () => {
    const e = validatePerson(v);
    if (Object.keys(e).length) { setErrs(e); return; }
    onSave(v);
  };
  const text = (k, label, cls, extra = {}) => (
    <Field label={label} error={errs[k]} className={cls}><TextInput value={v[k]} error={errs[k]} onChange={set(k)} {...extra} /></Field>
  );
  const select = (k, label, options, cls) => (
    <Field label={label} error={errs[k]} className={cls}><SelectInput value={v[k]} options={options} error={errs[k]} onChange={set(k)} /></Field>
  );

  return createPortal(
    <div className="modal-veil" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal" ref={box} role="dialog" aria-modal="true">
        <header><h3>{initial ? 'Edit Person' : 'Add Person'}</h3></header>
        <div className="modal-body">
          <h4>Personal Information</h4>
          <div className="grid12">
            {select('title', 'Title', TITLES, 'c2')}
            {text('firstName', 'First Name', 'c5')}
            {text('middleName', 'Middle Name', 'c5')}
            {text('lastName', 'Last Name', 'c6')}
            {select('gender', 'Gender', GENDERS, 'c6')}
            {select('deceased', 'Is Deceased', ['Yes', 'No'], 'c6')}
            {select('capacity', 'Has Capacity', ['Yes', 'No'], 'c6')}
          </div>
          <h4>Contact Details</h4>
          <div className="grid12">
            {text('address', 'Address', 'c12', { search: true })}
            {text('town', 'Town/City', 'c12')}
            {text('county', 'County', 'c9')}
            {text('postcode', 'Postcode', 'c3', { search: true })}
            {select('country', 'Country', COUNTRIES, 'c12')}
            <Field label="Mobile Number" className="c6">
              <PhoneInput code={v.mobileCode} onCode={set('mobileCode')} value={v.mobile} onChange={set('mobile')}>
                <Button disabled title="Needs an SMS verification service – not connected yet">Verify</Button>
              </PhoneInput>
            </Field>
            {text('telephone', 'Telephone', 'c6', { type: 'tel' })}
            {text('email', 'Email', 'c12', { type: 'email' })}
            <Field label="Date of Birth" className="c9"><DatePicker value={v.dob} onChange={set('dob')} /></Field>
            {select('isAdult', 'Is 18 or over', ['Yes', 'No'], 'c3')}
          </div>
          <h4>Other Information</h4>
          <div className="grid12">
            {select('relationship', 'Relationship to Client', RELATIONSHIPS, 'c6')}
            {CHILD_RELATIONSHIPS.includes(v.relationship) && select('childOf', 'Whose Child is this?', childOptions(data.details), 'c6')}
          </div>
        </div>
        <footer>
          <Button onClick={save}>OK</Button>
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
        </footer>
      </div>
    </div>,
    document.body,
  );
}

/**
 * Person picker with the read-only record underneath, as in the client's system.
 * variant: full (executors, guardians) | gift (legacies) | beneficiary (property) | residue | exclusion
 */
export function PersonRecord({ value, onChange, error, variant = 'full', filter }) {
  const { people, addPerson, updatePerson } = useForm();
  const [modal, setModal] = useState(null); // null | 'new' | 'edit'
  const p = people.find((x) => x.id === value);
  const options = people.filter((x) => !filter || filter(x) || x.id === value).map((x) => ({ value: x.id, label: shortName(x) || 'Unnamed' }));

  const ro = (label, key, cls, search) => (
    <Field label={label} className={cls}><TextInput disabled search={search} value={p?.[key]} /></Field>
  );
  const mobile = (cls) => (
    <Field label="Mobile Number" className={cls}><PhoneInput disabled code={p?.mobileCode} value={p?.mobile} /></Field>
  );
  const withContact = variant === 'gift' || variant === 'beneficiary';

  return (
    <div className="record">
      <Field error={error}>
        <div className="pick-row">
          <SelectInput aria-label="Choose a person" value={value} options={options} error={error} onChange={onChange} />
          <Button variant="ghost" onClick={() => setModal('new')}>Add Person</Button>
          {p && !p.locked && <Button variant="ghost" onClick={() => setModal('edit')}>Edit Person</Button>}
        </div>
      </Field>
      {variant === 'gift' && <p className="record-cap">Gift to</p>}
      <div className="grid12">
        {ro('Title', 'title', 'c2')}
        {ro('First Name', 'firstName', 'c5')}
        {ro(variant === 'residue' ? 'Middle Name(s)' : 'Middle Name', 'middleName', 'c5')}
        {ro('Last Name', 'lastName', 'c12')}
        {variant === 'full' && (
          <>
            {ro('Address', 'address', 'c12', true)}
            {ro('Town/City', 'town', 'c12')}
            {ro('County', 'county', 'c6')}
            {ro('Postcode', 'postcode', 'c6', true)}
            {ro('Relationship to Testator', 'relationship', 'c6')}
            {ro('Telephone', 'telephone', 'c6')}
            {ro('Email', 'email', 'c12')}
            {mobile('c6')}
            <Field label="Date of Birth" className="c6"><DatePicker disabled value={p?.dob} /></Field>
          </>
        )}
        {withContact && (<>{ro('Relationship to Testator', 'relationship', 'c12')}{ro('Email', 'email', 'c6')}{mobile('c6')}</>)}
        {variant === 'residue' && ro('Relationship', 'relationship', 'c12')}
        {variant === 'exclusion' && ro('Relationship to Testator', 'relationship', 'c12')}
      </div>
      {modal && (
        <PersonModal initial={modal === 'edit' ? p : undefined} onClose={() => setModal(null)}
          onSave={(vals) => {
            if (modal === 'edit') updatePerson(p.id, vals); else onChange(addPerson(vals));
            setModal(null);
          }} />
      )}
    </div>
  );
}

/** Repeating list of person records (executors, guardians, exclusions) */
export function PersonList({ path, addLabel, anotherLabel, variant, filter }) {
  const { get, set, errors } = useForm();
  const items = get(path) || [];
  return (
    <div className="stack">
      {items.map((it, i) => (
        <Item key={it.id} onRemove={() => set(path, items.filter((x) => x.id !== it.id))}>
          <PersonRecord value={it.personId} variant={variant} filter={filter}
            error={errors[`${path}.${i}.personId`]} onChange={(v) => set(`${path}.${i}.personId`, v)} />
        </Item>
      ))}
      <div>
        <Button variant="ghost" icon={Plus} onClick={() => set(path, [...items, { id: uid(), personId: '' }])}>
          {items.length && anotherLabel ? anotherLabel : addLabel}
        </Button>
      </div>
    </div>
  );
}

/** A single button that then asks which kind of entry to add */
export function AddMenu({ label, choices }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="add-menu">
      <Button variant="ghost" icon={Plus} aria-expanded={open} onClick={() => setOpen((o) => !o)}>{label}</Button>
      {open && choices.map((c) => (
        <Button key={c.label} variant="soft" onClick={() => { c.onPick(); setOpen(false); }}>{c.label}</Button>
      ))}
    </div>
  );
}

export const shareTotal = (...lists) => lists.flat().reduce((a, b) => a + (Number(b?.percent) || 0), 0);

export function Totals({ lists }) {
  const total = shareTotal(...lists);
  return (
    <div className="totals">
      <p>Total Share Unallocated: <output>{100 - total}</output> %</p>
      <p>Total Share Allocated: <output className={total === 100 ? 'ok' : 'bad'}>{total}</output> %</p>
    </div>
  );
}

/** Beneficiaries: person, class or charity, with predeceased rule and share */
export function BeneficiaryList({ path, equal = true, addLabel = 'Add a Beneficiary', variant = 'beneficiary', allowCharity }) {
  const { get, set, errors } = useForm();
  const items = get(path) || [];
  const add = (kind) => () => set(path, [...items, { id: uid(), kind, personId: '', classGift: '', name: '', predeceased: '', percent: '' }]);
  const choices = [
    { label: 'Individual', onPick: add('person') },
    { label: 'Class', onPick: add('class') },
    ...(allowCharity ? [{ label: 'Charity', onPick: add('charity') }] : []),
  ];
  return (
    <div className="stack">
      {items.map((it, i) => {
        const k = `${path}.${i}`;
        return (
          <Item key={it.id} onRemove={() => set(path, items.filter((x) => x.id !== it.id))}>
            {it.kind === 'class' && (
              <Field label="Class Gift Recipient" error={errors[`${k}.classGift`]}>
                <SelectInput value={it.classGift} options={CLASS_GIFTS} error={errors[`${k}.classGift`]} onChange={(v) => set(`${k}.classGift`, v)} />
              </Field>
            )}
            {it.kind === 'charity' && (
              <Field label="Charity Name" error={errors[`${k}.name`]}>
                <TextInput value={it.name} error={errors[`${k}.name`]} onChange={(v) => set(`${k}.name`, v)} />
              </Field>
            )}
            {it.kind === 'person' && (
              <PersonRecord variant={variant} value={it.personId} error={errors[`${k}.personId`]} onChange={(v) => set(`${k}.personId`, v)} />
            )}
            {it.kind !== 'charity' && (
              <Field label="If Predeceased, their share to pass to..." error={errors[`${k}.predeceased`]}>
                <SelectInput value={it.predeceased} options={PREDECEASED} error={errors[`${k}.predeceased`]} onChange={(v) => set(`${k}.predeceased`, v)} />
              </Field>
            )}
            {equal ? <p className="share">Share 1/{items.length}</p> : (
              <Field label="Share (%)" className="share-field" error={errors[`${k}.percent`]}>
                <TextInput type="number" min="0" max="100" value={it.percent} error={errors[`${k}.percent`]} onChange={(v) => set(`${k}.percent`, v)} />
              </Field>
            )}
          </Item>
        );
      })}
      <AddMenu label={addLabel} choices={choices} />
    </div>
  );
}

export const validateBeneficiaryItems = (items, path, out, equal) => {
  items.forEach((it, i) => {
    const k = `${path}.${i}`;
    if (it.kind === 'class') req(out, `${k}.classGift`, it.classGift);
    else if (it.kind === 'charity') req(out, `${k}.name`, it.name);
    else req(out, `${k}.personId`, it.personId);
    if (it.kind !== 'charity') req(out, `${k}.predeceased`, it.predeceased);
    if (!equal) req(out, `${k}.percent`, it.percent);
  });
};
