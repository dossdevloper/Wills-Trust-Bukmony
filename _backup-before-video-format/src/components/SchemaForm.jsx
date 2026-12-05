import { Field, SelectInput, TextInput, Textarea, YesNo } from './ui';

export function FieldRenderer({ f, value, onChange, error }) {
  let control;
  switch (f.type) {
    case 'select': control = <SelectInput value={value} onChange={onChange} options={f.options} error={error} />; break;
    case 'yesno': control = <YesNo value={value} onChange={onChange} error={error} />; break;
    case 'textarea': control = <Textarea value={value} onChange={onChange} />; break;
    default:
      control = <TextInput type={f.type} value={value} onChange={onChange} icon={f.icon} error={error} prefix={f.prefix} placeholder={f.placeholder} />;
  }
  return (
    <Field label={f.label} error={error} span={f.span} hint={f.hint} className={f.type === 'yesno' ? 'is-yesno' : ''}>
      {control}
    </Field>
  );
}

/** Renders a list of schema fields in a 2-col grid. `prefix` is the error/data path prefix. */
export default function SchemaForm({ fields, values, onChange, errors = {}, prefix }) {
  return (
    <div className="grid">
      {fields.filter((f) => !f.showIf || f.showIf(values)).map((f) => (
        <FieldRenderer key={f.name} f={f} value={values[f.name] ?? ''} error={errors[`${prefix}.${f.name}`]}
          onChange={(v) => onChange(f.name, v)} />
      ))}
    </div>
  );
}

export function GroupedForm({ groups, values, onChange, errors, prefix }) {
  return groups.map((g) => (
    <div className="group" key={g.title}>
      <h4>{g.icon && <g.icon size={14} />}{g.title}</h4>
      <SchemaForm fields={g.fields} values={values} onChange={onChange} errors={errors} prefix={prefix} />
    </div>
  ));
}
