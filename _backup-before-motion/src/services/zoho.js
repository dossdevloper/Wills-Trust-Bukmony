/**
 * Zoho Creator bridge – STATIC for now.
 *
 * When we connect to Zoho Creator this is the only file that needs to change:
 *  1. loadInitialData()  -> ZOHO.CREATOR.DATA.getRecords / getRecordById to prefill the wizard
 *  2. submitWill(data)   -> ZOHO.CREATOR.DATA.addRecords with a payload mapped to the form's field link names
 *
 * Child lists (people, executors, beneficiaries, gifts…) will map to Creator subforms or related forms.
 */
import { seed } from '../data/seed';

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

export async function loadInitialData() {
  await wait(150);
  return structuredClone(seed);
}

export async function submitWill(data) {
  await wait(1100);
  // eslint-disable-next-line no-console
  console.info('[Zoho stub] payload that would be sent to Creator:', data);
  return { ok: true, id: 'DEMO-0001' };
}
