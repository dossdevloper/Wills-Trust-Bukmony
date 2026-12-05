import { Check, Plus } from 'lucide-react';
import { useForm } from '../state/FormContext';
import { Button, InfoNote, Item, Page, Textarea } from '../components/ui';
import { uid } from '../data/helpers';

export const validate = () => ({});

export default function OrderNotesStep() {
  const { data, set } = useForm();
  const notes = data.orderNotes;
  const patch = (id, change) => set('orderNotes', notes.map((n) => (n.id === id ? { ...n, ...change } : n)));
  return (
    <Page title="Order Notes">
      <InfoNote>Changes are saved automatically and can be edited until they have been completed. Click the completed button once you have completed the task.</InfoNote>
      <div className="stack">
        {notes.map((n) => (
          <Item key={n.id} onRemove={() => set('orderNotes', notes.filter((x) => x.id !== n.id))}>
            <Textarea aria-label="Note" value={n.text} disabled={n.done} onChange={(text) => patch(n.id, { text })} />
            <div className="remove-row">
              <Button variant={n.done ? 'soft' : 'ghost'} icon={Check} disabled={n.done || !n.text.trim()} onClick={() => patch(n.id, { done: true })}>Completed</Button>
            </div>
          </Item>
        ))}
        <div><Button variant="ghost" icon={Plus} onClick={() => set('orderNotes', [...notes, { id: uid(), text: '', done: false }])}>Add Note</Button></div>
      </div>
    </Page>
  );
}
