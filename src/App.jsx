import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { AlertCircle, ArrowLeft, ArrowRight, Check, ShieldCheck } from 'lucide-react';
import { FormProvider, useForm } from './state/FormContext';
import { getSteps } from './steps/meta';
import { Button } from './components/ui';
import { Scribbles } from './components/Doodle';
import { DoodleStage } from './components/DoodleStage';
import { Loader } from './components/Loader';
import logo from './assets/buk-logo.png';

function Wizard() {
  const { data, errors, setErrors } = useForm();
  const [current, setCurrent] = useState('details');
  const [visited, setVisited] = useState(() => new Set(['details']));
  const [navLocked, setNavLocked] = useState(false);
  const dir = useRef(1);
  const root = useRef(null);
  const body = useRef(null);
  const nav = useRef(null);
  const slide = useRef(null);

  const steps = getSteps(data);
  const idx = Math.max(0, steps.findIndex((s) => s.id === current));
  const step = steps[idx];
  const statuses = Object.fromEntries(steps.map((s) => {
    if (!visited.has(s.id) || s.id === 'review') return [s.id, 'idle'];
    return [s.id, Object.keys(s.validate(data)).length ? 'error' : 'done'];
  }));

  /* top stepper shows the main pages; legacy and reserve pages sit in a second row */
  const mains = steps.filter((s) => !s.parent);
  const section = step.parent || step.id;
  const sectionIdx = mains.findIndex((s) => s.id === section);
  const family = steps.filter((s) => s.id === section || s.parent === section);
  const mainStatus = (m) => {
    const all = steps.filter((s) => s.id === m.id || s.parent === m.id).map((s) => statuses[s.id]);
    if (all.includes('error')) return 'error';
    return statuses[m.id];
  };
  const pct = Math.round(((idx + 1) / steps.length) * 100);

  /* intro (ambient background motion lives in the stylesheet) */
  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      gsap.timeline({ defaults: { ease: 'expo.out', force3D: true } })
        .from('.topbar', { y: -24, opacity: 0, duration: 0.8 })
        .from('.step-item', { y: -14, opacity: 0, stagger: 0.04, duration: 0.6, clearProps: 'transform,opacity' }, 0.1)
        .from('.panel', { y: 30, opacity: 0, duration: 0.9, clearProps: 'transform,opacity' }, 0.15);
    }, root);
    return () => ctx.revert();
  }, []);

  /* page transition: the page rises in and the first fields cascade after it */
  useLayoutEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    document.querySelector('.step-item.current')?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    const ctx = gsap.context(() => {
      gsap.defaults({ force3D: true });
      gsap.fromTo(body.current, { x: 44 * dir.current, opacity: 0 }, { x: 0, opacity: 1, duration: 0.75, ease: 'expo.out', clearProps: 'transform,opacity' });
      /* only what can be seen is animated */
      const parts = [...body.current.querySelectorAll('.card .field, .card .check-card, .card .info-note, .summary li')]
        .filter((el) => el.getBoundingClientRect().top < window.innerHeight).slice(0, 14);
      if (parts.length) {
        gsap.from(parts, { y: 18, opacity: 0, duration: 0.65, ease: 'expo.out', delay: 0.08, stagger: 0.035, clearProps: 'transform,opacity' });
      }
      gsap.from('.hero-chip, .hero h1, .hero .sub, .hero .note', { y: 22, opacity: 0, duration: 0.8, stagger: 0.07, delay: 0.1, ease: 'expo.out', clearProps: 'transform,opacity' });
    }, root);
    return () => ctx.revert();
  }, [step.id]);

  useLayoutEffect(() => {
    const tw = gsap.to('.progress-fill', { width: `${pct}%`, duration: 0.9, ease: 'expo.inOut' });
    return () => tw.kill();
  }, [pct]);

  /* the white highlight in the step bar follows the current step */
  useLayoutEffect(() => {
    const bar = nav.current;
    const place = () => {
      const item = bar.querySelector('.step-item.current');
      const mark = slide.current;
      if (!item || !mark) return;
      mark.style.width = `${item.offsetWidth}px`;
      mark.style.height = `${item.offsetHeight}px`;
      mark.style.transform = `translate3d(${item.offsetLeft}px, ${item.offsetTop}px, 0)`;
    };
    place();
    const frame = requestAnimationFrame(() => slide.current?.classList.add('ready'));
    const watch = new ResizeObserver(place);
    [bar, ...bar.querySelectorAll('.step-item')].forEach((el) => watch.observe(el));
    return () => { cancelAnimationFrame(frame); watch.disconnect(); };
  }, [section, mains.length]);

  const goTo = (id) => {
    const n = steps.findIndex((s) => s.id === id);
    if (navLocked || n < 0 || n === idx) return;
    dir.current = n > idx ? 1 : -1;
    setNavLocked(true);
    gsap.to(body.current, {
      x: -30 * dir.current, opacity: 0, duration: 0.18, ease: 'power2.in', force3D: true,
      onComplete: () => {
        setErrors({});
        setVisited((v) => new Set(v).add(id));
        setCurrent(id);
        setNavLocked(false);
      },
    });
  };

  const next = () => {
    const e = step.validate(data);
    if (Object.keys(e).length) {
      setErrors(e);
      requestAnimationFrame(() => {
        const bad = document.querySelectorAll('.has-error, .list-err');
        if (bad.length) {
          gsap.fromTo(bad, { x: -7 }, { x: 0, duration: 0.55, ease: 'elastic.out(1,0.35)' });
          bad[0].scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      });
      return;
    }
    goTo(steps[idx + 1]?.id);
  };

  const Step = step.Component;
  const errCount = Object.keys(errors).length;

  return (
    <div className="app" ref={root}>
      <div className="bg" aria-hidden="true"><i className="aura one" /><i className="aura two" /><i className="grid-lines" /></div>

      <header className="topbar">
        <div className="brand"><span className="logo"><img src={logo} alt="BUK money" /></span><span className="brand-name">Wills <em>&amp;</em> Trust</span></div>
        <span className="secure"><ShieldCheck size={14} /> Encrypted &amp; private</span>
      </header>

      <div className="progress"><div className="progress-fill" /></div>

      <nav className="stepper" aria-label="Pages" ref={nav}>
        <i className="step-slide" ref={slide} aria-hidden="true" />
        {mains.map((s) => {
          const status = mainStatus(s);
          const on = s.id === section;
          return (
            <button type="button" key={s.id} className={`step-item ${on ? 'current' : ''} ${status}`} aria-current={on ? 'step' : undefined} aria-label={s.title} onClick={() => goTo(s.id)}>
              <span className="step-dot">
                {status === 'done' && !on ? <Check size={15} strokeWidth={3} /> : <s.icon size={16} />}
                {status === 'error' && <i className="alert" />}
              </span>
              <span className="step-label">{s.short}</span>
            </button>
          );
        })}
      </nav>

      {family.length > 1 && (
        <nav className="subnav" aria-label="Section pages" key={section}>
          {family.map((s) => (
            <button type="button" key={s.id} className={`pill ${s.id === step.id ? 'on' : ''} ${statuses[s.id]}`} onClick={() => goTo(s.id)}>
              <s.icon size={14} /> {s.short}
            </button>
          ))}
        </nav>
      )}

      <div className="layout">
        <aside className={`hero hero-${step.id}`}>
          <Scribbles />
          <div className="hero-inner">
            <span className="hero-chip">Step {String(sectionIdx + 1).padStart(2, '0')} / {String(mains.length).padStart(2, '0')}</span>
            <DoodleStage name={step.doodle} />
            <h1 className={step.title.length > 20 ? 'long' : ''}>{step.title}</h1>
            <p className="sub">{step.sub}</p>
            <p className="note"><svg viewBox="0 0 50 30" fill="none"><path d="M3 22 q18 -26 40 -12 M43 10 l-12 -2 M43 10 l-3 12" /></svg>{step.note}</p>
          </div>
        </aside>

        <main className="panel">
          {errCount > 0 && (
            <div className="error-banner" role="alert"><AlertCircle size={16} /> There are errors. Please complete the highlighted fields.</div>
          )}
          <div className="step-body" ref={body} key={step.id}>
            <Step steps={steps} statuses={statuses} goTo={goTo} />
          </div>
        </main>
      </div>

      {/* pinned to the bottom of the window; the inner grid lines the buttons up with the form column */}
      <footer className="footer-nav">
        <div className="footer-inner">
          <div className="footer-actions">
            {idx > 0 ? <Button variant="ghost" icon={ArrowLeft} disabled={navLocked} onClick={() => goTo(steps[idx - 1].id)}>Previous Page</Button> : <span />}
            {idx < steps.length - 1 && <Button iconRight={ArrowRight} disabled={navLocked} onClick={next}>Next Page</Button>}
          </div>
        </div>
      </footer>
    </div>
  );
}

export default function App() {
  const [stage, setStage] = useState('loading'); // loading | reveal | ready
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) gsap.globalTimeline.timeScale(20);
  }, []);
  return (
    <>
      {/* the form mounts as the loader lifts, so its entrance animation is seen */}
      {stage !== 'loading' && <FormProvider><Wizard /></FormProvider>}
      {stage !== 'ready' && <Loader onReveal={() => setStage('reveal')} onDone={() => setStage('ready')} />}
    </>
  );
}
