// Static dropdown data. Later: replace with lookups from your Zoho Creator forms.
// The client's recording never shows dropdown lists opened, so lists marked CONFIRM
// contain the values seen being selected plus sensible others.
export const TITLES = ['Mr', 'Mrs', 'Miss', 'Ms', 'Mx', 'Dr', 'Prof', 'Rev']; // CONFIRM
export const GENDERS = ['Male', 'Female', 'Other']; // CONFIRM
export const MARITAL = ['Single', 'Married', 'Civil Partnership', 'Divorced', 'Widowed', 'Cohabiting']; // CONFIRM
export const JURISDICTIONS = ['England & Wales', 'Scotland', 'Northern Ireland']; // CONFIRM
export const COUNTRIES = ['United Kingdom', 'Ireland', 'United States', 'Other']; // CONFIRM
export const DIAL_CODES = ['+44', '+353', '+1', '+91', '+971']; // CONFIRM
export const RELATIONSHIPS = [ // CONFIRM
  'Spouse', 'Wife', 'Husband', 'Partner', 'Son', 'Daughter', 'Stepchild', 'Grandchild', 'Brother', 'Sister',
  'Mother', 'Father', 'Nephew', 'Niece', 'Friend', 'Other',
];
export const CHILD_RELATIONSHIPS = ['Son', 'Daughter', 'Stepchild'];
export const CLASS_GIFTS = ['My Children', 'My Grandchildren', 'My Brothers', 'My Sisters', 'My Nephews & Nieces']; // CONFIRM
export const PREDECEASED = ['Their Issue', 'Surviving Beneficiaries', 'Other Named Beneficiary']; // CONFIRM
export const DISTRIBUTIONS = ['Equally', 'As Percentages'];
export const BURIAL = ['Burial', 'Cremation'];
export const GIFT_KINDS = ['Bank Account', 'ISA', 'Shares'];
export const SHARE_AMOUNTS = ['All of my shares', 'A specific number']; // CONFIRM
export const FUNDS = ['As percentages']; // CONFIRM – only this value is shown
export const AGES = Array.from({ length: 13 }, (_, i) => String(18 + i));

export const LEGACY_TYPES = [
  { key: 'business', label: 'Business or Agricultural Property (including both APR & BPR)' },
  { key: 'property', label: 'Property (i.e. residential or commercial property)' },
  { key: 'trusts', label: 'Trusts inside the Will (Life Interest in Property, Residential Nil Rate Band & Disabled Discretionary Trust)' },
  { key: 'rnrb', label: 'Legacy of the RNRB (absolute)' },
  { key: 'monetary', label: 'Monetary (i.e. £1,000, to include gifts of money to charities the client is passionate about)' },
  { key: 'bank', label: 'Gift of Bank Account(s)/Shares (to include gifting Bank Account(s)/Shares to charities the client is passionate about)' },
  { key: 'chattels', label: 'Memorandum for Personal Chattels' },
  { key: 'specific', label: 'Specific (i.e. Watches, Golf Clubs)' },
  { key: 'pets', label: 'Pets (i.e. any pets in your possession)' },
  { key: 'charity', label: '10% Charity Clause' },
];
