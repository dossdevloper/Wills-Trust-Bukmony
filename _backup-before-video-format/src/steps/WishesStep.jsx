import { HeartHandshake } from 'lucide-react';
import { useForm } from '../state/FormContext';
import { Card, Field, InfoNote, Notes, Reveal, SelectInput, StepHeader, TextInput, YesNo } from '../components/ui';
import { PersonList } from '../components/People';
import { BURIAL } from '../data/options';
import { req } from '../data/helpers';

export const validate = (data) => {
  const w = data.wishes; const out = {};
  ['excludeAnyone', 'organDonation', 'burialOrCremation', 'donationsInLieu', 'prepaidFuneral'].forEach((k) => req(out, `wishes.${k}`, w[k]));
  if (w.excludeAnyone === 'Yes') w.exclusions.forEach((x, i) => req(out, `wishes.exclusions.${i}.personId`, x.personId));
  if (w.prepaidFuneral === 'Yes') req(out, 'wishes.funeralProvider', w.funeralProvider);
  return out;
};

export default function WishesStep() {
  const { data, bind } = useForm();
  const w = data.wishes;
  return (
    <>
      <StepHeader icon={HeartHandshake} title="Requests & wishes" sub="Exclusions and funeral preferences." />
      <Card title="Exclusions">
        <div className="grid">
          <Field label="Do you wish to exclude anyone?" error={bind('wishes.excludeAnyone').error}><YesNo {...bind('wishes.excludeAnyone')} /></Field>
        </div>
        {w.excludeAnyone === 'Yes' && (
          <Reveal>
            <InfoNote>For more information about the category of individuals who could bring a claim against the estate, view the claimant categories.</InfoNote>
            <PersonList path="wishes.exclusions" addLabel="Add exclusion" itemLabel="Exclusion" />
          </Reveal>
        )}
      </Card>
      <Card title="Funeral & donation wishes">
        <div className="grid">
          <Field label="Organ or medical donation?" error={bind('wishes.organDonation').error}><YesNo {...bind('wishes.organDonation')} /></Field>
          <Field label="Burial or cremation?" error={bind('wishes.burialOrCremation').error}>
            <SelectInput {...bind('wishes.burialOrCremation')} options={BURIAL} />
          </Field>
          {w.burialOrCremation === 'Cremation' && (
            <Reveal className="span-2"><div className="callout">“I DESIRE that my body be cremated and my ashes disposed of by my Executors…”</div></Reveal>
          )}
          <Field label="Donations to charity in lieu of flowers?" error={bind('wishes.donationsInLieu').error}><YesNo {...bind('wishes.donationsInLieu')} /></Field>
          <Field label="Family flowers only?"><YesNo {...bind('wishes.familyFlowersOnly')} /></Field>
          <Field label="Prepaid funeral plan?" error={bind('wishes.prepaidFuneral').error}><YesNo {...bind('wishes.prepaidFuneral')} /></Field>
          {w.prepaidFuneral === 'Yes' && (
            <Reveal className="span-2">
              <Field label="Funeral plan provider" error={bind('wishes.funeralProvider').error}>
                <TextInput {...bind('wishes.funeralProvider')} />
              </Field>
            </Reveal>
          )}
        </div>
      </Card>
      <Notes {...bind('wishes.notes')} />
    </>
  );
}
