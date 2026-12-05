import { Plus } from 'lucide-react';
import { useForm } from '../state/FormContext';
import { Button, Field, Item, Notes, Page, Reveal, SelectInput, TextInput, YesNo } from '../components/ui';
import { BeneficiaryList, Totals, shareTotal, validateBeneficiaryItems } from '../components/People';
import { AGES, FUNDS } from '../data/options';
import { getIn, req, shortName, uid } from '../data/helpers';

/* Which parts of the page are showing – shared by the form and its validation */
const flags = (data) => {
  const r = data.residue; const sp = data.details.hasSpouse;
  const askLine = sp && r.wholeToSpouse === 'Yes';
  const list = (!sp || r.wholeToSpouse === 'No' || (askLine && r.anotherLine === 'Yes')) && r.equalShares !== '';
  return { sp, askLine, list, equal: r.equalShares !== 'No' };
};

const validateShares = (data, out, ipath, cpath, equal) => {
  const items = getIn(data, ipath); const charities = getIn(data, cpath);
  if (!items.length && !charities.length) out[`${ipath}.__empty`] = 'Add at least one beneficiary';
  validateBeneficiaryItems(items, ipath, out, equal);
  charities.forEach((c, i) => {
    req(out, `${cpath}.${i}.name`, c.name);
    if (!equal) req(out, `${cpath}.${i}.percent`, c.percent);
  });
  if (!equal && (items.length || charities.length) && shareTotal(items, charities) !== 100) out[`${ipath}.__total`] = 'Shares must total 100%';
};

export const validate = (data) => {
  const r = data.residue; const out = {}; const f = flags(data);
  if (f.sp) {
    req(out, 'residue.possessionTrust', r.possessionTrust);
    req(out, 'residue.wholeToSpouse', r.wholeToSpouse);
  }
  if (f.askLine) { req(out, 'residue.discretionaryTrust', r.discretionaryTrust); req(out, 'residue.anotherLine', r.anotherLine); }
  req(out, 'residue.equalShares', r.equalShares);
  if (f.list) {
    if (!f.equal) req(out, 'residue.funds', r.funds);
    validateShares(data, out, 'residue.items', 'residue.charities', f.equal);
    if (r.items.length) {
      req(out, 'residue.ageAttainment', r.ageAttainment);
      if (r.ageAttainment === 'Yes') { req(out, 'residue.age', r.age); req(out, 'residue.separateTrustees', r.separateTrustees); }
    }
  }
  req(out, 'residue.reserve', r.reserve);
  return out;
};

export const validateReserve = (data) => {
  const out = {};
  req(out, 'residue.reserveEqual', data.residue.reserveEqual);
  validateShares(data, out, 'residue.reserveItems', 'residue.reserveCharities', data.residue.reserveEqual !== 'No');
  return out;
};

function Charities({ path, equal }) {
  const { get, set, errors } = useForm();
  const items = get(path) || [];
  return (
    <div className="stack">
      {items.map((c, i) => {
        const k = `${path}.${i}`;
        const input = (key, label, type) => (
          <Field label={label} error={errors[`${k}.${key}`]}>
            <TextInput type={type} value={c[key]} error={errors[`${k}.${key}`]} onChange={(v) => set(`${k}.${key}`, v)} />
          </Field>
        );
        return (
          <Item key={c.id} onRemove={() => set(path, items.filter((x) => x.id !== c.id))}>
            {input('name', 'Charity Name', 'text')}
            {!equal && input('percent', 'Share (%)', 'number')}
          </Item>
        );
      })}
      <div><Button variant="ghost" icon={Plus} onClick={() => set(path, [...items, { id: uid(), name: '', percent: '' }])}>Add Charity Beneficiary</Button></div>
    </div>
  );
}

function Q({ path, label, children }) {
  const { bind } = useForm();
  return <Field label={label} error={bind(path).error} className="q">{children || <YesNo {...bind(path)} />}</Field>;
}

function ListErrors({ path }) {
  const { errors } = useForm();
  return ['__empty', '__total'].map((k) => errors[`${path}.${k}`] && <p key={k} className="err list-err">{errors[`${path}.${k}`]}</p>);
}

export default function ResidueStep() {
  const { data, bind } = useForm();
  const r = data.residue; const f = flags(data);
  const spouse = shortName(data.details.c2) || 'the spouse';
  return (
    <Page title="Residue">
      {f.sp && (
        <>
          <Q path="residue.possessionTrust" label={`If benefitting would you like ${spouse}'s share to be distributed to an Interest in Possession Trust?`} />
          <Q path="residue.wholeToSpouse" label={<>Is the whole of the residue to pass first absolutely to {spouse}?<br /><b><i>i.e. NOT in trust</i></b></>} />
        </>
      )}
      {f.askLine && (
        <>
          <Q path="residue.discretionaryTrust" label="In the event of the spouse predeceasing you, would you like some or all of the residue distributing to a Discretionary Trust?" />
          {r.discretionaryTrust === 'No' && !r.items.length && <p className="warn-text end">Please add the individuals to receive the residue below</p>}
        </>
      )}
      <h3 className="section">Residue - Distributions to individuals, NOT to Trust</h3>
      {f.askLine && <Q path="residue.anotherLine" label="Do you wish to add another line of beneficiaries?" />}
      <Q path="residue.equalShares" label="Will the Distribution to other Beneficiaries be in Equal Shares?" />
      {r.equalShares === 'No' && (
        <Q path="residue.funds" label="Funds to be Distributed:"><SelectInput {...bind('residue.funds')} options={FUNDS} /></Q>
      )}
      {f.list && (
        <Reveal>
          <p>Please now add beneficiaries by clicking the relevant 'Add' button from the two options below:</p>
          <h3 className="section">Individuals/Classes (My Children)</h3>
          <BeneficiaryList path="residue.items" equal={f.equal} variant="residue" />
          {r.items.length > 0 && <Q path="residue.ageAttainment" label="Do you wish to set an Age of attainment for the above named beneficiaries?" />}
          {r.items.length > 0 && r.ageAttainment === 'Yes' && (
            <>
              <Q path="residue.age" label="Age of attainment (years)"><SelectInput {...bind('residue.age')} options={AGES} /></Q>
              <Q path="residue.separateTrustees" label="Do you want separate Childrens Trust Trustees?" />
            </>
          )}
          <h3 className="section">Charities</h3>
          <Charities path="residue.charities" equal={f.equal} />
          <ListErrors path="residue.items" />
          {!f.equal && <Totals lists={[r.items, r.charities]} />}
        </Reveal>
      )}
      <Q path="residue.reserve" label="Will there be Reserve Beneficiaries?" />
      <Notes {...bind('residue.notes')} />
    </Page>
  );
}

export function ReserveStep() {
  const { data, bind } = useForm();
  const r = data.residue; const equal = r.reserveEqual !== 'No';
  return (
    <Page title="Reserve Beneficiaries">
      <Q path="residue.reserveEqual" label="Will the Distribution to Reserve Beneficiaries be in Equal Shares?" />
      <p className="strong">Please now add beneficiaries by clicking the relevant add button from the two options below</p>
      <h3 className="section">Individuals/Classes (My Children)</h3>
      <BeneficiaryList path="residue.reserveItems" equal={equal} variant="residue" addLabel="Add Beneficiary" />
      <h3 className="section">Charities</h3>
      <Charities path="residue.reserveCharities" equal={equal} />
      <ListErrors path="residue.reserveItems" />
      {!equal && <Totals lists={[r.reserveItems, r.reserveCharities]} />}
      <Notes {...bind('residue.reserveNotes')} />
    </Page>
  );
}
