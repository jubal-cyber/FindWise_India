import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { BackHandler } from 'react-native';

// Tiny stack-over-tabs navigator: 5 bottom tabs, with camera/result/product screens pushed on top.
const Ctx = createContext(null);
export const useNav = () => useContext(Ctx);

export function NavProvider({ children }) {
  const [tab, setTab] = useState('home');
  const [stack, setStack] = useState([]);

  const push = useCallback((name, params) => setStack((s) => [...s, { name, params }]), []);
  const replace = useCallback((name, params) => setStack((s) => [...s.slice(0, -1), { name, params }]), []);
  const pop = useCallback(() => setStack((s) => s.slice(0, -1)), []);
  const goTab = useCallback((t) => { setStack([]); setTab(t); }, []);

  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (stack.length) { pop(); return true; }
      if (tab !== 'home') { goTab('home'); return true; }
      return false;
    });
    return () => sub.remove();
  }, [stack, tab, pop, goTab]);

  return <Ctx.Provider value={{ tab, stack, push, replace, pop, goTab }}>{children}</Ctx.Provider>;
}
