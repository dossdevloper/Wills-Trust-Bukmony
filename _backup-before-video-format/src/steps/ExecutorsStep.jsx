import { Scale } from 'lucide-react';
import { useForm } from '../state/FormContext';
import { Card, Field, InfoNote, Notes, Reveal, StepHeader, YesNo } from '../components/ui';
import { PersonList } from '../components/People';
import { req } from '../data/helpers';

const CORP = 'COUNTRYWIDE TAX & TRUST CORPORATION LTD';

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
  const c2 = data.details.c2;
  return (
    <>
      <StepHeader icon={Scale} title="Executors" sub="Who will carry out the wishes in the will?" />
      <Card title="Appointed executors">
        <div className="grid">
          {data.details.hasSpouse && (
            <Field label={`Appoint ${c2.firstName || 'spouse'} as an executor?`} {...{ error: bind('executors.spouse').error }}>
              <YesNo {...bind('executors.spouse')} />
            </Field>
          )}
          <Field label={`Appoint ${CORP} as an executor?`} error={bind('executors.corporate').error}>
            <YesNo {...bind('executors.corporate')} />
          </Field>
        </div>
        <InfoNote>People appear in the picker once you have confirmed they are of an age to be appointed.</InfoNote>
        <PersonList path="executors.items" addLabel="Add executor" itemLabel="Executor"
          filter={(p) => p.id !== 'c1'} />
      </Card>

      <Card title="Reserve executors">
        <div className="grid">
          <Field label="Do you require reserve executors?" error={bind('executors.reserve').error}>
            <YesNo {...bind('executors.reserve')} />
          </Field>
        </div>
        {data.executors.reserve === 'Yes' && (
          <Reveal>
            <div className="grid" style={{ marginTop: 16 }}>
              <Field label={`Appoint ${CORP} as reserve executor?`} error={bind('executors.reserveCorporate').error}>
                <YesNo {...bind('executors.reserveCorporate')} />
              </Field>
            </div>
            <PersonList path="executors.reserveItems" addLabel="Add reserve executor" itemLabel="Reserve executor" />
          </Reveal>
        )}
      </Card>
      <Notes {...bind('executors.notes')} />
    </>
  );
}
