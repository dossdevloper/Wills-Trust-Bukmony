import { Home, MapPin, Phone, Mail, User, ShieldCheck } from 'lucide-react';
import {
  TITLES, GENDERS, MARITAL, JURISDICTIONS, COUNTRIES, RELATIONSHIPS,
} from './options';

/**
 * Field schema. Every field = { name, label, type, required?, options?, showIf?, icon?, span? }
 * `name` is the key that will map 1:1 to a Zoho Creator field link name later.
 * types: text | email | tel | date | select | yesno | textarea
 */
const t = (name, label, extra = {}) => ({ name, label, type: 'text', ...extra });
const s = (name, label, options, extra = {}) => ({ name, label, type: 'select', options, ...extra });
const yn = (name, label, extra = {}) => ({ name, label, type: 'yesno', required: true, ...extra });

const nameFields = [
  s('title', 'Title', TITLES, { required: true }),
  t('firstName', 'Forename(s)', { required: true }),
  t('middleName', 'Middle name(s)'),
  t('lastName', 'Surname', { required: true }),
];

const contactFields = [
  t('address', 'Address line 1', { icon: Home, required: true, span: 2 }),
  t('town', 'Town / City', { required: true }),
  t('county', 'County'),
  t('postcode', 'Postcode', { icon: MapPin, required: true }),
];

const phones = [
  t('telephone', 'Telephone', { type: 'tel', icon: Phone }),
  t('mobile', 'Mobile', { type: 'tel', icon: Phone }),
  t('email', 'Email', { type: 'email', icon: Mail, span: 2 }),
];

export const CLIENT1_GROUPS = [
  { title: 'Personal', icon: User, fields: [
    ...nameFields,
    yn('knownByOtherNames', 'Known by any other names?'),
    s('gender', 'Gender', GENDERS, { required: true }),
    { name: 'dob', label: 'Date of birth', type: 'date', required: true },
    yn('deceased', 'Is this client deceased?'),
  ] },
  { title: 'Capacity', icon: ShieldCheck, fields: [
    yn('capacity', 'Has capacity?'),
    yn('ableToRead', 'Able to read?'),
    yn('canSign', 'Can sign documents?'),
  ] },
  { title: 'Contact & residence', icon: MapPin, fields: [
    ...contactFields,
    s('jurisdiction', 'Jurisdiction', JURISDICTIONS, { required: true }),
    yn('domicileUK', 'Domicile UK?'),
    ...phones,
    s('maritalStatus', 'Marital status', MARITAL),
    yn('everWidowed', 'Ever been widowed?'),
    t('clientRef', 'Personal client reference'),
  ] },
];

export const CLIENT2_GROUPS = [
  { title: 'Personal', icon: User, fields: [
    ...nameFields,
    yn('knownByOtherNames', 'Known by any other names?'),
    s('gender', 'Gender', GENDERS, { required: true }),
    { name: 'dob', label: 'Date of birth', type: 'date', required: true },
    yn('deceased', 'Is this client deceased?'),
  ] },
  { title: 'Capacity', icon: ShieldCheck, fields: [
    yn('capacity', 'Has capacity?'),
    yn('ableToRead', 'Able to read?'),
    yn('canSign', 'Can sign documents?'),
    yn('domicileUK', 'Domicile UK?'),
  ] },
  { title: 'Contact & relationship', icon: Phone, fields: [
    ...phones,
    s('relationship', 'Relationship', RELATIONSHIPS, { required: true }),
    yn('advising', 'Are you also advising this person?'),
    yn('everWidowed', 'Ever been widowed?'),
  ] },
];

export const PERSON_GROUPS = [
  { title: 'Personal information', icon: User, fields: [
    ...nameFields,
    s('gender', 'Gender', GENDERS),
    { name: 'dob', label: 'Date of birth', type: 'date' },
    yn('deceased', 'Is deceased?'),
    yn('capacity', 'Has capacity?'),
  ] },
  { title: 'Contact details', icon: MapPin, fields: [
    t('address', 'Address', { icon: Home, span: 2 }),
    t('town', 'Town / City'),
    t('county', 'County'),
    t('postcode', 'Postcode', { icon: MapPin }),
    s('country', 'Country', COUNTRIES),
    ...phones,
  ] },
  { title: 'Other information', icon: ShieldCheck, fields: [
    s('relationship', 'Relationship to client', RELATIONSHIPS, { required: true }),
  ] },
];

export const flatten = (groups) => groups.flatMap((g) => g.fields);
