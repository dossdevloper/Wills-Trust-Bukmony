import { useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { Check, ClipboardCheck, Loader2, Send } from 'lucide-react';
import { useForm } from '../state/FormContext';
import { Button, Card, StepHeader } from '../components/ui';
import { submitWill } from '../services/zoho';
import { fullName } from '../data/helpers';
import { STEP_META } from './meta';

export const validate = () => ({});

export default function ReviewStep({ statuses, goTo }) {
  const { data, people } = useForm();
  const [state, setState] = useState('idle'); // idle | sending | done
  const ok = useRef(null);
  const issues = STEP_META.filter((s, i) => s.id !== 'review' && statuses[i] === 'error');
  const unvisited = STEP_META.filter((s, i) => s.id !== 'review' && statuses[i] === 'idle');

  useLayoutEffect(() => {
    if (state === 'done') {
      gsap.fromTo(ok.current, { scale: 0.4, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.7, ease: 'back.out(2.4)' });
      gsap.fromTo('.burst i', { scale: 0, x: 0, y: 0, opacity: 1 }, {
        scale: 1, opacity: 0, duration: 1.1, ease: 'power3.out',
        x: () => gsap.utils.random(-120, 120), y: () => gsap.utils.random(-110, 90), stagger: 0.02,
      });
    }
  }, [state]);

  const submit = async () => {
    setState('sending');
    await submitWill(data);
    setState('done');
  };

  if (state === 'done') {
    return (
      <div className="submitted">
        <div className="burst">{Array.from({ length: 18 }).map((_, i) => <i key={i} />)}</div>
        <span className="done-badge" ref={ok}><Check size={38} strokeWidth={3} /></span>
        <h2>Submitted</h2>
        <p>The client details have been captured. (Demo mode – nothing was sent to Zoho yet.)</p>
        <Button variant="soft" onClick={() => setState('idle')}>Back to review</Button>
      </div>
    );
  }

  return (
    <>
      <StepHeader icon={ClipboardCheck} title="Review & submit" sub="Check each section, then submit." />
      <Card title="Summary">
        <ul className="summary">
          {STEP_META.filter((s) => s.id !== 'review').map((s, idx) => (
            <li key={s.id}>
              <button onClick={() => goTo(idx)}>
                <span className={`dot ${statuses[idx]}`}>{statuses[idx] === 'done' ? <Check size={12} strokeWidth={3} /> : null}</span>
                <s.icon size={16} /> {s.short}
                <em>{statuses[idx] === 'done' ? 'Complete' : statuses[idx] === 'error' ? 'Needs attention' : 'Not visited'}</em>
              </button>
            </li>
          ))}
        </ul>
        <p className="muted small">
          {fullName(data.details.c1)}{data.details.hasSpouse ? ` & ${fullName(data.details.c2)}` : ''} · {people.length} people ·{' '}
          {data.legacies.types.length} legacy type(s)
        </p>
      </Card>
      {(issues.length > 0 || unvisited.length > 0) && (
        <div className="info-note warn">
          <p>{issues.length ? `${issues.length} section(s) need attention.` : ''} {unvisited.length ? `${unvisited.length} section(s) not yet visited.` : ''} Select a section above to review it.</p>
        </div>
      )}
      <div className="row">
        <Button icon={state === 'sending' ? Loader2 : Send} className={state === 'sending' ? 'spin' : ''} disabled={state === 'sending' || issues.length > 0} onClick={submit}>
          {state === 'sending' ? 'Submitting…' : 'Submit'}
        </Button>
      </div>
    </>
  );
}
