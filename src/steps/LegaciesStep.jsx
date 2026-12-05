import { useForm } from '../state/FormContext';
import { Checkbox, Notes, Page } from '../components/ui';
import { LEGACY_TYPES } from '../data/options';

export const validate = () => ({});

export default function LegaciesStep() {
  const { data, set, bind } = useForm();
  const types = data.legacies.types;
  const toggle = (key) => set('legacies.types', types.includes(key) ? types.filter((t) => t !== key) : [...types, key]);
  return (
    <Page title="Legacies">
      <p className="strong">Please tick below to choose the Legacy type(s) required:</p>
      <div className="check-list">
        {LEGACY_TYPES.map((t) => <Checkbox key={t.key} checked={types.includes(t.key)} onChange={() => toggle(t.key)} label={t.label} />)}
      </div>
      <Notes {...bind('legacies.notes')} />
    </Page>
  );
}
