import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

// The profile (name, email, language, country, allergen) lives only on this device.
const KEY = 'findwise.user';
const Ctx = createContext(null);
export const useSession = () => useContext(Ctx);

export function SessionProvider({ children }) {
  const [user, setUserState] = useState(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(KEY);
        if (raw) setUserState(JSON.parse(raw));
      } catch (e) {
        // corrupt or unreadable storage: start at registration
      } finally { setReady(true); }
    })();
  }, []);

  const setUser = useCallback(async (u) => {
    setUserState(u);
    if (u) await AsyncStorage.setItem(KEY, JSON.stringify(u)); else await AsyncStorage.removeItem(KEY);
  }, []);

  return <Ctx.Provider value={{ user, setUser, ready }}>{children}</Ctx.Provider>;
}
