import { useEffect, useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { Doodle } from './Doodle';

/**
 * The animated illustration. Continuous motion is plain CSS on transform / opacity,
 * which the browser runs on the graphics card, so it stays smooth while the page is busy.
 * GSAP only plays the entrance, the line drawing and the small moving parts of the artwork.
 */
export function DoodleStage({ name }) {
  const stage = useRef(null);
  const tilt = useRef(null);

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      gsap.timeline({ defaults: { force3D: true } })
        .fromTo('.disc', { scale: 0.3, rotate: -60, opacity: 0 }, { scale: 1, rotate: 0, opacity: 1, duration: 0.9, ease: 'back.out(1.7)' }, 0)
        .fromTo('.ring, .orbits', { scale: 0.6, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.9, ease: 'expo.out' }, 0.1)
        .fromTo('.dd', { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1, stagger: 0.07, ease: 'power2.inOut' }, 0.12)
        .fromTo('.twinkle', { scale: 0 }, { scale: 1, duration: 0.6, stagger: 0.09, ease: 'back.out(3)' }, 0.45);

      /* small moving parts of the artwork, started after it has been drawn */
      const each = (sel, fn) => { const els = gsap.utils.toArray(sel); if (els.length) fn(els); };
      const loop = { repeat: -1, yoyo: true, ease: 'sine.inOut', delay: 1.5 };
      each('.fx-spark', (e) => gsap.to(e, { scale: 1.25, opacity: 0.7, transformOrigin: '50% 50%', duration: 1.4, stagger: 0.3, ...loop }));
      each('.fx-bob', (e) => gsap.to(e, { y: -6, duration: 1, stagger: 0.2, ...loop }));
      each('.fx-beat', (e) => gsap.to(e, { keyframes: [{ scale: 1.09, duration: 0.2 }, { scale: 1, duration: 0.2 }, { scale: 1.05, duration: 0.18 }, { scale: 1, duration: 0.5 }], transformOrigin: '50% 50%', repeat: -1, repeatDelay: 0.8, delay: 1.5 }));
      each('.fx-beam', (e) => gsap.fromTo(e, { rotate: -3, transformOrigin: '50% 50%' }, { rotate: 3, duration: 1.7, ...loop }));
      each('.fx-pan1', (e) => gsap.fromTo(e, { y: 6 }, { y: -6, duration: 1.7, ...loop }));
      each('.fx-pan2', (e) => gsap.fromTo(e, { y: -6 }, { y: 6, duration: 1.7, ...loop }));
      each('.fx-line', (e) => gsap.to(e, { strokeDashoffset: 1, duration: 0.8, ease: 'power1.inOut', yoyo: true, repeat: -1, repeatDelay: 1.6, stagger: 0.25, delay: 2.4 }));
      each('.fx-lid', (e) => gsap.to(e, { y: -8, duration: 0.55, ease: 'back.out(3)', yoyo: true, repeat: -1, repeatDelay: 1.6, delay: 1.5 }));
      each('.fx-bowl', (e) => gsap.fromTo(e, { rotate: -5, transformOrigin: '100% 100%' }, { rotate: 5, duration: 1, ...loop }));
      each('.fx-bowr', (e) => gsap.fromTo(e, { rotate: 5, transformOrigin: '0% 100%' }, { rotate: -5, duration: 1, ...loop }));
      each('.fx-ray', (e) => gsap.fromTo(e, { opacity: 1 }, { opacity: 0.25, duration: 0.9, stagger: 0.15, ...loop }));
      each('.fx-slice', (e) => gsap.to(e, { x: 9, y: -9, duration: 0.8, ease: 'power2.inOut', yoyo: true, repeat: -1, repeatDelay: 1.2, delay: 1.5 }));
    }, stage);
    return () => ctx.revert();
  }, [name]);

  /* the whole illustration leans gently towards the pointer */
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    gsap.set(tilt.current, { transformPerspective: 700, force3D: true });
    const to = (prop) => gsap.quickTo(tilt.current, prop, { duration: 0.9, ease: 'power3.out' });
    const x = to('x'); const y = to('y'); const rx = to('rotationX'); const ry = to('rotationY');
    const move = (e) => {
      const dx = e.clientX / window.innerWidth - 0.5;
      const dy = e.clientY / window.innerHeight - 0.5;
      x(dx * 14); y(dy * 10); ry(dx * 22); rx(dy * -18);
    };
    window.addEventListener('pointermove', move, { passive: true });
    return () => window.removeEventListener('pointermove', move);
  }, []);

  return (
    <div className="doodle-wrap stage" ref={stage} aria-hidden="true">
      <div className="tilt" ref={tilt}>
        <i className="pulse" /><i className="pulse late" />
        <div className="ring"><i /></div>
        <div className="orbits"><span className="orbit a"><b /></span><span className="orbit b"><b /></span><span className="orbit c"><b /></span></div>
        <div className="disc"><i /></div>
        <div className="art"><Doodle key={name} name={name} /></div>
        <i className="twinkle t1" /><i className="twinkle t2" /><i className="twinkle t3" />
      </div>
    </div>
  );
}
