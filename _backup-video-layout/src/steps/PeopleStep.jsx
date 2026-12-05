import { useState } from 'react';
import { Pencil, Search, Trash2, UserPlus } from 'lucide-react';
import { useForm } from '../state/FormContext';
import { Button, Page, TextInput } from '../components/ui';
import { PersonModal } from '../components/People';
import { childOptions, fmtDate, shortName } from '../data/helpers';

export const validate = () => ({});

const Value = ({ label, children }) => (
  <div className="value"><span>{label}</span><p>{children || ' '}</p></div>
);

export default function PeopleStep() {
  const { data, people, addPerson, updatePerson, removePerson } = useForm();
  const [modal, setModal] = useState(null); // null | 'new' | 'edit'
  const [selected, setSelected] = useState('c1');
  const [query, setQuery] = useState('');
  const p = people.find((x) => x.id === selected) || people[0];
  const shown = people.filter((x) => shortName(x).toLowerCase().includes(query.trim().toLowerCase()));
  const parent = childOptions(data.details).find((o) => o.value === p.childOf)?.label;

  return (
    <Page title="People" wide>
      <div className="people-bar"><Button icon={UserPlus} onClick={() => setModal('new')}>Add Person</Button></div>
      <div className="people">
        <aside>
          <div className="people-search"><Search size={15} /><TextInput aria-label="Search people" placeholder="Search" value={query} onChange={setQuery} /></div>
          {shown.map((x) => (
            <button type="button" key={x.id} className={`person-row ${x.id === p.id ? 'on' : ''}`} onClick={() => setSelected(x.id)}>
              {shortName(x) || 'Unnamed'}<span className="tag">{x.role || x.relationship || 'Person'}</span>
            </button>
          ))}
        </aside>
        <section>
          <header>
            <h2>{shortName(p) || 'Unnamed'}</h2>
            {!p.locked && (
              <div className="row">
                <Button variant="ghost" icon={Pencil} onClick={() => setModal('edit')}>Edit Details</Button>
                <button type="button" className="icon-btn danger" aria-label="Delete person" onClick={() => { removePerson(p.id); setSelected('c1'); }}><Trash2 size={16} /></button>
              </div>
            )}
          </header>
          <h3>Personal Details</h3>
          <div className="values">
            <div>
              <Value label="Title">{p.title}</Value>
              <Value label="First Name">{p.firstName}</Value>
              <Value label="Middle Name">{p.middleName}</Value>
              <Value label="Last Name">{p.lastName}</Value>
              <Value label="Date of Birth">{fmtDate(p.dob)}</Value>
              <Value label="Gender">{p.gender}</Value>
            </div>
            <div>
              {p.id !== 'c1' && <Value label="Relationship">{p.relationship}</Value>}
              <Value label="Is Deceased">{p.deceased}</Value>
              <Value label="Has Capacity">{p.capacity}</Value>
              {parent && <Value label="Child Parent(s)">{parent}</Value>}
            </div>
          </div>
          <h3>Contact Information</h3>
          <Value label="Email Address">{p.email}</Value>
          <Value label="Mobile Number">{p.mobile && `${p.mobileCode || '+44'} ${p.mobile}`}</Value>
        </section>
      </div>
      {modal && (
        <PersonModal initial={modal === 'edit' ? p : undefined} onClose={() => setModal(null)}
          onSave={(vals) => {
            if (modal === 'edit') updatePerson(p.id, vals); else setSelected(addPerson(vals));
            setModal(null);
          }} />
      )}
    </Page>
  );
}
