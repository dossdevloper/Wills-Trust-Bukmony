import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { seed } from '../data/seed';
import { getIn, setIn, uid } from '../data/helpers';

const Ctx = createContext(null);
export const useForm = () => useContext(Ctx);

export function FormProvider({ children }) {
  const [data, setData] = useState(() => structuredClone(seed));
  const [errors, setErrors] = useState({});

  const set = useCallback((path, value) => {
    setData((d) => setIn(d, path, value));
    setErrors((e) => (e[path] ? Object.fromEntries(Object.entries(e).filter(([k]) => k !== path)) : e));
  }, []);

  const get = useCallback((path) => getIn(data, path), [data]);

  /** Clients (from the Details step) + extra people (People step) = everyone selectable in pickers */
  const people = useMemo(() => {
    const { c1, c2, hasSpouse } = data.details;
    const list = [{ ...c1, id: 'c1', role: 'Client', locked: true }];
    if (hasSpouse) {
      // the second client shares the first client's address
      const { address, town, county, postcode } = c1;
      list.push({ address, town, county, postcode, ...c2, id: 'c2', role: 'Spouse', locked: true });
    }
    return [...list, ...data.people];
  }, [data.details, data.people]);

  const addPerson = useCallback((p) => {
    const id = uid();
    setData((d) => ({ ...d, people: [...d.people, { ...p, id }] }));
    return id;
  }, []);
  const updatePerson = useCallback((id, p) => {
    setData((d) => ({ ...d, people: d.people.map((x) => (x.id === id ? { ...x, ...p } : x)) }));
  }, []);
  const removePerson = useCallback((id) => {
    setData((d) => ({ ...d, people: d.people.filter((x) => x.id !== id) }));
  }, []);

  const bind = (path) => ({ value: getIn(data, path) ?? '', onChange: (v) => set(path, v), error: errors[path] });

  const value = { data, set, get, bind, errors, setErrors, people, addPerson, updatePerson, removePerson };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
