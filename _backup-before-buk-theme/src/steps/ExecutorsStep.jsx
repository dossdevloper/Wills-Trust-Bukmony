import { useForm } from '../state/FormContext';
import { Field, InfoNote, Notes, Page, Reveal, YesNo } from '../components/ui';
import { PersonList } from '../components/People';
import { req, shortName } from '../data/helpers';

const CORP = 'COUNTRYWIDE TAX & TRUST CORPORATION LTD';
const AGE_NOTE = 'People will appear in the dropdown list if you have confirmed that they are of an age to be appointed.';
const canAct = (p) => p.id !== 'c1' && (p.id === 'c2' || Boolean(p.isAdult));

export const validate = (data) => {
  const e = data.executors; const out = {};
  if (data.details.hasSpouse) req(out, 'executors.spouse', e.spouse);
  req(out, 'executors.corporate', e.corporate);
  e.items.forEach((it, i) => req(out, `executors.items.${i}.personId`, it.personId));
  req(out, 'executors.reserve', e.reserve);
  if (e.reserve === 'Yes') {
    req(out, 'executors.reserveCorporate', e.reserveCorporate);
    e.reserveItems.forEach((it, i) => req(out, `executors.reserveItems.${i}.personId`, it.personId));
  }
  return out;
};

export default function ExecutorsStep() {
  const { data, bind } = useForm();
  const q = (path, label) => (
    <Field label={label} error={bind(path).error} className="q"><YesNo {...bind(path)} /></Field>
  );
  return (
    <Page title="Executors">
      {data.details.hasSpouse && q('executors.spouse', shortName(data.details.c2) || 'Spouse/Partner')}
      {q('executors.corporate', `Appoint ${CORP} as an Executor?`)}
      <InfoNote>{AGE_NOTE}</InfoNote>
      <PersonList path="executors.items" addLabel="Add Executor" anotherLabel="Add Another Executor" filter={canAct} />
      {q('executors.reserve', 'Do you require reserve executors?')}
      {data.executors.reserve === 'Yes' && (
        <Reveal>
          <h3 className="section">Reserve Executors</h3>
          <p>If all of the above Executors are unable or unwilling to act as my Executors, I appoint:</p>
          {q('executors.reserveCorporate', `Appoint ${CORP} as an Executor?`)}
          <h3 className="section">Other Reserve Executors</h3>
          <InfoNote>{AGE_NOTE}</InfoNote>
          <PersonList path="executors.reserveItems" addLabel="Add Reserve Executor" filter={canAct} />
        </Reveal>
      )}
      <Notes {...bind('executors.notes')} />
    </Page>
  );
}
