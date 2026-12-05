import { useState } from 'react';
import { Pencil, Trash2, UserPlus, Users } from 'lucide-react';
import { useForm } from '../state/FormContext';
import { Button, StepHeader } from '../components/ui';
import { Avatar, PersonModal } from '../components/People';
import { ageFrom, fmtDate, fullName } from '../data/helpers';

export const validate = () => ({});

export default function PeopleStep() {
  const { people, addPerson, updatePerson, removePerson } = useForm();
  const [modal, setModal] = useState(null); // null | {} | person
  return (
    <>
      <StepHeader icon={Users} title="People" sub="Everyone who may appear in the will – family, friends, executors and beneficiaries."
      />
      <div className="people-grid">
        {people.map((p) => {
          const age = ageFrom(p.dob);
          return (
            <article className="person-card" key={p.id}>
              <Avatar person={p} size={46} />
              <div className="pc-main">
                <h4>{fullName(p)}</h4>
                <p>{p.dob ? `${fmtDate(p.dob)}${age != null ? ` · ${age} yrs` : ''}` : 'No date of birth'}</p>
                <p className="muted">{[p.address, p.town, p.postcode].filter(Boolean).join(', ') || 'No address'}</p>
              </div>
              <span className={`tag ${p.locked ? 'tag-accent' : ''}`}>{p.role || p.relationship || 'Person'}</span>
              {!p.locked && (
                <div className="pc-actions">
                  <button className="icon-btn" aria-label="Edit" onClick={() => setModal(p)}><Pencil size={15} /></button>
                  <button className="icon-btn danger" aria-label="Delete" onClick={() => removePerson(p.id)}><Trash2 size={15} /></button>
                </div>
              )}
            </article>
          );
        })}
        <button className="person-card add" onClick={() => setModal({})}>
          <UserPlus size={20} /> Add person
        </button>
      </div>
      {modal && (
        <PersonModal initial={modal.id ? modal : undefined} onClose={() => setModal(null)}
          onSave={(vals) => { modal.id ? updatePerson(modal.id, vals) : addPerson(vals); setModal(null); }} />
      )}
    </>
  );
}
