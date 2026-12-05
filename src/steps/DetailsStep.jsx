import { ArrowRight, User, UserPlus, UserMinus } from 'lucide-react';
import { useForm } from '../state/FormContext';
import { Button, Card, Page, Reveal } from '../components/ui';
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
    <Page bare>
      <Card title="Client 1" icon={User}>
        <SchemaForm fields={CLIENT1_FIELDS} values={c1} errors={errors} prefix="details.c1"
          onChange={(k, v) => set(`details.c1.${k}`, v)} />
      </Card>
      {hasSpouse ? (
        <Reveal>
          <Card title="Client 2" icon={UserPlus}
            aside={<Button variant="ghost" icon={UserMinus} onClick={() => set('details.hasSpouse', false)}>Remove Spouse/Partner</Button>}>
            <SchemaForm fields={CLIENT2_FIELDS} values={c2} errors={errors} prefix="details.c2"
              onChange={(k, v) => set(`details.c2.${k}`, v)} />
          </Card>
        </Reveal>
      ) : (
        <button type="button" className="spouse-btn" onClick={() => set('details.hasSpouse', true)}>
          <span className="spouse-icon"><UserPlus size={19} /></span>
          <span className="spouse-text">
            <b>Add a Spouse/Partner</b>
            <small>Include a second client</small>
          </span>
          <ArrowRight className="spouse-arrow" size={18} />
        </button>
      )}
    </Page>
  );
}
