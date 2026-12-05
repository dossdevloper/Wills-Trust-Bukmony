import { useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { AlertCircle, ArrowLeft, ArrowRight, Check, Hexagon, ShieldCheck } from 'lucide-react';
import { FormProvider, useForm } from './state/FormContext';
import { getSteps } from './steps/meta';
import { Button } from './components/ui';

function Wizard() {
  const { data, errors, setErrors } = useForm();
  const [current, setCurrent] = useState('details');
  const [visited, setVisited] = useState(() => new Set(['details']));
  const body = useRef(null);
  const main = useRef(null);

  const steps = getSteps(data);
  const idx = Math.max(0, steps.findIndex((s) => s.id === current));
  const step = steps[idx];
  const statuses = Object.fromEntries(steps.map((s) => {
    if (!visited.has(s.id) || s.id === 'review') return [s.id, 'idle'];
    return [s.id, Object.keys(s.validate(data)).length ? 'error' : 'done'];
  }));
  const groups = [...new Set(steps.map((s) => s.group))];

  useLayoutEffect(() => {
    main.current.scrollTop = 0;
    document.querySelector('.side .current')?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    const tw = gsap.fromTo(body.current, { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: 0.35, ease: 'power3.out', clearProps: 'transform,opacity' });
    return () => tw.kill();
  }, [step.id]);

  const goTo = (id) => {
    if (!id || id === step.id) return;
    setErrors({});
    setVisited((v) => new Set(v).add(id));
    setCurrent(id);
  };

  const next = () => {
    const e = step.validate(data);
    if (Object.keys(e).length) {
      setErrors(e);
      requestAnimationFrame(() => document.querySelector('.has-error, .list-err')?.scrollIntoView({ behavior: 'smooth', block: 'center' }));
      return;
    }
    goTo(steps[idx + 1]?.id);
  };

  const Step = step.Component;
  const errCount = Object.keys(errors).length;

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand"><span className="logo"><Hexagon size={18} /></span> Wills &amp; Trust</div>
        <span className="secure"><ShieldCheck size={14} /> Encrypted &amp; private</span>
      </header>

      <div className="shell">
        <nav className="side" aria-label="Pages">
          <h2>Client Information</h2>
          {groups.map((g) => (
            <div className="side-group" key={g}>
              <h3>{g}</h3>
              {steps.filter((s) => s.group === g).map((s) => (
                <button type="button" key={s.id} aria-current={s.id === step.id ? 'page' : undefined}
                  className={`${s.id === step.id ? 'current' : ''} ${s.sub ? 'sub' : ''}`} onClick={() => goTo(s.id)}>
                  <span className={`dot ${statuses[s.id]}`}>{statuses[s.id] === 'done' ? <Check size={10} strokeWidth={4} /> : null}</span>
                  {s.label}
                </button>
              ))}
            </div>
          ))}
        </nav>

        <main className="content" ref={main}>
          {errCount > 0 && (
            <div className="error-banner" role="alert"><AlertCircle size={16} /> There are errors. Please complete the highlighted fields.</div>
          )}
          <div ref={body} key={step.id}>
            <Step steps={steps} statuses={statuses} goTo={goTo} />
          </div>
          <footer className={`page-nav ${step.id === 'details' || step.id === 'people' ? 'wide' : ''}`}>
            {idx > 0 ? <Button variant="ghost" icon={ArrowLeft} onClick={() => goTo(steps[idx - 1].id)}>Previous Page</Button> : <span />}
            {idx < steps.length - 1 && <Button iconRight={ArrowRight} onClick={next}>Next Page</Button>}
          </footer>
        </main>
      </div>
    </div>
  );
}

export default function App() {
  return <FormProvider><Wizard /></FormProvider>;
}
