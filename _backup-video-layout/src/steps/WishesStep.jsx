import { useForm } from '../state/FormContext';
import { Button, Field, InfoNote, Notes, Page, Reveal, SelectInput, TextInput, YesNo } from '../components/ui';
import { PersonList } from '../components/People';
import { BURIAL } from '../data/options';
import { req } from '../data/helpers';

export const validate = (data) => {
  const w = data.wishes; const out = {};
  ['excludeAnyone', 'organDonation', 'burialOrCremation', 'donationsInLieu'].forEach((k) => req(out, `wishes.${k}`, w[k]));
  if (w.excludeAnyone === 'Yes') w.exclusions.forEach((x, i) => req(out, `wishes.exclusions.${i}.personId`, x.personId));
  if (w.burialOrCremation) req(out, 'wishes.prepaidFuneral', w.prepaidFuneral);
  if (w.burialOrCremation && w.prepaidFuneral === 'Yes') req(out, 'wishes.funeralProvider', w.funeralProvider);
  return out;
};

export default function WishesStep() {
  const { data, bind } = useForm();
  const w = data.wishes;
  const q = (key, label, control) => (
    <Field label={label} error={bind(`wishes.${key}`).error} className="q">{control || <YesNo {...bind(`wishes.${key}`)} />}</Field>
  );
  return (
    <Page title="Requests and Wishes">
      {q('excludeAnyone', 'Do you wish to exclude anyone?')}
      {w.excludeAnyone === 'Yes' && (
        <p className="warn-text">We strongly recommend you order a Will Clarity Statement and include any exclusions in the Changes to the Distribution of the Estate section. This will enable the client to provide reasons for the exclusion, further protecting their estate against any claims.</p>
      )}
      <InfoNote action={<Button disabled title="The category text is not shown in the recording">View Category</Button>}>
        For more information about the category of individuals who could bring a <b>claim</b> against the client's estate. Click <b>view category.</b>
      </InfoNote>
      {w.excludeAnyone === 'Yes' && (
        <Reveal><PersonList path="wishes.exclusions" variant="exclusion" addLabel="Add Exclusion" /></Reveal>
      )}
      {q('organDonation', 'Organ or medical donation?')}
      <p className="aside-text">To register, or for more information on organ or medical donation, please <a href="https://www.organdonation.nhs.uk/" target="_blank" rel="noreferrer">click here</a>.</p>
      {q('burialOrCremation', 'Do you want a Burial or a Cremation?', <SelectInput {...bind('wishes.burialOrCremation')} options={BURIAL} />)}
      {w.burialOrCremation === 'Cremation' && <p className="clause">I DESIRE that my body be cremated and my ashes disposed of by my Executors...</p>}
      {q('donationsInLieu', 'Would you like to ask for donations to be made to a charity or cause in lieu of flowers?')}
      {q('familyFlowersOnly', 'Would you like to request family flowers only?')}
      {w.burialOrCremation && q('prepaidFuneral', 'Do you have a Prepaid Funeral Plan?')}
      {w.burialOrCremation && w.prepaidFuneral === 'No' && <p className="clause">and the expense thereof shall be a first charge on my estate.</p>}
      {w.burialOrCremation && w.prepaidFuneral === 'Yes' && (
        <>
          <p className="clause">and the expense thereof shall be paid in whole or in part by my Funeral Plan with...</p>
          {q('funeralProvider', 'Funeral Plan Provider', <TextInput {...bind('wishes.funeralProvider')} />)}
        </>
      )}
      <Notes {...bind('wishes.notes')} />
    </Page>
  );
}
