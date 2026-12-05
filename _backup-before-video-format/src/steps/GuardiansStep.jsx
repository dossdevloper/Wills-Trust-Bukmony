import { Baby } from 'lucide-react';
import { useForm } from '../state/FormContext';
import { Card, Field, InfoNote, Notes, StepHeader, YesNo } from '../components/ui';
import { PersonList } from '../components/People';
import { req } from '../data/helpers';

export const validate = (data) => {
  const g = data.guardians; const out = {};
  g.items.forEach((it, i) => req(out, `guardians.items.${i}.personId`, it.personId));
  if (data.details.hasSpouse) req(out, 'guardians.secondDeath', g.secondDeath);
  req(out, 'guardians.reserve', g.reserve);
  return out;
};

export default function GuardiansStep() {
  const { data, bind } = useForm();
  return (
    <>
      <StepHeader icon={Baby} title="Guardians" sub="Appoint guardians for any children under 18." />
      <Card title="Guardians">
        <InfoNote>Names only appear in the picker if a date of birth has been entered for the person.</InfoNote>
        <PersonList path="guardians.items" addLabel="Add guardian" itemLabel="Guardian" filter={(p) => Boolean(p.dob)} />
      </Card>
      <Card title="Options">
        <div className="grid">
          {data.details.hasSpouse && (
            <Field label="Appoint guardian(s) on second death?" error={bind('guardians.secondDeath').error}>
              <YesNo {...bind('guardians.secondDeath')} />
            </Field>
          )}
          <Field label="Do you require reserve guardians?" error={bind('guardians.reserve').error}>
            <YesNo {...bind('guardians.reserve')} />
          </Field>
        </div>
      </Card>
      <Notes {...bind('guardians.notes')} />
    </>
  );
}
