import { useForm } from '../state/FormContext';
import { Field, InfoNote, Notes, Page, Reveal, YesNo } from '../components/ui';
import { PersonList } from '../components/People';
import { req } from '../data/helpers';

const withDob = (p) => p.id !== 'c1' && Boolean(p.dob);

export const validate = (data) => {
  const g = data.guardians; const out = {};
  g.items.forEach((it, i) => req(out, `guardians.items.${i}.personId`, it.personId));
  if (g.items.length) {
    if (data.details.hasSpouse) req(out, 'guardians.secondDeath', g.secondDeath);
    req(out, 'guardians.reserve', g.reserve);
    if (g.reserve === 'Yes') g.reserveItems.forEach((it, i) => req(out, `guardians.reserveItems.${i}.personId`, it.personId));
  }
  return out;
};

export default function GuardiansStep() {
  const { data, bind } = useForm();
  const g = data.guardians;
  const q = (path, label) => (
    <Field label={label} error={bind(path).error} className="q"><YesNo {...bind(path)} /></Field>
  );
  return (
    <Page title="Guardians" intro="This page allows you to add any guardians that the client would like to appoint for their children.">
      <h3 className="section">Guardians</h3>
      <InfoNote>Names will only appear in the dropdown list if the date of birth has been entered for the person.</InfoNote>
      <PersonList path="guardians.items" addLabel="Add Guardian" filter={withDob} />
      {g.items.length > 0 && (
        <Reveal>
          {data.details.hasSpouse && q('guardians.secondDeath', 'Appoint Guardian(s) on Second Death?')}
          {q('guardians.reserve', 'Do you require reserve guardians?')}
          {g.reserve === 'Yes' && (
            <>
              <h3 className="section">Reserve Guardians</h3>
              <PersonList path="guardians.reserveItems" addLabel="Add Reserve Guardian" filter={withDob} />
            </>
          )}
        </Reveal>
      )}
      <Notes {...bind('guardians.notes')} />
    </Page>
  );
}
