import { Gift, Home, Landmark, PawPrint, Plus, Coins, Watch } from 'lucide-react';
import { useForm } from '../state/FormContext';
import { Button, Card, Checkbox, Field, InfoNote, Item, Notes, Reveal, SelectInput, StepHeader, TextInput, YesNo } from '../components/ui';
import { BeneficiaryList, PersonSelect, validateBeneficiaries } from '../components/People';
import { CLASS_GIFTS, DISTRIBUTIONS, GIFT_KINDS, LEGACY_TYPES } from '../data/options';
import { req, uid } from '../data/helpers';

/* ───────── validation ───────── */
export const validate = (data) => {
  const L = data.legacies; const out = {}; const on = (k) => L.types.includes(k);

  if (on('property')) {
    if (!L.property.items.length) out['legacies.property.__empty'] = 'Add at least one property';
    L.property.items.forEach((p, i) => {
      const k = `legacies.property.items.${i}`;
      req(out, `${k}.isMain`, p.isMain);
      if (p.isMain === 'No') { req(out, `${k}.address`, p.address); req(out, `${k}.postcode`, p.postcode); }
      req(out, `${k}.secondDeath`, p.secondDeath);
      req(out, `${k}.distribution`, p.distribution);
      validateBeneficiaries(data, `${k}.beneficiaries`, out, p.distribution !== 'By Percentage');
    });
  }
  ['specific', 'monetary'].forEach((key) => {
    if (!on(key)) return;
    const S = L[key]; const valueKey = key === 'specific' ? 'item' : 'amount';
    if (!S.items.length && !S.charity.length) out[`legacies.${key}.__empty`] = 'Add at least one gift';
    S.items.forEach((g, i) => {
      const k = `legacies.${key}.items.${i}`;
      if (g.kind === 'class') req(out, `${k}.classGift`, g.classGift); else req(out, `${k}.personId`, g.personId);
      req(out, `${k}.substitution`, g.substitution); req(out, `${k}.secondDeath`, g.secondDeath); req(out, `${k}.${valueKey}`, g[valueKey]);
    });
    S.charity.forEach((c, i) => { req(out, `legacies.${key}.charity.${i}.name`, c.name); req(out, `legacies.${key}.charity.${i}.${valueKey}`, c[valueKey]); });
  });
  if (on('bank')) {
    const b = L.bank;
    req(out, 'legacies.bank.personId', b.personId); req(out, 'legacies.bank.predeceased', b.predeceased); req(out, 'legacies.bank.secondDeath', b.secondDeath);
    if (!b.gifts.length) out['legacies.bank.__empty'] = 'Add at least one gift';
    b.gifts.forEach((g, i) => {
      const k = `legacies.bank.gifts.${i}`; req(out, `${k}.type`, g.type);
      if (g.type === 'Shares') { req(out, `${k}.company`, g.company); req(out, `${k}.shares`, g.shares); }
      else if (g.type) { req(out, `${k}.bankName`, g.bankName); req(out, `${k}.accountNo`, g.accountNo); }
    });
  }
  if (on('pets')) {
    req(out, 'legacies.pets.nameIndividually', L.pets.nameIndividually); req(out, 'legacies.pets.rspca', L.pets.rspca);
    L.pets.recipients.forEach((r, i) => { req(out, `legacies.pets.recipients.${i}.personId`, r.personId); req(out, `legacies.pets.recipients.${i}.secondDeath`, r.secondDeath); });
  }
  return out;
};

const ListError = ({ k }) => { const { errors } = useForm(); return errors[k] ? <p className="err list-err">{errors[k]}</p> : null; };

/* ───────── Property ───────── */
function PropertySection() {
  const { data, get, set, errors } = useForm();
  const items = get('legacies.property.items');
  const c1 = data.details.c1;
  return (
    <Card title="Property" icon={Home}>
      <InfoNote>Add the property to be gifted <b>and</b> who is to receive it.</InfoNote>
      <div className="stack">
        {items.map((p, i) => {
          const k = `legacies.property.items.${i}`;
          const main = p.isMain === 'Yes';
          return (
            <Item key={p.id} label={`Property ${i + 1}`} onRemove={() => set('legacies.property.items', items.filter((x) => x.id !== p.id))}>
              <div className="grid">
                <Field label="Is this the main residence?" error={errors[`${k}.isMain`]}>
                  <YesNo value={p.isMain} error={errors[`${k}.isMain`]} onChange={(v) => set(`${k}.isMain`, v)} />
                </Field>
                {main ? (
                  <Field label="Address" span={2}>
                    <div className="callout">Main residence is the client's address: {[c1.address, c1.town, c1.postcode].filter(Boolean).join(', ')}</div>
                  </Field>
                ) : p.isMain === 'No' && (
                  <>
                    <Field label="Address" span={2} error={errors[`${k}.address`]}>
                      <TextInput value={p.address} error={errors[`${k}.address`]} onChange={(v) => set(`${k}.address`, v)} />
                    </Field>
                    <Field label="Town / City"><TextInput value={p.town} onChange={(v) => set(`${k}.town`, v)} /></Field>
                    <Field label="Postcode" error={errors[`${k}.postcode`]}>
                      <TextInput value={p.postcode} error={errors[`${k}.postcode`]} onChange={(v) => set(`${k}.postcode`, v)} />
                    </Field>
                  </>
                )}
                <Field label="Gifted on the second death?" error={errors[`${k}.secondDeath`]}>
                  <YesNo value={p.secondDeath} error={errors[`${k}.secondDeath`]} onChange={(v) => set(`${k}.secondDeath`, v)} />
                </Field>
                <Field label="How will the property be distributed?" error={errors[`${k}.distribution`]}>
                  <SelectInput value={p.distribution} options={DISTRIBUTIONS} error={errors[`${k}.distribution`]}
                    onChange={(v) => set(`${k}.distribution`, v)} />
                </Field>
              </div>
              <h5 className="sub">Individuals / Classes / Charity</h5>
              <BeneficiaryList path={`${k}.beneficiaries`} equal={p.distribution !== 'By Percentage'} />
              <ListError k={`${k}.beneficiaries.__empty`} />
              <ListError k={`${k}.beneficiaries.__total`} />
            </Item>
          );
        })}
        <Button variant="soft" icon={Plus}
          onClick={() => set('legacies.property.items', [...items, { id: uid(), isMain: '', secondDeath: '', distribution: '', beneficiaries: [] }])}>
          Add property
        </Button>
        <ListError k="legacies.property.__empty" />
      </div>
    </Card>
  );
}

/* ───────── Specific + Monetary (shared) ───────── */
function GiftSection({ gkey, title, icon, valueKey, valueLabel, valuePrefix, intro }) {
  const { get, set, errors } = useForm();
  const items = get(`legacies.${gkey}.items`); const charity = get(`legacies.${gkey}.charity`);
  return (
    <Card title={title} icon={icon}>
      {intro && <InfoNote>{intro}</InfoNote>}
      <div className="stack">
        {items.map((g, i) => {
          const k = `legacies.${gkey}.items.${i}`;
          return (
            <Item key={g.id} label={g.kind === 'class' ? 'Class gift' : `Gift ${i + 1}`}
              onRemove={() => set(`legacies.${gkey}.items`, items.filter((x) => x.id !== g.id))}>
              <div className="grid">
                {g.kind === 'class' ? (
                  <Field label="Class gift to" span={2} error={errors[`${k}.classGift`]}>
                    <SelectInput value={g.classGift} options={CLASS_GIFTS} error={errors[`${k}.classGift`]} onChange={(v) => set(`${k}.classGift`, v)} />
                  </Field>
                ) : (
                  <PersonSelect label="Gift to" value={g.personId} error={errors[`${k}.personId`]} onChange={(v) => set(`${k}.personId`, v)} />
                )}
                <Field label="In substitution to 'Their Issue'?" error={errors[`${k}.substitution`]}>
                  <YesNo value={g.substitution} error={errors[`${k}.substitution`]} onChange={(v) => set(`${k}.substitution`, v)} />
                </Field>
                <Field label="Second death?" error={errors[`${k}.secondDeath`]}>
                  <YesNo value={g.secondDeath} error={errors[`${k}.secondDeath`]} onChange={(v) => set(`${k}.secondDeath`, v)} />
                </Field>
                <Field label={valueLabel} span={2} error={errors[`${k}.${valueKey}`]}>
                  <TextInput prefix={valuePrefix} value={g[valueKey]} error={errors[`${k}.${valueKey}`]}
                    type={valueKey === 'amount' ? 'number' : 'text'} onChange={(v) => set(`${k}.${valueKey}`, v)} />
                </Field>
              </div>
            </Item>
          );
        })}
        {charity.map((c, i) => {
          const k = `legacies.${gkey}.charity.${i}`;
          return (
            <Item key={c.id} label="Charity gift" onRemove={() => set(`legacies.${gkey}.charity`, charity.filter((x) => x.id !== c.id))}>
              <div className="grid">
                <Field label="Charity name" error={errors[`${k}.name`]}>
                  <TextInput value={c.name} error={errors[`${k}.name`]} onChange={(v) => set(`${k}.name`, v)} />
                </Field>
                <Field label={valueLabel} error={errors[`${k}.${valueKey}`]}>
                  <TextInput prefix={valuePrefix} value={c[valueKey]} error={errors[`${k}.${valueKey}`]}
                    type={valueKey === 'amount' ? 'number' : 'text'} onChange={(v) => set(`${k}.${valueKey}`, v)} />
                </Field>
              </div>
            </Item>
          );
        })}
        <div className="row">
          <Button variant="soft" icon={Plus} onClick={() => set(`legacies.${gkey}.items`, [...items, { id: uid(), kind: 'person', personId: '', substitution: '', secondDeath: '', [valueKey]: '' }])}>
            Add gift
          </Button>
          <Button variant="ghost" icon={Plus} onClick={() => set(`legacies.${gkey}.items`, [...items, { id: uid(), kind: 'class', classGift: '', substitution: '', secondDeath: '', [valueKey]: '' }])}>
            Add class gift
          </Button>
          <Button variant="ghost" icon={Plus} onClick={() => set(`legacies.${gkey}.charity`, [...charity, { id: uid(), name: '', [valueKey]: '' }])}>
            Add gift to charity
          </Button>
        </div>
        <ListError k={`legacies.${gkey}.__empty`} />
      </div>
    </Card>
  );
}

/* ───────── Bank / Shares / ISA ───────── */
function BankSection() {
  const { get, set, errors } = useForm();
  const b = get('legacies.bank');
  return (
    <Card title="Bank accounts, shares & ISA" icon={Landmark}>
      <div className="grid">
        <PersonSelect label="Gift to" value={b.personId} error={errors['legacies.bank.personId']} onChange={(v) => set('legacies.bank.personId', v)} />
        <Field label="If predeceased, their share passes to…" error={errors['legacies.bank.predeceased']}>
          <SelectInput value={b.predeceased} options={['Surviving Beneficiaries', 'Their Issue']} error={errors['legacies.bank.predeceased']}
            onChange={(v) => set('legacies.bank.predeceased', v)} />
        </Field>
        <Field label="Second death?" error={errors['legacies.bank.secondDeath']}>
          <YesNo value={b.secondDeath} error={errors['legacies.bank.secondDeath']} onChange={(v) => set('legacies.bank.secondDeath', v)} />
        </Field>
      </div>
      <div className="stack" style={{ marginTop: 16 }}>
        {b.gifts.map((g, i) => {
          const k = `legacies.bank.gifts.${i}`;
          return (
            <Item key={g.id} label={`Gift ${i + 1}`} onRemove={() => set('legacies.bank.gifts', b.gifts.filter((x) => x.id !== g.id))}>
              <div className="grid">
                <Field label="Gifting a bank account, shares or ISA?" span={2} error={errors[`${k}.type`]}>
                  <SelectInput value={g.type} options={GIFT_KINDS} error={errors[`${k}.type`]} onChange={(v) => set(`${k}.type`, v)} />
                </Field>
                {g.type === 'Shares' ? (
                  <>
                    <Field label="Company name" error={errors[`${k}.company`]}><TextInput value={g.company} error={errors[`${k}.company`]} onChange={(v) => set(`${k}.company`, v)} /></Field>
                    <Field label="How many shares?" error={errors[`${k}.shares`]}><TextInput type="number" value={g.shares} error={errors[`${k}.shares`]} onChange={(v) => set(`${k}.shares`, v)} /></Field>
                  </>
                ) : g.type && (
                  <>
                    <Field label={g.type === 'ISA' ? 'Bank / Company name' : 'Bank name'} error={errors[`${k}.bankName`]}><TextInput value={g.bankName} error={errors[`${k}.bankName`]} onChange={(v) => set(`${k}.bankName`, v)} /></Field>
                    <Field label="Account no." error={errors[`${k}.accountNo`]}><TextInput value={g.accountNo} error={errors[`${k}.accountNo`]} onChange={(v) => set(`${k}.accountNo`, v)} /></Field>
                  </>
                )}
              </div>
            </Item>
          );
        })}
        <Button variant="soft" icon={Plus} onClick={() => set('legacies.bank.gifts', [...b.gifts, { id: uid(), type: '' }])}>Add gift</Button>
        <ListError k="legacies.bank.__empty" />
      </div>
    </Card>
  );
}

/* ───────── Pets ───────── */
function PetsSection() {
  const { get, set, errors } = useForm();
  const p = get('legacies.pets');
  return (
    <Card title="Pets" icon={PawPrint}>
      <div className="grid">
        <Field label="Do you want to individually name the pets?" error={errors['legacies.pets.nameIndividually']}>
          <YesNo value={p.nameIndividually} error={errors['legacies.pets.nameIndividually']} onChange={(v) => set('legacies.pets.nameIndividually', v)} />
        </Field>
        <Field label="Will the RSPCA be asked to look after the pet(s) if no other provision has been made?" error={errors['legacies.pets.rspca']}>
          <YesNo value={p.rspca} error={errors['legacies.pets.rspca']} onChange={(v) => set('legacies.pets.rspca', v)} />
        </Field>
      </div>
      <div className="stack" style={{ marginTop: 16 }}>
        {p.recipients.map((r, i) => (
          <Item key={r.id} label={`Pet recipient ${i + 1}`} onRemove={() => set('legacies.pets.recipients', p.recipients.filter((x) => x.id !== r.id))}>
            <div className="grid">
              <PersonSelect label="Gift to" value={r.personId} error={errors[`legacies.pets.recipients.${i}.personId`]}
                onChange={(v) => set(`legacies.pets.recipients.${i}.personId`, v)} />
              <Field label="Second death?" error={errors[`legacies.pets.recipients.${i}.secondDeath`]}>
                <YesNo value={r.secondDeath} error={errors[`legacies.pets.recipients.${i}.secondDeath`]}
                  onChange={(v) => set(`legacies.pets.recipients.${i}.secondDeath`, v)} />
              </Field>
            </div>
          </Item>
        ))}
        <Button variant="soft" icon={Plus} onClick={() => set('legacies.pets.recipients', [...p.recipients, { id: uid(), personId: '', secondDeath: '' }])}>
          Add person to receive pet
        </Button>
      </div>
    </Card>
  );
}

/* ───────── Step ───────── */
export default function LegaciesStep() {
  const { data, set, bind } = useForm();
  const types = data.legacies.types;
  const toggle = (key) => set('legacies.types', types.includes(key) ? types.filter((t) => t !== key) : [...types, key]);
  return (
    <>
      <StepHeader icon={Gift} title="Legacies" sub="Choose the types of legacy required. A section opens below for each one you select." />
      <Card title="Legacy types">
        <div className="check-grid">
          {LEGACY_TYPES.map((t) => <Checkbox key={t.key} checked={types.includes(t.key)} onChange={() => toggle(t.key)} label={t.label} />)}
        </div>
      </Card>
      {types.includes('property') && <Reveal><PropertySection /></Reveal>}
      {types.includes('specific') && (
        <Reveal><GiftSection gkey="specific" title="Specific gifts" icon={Watch} valueKey="item" valueLabel="Items — my…"
          intro="Specific gifts only. If the client changes their mind later, the will would need to be rewritten." /></Reveal>
      )}
      {types.includes('monetary') && (
        <Reveal><GiftSection gkey="monetary" title="Monetary" icon={Coins} valueKey="amount" valueLabel="The sum of" valuePrefix="£" /></Reveal>
      )}
      {types.includes('bank') && <Reveal><BankSection /></Reveal>}
      {types.includes('pets') && <Reveal><PetsSection /></Reveal>}
      <Notes {...bind('legacies.notes')} />
    </>
  );
}
