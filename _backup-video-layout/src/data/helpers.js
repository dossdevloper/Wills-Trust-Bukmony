import { CHILD_RELATIONSHIPS } from './options';

export const uid = () => Math.random().toString(36).slice(2, 9);

export const getIn = (obj, path) => path.split('.').reduce((o, k) => (o == null ? o : o[k]), obj);

export function setIn(obj, path, value) {
  const [k, ...rest] = Array.isArray(path) ? path : path.split('.');
  const clone = Array.isArray(obj) ? [...obj] : { ...obj };
  clone[k] = rest.length ? setIn(obj?.[k] ?? (Number.isNaN(Number(rest[0])) ? {} : []), rest, value) : value;
  return clone;
}

export const fullName = (p) => (p ? [p.title, p.firstName, p.middleName, p.lastName].filter(Boolean).join(' ') : '');
export const shortName = (p) => (p ? [p.firstName, p.lastName].filter(Boolean).join(' ') : '');

export function ageFrom(dob) {
  if (!dob) return null;
  const d = new Date(dob);
  if (Number.isNaN(d.getTime())) return null;
  const n = new Date();
  let a = n.getFullYear() - d.getFullYear();
  if (n < new Date(n.getFullYear(), d.getMonth(), d.getDate())) a -= 1;
  return a;
}

/** 'Yes' / 'No' from a complete date of birth, '' when unknown */
export const adultFrom = (dob) => {
  const a = ageFrom(dob);
  if (a == null) return '';
  return a >= 18 ? 'Yes' : 'No';
};

export const fmtDate = (dob) =>
  dob ? new Date(dob).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) : '';

export const emailOk = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);

/** Validate flat schema fields → writes errors into `out` keyed `${prefix}.${name}` */
export function validateFields(fields, values, prefix, out) {
  fields.forEach((f) => {
    if (f.showIf && !f.showIf(values)) return;
    const v = values[f.name];
    const key = `${prefix}.${f.name}`;
    if (f.required && (v === '' || v == null)) out[key] = 'Required';
    else if (f.type === 'email' && v && !emailOk(v)) out[key] = 'Enter a valid email';
  });
  return out;
}

export const req = (out, key, v) => {
  if (v === '' || v == null || (Array.isArray(v) && !v.length)) out[key] = 'Required';
};

/** Rules for the Add / Edit Person window */
export const validatePerson = (v) => {
  const out = {};
  ['title', 'firstName', 'lastName', 'isAdult'].forEach((k) => req(out, k, v[k]));
  if (v.isAdult === 'No') req(out, 'relationship', v.relationship);
  if (CHILD_RELATIONSHIPS.includes(v.relationship)) req(out, 'childOf', v.childOf);
  if (v.email && !emailOk(v.email)) out.email = 'Enter a valid email';
  return out;
};

/** "Whose Child is this?" choices */
export const childOptions = (details) => {
  const first = { value: 'c1', label: shortName(details.c1) || 'Client 1' };
  if (!details.hasSpouse) return [first];
  return [first, { value: 'c2', label: shortName(details.c2) || 'Client 2' }, { value: 'both', label: 'Both' }];
};
