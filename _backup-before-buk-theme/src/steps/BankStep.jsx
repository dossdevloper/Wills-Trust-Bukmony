import { Plus } from 'lucide-react';
import { useForm } from '../state/FormContext';
import { Button, Field, Item, Notes, Page, SelectInput, TextInput } from '../components/ui';
import { PersonRecord } from '../components/People';
import { GIFT_KINDS, PREDECEASED, SHARE_AMOUNTS } from '../data/options';
import { req, shortName, uid } from '../data/helpers';

const newGift = () => ({ id: uid(), type: '', bankName: '', accountNo: '', company: '', shares: '', shareCount: '' });

export const validate = (data) => {
  const items = data.legacies.bank.items; const out = {};
  if (!items.length) out['legacies.bank.__empty'] = 'Add at least one legacy';
  items.forEach((l, i) => {
    const k = `legacies.bank.items.${i}`;
    req(out, `${k}.personId`, l.personId); req(out, `${k}.predeceased`, l.predeceased);
    if (!l.gifts.length) out[`${k}.__empty`] = 'Add at least one gift';
    l.gifts.forEach((g, j) => {
      const gk = `${k}.gifts.${j}`;
      req(out, `${gk}.type`, g.type);
      if (g.type === 'Shares') {
        req(out, `${gk}.company`, g.company);
        if (g.shares === 'A specific number') req(out, `${gk}.shareCount`, g.shareCount);
      } else if (g.type) { req(out, `${gk}.bankName`, g.bankName); req(out, `${gk}.accountNo`, g.accountNo); }
    });
  });
  return out;
};

export default function BankStep() {
  const { data, set, bind, errors, people } = useForm();
  const items = data.legacies.bank.items;
  const path = 'legacies.bank.items';
  return (
    <Page title="Gift of Bank Account/Shares/ISA">
      <div className="stack">
        {items.map((l, i) => {
          const k = `${path}.${i}`;
          const name = shortName(people.find((p) => p.id === l.personId)) || 'this person';
          const pick = (key, label, options) => (
            <Field label={label} className="c6" error={errors[`${k}.${key}`]}>
              <SelectInput value={l[key]} options={options} error={errors[`${k}.${key}`]} onChange={(v) => set(`${k}.${key}`, v)} />
            </Field>
          );
          return (
            <Item key={l.id} onRemove={() => set(path, items.filter((x) => x.id !== l.id))}>
              <PersonRecord variant="gift" value={l.personId} error={errors[`${k}.personId`]} onChange={(v) => set(`${k}.personId`, v)} />
              <div className="grid12">
                {pick('predeceased', 'If Predeceased, their share to pass to...', PREDECEASED)}
                {pick('secondDeath', 'Second Death?', ['Yes', 'No'])}
              </div>
              {l.gifts.map((g, j) => {
                const gk = `${k}.gifts.${j}`;
                const row = (key, label, options) => (
                  <Field label={label} className="q" error={errors[`${gk}.${key}`]}>
                    {options
                      ? <SelectInput value={g[key]} options={options} error={errors[`${gk}.${key}`]} onChange={(v) => set(`${gk}.${key}`, v)} />
                      : <TextInput value={g[key]} error={errors[`${gk}.${key}`]} onChange={(v) => set(`${gk}.${key}`, v)} />}
                  </Field>
                );
                return (
                  <Item key={g.id} onRemove={() => set(`${k}.gifts`, l.gifts.filter((x) => x.id !== g.id))}>
                    {row('type', 'Are you gifting a Bank account, Shares or ISA ?', GIFT_KINDS)}
                    {g.type === 'Bank Account' && <>{row('bankName', 'Bank Name')}{row('accountNo', 'Account No')}</>}
                    {g.type === 'ISA' && <>{row('bankName', 'Bank Name/Company Name')}{row('accountNo', 'Account No')}</>}
                    {g.type === 'Shares' && (
                      <>
                        {row('company', 'Company Name')}
                        {row('shares', 'How many shares are you Gifting?', SHARE_AMOUNTS)}
                        {g.shares === 'A specific number' && row('shareCount', 'Number of shares')}
                      </>
                    )}
                  </Item>
                );
              })}
              <p>Please Select the Add gift below to add further gifts to {name}</p>
              <div><Button variant="ghost" icon={Plus} onClick={() => set(`${k}.gifts`, [...l.gifts, newGift()])}>Add Gift</Button></div>
              {errors[`${k}.__empty`] && <p className="err list-err">{errors[`${k}.__empty`]}</p>}
            </Item>
          );
        })}
        <div>
          <Button variant="ghost" icon={Plus} onClick={() => set(path, [...items, { id: uid(), personId: '', predeceased: '', secondDeath: '', gifts: [newGift()] }])}>
            Add Legacy
          </Button>
        </div>
        {errors['legacies.bank.__empty'] && <p className="err list-err">{errors['legacies.bank.__empty']}</p>}
      </div>
      <Notes {...bind('legacies.bank.notes')} />
    </Page>
  );
}
