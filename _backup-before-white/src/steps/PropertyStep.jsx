import { Plus } from 'lucide-react';
import { useForm } from '../state/FormContext';
import { Button, Field, Item, Notes, Page, SelectInput, TextInput, YesNo } from '../components/ui';
import { BeneficiaryList, shareTotal, validateBeneficiaryItems } from '../components/People';
import { DISTRIBUTIONS } from '../data/options';
import { req, uid } from '../data/helpers';

export const validate = (data) => {
  const items = data.legacies.property.items; const out = {};
  if (!items.length) out['legacies.property.__empty'] = 'Add at least one property';
  items.forEach((p, i) => {
    const k = `legacies.property.items.${i}`;
    const equal = p.distribution !== 'As Percentages';
    req(out, `${k}.isMain`, p.isMain);
    req(out, `${k}.secondDeath`, p.secondDeath);
    req(out, `${k}.distribution`, p.distribution);
    if (!p.beneficiaries.length) out[`${k}.beneficiaries.__empty`] = 'Add at least one beneficiary';
    validateBeneficiaryItems(p.beneficiaries, `${k}.beneficiaries`, out, equal);
    if (!equal && p.beneficiaries.length && shareTotal(p.beneficiaries) !== 100) out[`${k}.beneficiaries.__total`] = 'Shares must total 100%';
  });
  return out;
};

export default function PropertyStep() {
  const { data, set, bind, errors } = useForm();
  const items = data.legacies.property.items;
  const c1 = data.details.c1;
  const path = 'legacies.property.items';
  return (
    <Page title="Other Property" intro="You will need to add details of the property to be gifted AND to whom is to receive this.">
      <div className="stack">
        {items.map((p, i) => {
          const k = `${path}.${i}`;
          const main = p.isMain === 'Yes';
          const equal = p.distribution !== 'As Percentages';
          const total = shareTotal(p.beneficiaries);
          const address = (name, label, cls, search) => (
            <Field label={label} className={cls}>
              <TextInput search={search && !main} disabled={main} value={main ? c1[name] : p[name]} onChange={(v) => set(`${k}.${name}`, v)} />
            </Field>
          );
          return (
            <Item key={p.id} onRemove={() => set(path, items.filter((x) => x.id !== p.id))}>
              <Field label="Is this the main residence?" className="q" error={errors[`${k}.isMain`]}>
                <YesNo value={p.isMain} error={errors[`${k}.isMain`]} onChange={(v) => set(`${k}.isMain`, v)} />
              </Field>
              {p.isMain && (
                <div className={main ? 'main-res' : ''}>
                  {main && <p className="banner">Main Residence below is Client 1s Address</p>}
                  <div className="grid12">
                    {address('address', 'Address', 'c12', true)}
                    {address('town', 'Town/City', 'c12')}
                    {address('county', 'County', 'c9')}
                    {address('postcode', 'Postcode', 'c3', true)}
                  </div>
                </div>
              )}
              <Field label="Will the property be gifted on the second death?" className="q" error={errors[`${k}.secondDeath`]}>
                <YesNo value={p.secondDeath} error={errors[`${k}.secondDeath`]} onChange={(v) => set(`${k}.secondDeath`, v)} />
              </Field>
              <Field label="How will the property be distributed?" className="q" error={errors[`${k}.distribution`]}>
                <SelectInput value={p.distribution} options={DISTRIBUTIONS} error={errors[`${k}.distribution`]} onChange={(v) => set(`${k}.distribution`, v)} />
              </Field>
              <h3 className="section">Individuals/Classes (My Children)/Charity</h3>
              <BeneficiaryList path={`${k}.beneficiaries`} equal={equal} allowCharity />
              {!p.beneficiaries.length && <p className="banner">Please specify at least one Beneficiary by clicking Add a Beneficiary above</p>}
              {!equal && <p className="total-line">Total <output className={total === 100 ? 'ok' : 'bad'}>{total}</output> %</p>}
              {errors[`${k}.beneficiaries.__total`] && <p className="err list-err">{errors[`${k}.beneficiaries.__total`]}</p>}
              {errors[`${k}.beneficiaries.__empty`] && <p className="err list-err">{errors[`${k}.beneficiaries.__empty`]}</p>}
            </Item>
          );
        })}
        <div>
          <Button variant="ghost" icon={Plus}
            onClick={() => set(path, [...items, { id: uid(), isMain: '', address: '', town: '', county: '', postcode: '', secondDeath: '', distribution: '', beneficiaries: [] }])}>
            Add Property
          </Button>
        </div>
        {errors['legacies.property.__empty'] && <p className="err list-err">{errors['legacies.property.__empty']}</p>}
      </div>
      <Notes {...bind('legacies.property.notes')} />
    </Page>
  );
}
