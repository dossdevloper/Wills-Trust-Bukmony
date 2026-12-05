import { Plus } from 'lucide-react';
import { useForm } from '../state/FormContext';
import { Button, Field, Item, Notes, Page, TextInput, YesNo } from '../components/ui';
import { PersonRecord } from '../components/People';
import { req, uid } from '../data/helpers';

export const validate = (data) => {
  const p = data.legacies.pets; const out = {};
  req(out, 'legacies.pets.nameIndividually', p.nameIndividually);
  if (p.nameIndividually === 'Yes') req(out, 'legacies.pets.petNames', p.petNames);
  req(out, 'legacies.pets.rspca', p.rspca);
  p.recipients.forEach((r, i) => {
    req(out, `legacies.pets.recipients.${i}.personId`, r.personId);
    req(out, `legacies.pets.recipients.${i}.secondDeath`, r.secondDeath);
  });
  return out;
};

export default function PetsStep() {
  const { data, set, bind, errors } = useForm();
  const p = data.legacies.pets;
  const path = 'legacies.pets.recipients';
  return (
    <Page title="Pets" intro="This page will allow you to gift pets">
      <Field label="Do you want to individually name the pets?" className="q" error={errors['legacies.pets.nameIndividually']}>
        <YesNo {...bind('legacies.pets.nameIndividually')} />
      </Field>
      {p.nameIndividually === 'Yes' && (
        <Field label="Pet name(s)" className="q" error={errors['legacies.pets.petNames']}><TextInput {...bind('legacies.pets.petNames')} /></Field>
      )}
      <div className="stack">
        {p.recipients.map((r, i) => {
          const k = `${path}.${i}`;
          return (
            <Item key={r.id} onRemove={() => set(path, p.recipients.filter((x) => x.id !== r.id))}>
              <PersonRecord variant="gift" value={r.personId} error={errors[`${k}.personId`]} onChange={(v) => set(`${k}.personId`, v)} />
              <Field label="Second Death?" error={errors[`${k}.secondDeath`]}>
                <YesNo value={r.secondDeath} error={errors[`${k}.secondDeath`]} onChange={(v) => set(`${k}.secondDeath`, v)} />
              </Field>
            </Item>
          );
        })}
        <div><Button variant="ghost" icon={Plus} onClick={() => set(path, [...p.recipients, { id: uid(), personId: '', secondDeath: '' }])}>Add person to receive pet</Button></div>
      </div>
      <Field label="Will the RSPCA be asked to look after the pet(s) in the event that no other provisions have been made for its care?" className="q" error={errors['legacies.pets.rspca']}>
        <YesNo {...bind('legacies.pets.rspca')} />
      </Field>
      <Notes {...bind('legacies.pets.notes')} />
    </Page>
  );
}
