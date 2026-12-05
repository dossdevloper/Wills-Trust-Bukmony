import { Baby, ClipboardCheck, Coins, Gift, HeartHandshake, Home, Landmark, PawPrint, PieChart, Scale, User, Users, UsersRound, Watch } from 'lucide-react';
import DetailsStep, { validate as vDetails } from './DetailsStep';
import PeopleStep, { validate as vPeople } from './PeopleStep';
import ExecutorsStep, { validate as vExec } from './ExecutorsStep';
import GuardiansStep, { validate as vGuard } from './GuardiansStep';
import LegaciesStep, { validate as vLeg } from './LegaciesStep';
import PropertyStep, { validate as vProp } from './PropertyStep';
import { SpecificStep, MonetaryStep, validateSpecific, validateMonetary } from './GiftSteps';
import BankStep, { validate as vBank } from './BankStep';
import PetsStep, { validate as vPets } from './PetsStep';
import WishesStep, { validate as vWish } from './WishesStep';
import ResidueStep, { ReserveStep, validate as vRes, validateReserve } from './ResidueStep';
import ReviewStep, { validate as vRev } from './ReviewStep';

const legacy = (type) => (data) => data.legacies.types.includes(type);

/* `parent` puts a page in the second navigation row under that main page */
const ALL = [
  { id: 'details', title: 'Client details', short: 'Details', icon: User, doodle: 'details', Component: DetailsStep, validate: vDetails,
    sub: 'Tell us about the client, and their spouse or partner if there is one.', note: 'start with the basics' },
  { id: 'people', title: 'People', short: 'People', icon: Users, doodle: 'people', Component: PeopleStep, validate: vPeople,
    sub: 'Everyone who may appear in the will: family, friends, executors and beneficiaries.', note: 'the more the merrier' },
  { id: 'executors', title: 'Executors', short: 'Executors', icon: Scale, doodle: 'executors', Component: ExecutorsStep, validate: vExec,
    sub: 'Who will carry out the wishes in the will?', note: 'a safe pair of hands' },
  { id: 'guardians', title: 'Guardians', short: 'Guardians', icon: Baby, doodle: 'guardians', Component: GuardiansStep, validate: vGuard,
    sub: 'Appoint guardians for any children under 18.', note: 'the little ones come first' },
  { id: 'legacies', title: 'Legacies', short: 'Legacies', icon: Gift, doodle: 'legacies', Component: LegaciesStep, validate: vLeg,
    sub: 'Choose the gifts to leave. A page opens for each type you tick.', note: 'pick what to leave behind' },
  { id: 'property', parent: 'legacies', title: 'Other Property', short: 'Property', icon: Home, doodle: 'property', Component: PropertyStep, validate: vProp, when: legacy('property'),
    sub: 'The property to be gifted, and who receives it.', note: 'home sweet home' },
  { id: 'specific', parent: 'legacies', title: 'Specific', short: 'Specific', icon: Watch, doodle: 'specific', Component: SpecificStep, validate: validateSpecific, when: legacy('specific'),
    sub: 'Particular items for particular people.', note: 'little treasures' },
  { id: 'monetary', parent: 'legacies', title: 'Monetary', short: 'Monetary', icon: Coins, doodle: 'monetary', Component: MonetaryStep, validate: validateMonetary, when: legacy('monetary'),
    sub: 'Cash gifts to people or charities.', note: 'every penny counts' },
  { id: 'bank', parent: 'legacies', title: 'Gift of Bank Account / Shares / ISA', short: 'Bank & shares', icon: Landmark, doodle: 'bank', Component: BankStep, validate: vBank, when: legacy('bank'),
    sub: 'Accounts, shares and ISAs to pass on.', note: 'safely banked' },
  { id: 'pets', parent: 'legacies', title: 'Pets', short: 'Pets', icon: PawPrint, doodle: 'pets', Component: PetsStep, validate: vPets, when: legacy('pets'),
    sub: 'Who will look after them?', note: 'good hands, happy paws' },
  { id: 'wishes', title: 'Requests and Wishes', short: 'Wishes', icon: HeartHandshake, doodle: 'wishes', Component: WishesStep, validate: vWish,
    sub: 'Exclusions and funeral preferences.', note: 'the personal touches' },
  { id: 'residue', title: 'Residue', short: 'Residue', icon: PieChart, doodle: 'residue', Component: ResidueStep, validate: vRes,
    sub: 'Who receives what remains after legacies, debts and expenses.', note: 'everything that is left' },
  { id: 'reserve', parent: 'residue', title: 'Reserve Beneficiaries', short: 'Reserve', icon: UsersRound, doodle: 'people', Component: ReserveStep, validate: validateReserve, when: (d) => d.residue.reserve === 'Yes',
    sub: 'Who steps in if the first choices cannot.', note: 'just in case' },
  { id: 'review', title: 'Review & submit', short: 'Review', icon: ClipboardCheck, doodle: 'review', Component: ReviewStep, validate: vRev,
    sub: 'Check each section, then submit.', note: 'nearly there!' },
];

/** Pages shown for the current answers */
export const getSteps = (data) => ALL.filter((s) => !s.when || s.when(data));
