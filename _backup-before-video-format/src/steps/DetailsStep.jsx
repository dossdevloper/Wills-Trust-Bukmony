import { User, UserPlus, UserMinus } from 'lucide-react';
import { useForm } from '../state/FormContext';
import { Button, Card, Reveal, StepHeader } from '../components/ui';
import { GroupedForm } from '../components/SchemaForm';
import { CLIENT1_GROUPS, CLIENT2_GROUPS, flatten } from '../data/schema';
import { validateFields } from '../data/helpers';

export const validate = (data) => {
  const out = {};
  validateFields(flatten(CLIENT1_GROUPS), data.details.c1, 'details.c1', out);
  if (data.details.hasSpouse) validateFields(flatten(CLIENT2_GROUPS), data.details.c2, 'details.c2', out);
  return out;
};

export default function DetailsStep() {
  const { data, set, errors } = useForm();
  const { hasSpouse, c1, c2 } = data.details;
  return (
    <>
      <StepHeader icon={User} title="Client details" sub="Tell us about the client, and their spouse or partner if applicable." />
      <div className={`cols ${hasSpouse ? 'two' : ''}`}>
        <Card title="Client 1" icon={User}>
          <GroupedForm groups={CLIENT1_GROUPS} values={c1} errors={errors} prefix="details.c1"
            onChange={(k, v) => set(`details.c1.${k}`, v)} />
        </Card>
        {hasSpouse && (
          <Reveal>
            <Card title="Client 2" icon={UserPlus}
              aside={<Button variant="ghost" icon={UserMinus} onClick={() => set('details.hasSpouse', false)}>Remove</Button>}>
              <GroupedForm groups={CLIENT2_GROUPS} values={c2} errors={errors} prefix="details.c2"
                onChange={(k, v) => set(`details.c2.${k}`, v)} />
            </Card>
          </Reveal>
        )}
      </div>
      {!hasSpouse && (
        <Button variant="soft" icon={UserPlus} onClick={() => set('details.hasSpouse', true)}>Add a spouse / partner</Button>
      )}
    </>
  );
}
