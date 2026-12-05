import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import logo from '../assets/buk-logo.png';

const STAGES = [
  [0, 'Preparing your documents'],
  [24, 'Writing the will'],
  [52, 'Signing on the dotted line'],
  [80, 'Adding the seal'],
  [100, 'Ready'],
];
const SIGNATURE = 'M62 214 c8 -22 18 -26 17 -10 c-1 14 -10 20 -2 14 c10 -8 14 -18 18 -12 c3 5 -4 14 3 12 c8 -3 8 -13 14 -11 c5 2 0 12 8 9 c9 -4 10 -20 16 -16 c5 4 -8 22 2 17 c8 -4 12 -9 22 -10';

/**
 * Opening animation: the will is written, signed and sealed, then the screen lifts to show the form.
 * Click or press Enter / Escape to skip.
 */
export function Loader({ onReveal, onDone }) {
  const root = useRef(null);
  const ink = useRef(null);
  const pen = useRef(null);
  const bar = useRef(null);
  const finishRef = useRef(null);
  const [percent, setPercent] = useState(0);
  const message = [...STAGES].reverse().find(([at]) => percent >= at)[1];

  useLayoutEffect(() => {
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let finished = false;
    let frame = 0;
    let exit;
    let timeline;

    const finish = () => {
      if (finished) return;
      finished = true;
      timeline?.progress(1);
      onReveal();
      /* let the form render behind the loader before lifting it */
      frame = requestAnimationFrame(() => {
        frame = requestAnimationFrame(() => {
          exit = gsap.timeline({ onComplete: onDone })
            .to(root.current.querySelector('.loader-inner'), { y: -50, opacity: 0, scale: 0.94, duration: calm ? 0.1 : 0.4, ease: 'power2.in' })
            .to(root.current, { yPercent: -125, duration: calm ? 0.1 : 0.85, ease: 'expo.inOut', force3D: true }, calm ? 0 : 0.22);
        });
      });
    };
    finishRef.current = finish;

    const ctx = gsap.context(() => {
      const path = ink.current;
      const length = path.getTotalLength();
      const writer = { p: 0 };
      const count = { v: 0 };
      const follow = () => {
        const at = path.getPointAtLength(length * writer.p);
        pen.current.setAttribute('transform', `translate(${at.x} ${at.y})`);
        path.style.strokeDashoffset = String(1 - writer.p);
      };
      follow();
      /* fix the pivot before anything is scaled, so the seal lands where it is drawn */
      gsap.set('.seal, .shock', { transformOrigin: '50% 50%' });

      timeline = gsap.timeline({ defaults: { ease: 'expo.out' }, onComplete: () => gsap.delayedCall(calm ? 0 : 0.25, finish) })
        .to(count, { v: 100, duration: 3, ease: 'power1.inOut', onUpdate: () => {
          const v = Math.round(count.v);
          setPercent(v);
          if (bar.current) bar.current.style.transform = `scaleX(${count.v / 100})`;
        } }, 0)
        .from('.sheet', { y: 60, rotate: -9, scale: 0.8, opacity: 0, duration: 0.9, ease: 'back.out(1.5)', transformOrigin: '50% 50%' }, 0)
        .from('.sheet-back', { rotate: 0, opacity: 0, duration: 0.9, transformOrigin: '50% 60%' }, 0.15)
        .from('.loader-brand', { y: 18, opacity: 0, duration: 0.8 }, 0.15)
        .from('.sheet-title', { opacity: 0, y: 8, duration: 0.5 }, 0.4)
        .fromTo('.rule', { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.42, stagger: 0.14, ease: 'power1.inOut' }, 0.55)
        .fromTo('.pen', { opacity: 0 }, { opacity: 1, duration: 0.2 }, 1.3)
        .to(writer, { p: 1, duration: 1, ease: 'power1.inOut', onUpdate: follow }, 1.4)
        .to('.pen-body', { x: 36, y: -44, rotate: 16, opacity: 0, duration: 0.45, ease: 'power2.in' }, 2.42)
        .fromTo('.seal', { scale: 2.6, rotate: -40, opacity: 0 }, { scale: 1, rotate: 0, opacity: 1, duration: 0.42, ease: 'power4.in' }, 2.3)
        .to('.document', { y: 5, scale: 0.975, duration: 0.09, yoyo: true, repeat: 1, ease: 'power2.out', transformOrigin: '50% 50%' }, 2.72)
        .fromTo('.shock', { scale: 0.5, opacity: 0.9 }, { scale: 2.4, opacity: 0, duration: 0.65 }, 2.74)
        .fromTo('.spark', { x: 0, y: 0, scale: 0, opacity: 1 }, {
          x: (i) => Math.cos((i / 10) * Math.PI * 2) * 46, y: (i) => Math.sin((i / 10) * Math.PI * 2) * 46,
          scale: 1, opacity: 0, duration: 0.7,
        }, 2.74)
        .fromTo('.tick', { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.3, ease: 'power2.out' }, 2.8);
      timeline.timeScale(calm ? 8 : 1.2);
    }, root);

    return () => { cancelAnimationFrame(frame); exit?.kill(); ctx.revert(); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const key = (e) => { if (e.key === 'Escape' || e.key === 'Enter') finishRef.current?.(); };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, []);

  return (
    <div className="loader" ref={root} onClick={() => finishRef.current?.()}>
      <i className="loader-glow" aria-hidden="true" />
      <div className="loader-inner">
        <svg className="loader-art" viewBox="0 0 240 280" fill="none" aria-hidden="true">
          <g className="document">
            <rect className="sheet-back" x="44" y="22" width="156" height="226" rx="12" transform="rotate(7 122 135)" />
            <g className="sheet">
              <path className="paper" d="M52 14 h104 l40 40 v184 a12 12 0 0 1 -12 12 h-132 a12 12 0 0 1 -12 -12 v-212 a12 12 0 0 1 12 -12 z" />
              <path className="fold" d="M156 14 v30 a10 10 0 0 0 10 10 h30 z" />
              <g className="sheet-title">
                <text x="108" y="52" textAnchor="middle">LAST WILL</text>
                <text x="108" y="68" textAnchor="middle" className="small">&amp; TESTAMENT</text>
              </g>
              {[[64, 92, 112], [64, 108, 96], [64, 124, 112], [64, 140, 78], [64, 164, 112], [64, 180, 90]].map(([x, y, w]) => (
                <path key={y} className="rule" pathLength="1" d={`M${x} ${y} h${w}`} />
              ))}
              <path className="sign-line" d="M60 228 h104" />
              <path ref={ink} className="ink" pathLength="1" d={SIGNATURE} />
              <g ref={pen} className="pen">
                <g className="pen-body">
                  <path className="nib" d="M0 0 l5 -16 l10 6 z" />
                  <path className="barrel" d="M5 -16 l34 -52 q4 -6 9 -3 q6 4 2 10 l-35 51 z" />
                  <path className="band" d="M11 -25 l10 6" />
                </g>
              </g>
            </g>
          </g>
          <g transform="translate(180 222)">
            <circle className="shock" r="24" />
            {Array.from({ length: 10 }, (_, i) => <circle key={i} className={`spark s${i % 3}`} r="3.4" />)}
            <g className="seal">
              <path className="wax" d="M0 -27 q8 3 14 3 q4 7 10 11 q0 8 3 13 q-4 7 -4 14 q-7 4 -10 11 q-8 0 -13 3 q-7 -4 -14 -3 q-4 -7 -11 -10 q0 -8 -3 -14 q4 -7 3 -14 q7 -4 11 -11 q8 0 14 -3 z" />
              <circle className="wax-ring" r="17" />
              <path className="tick" pathLength="1" d="M-8 0 l6 7 l11 -13" />
            </g>
          </g>
        </svg>

        <div className="loader-brand">
          <img src={logo} alt="BUK money" />
          <strong>Wills &amp; Trust</strong>
        </div>
        <div className="loader-progress" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow={percent}>
          <i ref={bar} />
        </div>
        <p className="loader-status" role="status"><span key={message}>{message}</span><b>{percent}%</b></p>
        <p className="loader-skip">Click to skip</p>
      </div>
    </div>
  );
}
