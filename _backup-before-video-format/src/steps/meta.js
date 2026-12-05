import { Baby, ClipboardCheck, Gift, HeartHandshake, PieChart, Scale, User, Users } from 'lucide-react';
import DetailsStep, { validate as vDetails } from './DetailsStep';
import PeopleStep, { validate as vPeople } from './PeopleStep';
import ExecutorsStep, { validate as vExec } from './ExecutorsStep';
import GuardiansStep, { validate as vGuard } from './GuardiansStep';
import LegaciesStep, { validate as vLeg } from './LegaciesStep';
import WishesStep, { validate as vWish } from './WishesStep';
import ResidueStep, { validate as vRes } from './ResidueStep';
import ReviewStep, { validate as vRev } from './ReviewStep';

export const STEP_META = [
  { id: 'details', title: 'Client details', short: 'Details', icon: User, doodle: 'details', Component: DetailsStep, validate: vDetails,
    sub: 'Tell us about the client, and their spouse or partner if there is one.', note: 'start with the basics' },
  { id: 'people', title: 'People', short: 'People', icon: Users, doodle: 'people', Component: PeopleStep, validate: vPeople,
    sub: 'Everyone who may appear in the will: family, friends, executors and beneficiaries.', note: 'the more the merrier' },
  { id: 'executors', title: 'Executors', short: 'Executors', icon: Scale, doodle: 'executors', Component: ExecutorsStep, validate: vExec,
    sub: 'Who will carry out the wishes in the will?', note: 'a safe pair of hands' },
  { id: 'guardians', title: 'Guardians', short: 'Guardians', icon: Baby, doodle: 'guardians', Component: GuardiansStep, validate: vGuard,
    sub: 'Appoint guardians for any children under 18.', note: 'the little ones come first' },
  { id: 'legacies', title: 'Legacies', short: 'Legacies', icon: Gift, doodle: 'legacies', Component: LegaciesStep, validate: vLeg,
    sub: 'Choose the gifts to leave. A section opens below for each type you select.', note: 'pick what to leave behind' },
  { id: 'wishes', title: 'Requests & wishes', short: 'Wishes', icon: HeartHandshake, doodle: 'wishes', Component: WishesStep, validate: vWish,
    sub: 'Exclusions and funeral preferences.', note: 'the personal touches' },
  { id: 'residue', title: 'Residue', short: 'Residue', icon: PieChart, doodle: 'residue', Component: ResidueStep, validate: vRes,
    sub: 'Who receives what remains after legacies, debts and expenses.', note: 'everything that is left' },
  { id: 'review', title: 'Review & submit', short: 'Review', icon: ClipboardCheck, doodle: 'review', Component: ReviewStep, validate: vRev,
    sub: 'Check each section, then submit.', note: 'nearly there!' },
];
