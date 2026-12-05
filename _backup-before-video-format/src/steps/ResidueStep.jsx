import { PieChart, Plus } from 'lucide-react';
import { useForm } from '../state/FormContext';
import { Button, Card, Field, InfoNote, Item, Notes, Reveal, SelectInput, StepHeader, TextInput, YesNo } from '../components/ui';
import { BeneficiaryList, validateBeneficiaries } from '../components/People';
import { AGES, FUNDS } from '../data/options';
import { req, uid } from '../data/helpers';

export const validate = (data) => {
  const r = data.residue; const out = {}; const sp = data.details.hasSpouse;
  req(out, 'residue.possessionTrust', r.possessionTrust);
  if (sp) { req(out, 'residue.wholeToSpouse', r.wholeToSpouse); req(out, 'residue.discretionaryTrust', r.discretionaryTrust); }
  req(out, 'residue.anotherLine', r.anotherLine);
  if (r.anotherLine === 'Yes' || !sp || r.wholeToSpouse === 'No') {
    req(out, 'residue.equalShares', r.equalShares);
    req(out, 'residue.funds', r.funds);
    validateBeneficiaries(data, 'residue.items', out, r.equalShares !== 'No');
    r.charities.forEach((c, i) => req(out, `residue.charities.${i}.name`, c.name));
    req(out, 'residue.ageAttainment', r.ageAttainment);
    if (r.ageAttainment === 'Yes') { req(out, 'residue.age', r.age); req(out, 'residue.separateTrustees', r.separateTrustees); }
  }
  req(out, 'residue.reserve', r.reserve);
  if (r.reserve === 'Yes') { req(out, 'residue.reserveEqual', r.reserveEqual); validateBeneficiaries(data, 'residue.reserveItems', out, r.reserveEqual !== 'No'); }
  return out;
};

const ListError = ({ k }) => { const { errors } = useForm(); return errors[k] ? <p className="err list-err">{errors[k]}</p> : null; };

function Charities({ path }) {
  const { get, set, errors } = useForm();
  const items = get(path) || [];
  return (
    <div className="stack">
      {items.map((c, i) => (
        <Item key={c.id} label="Charity" onRemove={() => set(path, items.filter((x) => x.id !== c.id))}>
          <div className="grid">
            <Field label="Charity name" span={2} error={errors[`${path}.${i}.name`]}>
              <TextInput value={c.name} error={errors[`${path}.${i}.name`]} onChange={(v) => set(`${path}.${i}.name`, v)} />
            </Field>
          </div>
        </Item>
      ))}
      <Button variant="ghost" icon={Plus} onClick={() => set(path, [...items, { id: uid(), name: '' }])}>Add charity beneficiary</Button>
    </div>
  );
}

export default function ResidueStep() {
  const { data, bind } = useForm();
  const r = data.residue; const sp = data.details.hasSpouse; const spName = data.details.c2.firstName || 'the spouse';
  const showLine = !sp || r.wholeToSpouse === 'No' || r.anotherLine === 'Yes';
  return (
    <>
      <StepHeader icon={PieChart} title="Residue" sub="Who receives what remains of the estate after legacies, debts and expenses." />
      <Card title="Main residue">
        <div className="grid">
          <Field label={`If benefitting, would you like ${spName}'s share to go to an Interest in Possession Trust?`} error={bind('residue.possessionTrust').error}>
            <YesNo {...bind('residue.possessionTrust')} />
          </Field>
          {sp && (
            <>
              <Field label={`Does the whole residue pass first absolutely to ${spName} (i.e. NOT in trust)?`} error={bind('residue.wholeToSpouse').error}>
                <YesNo {...bind('residue.wholeToSpouse')} />
              </Field>
              <Field label={`If ${spName} predeceases, should some or all of the residue go to a Discretionary Trust?`} error={bind('residue.discretionaryTrust').error}>
                <YesNo {...bind('residue.discretionaryTrust')} />
              </Field>
            </>
          )}
          <Field label="Add another line of beneficiaries?" error={bind('residue.anotherLine').error}>
            <YesNo {...bind('residue.anotherLine')} />
          </Field>
        </div>
      </Card>

      {showLine && (
        <Reveal>
          <Card title="Distribution to individuals (not to trust)">
            <div className="grid">
              <Field label="Distribution in equal shares?" error={bind('residue.equalShares').error}><YesNo {...bind('residue.equalShares')} /></Field>
              <Field label="Funds to be distributed" error={bind('residue.funds').error}><SelectInput {...bind('residue.funds')} options={FUNDS} /></Field>
            </div>
            <h5 className="sub">Individuals / Classes</h5>
            <BeneficiaryList path="residue.items" equal={r.equalShares !== 'No'} />
            <ListError k="residue.items.__empty" /><ListError k="residue.items.__total" />
            <h5 className="sub">Charities</h5>
            <Charities path="residue.charities" />
            <div className="grid" style={{ marginTop: 18 }}>
              <Field label="Set an age of attainment for the named beneficiaries?" error={bind('residue.ageAttainment').error}>
                <YesNo {...bind('residue.ageAttainment')} />
              </Field>
              {r.ageAttainment === 'Yes' && (
                <>
                  <Field label="Age (years)" error={bind('residue.age').error}><SelectInput {...bind('residue.age')} options={AGES} /></Field>
                  <Field label="Separate Children's Trust trustees?" error={bind('residue.separateTrustees').error}><YesNo {...bind('residue.separateTrustees')} /></Field>
                </>
              )}
            </div>
          </Card>
        </Reveal>
      )}

      <Card title="Reserve beneficiaries">
        <div className="grid">
          <Field label="Will there be reserve beneficiaries?" error={bind('residue.reserve').error}><YesNo {...bind('residue.reserve')} /></Field>
        </div>
        {r.reserve === 'Yes' && (
          <Reveal>
            <div className="grid" style={{ marginTop: 16 }}>
              <Field label="Distribution to reserve beneficiaries in equal shares?" error={bind('residue.reserveEqual').error}>
                <YesNo {...bind('residue.reserveEqual')} />
              </Field>
            </div>
            <InfoNote>Add beneficiaries using the buttons below.</InfoNote>
            <BeneficiaryList path="residue.reserveItems" equal={r.reserveEqual !== 'No'} />
            <ListError k="residue.reserveItems.__empty" /><ListError k="residue.reserveItems.__total" />
          </Reveal>
        )}
      </Card>
      <Notes {...bind('residue.notes')} />
    </>
  );
}
