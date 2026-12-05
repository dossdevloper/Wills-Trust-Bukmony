import { DateSelect, Field, PhoneInput, SelectInput, TextInput, YesNo } from './ui';

function FieldRenderer({ f, values, onChange, error }) {
  const value = values[f.name] ?? '';
  const set = (v) => onChange(f.name, v);
  let control;
  switch (f.type) {
    case 'select': control = <SelectInput value={value} onChange={set} options={f.options} error={error} />; break;
    case 'yesno': control = <YesNo value={value} onChange={set} error={error} />; break;
    case 'date': control = <DateSelect value={value} onChange={set} error={error} />; break;
    case 'phone':
      control = <PhoneInput code={values[`${f.name}Code`]} value={value} onChange={set} onCode={(v) => onChange(`${f.name}Code`, v)} />;
      break;
    default:
      control = <TextInput type={f.type} value={value} onChange={set} search={f.search} error={error} />;
  }
  return <Field label={f.label} error={error} className={f.wide ? 'wide-label' : ''}>{control}</Field>;
}

/** Label-left rows. `prefix` is the error/data path prefix. */
export default function SchemaForm({ fields, values, onChange, errors = {}, prefix }) {
  return (
    <div className="rows">
      {fields.filter((f) => !f.showIf || f.showIf(values)).map((f) => (
        <FieldRenderer key={f.name} f={f} values={values} onChange={onChange} error={errors[`${prefix}.${f.name}`]} />
      ))}
    </div>
  );
}
