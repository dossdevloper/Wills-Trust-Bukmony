# Will Intake Widget (React + GSAP + Lucide)

Light, minimal, doodle-illustrated multi-step intake form built from the "Legacy Document System" recording.
Steps: Details → People → Executors → Guardians → Legacies (Property, Specific, Monetary, Bank/Shares/ISA, Pets) → Wishes → Residue → Review.

## Run
    npm install
    npm run dev       # local dev
    npm run build     # production build in /dist (relative paths, host anywhere / as a Zoho widget)

## Where things live
- `src/data/schema.js`   field definitions (name = future Zoho field link name)
- `src/data/options.js`  dropdown values (static for now)
- `src/data/seed.js`     static demo data
- `src/services/zoho.js` **only file to change when connecting Zoho Creator** (loadInitialData / submitWill)
- `src/steps/*`          one file per step, each exporting its own `validate()`
- `src/styles.css`       design tokens at top (`--accent` = brand colour)

## Notes
- Icons: lucide-react. Animations: GSAP (step transitions, reveal, item add/remove, validation shake, success burst). Reduced-motion respected.
- Options marked PLACEHOLDER in options.js (e.g. "Funds to be distributed") were not visible in the recording – confirm values.
- Legacy types without a sub-form in the recording (Business/Agricultural, Trusts, RNRB, Chattels, 10% Charity) are captured as selections only.
