import { Plus } from 'lucide-react';
import { useForm } from '../state/FormContext';
import { Button, Field, Item, Notes, Page, SelectInput, TextInput, YesNo } from '../components/ui';
import { AddMenu, PersonRecord } from '../components/People';
import { CLASS_GIFTS } from '../data/options';
import { req, uid } from '../data/helpers';

/* Specific and Monetary gifts share one layout */
const KINDS = {
  specific: {
    title: 'Specific', value: 'item', label: 'Items', prefix: 'my', add: 'Add Specific Gift', charity: 'Add Specific Gift to Charity',
    intro: 'This part of the software deals with specific gifts only. Be mindful, that if you include legacies for these things in the Will and the client changes their mind in the future, the Will would need to be rewritten.',
  },
  monetary: {
    title: 'Monetary', value: 'amount', label: 'Amount', prefix: 'the sum of £', add: 'Add Legacy', charity: 'Add Legacy to Charity',
    missing: 'Please enter the amount which the Legatee is to receive',
  },
};

const validateGifts = (key) => (data) => {
  const S = data.legacies[key]; const cfg = KINDS[key]; const out = {};
  if (!S.items.length && !S.charity.length) out[`legacies.${key}.__empty`] = 'Add at least one gift';
  const needValue = (k, v) => { if (!v) out[k] = cfg.missing || 'Required'; };
  S.items.forEach((g, i) => {
    const k = `legacies.${key}.items.${i}`;
    if (g.kind === 'class') req(out, `${k}.classGift`, g.classGift); else req(out, `${k}.personId`, g.personId);
    req(out, `${k}.substitution`, g.substitution); req(out, `${k}.secondDeath`, g.secondDeath);
    needValue(`${k}.${cfg.value}`, g[cfg.value]);
  });
  S.charity.forEach((c, i) => {
    req(out, `legacies.${key}.charity.${i}.name`, c.name);
    needValue(`legacies.${key}.charity.${i}.${cfg.value}`, c[cfg.value]);
  });
  return out;
};

function GiftStep({ gkey }) {
  const { data, set, bind, errors } = useForm();
  const cfg = KINDS[gkey];
  const { items, charity } = data.legacies[gkey];
  const path = `legacies.${gkey}.items`;
  const cpath = `legacies.${gkey}.charity`;
  const add = (kind) => () => set(path, [...items, { id: uid(), kind, personId: '', classGift: '', substitution: '', secondDeath: '', [cfg.value]: '' }]);
  const valueField = (k, v) => (
    <Field label={cfg.label} error={errors[k]}>
      <div className="prefixed">
        <span>{cfg.prefix}</span>
        <TextInput type={cfg.value === 'amount' ? 'number' : 'text'} min="0" value={v} error={errors[k]} onChange={(x) => set(k, x)} />
      </div>
    </Field>
  );
  return (
    <Page title={cfg.title} intro={cfg.intro}>
      <div className="stack">
        {items.map((g, i) => {
          const k = `${path}.${i}`;
          const yesNo = (name, label) => (
            <Field label={label} className="c6" error={errors[`${k}.${name}`]}>
              <YesNo value={g[name]} error={errors[`${k}.${name}`]} onChange={(v) => set(`${k}.${name}`, v)} />
            </Field>
          );
          return (
            <Item key={g.id} onRemove={() => set(path, items.filter((x) => x.id !== g.id))}>
              {g.kind === 'class' ? (
                <Field label="Class Gift to" error={errors[`${k}.classGift`]}>
                  <SelectInput value={g.classGift} options={CLASS_GIFTS} error={errors[`${k}.classGift`]} onChange={(v) => set(`${k}.classGift`, v)} />
                </Field>
              ) : (
                <PersonRecord variant="gift" value={g.personId} error={errors[`${k}.personId`]} onChange={(v) => set(`${k}.personId`, v)} />
              )}
              <div className="grid12">
                {yesNo('substitution', "In substitution to 'Their Issue'?")}
                {yesNo('secondDeath', 'Second Death?')}
              </div>
              {valueField(`${k}.${cfg.value}`, g[cfg.value])}
            </Item>
          );
        })}
        <AddMenu label={cfg.add} choices={[{ label: 'Individual', onPick: add('person') }, { label: 'Class', onPick: add('class') }]} />
        {charity.map((c, i) => {
          const k = `${cpath}.${i}`;
          return (
            <Item key={c.id} onRemove={() => set(cpath, charity.filter((x) => x.id !== c.id))}>
              <Field label="Charity Name" error={errors[`${k}.name`]}>
                <TextInput value={c.name} error={errors[`${k}.name`]} onChange={(v) => set(`${k}.name`, v)} />
              </Field>
              {valueField(`${k}.${cfg.value}`, c[cfg.value])}
            </Item>
          );
        })}
        <div><Button variant="ghost" icon={Plus} onClick={() => set(cpath, [...charity, { id: uid(), name: '', [cfg.value]: '' }])}>{cfg.charity}</Button></div>
        {errors[`legacies.${gkey}.__empty`] && <p className="err list-err">{errors[`legacies.${gkey}.__empty`]}</p>}
      </div>
      <Notes {...bind(`legacies.${gkey}.notes`)} />
    </Page>
  );
}

export const SpecificStep = () => <GiftStep gkey="specific" />;
export const MonetaryStep = () => <GiftStep gkey="monetary" />;
export const validateSpecific = validateGifts('specific');
export const validateMonetary = validateGifts('monetary');
