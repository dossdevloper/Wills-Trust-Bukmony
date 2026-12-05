import DetailsStep, { validate as vDetails } from './DetailsStep';
import PeopleStep, { validate as vPeople } from './PeopleStep';
import OrderNotesStep, { validate as vNotes } from './OrderNotesStep';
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

const ALL = [
  { id: 'details', group: 'Client', label: 'Details', Component: DetailsStep, validate: vDetails },
  { id: 'people', group: 'Client', label: 'People', Component: PeopleStep, validate: vPeople },
  { id: 'orderNotes', group: 'Client', label: 'Order Notes', Component: OrderNotesStep, validate: vNotes },
  { id: 'executors', group: 'Will', label: 'Executors', Component: ExecutorsStep, validate: vExec },
  { id: 'guardians', group: 'Will', label: 'Guardians', Component: GuardiansStep, validate: vGuard },
  { id: 'legacies', group: 'Will', label: 'Legacies', Component: LegaciesStep, validate: vLeg },
  { id: 'property', group: 'Will', sub: true, label: 'Other Property', Component: PropertyStep, validate: vProp, when: legacy('property') },
  { id: 'specific', group: 'Will', sub: true, label: 'Specific', Component: SpecificStep, validate: validateSpecific, when: legacy('specific') },
  { id: 'monetary', group: 'Will', sub: true, label: 'Monetary', Component: MonetaryStep, validate: validateMonetary, when: legacy('monetary') },
  { id: 'bank', group: 'Will', sub: true, label: 'Gift of Bank Account/Shares/ISA', Component: BankStep, validate: vBank, when: legacy('bank') },
  { id: 'pets', group: 'Will', sub: true, label: 'Pets', Component: PetsStep, validate: vPets, when: legacy('pets') },
  { id: 'wishes', group: 'Will', label: 'Requests and Wishes', Component: WishesStep, validate: vWish },
  { id: 'residue', group: 'Standard Will', label: 'Residue', Component: ResidueStep, validate: vRes },
  { id: 'reserve', group: 'Standard Will', sub: true, label: 'Reserve Beneficiaries', Component: ReserveStep, validate: validateReserve, when: (d) => d.residue.reserve === 'Yes' },
  { id: 'review', group: 'Finish', label: 'Review & submit', Component: ReviewStep, validate: vRev },
];

/** Pages shown for the current answers */
export const getSteps = (data) => ALL.filter((s) => !s.when || s.when(data));
