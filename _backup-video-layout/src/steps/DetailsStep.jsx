import { UserPlus, UserMinus } from 'lucide-react';
import { useForm } from '../state/FormContext';
import { Button, Page, Reveal } from '../components/ui';
import SchemaForm from '../components/SchemaForm';
import { CLIENT1_FIELDS, CLIENT2_FIELDS } from '../data/schema';
import { validateFields } from '../data/helpers';

export const validate = (data) => {
  const out = {};
  validateFields(CLIENT1_FIELDS, data.details.c1, 'details.c1', out);
  if (data.details.hasSpouse) validateFields(CLIENT2_FIELDS, data.details.c2, 'details.c2', out);
  return out;
};

export default function DetailsStep() {
  const { data, set, errors } = useForm();
  const { hasSpouse, c1, c2 } = data.details;
  return (
    <Page title="Details" wide>
      <div className="clients">
        <section>
          <h2>Client 1</h2>
          <SchemaForm fields={CLIENT1_FIELDS} values={c1} errors={errors} prefix="details.c1"
            onChange={(k, v) => set(`details.c1.${k}`, v)} />
        </section>
        {hasSpouse ? (
          <Reveal>
            <section>
              <h2>Client 2</h2>
              <SchemaForm fields={CLIENT2_FIELDS} values={c2} errors={errors} prefix="details.c2"
                onChange={(k, v) => set(`details.c2.${k}`, v)} />
              <div className="remove-row">
                <Button variant="ghost" icon={UserMinus} onClick={() => set('details.hasSpouse', false)}>Remove Spouse/Partner</Button>
              </div>
            </section>
          </Reveal>
        ) : (
          <div className="add-spouse">
            <Button variant="ghost" icon={UserPlus} onClick={() => set('details.hasSpouse', true)}>Add a Spouse/Partner</Button>
          </div>
        )}
      </div>
    </Page>
  );
}
