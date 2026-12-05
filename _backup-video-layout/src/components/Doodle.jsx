/**
 * Hand-drawn line doodles. Every stroke has pathLength=1 so GSAP can "draw" it
 * by animating stroke-dashoffset (see App.jsx).
 */
// Each stroke is a path string, or [path, fx] where fx names an idle animation (see App.jsx)
const DOODLES = {
  details: [
    'M32 48 q-8 0 -8 8 v88 q0 8 8 8 h176 q8 0 8 -8 v-88 q0 -8 -8 -8 z',
    ['M84 84 a18 18 0 1 0 0.1 0', 'bob'],
    'M44 140 q40 -48 80 0',
    ['M136 80 h58', 'line'], ['M136 102 h40', 'line'], ['M136 124 h52', 'line'],
    ['M206 22 l4 11 11 4 -11 4 -4 11 -4 -11 -11 -4 11 -4 z', 'spark'],
  ],
  people: [
    ['M62 84 a18 18 0 1 0 0.1 0', 'bob'], ['M120 62 a22 22 0 1 0 0.1 0', 'bob'], ['M178 84 a18 18 0 1 0 0.1 0', 'bob'],
    'M32 158 q30 -58 60 0', 'M86 146 q34 -72 68 0', 'M148 158 q30 -58 60 0',
    'M30 176 h180',
  ],
  executors: [
    'M120 36 v122', ['M60 62 q60 -14 120 0', 'beam'],
    ['M60 62 l-28 58 q28 16 56 0 z', 'pan1'], ['M180 62 l-28 58 q28 16 56 0 z', 'pan2'],
    'M84 164 q36 -10 72 0', ['M114 28 a6 6 0 1 0 0.1 0', 'spark'],
  ],
  guardians: [
    'M120 26 l62 22 v52 q0 42 -62 72 q-62 -30 -62 -72 v-52 z',
    ['M120 128 q-34 -24 -22 -46 q13 -15 22 7 q9 -22 22 -7 q12 22 -22 46 z', 'beat'],
    ['M200 30 l3 8 8 3 -8 3 -3 8 -3 -8 -8 -3 8 -3 z', 'spark'],
  ],
  legacies: [
    'M58 92 h124 v72 h-124 z', ['M50 70 h140 v22 h-140 z', 'lid'], 'M120 70 v94',
    ['M120 70 q-44 -44 -54 -12 q10 22 54 12', 'bowl'], ['M120 70 q44 -44 54 -12 q-10 22 -54 12', 'bowr'],
    ['M196 34 l3 8 8 3 -8 3 -3 8 -3 -8 -8 -3 8 -3 z', 'spark'],
  ],
  wishes: [
    ['M120 166 q-86 -52 -62 -100 q26 -32 62 4 q36 -36 62 -4 q24 48 -62 100 z', 'beat'],
    ['M120 18 v18', 'ray'], ['M62 30 l12 14', 'ray'], ['M178 30 l-12 14', 'ray'], ['M30 72 l16 6', 'ray'], ['M210 72 l-16 6', 'ray'],
  ],
  residue: [
    'M120 100 m-62 0 a62 62 0 1 0 124 0 a62 62 0 1 0 -124 0',
    'M120 100 v-62', 'M120 100 l54 32',
    ['M130 90 v-62 a62 62 0 0 1 54 34 z', 'slice'],
  ],
  review: [
    'M66 40 h108 v132 h-108 z', 'M98 30 h44 v20 h-44 z',
    ['M84 84 l8 8 14 -17', 'line'], 'M122 84 h38', ['M84 118 l8 8 14 -17', 'line'], 'M122 118 h38', 'M84 150 h76',
    ['M200 40 q18 10 6 30', 'ray'],
  ],
};

export function Doodle({ name }) {
  const paths = DOODLES[name] || [];
  return (
    <svg className="doodle" viewBox="0 0 240 200" fill="none" aria-hidden="true">
      {paths.map((p, i) => {
        const [d, fx] = Array.isArray(p) ? p : [p];
        return <path key={i} className={`dd${fx ? ` fx-${fx}` : ''}`} d={d} pathLength="1" />;
      })}
    </svg>
  );
}

/** Floating decorative scribbles used in the background of the hero */
export function Scribbles() {
  return (
    <div className="scribbles" aria-hidden="true">
      <svg className="scrib s1" viewBox="0 0 60 60" fill="none"><path d="M30 4 l6 18 18 6 -18 6 -6 18 -6 -18 -18 -6 18 -6 z" /></svg>
      <svg className="scrib s2" viewBox="0 0 120 30" fill="none"><path d="M4 18 q12 -18 24 0 t24 0 t24 0 t24 0" /></svg>
      <svg className="scrib s3" viewBox="0 0 60 60" fill="none"><path d="M30 8 a22 22 0 1 0 0.1 0 M16 16 q14 -14 30 -2" /></svg>
      <svg className="scrib s4" viewBox="0 0 80 50" fill="none"><path d="M4 40 q30 -50 66 -24 M70 16 l-14 -2 M70 16 l-4 14" /></svg>
    </div>
  );
}
