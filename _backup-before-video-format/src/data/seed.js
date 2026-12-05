// Static demo data (replace with Zoho record data later)
export const seed = {
  details: {
    hasSpouse: false,
    c1: {
      title: 'Mr', firstName: 'Alex', middleName: '', lastName: 'Morgan', knownByOtherNames: 'No',
      gender: 'Male', dob: '1980-03-12', deceased: 'No', capacity: 'Yes', ableToRead: 'Yes', canSign: 'Yes',
      address: '123 High Street', town: 'Aberdeen', county: 'Aberdeenshire', postcode: 'AB24 3HX',
      jurisdiction: 'England & Wales', domicileUK: 'Yes', telephone: '01224 000000', mobile: '',
      email: 'alex.morgan@example.com', maritalStatus: 'Married', everWidowed: 'No', clientRef: '',
    },
    c2: {
      title: '', firstName: '', middleName: '', lastName: '', knownByOtherNames: '', gender: '', dob: '',
      deceased: '', capacity: '', ableToRead: '', canSign: '', domicileUK: '', telephone: '', mobile: '',
      email: '', relationship: '', advising: '', everWidowed: '',
    },
  },
  people: [
    {
      id: 'p1', title: 'Mr', firstName: 'Sam', middleName: '', lastName: 'Morgan', gender: 'Male',
      dob: '2009-08-15', deceased: 'No', capacity: 'Yes', address: '123 High Street', town: 'Herne Bay',
      county: 'Kent', postcode: 'CT6 5LA', country: 'United Kingdom', relationship: 'Son',
      mobile: '', telephone: '', email: '',
    },
  ],
  executors: { spouse: '', corporate: '', items: [], reserve: '', reserveCorporate: '', reserveItems: [], notes: '' },
  guardians: { items: [], secondDeath: '', reserve: '', notes: '' },
  legacies: {
    types: [],
    property: { items: [] },
    specific: { items: [], charity: [] },
    monetary: { items: [], charity: [] },
    bank: { personId: '', predeceased: '', secondDeath: '', gifts: [] },
    pets: { nameIndividually: '', recipients: [], rspca: '' },
    notes: '',
  },
  wishes: {
    excludeAnyone: '', exclusions: [], organDonation: '', burialOrCremation: '',
    donationsInLieu: '', familyFlowersOnly: '', prepaidFuneral: '', funeralProvider: '', notes: '',
  },
  residue: {
    possessionTrust: '', wholeToSpouse: '', discretionaryTrust: '',
    anotherLine: '', equalShares: '', funds: '', items: [], charities: [],
    ageAttainment: '', age: '', separateTrustees: '',
    reserve: '', reserveEqual: '', reserveItems: [], reserveCharities: '', notes: '',
  },
};
