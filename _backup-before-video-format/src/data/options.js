// Static dropdown data. Later: replace with lookups from your Zoho Creator forms.
export const TITLES = ['Mr', 'Mrs', 'Miss', 'Ms', 'Mx', 'Dr', 'Prof', 'Rev'];
export const GENDERS = ['Male', 'Female', 'Other'];
export const MARITAL = ['Single', 'Married', 'Civil Partnership', 'Divorced', 'Widowed', 'Cohabiting'];
export const JURISDICTIONS = ['England & Wales', 'Scotland', 'Northern Ireland'];
export const COUNTRIES = ['United Kingdom', 'Ireland', 'United States', 'Other'];
export const RELATIONSHIPS = [
  'Spouse', 'Son', 'Daughter', 'Stepchild', 'Grandchild', 'Brother', 'Sister',
  'Mother', 'Father', 'Nephew', 'Niece', 'Friend', 'Other',
];
export const CHILD_RELATIONSHIPS = ['Son', 'Daughter', 'Stepchild'];
export const CLASS_GIFTS = ['My Children', 'My Grandchildren', 'My Brothers', 'My Sisters', 'My Nephews & Nieces'];
export const PREDECEASED = ['Their Issue', 'Surviving Beneficiaries', 'Other Named Beneficiary'];
export const DISTRIBUTIONS = ['Equally', 'By Percentage'];
export const BURIAL = ['Burial', 'Cremation'];
export const GIFT_KINDS = ['Bank Account', 'ISA', 'Shares'];
// PLACEHOLDER options – confirm real values with the client / Zoho form
export const FUNDS = ['Whole residue', 'Residue after legacies'];
export const AGES = Array.from({ length: 13 }, (_, i) => String(18 + i));

export const LEGACY_TYPES = [
  { key: 'business', label: 'Business or Agricultural Property (including both APR & BPR)' },
  { key: 'property', label: 'Property (i.e. residential or commercial property)', section: 'Other Property' },
  { key: 'trusts', label: 'Trusts inside the Will (Life Interest in Property, Residential Nil Rate Band & Disabled Discretionary Trust)' },
  { key: 'rnrb', label: 'Legacy of the RNRB (absolute)' },
  { key: 'monetary', label: 'Monetary (i.e. £1,000, to include gifts of money to charities the client is passionate about)', section: 'Monetary' },
  { key: 'bank', label: 'Gift of Bank Account(s)/Shares (to include gifting Bank Account(s)/Shares to charities the client is passionate about)', section: 'Bank Accounts, Shares & ISA' },
  { key: 'chattels', label: 'Memorandum for Personal Chattels' },
  { key: 'specific', label: 'Specific (i.e. Watches, Golf Clubs)', section: 'Specific Gifts' },
  { key: 'pets', label: 'Pets (i.e. any pets in your possession)', section: 'Pets' },
  { key: 'charity', label: '10% Charity Clause' },
];
