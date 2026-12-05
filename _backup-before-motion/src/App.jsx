import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { AlertCircle, ArrowLeft, ArrowRight, Check, ShieldCheck } from 'lucide-react';
import { FormProvider, useForm } from './state/FormContext';
import { getSteps } from './steps/meta';
import { Button } from './components/ui';
import { Doodle, Scribbles } from './components/Doodle';
import logo from './assets/buk-logo.png';

function Wizard() {
  const { data, errors, setErrors } = useForm();
  const [current, setCurrent] = useState('details');
  const [visited, setVisited] = useState(() => new Set(['details']));
  const [navLocked, setNavLocked] = useState(false);
  const dir = useRef(1);
  const root = useRef(null);
  const body = useRef(null);
  const parallax = useRef(null);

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

  /* intro + ambient motion */
  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      gsap.timeline({ defaults: { ease: 'power3.out' } })
        .from('.topbar', { y: -24, opacity: 0, duration: 0.6 })
        .from('.step-item', { y: -14, opacity: 0, stagger: 0.05, duration: 0.5, clearProps: 'all' }, '-=0.3')
        .from('.panel', { y: 30, opacity: 0, duration: 0.7, clearProps: 'all' }, '-=0.5');
      gsap.to('.orb-a', { x: 90, y: 60, duration: 9, yoyo: true, repeat: -1, ease: 'sine.inOut' });
      gsap.to('.orb-b', { x: -80, y: -50, duration: 11, yoyo: true, repeat: -1, ease: 'sine.inOut' });
      gsap.to('.orb-c', { x: 50, y: -70, duration: 13, yoyo: true, repeat: -1, ease: 'sine.inOut' });
      gsap.to('.scrib', { y: '+=14', rotate: '+=8', duration: 3.2, yoyo: true, repeat: -1, ease: 'sine.inOut', stagger: { each: 0.5, from: 'random' } });
    }, root);
    return () => ctx.revert();
  }, []);

  /* page transition: cards slide in, fields cascade, the doodle draws itself */
  useLayoutEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    document.querySelector('.step-item.current')?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    const ctx = gsap.context(() => {
      gsap.fromTo(body.current, { x: 34 * dir.current, opacity: 0 }, { x: 0, opacity: 1, duration: 0.55, ease: 'power3.out', clearProps: 'transform,opacity' });
      const parts = body.current.querySelectorAll('.card .field, .card .check-card, .card .info-note, .summary li');
      if (parts.length) {
        gsap.from(parts, { y: 14, opacity: 0, duration: 0.45, ease: 'power3.out', delay: 0.08, stagger: { amount: Math.min(0.6, parts.length * 0.04) }, clearProps: 'transform,opacity' });
      }
      gsap.fromTo('.hero .dd', { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.1, stagger: 0.1, ease: 'power2.inOut', delay: 0.08 });
      gsap.from('.hero-chip, .hero h1, .hero .sub, .hero .note', { y: 18, opacity: 0, duration: 0.6, stagger: 0.08, ease: 'power3.out', clearProps: 'opacity' });
      gsap.fromTo('.step-item.current .step-dot', { scale: 0.8 }, { scale: 1, duration: 0.5, ease: 'back.out(3)' });
    }, root);
    return () => ctx.revert();
  }, [step.id]);

  useLayoutEffect(() => {
    const tw = gsap.to('.progress-fill', { width: `${pct}%`, duration: 0.8, ease: 'power3.inOut' });
    return () => tw.kill();
  }, [pct]);

  /* idle doodle animation (starts once the drawing has finished) */
  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      const delay = 1.7;
      const each = (sel, fn) => { const els = gsap.utils.toArray(sel); if (els.length) fn(els); };
      const loop = { repeat: -1, yoyo: true, ease: 'sine.inOut', delay };
      gsap.to('.doodle-wrap', { y: -9, rotate: 1.4, duration: 3, ...loop });
      gsap.to('.doodle-wrap .glow', { scale: 1.1, duration: 2.6, ...loop });
      each('.hero .fx-spark', (e) => gsap.to(e, { scale: 1.3, opacity: 0.75, transformOrigin: '50% 50%', duration: 1.3, stagger: 0.3, ...loop }));
      each('.hero .fx-bob', (e) => gsap.to(e, { y: -6, duration: 0.9, stagger: 0.22, ...loop }));
      each('.hero .fx-beat', (e) => gsap.to(e, { keyframes: [{ scale: 1.1, duration: 0.18 }, { scale: 1, duration: 0.18 }, { scale: 1.06, duration: 0.15 }, { scale: 1, duration: 0.4 }], transformOrigin: '50% 50%', repeat: -1, repeatDelay: 0.6, delay }));
      each('.hero .fx-beam', (e) => gsap.fromTo(e, { rotate: -3 }, { rotate: 3, duration: 1.5, ...loop }));
      each('.hero .fx-pan1', (e) => gsap.fromTo(e, { y: 6 }, { y: -6, duration: 1.5, ...loop }));
      each('.hero .fx-pan2', (e) => gsap.fromTo(e, { y: -6 }, { y: 6, duration: 1.5, ...loop }));
      each('.hero .fx-line', (e) => gsap.to(e, { strokeDashoffset: 1, duration: 0.7, ease: 'power1.inOut', yoyo: true, repeat: -1, repeatDelay: 1.3, stagger: 0.25, delay: delay + 1 }));
      each('.hero .fx-lid', (e) => gsap.to(e, { y: -7, duration: 0.5, ease: 'back.out(3)', yoyo: true, repeat: -1, repeatDelay: 1.4, delay }));
      each('.hero .fx-bowl', (e) => gsap.fromTo(e, { rotate: -5, transformOrigin: '100% 100%' }, { rotate: 5, duration: 0.9, ...loop }));
      each('.hero .fx-bowr', (e) => gsap.fromTo(e, { rotate: 5, transformOrigin: '0% 100%' }, { rotate: -5, duration: 0.9, ...loop }));
      each('.hero .fx-ray', (e) => gsap.fromTo(e, { opacity: 1 }, { opacity: 0.2, scale: 1.2, duration: 0.8, stagger: 0.15, ...loop }));
      each('.hero .fx-slice', (e) => gsap.to(e, { x: 9, y: -9, duration: 0.7, ease: 'power2.out', yoyo: true, repeat: -1, repeatDelay: 1.1, delay }));
    }, root);
    return () => ctx.revert();
  }, [step.id]);

  /* mouse parallax on the doodle */
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const xTo = gsap.quickTo(parallax.current, 'x', { duration: 0.7, ease: 'power3.out' });
    const yTo = gsap.quickTo(parallax.current, 'y', { duration: 0.7, ease: 'power3.out' });
    const move = (e) => {
      xTo((e.clientX / window.innerWidth - 0.5) * 16);
      yTo((e.clientY / window.innerHeight - 0.5) * 12);
    };
    window.addEventListener('mousemove', move);
    return () => window.removeEventListener('mousemove', move);
  }, []);

  const goTo = (id) => {
    const n = steps.findIndex((s) => s.id === id);
    if (navLocked || n < 0 || n === idx) return;
    dir.current = n > idx ? 1 : -1;
    setNavLocked(true);
    gsap.to(body.current, {
      x: -34 * dir.current, opacity: 0, duration: 0.26, ease: 'power2.in',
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
      <div className="bg" aria-hidden="true"><i className="orb orb-a" /><i className="orb orb-b" /><i className="orb orb-c" /><i className="grid-lines" /></div>

      <header className="topbar">
        <div className="brand"><span className="logo"><img src={logo} alt="BUK money" /></span><span className="brand-name">Wills <em>&amp;</em> Trust</span></div>
        <span className="secure"><ShieldCheck size={14} /> Encrypted &amp; private</span>
      </header>

      <div className="progress"><div className="progress-fill" /></div>

      <nav className="stepper" aria-label="Pages">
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
            <div ref={parallax} className="parallax">
              <div className="doodle-wrap"><span className="glow" /><Doodle key={step.doodle} name={step.doodle} /></div>
            </div>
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
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) gsap.globalTimeline.timeScale(20);
  }, []);
  return <FormProvider><Wizard /></FormProvider>;
}
