import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { AlertCircle, ArrowLeft, ArrowRight, Check, Hexagon, ShieldCheck } from 'lucide-react';
import { FormProvider, useForm } from './state/FormContext';
import { STEP_META } from './steps/meta';
import { Button } from './components/ui';
import { Doodle, Scribbles } from './components/Doodle';

function Wizard() {
  const { data, errors, setErrors } = useForm();
  const [idx, setIdx] = useState(0);
  const [visited, setVisited] = useState(() => new Set([0]));
  const [navLocked, setNavLocked] = useState(false);
  const dir = useRef(1);
  const root = useRef(null);
  const body = useRef(null);

  const statuses = STEP_META.map((s, i) => {
    if (!visited.has(i) || s.id === 'review') return 'idle';
    return Object.keys(s.validate(data)).length ? 'error' : 'done';
  });
  const pct = Math.round(((idx + 1) / STEP_META.length) * 100);
  const meta = STEP_META[idx];

  /* intro + ambient motion */
  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      gsap.timeline({ defaults: { ease: 'power3.out' } })
        .from('.topbar', { y: -24, opacity: 0, duration: 0.6 })
        .from('.step-item', { y: -14, opacity: 0, stagger: 0.05, duration: 0.5 }, '-=0.3')
        .from('.panel', { y: 30, opacity: 0, duration: 0.7 }, '-=0.4')
        .from('.footer-nav', { y: 24, opacity: 0, duration: 0.5 }, '-=0.4');
      gsap.to('.orb-a', { x: 90, y: 60, duration: 9, yoyo: true, repeat: -1, ease: 'sine.inOut' });
      gsap.to('.orb-b', { x: -80, y: -50, duration: 11, yoyo: true, repeat: -1, ease: 'sine.inOut' });
      gsap.to('.orb-c', { x: 50, y: -70, duration: 13, yoyo: true, repeat: -1, ease: 'sine.inOut' });
      gsap.to('.scrib', { y: '+=14', rotate: '+=8', duration: 3.2, yoyo: true, repeat: -1, ease: 'sine.inOut', stagger: { each: 0.5, from: 'random' } });
    }, root);
    return () => ctx.revert();
  }, []);

  /* step transition: panel content + hero doodle drawing itself (entrance half) */
  useLayoutEffect(() => {
    const el = body.current; if (!el) return;
    const tl = gsap.timeline();
    tl.fromTo(el.children,
        { x: 34 * dir.current, opacity: 0, scale: 0.98 },
        { x: 0, opacity: 1, scale: 1, duration: 0.6, stagger: 0.06, ease: 'power3.out', clearProps: 'transform,opacity' }, 0)
      .fromTo('.hero .dd', { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.1, stagger: 0.1, ease: 'power2.inOut' }, 0.08)
      .from('.hero-chip, .hero h1, .hero .sub, .hero .note', { y: 18, opacity: 0, duration: 0.6, stagger: 0.08, ease: 'power3.out' }, 0.08);
    gsap.to('.progress-fill', { width: `${pct}%`, duration: 0.8, ease: 'power3.inOut' });
    gsap.fromTo('.step-item.current .step-dot', { scale: 0.8 }, { scale: 1, duration: 0.5, ease: 'back.out(3)' });
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return () => tl.kill();
  }, [idx]); // eslint-disable-line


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
      each('.hero .fx-beat', (e) => gsap.to(e, { keyframes: [{ scale: 1.1, duration: 0.18 }, { scale: 1, duration: 0.18 }, { scale: 1.06, duration: 0.15 }, { scale: 1, duration: 0.4 }], repeat: -1, repeatDelay: 0.6, delay }));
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
  }, [idx]);

  /* mouse parallax on the doodle — quickTo keeps the chase buttery smooth
     instead of restarting a fresh tween on every mousemove */
  useEffect(() => {
    const xTo = gsap.quickTo('.doodle', 'x', { duration: 0.7, ease: 'power3.out' });
    const yTo = gsap.quickTo('.doodle', 'y', { duration: 0.7, ease: 'power3.out' });
    const move = (e) => {
      xTo((e.clientX / window.innerWidth - 0.5) * 16);
      yTo((e.clientY / window.innerHeight - 0.5) * 12);
    };
    window.addEventListener('mousemove', move);
    return () => window.removeEventListener('mousemove', move);
  }, []);

  const goTo = (n) => {
    if (navLocked || n === idx || n < 0 || n > STEP_META.length - 1) return;
    dir.current = n > idx ? 1 : -1;
    setNavLocked(true);
    const el = body.current;
    gsap.to(el, {
      x: -34 * dir.current, opacity: 0, scale: 0.98, duration: 0.32, ease: 'power2.in',
      onComplete: () => {
        setErrors({});
        setVisited((v) => new Set(v).add(n));
        setIdx(n);
        setNavLocked(false);
      },
    });
  };

  const next = () => {
    const e = meta.validate(data);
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
    goTo(Math.min(idx + 1, STEP_META.length - 1));
  };

  const Step = meta.Component;
  const errCount = Object.keys(errors).length;

  return (
    <div className="app" ref={root}>
      <div className="bg" aria-hidden="true"><i className="orb orb-a" /><i className="orb orb-b" /><i className="orb orb-c" /><i className="grid-lines" /></div>

      <header className="topbar">
        <div className="brand"><span className="logo"><Hexagon size={18} /></span> Wills &amp; Trust</div>
        <span className="secure"><ShieldCheck size={14} /> Encrypted &amp; private</span>
      </header>

      <div className="progress"><div className="progress-fill" /></div>

      <nav className="stepper" aria-label="Steps">
        {STEP_META.map((s, i) => (
          <button key={s.id} className={`step-item ${i === idx ? 'current' : ''} ${statuses[i]}`} onClick={() => goTo(i)}>
            <span className="step-dot">
              {statuses[i] === 'done' && i !== idx ? <Check size={15} strokeWidth={3} /> : <s.icon size={16} />}
              {statuses[i] === 'error' && <i className="alert" />}
            </span>
            <span className="step-label">{s.short}</span>
          </button>
        ))}
      </nav>

      <div className="layout">
        <aside className="hero">
          <Scribbles />
          <div className="hero-inner">
            <span className="hero-chip">Step {String(idx + 1).padStart(2, '0')} / {String(STEP_META.length).padStart(2, '0')}</span>
            <div className="doodle-wrap"><span className="glow" /><Doodle key={meta.id} name={meta.doodle} /></div>
            <h1>{meta.title}</h1>
            <p className="sub">{meta.sub}</p>
            <p className="note"><svg viewBox="0 0 50 30" fill="none"><path d="M3 22 q18 -26 40 -12 M43 10 l-12 -2 M43 10 l-3 12" /></svg>{meta.note}</p>
          </div>
        </aside>

        <main className="panel">
          {errCount > 0 && (
            <div className="error-banner"><AlertCircle size={16} /> Please complete the {errCount} highlighted field{errCount > 1 ? 's' : ''} to continue.</div>
          )}
          <div className="step-body" ref={body} key={idx}>
            <Step statuses={statuses} goTo={goTo} />
          </div>
        </main>
      </div>

      <footer className="footer-nav">
        <Button variant="ghost" icon={ArrowLeft} disabled={idx === 0 || navLocked} onClick={() => goTo(idx - 1)}>Back</Button>
        {idx < STEP_META.length - 1 && <Button iconRight={ArrowRight} disabled={navLocked} onClick={next}>Continue</Button>}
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
