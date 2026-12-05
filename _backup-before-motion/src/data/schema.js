import { TITLES, GENDERS, MARITAL, JURISDICTIONS, RELATIONSHIPS } from './options';

/**
 * Field schema, in the same order as the client's system.
 * `name` is the key that will map 1:1 to a Zoho Creator field link name later.
 * types: text | email | tel | phone | date | select | yesno
 */
const t = (name, label, extra = {}) => ({ name, label, type: 'text', ...extra });
const s = (name, label, options, extra = {}) => ({ name, label, type: 'select', options, ...extra });
const yn = (name, label, extra = {}) => ({ name, label, type: 'yesno', required: true, ...extra });

const alive = (v) => v.deceased === 'No';

const identity = (middleLabel) => [
  s('title', 'Title', TITLES, { required: true, section: 'Personal' }),
  t('firstName', 'Forename(s)', { required: true }),
  t('middleName', middleLabel),
  t('lastName', 'Surname', { required: true }),
  yn('knownByOtherNames', 'Is the client known by any other names?', { required: false }),
  s('gender', 'Gender', GENDERS, { required: true }),
  { name: 'dob', label: 'Date of Birth', type: 'date', required: true },
  yn('deceased', 'Is this client deceased?', { section: 'Status & capacity' }),
  yn('capacity', 'Has Capacity?', { showIf: alive }),
  yn('ableToRead', 'Able to Read?', { showIf: alive }),
  yn('canSign', 'Can Sign Documents?', { showIf: alive }),
];

export const CLIENT1_FIELDS = [
  ...identity('Middle names'),
  t('address', 'Address Line 1', { search: true, required: true, span: 2, section: 'Address & residence' }),
  t('town', 'Town/City', { required: true }),
  t('county', 'County'),
  t('postcode', 'Postcode', { search: true, required: true }),
  s('jurisdiction', 'Jurisdiction', JURISDICTIONS, { required: true }),
  yn('domicileUK', 'Domicile UK?', { required: false }),
  t('telephone', 'Telephone', { type: 'tel', section: 'Contact' }),
  t('mobile', 'Mobile', { type: 'phone' }),
  t('email', 'Email', { type: 'email' }),
  s('maritalStatus', 'Marital Status', MARITAL, { section: 'Other information' }),
  yn('everWidowed', 'Ever been widowed?'),
  t('clientRef', 'Personal Client Reference'),
  yn('physicalPresence', 'Are you currently in the physical presence of the client, i.e. face to face and not via video conference or telephone call?', { required: false, span: 2, section: 'This meeting' }),
  // CONFIRM – the end of this question is cut off in the recording
  yn('talkingRemotely', 'Are you currently talking to the client, i.e. via a telephone, Skype or video call?', { required: false, span: 2 }),
];

export const CLIENT2_FIELDS = [
  ...identity('Middle name(s)'),
  yn('domicileUK', 'Domicile UK?', { required: false }),
  t('telephone', 'Telephone', { type: 'tel', section: 'Contact & relationship' }),
  t('mobile', 'Mobile', { type: 'phone' }),
  t('email', 'Email', { type: 'email' }),
  s('relationship', 'Relationship', RELATIONSHIPS, { required: true }),
  yn('advising', 'Are you also advising this person?', { showIf: (v) => alive(v) && v.capacity === 'Yes' }),
  yn('everWidowed', 'Ever been widowed?'),
];
